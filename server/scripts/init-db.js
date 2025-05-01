#!/usr/bin/env node

/**
 * Database initialization script
 * This script initializes a new SQLite database for CashdeskNG
 * 
 * Usage: node init-db.js
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Create db directory if it doesn't exist
const dbDir = path.join(__dirname, '../db/data');
if (!fs.existsSync(dbDir)) {
  console.log('Creating database directory...');
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'cashdeskng.db');
console.log(`Initializing database at ${dbPath}...`);

// Import initial data
const { initialUsers, initialProducts, CREDIT_LIMITS } = require('../../src/data');

// Create database connection
const db = new sqlite3.Database(dbPath);

// Create tables and initialize with data
db.serialize(() => {
  // Create settings table
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Store credit limits in settings
  db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`, 
    ['credit_limits', JSON.stringify(CREDIT_LIMITS)]);

  // Create users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      credit REAL NOT NULL DEFAULT 0,
      lastActivity INTEGER NOT NULL,
      avatarUrl TEXT,
      topUpSound TEXT,
      removeSound TEXT
    )
  `);

  // Create products table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      ean TEXT,
      image TEXT
    )
  `);

  // Create transactions table
  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      transactionId TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      userid INTEGER,
      productId INTEGER,
      creditDelta REAL NOT NULL,
      type TEXT NOT NULL,
      FOREIGN KEY (userid) REFERENCES users (id),
      FOREIGN KEY (productId) REFERENCES products (id)
    )
  `);
});

// Insert initial data
function insertInitialData() {
  return new Promise((resolve, reject) => {
    db.get(`SELECT COUNT(*) as count FROM users`, (err, row) => {
      if (err) {
        console.error('Error checking users table:', err);
        return reject(err);
      }

      // If no users exist, insert initial users
      if (row.count === 0) {
        console.log('Inserting initial users...');
        const stmt = db.prepare(`
          INSERT INTO users (id, username, credit, lastActivity, avatarUrl, topUpSound, removeSound)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        initialUsers.forEach(user => {
          stmt.run(
            user.id,
            user.username,
            user.credit,
            user.lastActivity,
            user.avatarUrl,
            user.topUpSound,
            user.removeSound
          );
        });
        
        stmt.finalize();
      }

      db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
        if (err) {
          console.error('Error checking products table:', err);
          return reject(err);
        }

        // If no products exist, insert initial products
        if (row.count === 0) {
          console.log('Inserting initial products...');
          const stmt = db.prepare(`
            INSERT INTO products (id, name, price, category, ean, image)
            VALUES (?, ?, ?, ?, ?, ?)
          `);
          
          initialProducts.forEach(product => {
            stmt.run(
              product.id,
              product.name,
              product.price,
              product.category,
              Array.isArray(product.ean) ? JSON.stringify(product.ean) : product.ean,
              product.image
            );
          });
          
          stmt.finalize();
        }
        
        resolve();
      });
    });
  });
}

// Run initialization and close database
insertInitialData()
  .then(() => {
    console.log('Database initialized successfully!');
    db.close();
  })
  .catch(err => {
    console.error('Error initializing database:', err);
    db.close();
    process.exit(1);
  });
