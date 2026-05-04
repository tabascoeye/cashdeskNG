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
  create: (user) => {
    return new Promise((resolve, reject) => {
      const { username, credit, avatarUrl, topUpSound, removeSound } = user;
      const lastActivity = Date.now();
      
      db.run(
        'INSERT INTO users (username, credit, lastActivity, avatarUrl, topUpSound, removeSound) VALUES (?, ?, ?, ?, ?, ?)',
        [username, credit || 0, lastActivity, avatarUrl, topUpSound, removeSound],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id: this.lastID, ...user, lastActivity });
          }
        }
      );
    });
  },

  // Update a user
  update: (id, updates) => {
    return new Promise((resolve, reject) => {
      // Create SET part of the query dynamically based on provided updates
      const fields = Object.keys(updates)
        .filter(key => key !== 'id') // Don't update the ID
        .map(key => `${key} = ?`);
      
      // If no fields to update, resolve with the original ID
      if (fields.length === 0) {
        resolve({ id });
        return;
      }

      // Get values for the query
      const values = Object.keys(updates)
        .filter(key => key !== 'id')
        .map(key => updates[key]);
      
      // Add ID for the WHERE clause
      values.push(id);

      const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
      
      db.run(query, values, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id, ...updates });
        }
      });
    });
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
