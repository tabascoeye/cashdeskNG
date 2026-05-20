const db = require('./db');
const { randomUUID } = require('crypto');

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this);
      }
    });
  });
}

async function assertUsernameAvailable(username, currentUserId = null) {
  const trimmedUsername = typeof username === 'string' ? username.trim() : '';
  if (!trimmedUsername) {
    const error = new Error('Username is required');
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await dbGet(
    'SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND (? IS NULL OR id != ?)',
    [trimmedUsername, currentUserId, currentUserId]
  );

  if (existingUser) {
    const error = new Error('Username already exists');
    error.statusCode = 409;
    throw error;
  }

  return trimmedUsername;
}

const User = {
  // Get all users
  getAll: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM users ORDER BY username', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Get a user by ID
  getById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Create a new user
  create: async (user) => {
    const { credit, avatarUrl, topUpSound, removeSound } = user;
    const username = await assertUsernameAvailable(user.username);
    const lastActivity = Date.now();
    const result = await dbRun(
      'INSERT INTO users (username, credit, lastActivity, avatarUrl, topUpSound, removeSound) VALUES (?, ?, ?, ?, ?, ?)',
      [username, credit || 0, lastActivity, avatarUrl, topUpSound, removeSound]
    );

    return { id: result.lastID, ...user, username, lastActivity };
  },

  // Update a user
  update: async (id, updates) => {
    const normalizedUpdates = { ...updates };
    if (Object.prototype.hasOwnProperty.call(normalizedUpdates, 'username')) {
      normalizedUpdates.username = await assertUsernameAvailable(normalizedUpdates.username, id);
    }

    // Create SET part of the query dynamically based on provided updates
    const fields = Object.keys(normalizedUpdates)
      .filter(key => key !== 'id') // Don't update the ID
      .map(key => `${key} = ?`);
    
    // If no fields to update, resolve with the original ID
    if (fields.length === 0) {
      return { id };
    }

    // Get values for the query
    const values = Object.keys(normalizedUpdates)
      .filter(key => key !== 'id')
      .map(key => normalizedUpdates[key]);
    
    // Add ID for the WHERE clause
    values.push(id);

    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await dbRun(query, values);
    return { id, ...normalizedUpdates };
  },

  // Atomically update user credit and write the matching ledger transaction.
  applyCreditChange: async (id, creditChange) => {
    const userId = Number(id);
    const { creditDelta, type, productId } = creditChange;
    const transaction = {
      transactionId: `txn_${randomUUID()}`,
      timestamp: new Date().toISOString(),
      userid: userId,
      productId: productId || null,
      creditDelta,
      type: type || (creditDelta > 0 ? 'topup' : 'remove')
    };

    await dbRun('BEGIN IMMEDIATE');
    try {
      const settingsRow = await dbGet('SELECT value FROM settings WHERE key = ?', ['credit_limits']);
      const creditLimits = settingsRow ? JSON.parse(settingsRow.value) : { min: -50, max: 150 };
      const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);

      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      const newCredit = user.credit + creditDelta;
      if (newCredit < creditLimits.min || newCredit > creditLimits.max) {
        const error = new Error('Credit limit reached');
        error.statusCode = 400;
        throw error;
      }

      const lastActivity = Date.now();
      await dbRun(
        'UPDATE users SET credit = ?, lastActivity = ? WHERE id = ?',
        [newCredit, lastActivity, userId]
      );
      await dbRun(
        'INSERT INTO transactions (transactionId, timestamp, userid, productId, creditDelta, type) VALUES (?, ?, ?, ?, ?, ?)',
        [
          transaction.transactionId,
          transaction.timestamp,
          transaction.userid,
          transaction.productId,
          transaction.creditDelta,
          transaction.type
        ]
      );
      await dbRun('COMMIT');

      return {
        user: { ...user, credit: newCredit, lastActivity },
        transaction
      };
    } catch (err) {
      try {
        await dbRun('ROLLBACK');
      } catch (rollbackErr) {
        err.rollbackError = rollbackErr;
      }
      throw err;
    }
  },

  // Delete a user
  delete: (id) => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id });
        }
      });
    });
  }
};

module.exports = User;
