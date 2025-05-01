const db = require('./db');

const Settings = {
  // Get a setting by key
  get: (key) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT value FROM settings WHERE key = ?', [key], (err, row) => {
        if (err) {
          reject(err);
        } else {
          try {
            // Try to parse as JSON
            const value = row ? JSON.parse(row.value) : null;
            resolve(value);
          } catch (e) {
            // If not valid JSON, return as is
            resolve(row ? row.value : null);
          }
        }
      });
    });
  },

  // Get all settings
  getAll: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT key, value FROM settings', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Convert to an object with key-value pairs
          const settings = {};
          rows.forEach(row => {
            try {
              settings[row.key] = JSON.parse(row.value);
            } catch (e) {
              settings[row.key] = row.value;
            }
          });
          resolve(settings);
        }
      });
    });
  },

  // Set a setting
  set: (key, value) => {
    return new Promise((resolve, reject) => {
      // Convert objects to JSON strings
      const valueToStore = typeof value === 'object' ? JSON.stringify(value) : value;
      
      db.run(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        [key, valueToStore],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ key, value });
          }
        }
      );
    });
  }
};

module.exports = Settings;
