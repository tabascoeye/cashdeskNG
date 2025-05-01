const db = require('./db');

const Transaction = {
  // Get all transactions
  getAll: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM transactions ORDER BY timestamp DESC', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Get transactions by user ID
  getByUser: (userId) => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM transactions WHERE userid = ? ORDER BY timestamp DESC', [userId], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Get transactions by type
  getByType: (type) => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM transactions WHERE type = ? ORDER BY timestamp DESC', [type], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Create a new transaction
  create: (transaction) => {
    return new Promise((resolve, reject) => {
      const { transactionId, timestamp, userid, productId, creditDelta, type } = transaction;
      
      db.run(
        'INSERT INTO transactions (transactionId, timestamp, userid, productId, creditDelta, type) VALUES (?, ?, ?, ?, ?, ?)',
        [transactionId, timestamp, userid, productId, creditDelta, type],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(transaction);
          }
        }
      );
    });
  },

  // Get transactions within a date range
  getByDateRange: (startDate, endDate) => {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM transactions WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp DESC',
        [startDate, endDate],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  },

  // Get transactions for a specific product
  getByProduct: (productId) => {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM transactions WHERE productId = ? ORDER BY timestamp DESC',
        [productId],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
};

module.exports = Transaction;
