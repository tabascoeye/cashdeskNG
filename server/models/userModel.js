const db = require('./db');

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

  // Update user credit
  updateCredit: (id, creditDelta) => {
    return new Promise((resolve, reject) => {
      // First get the current credit
      db.get('SELECT credit FROM users WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (!row) {
          reject(new Error('User not found'));
          return;
        }
        
        const newCredit = row.credit + creditDelta;
        const lastActivity = Date.now();
        
        // Update the credit and lastActivity
        db.run(
          'UPDATE users SET credit = ?, lastActivity = ? WHERE id = ?',
          [newCredit, lastActivity, id],
          function(err) {
            if (err) {
              reject(err);
            } else {
              resolve({ id, credit: newCredit, lastActivity });
            }
          }
        );
      });
    });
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
