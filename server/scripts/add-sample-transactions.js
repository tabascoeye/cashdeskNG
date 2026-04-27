#!/usr/bin/env node

/**
 * Sample Transaction Generator
 * This script adds sample transactions to the database
 * 
 * Usage: node add-sample-transactions.js
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Get database path
const dbDir = path.join(__dirname, '../db/data');
const dbPath = path.join(dbDir, 'cashdeskng.db');

if (!fs.existsSync(dbPath)) {
  console.error(`Database not found at ${dbPath}. Please run init-db.js first.`);
  process.exit(1);
}

console.log(`Adding sample transactions to database at ${dbPath}...`);

// Create database connection
const db = new sqlite3.Database(dbPath);

// Helper functions for generating random data
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Generate transactions for the last 30 days
async function generateSampleTransactions() {
  return new Promise((resolve, reject) => {
    // First, get all users and products
    db.all('SELECT id FROM users', (err, users) => {
      if (err) return reject(err);
      
      db.all('SELECT id, price, category FROM products', (err, products) => {
        if (err) return reject(err);
        
        if (users.length === 0 || products.length === 0) {
          return reject(new Error('No users or products found in database'));
        }
        
        // Generate transactions for the last 30 days including today
        const transactions = [];
        const now = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        
        // Create a transaction batch
        const stmt = db.prepare(`
          INSERT INTO transactions (transactionId, timestamp, userid, productId, creditDelta, type)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        // Generate different patterns of activity
        // Some users are very active, some are moderately active, some are barely active
        const userActivityPatterns = {};
        users.forEach(user => {
          // Assign a random activity level to each user (1-10)
          userActivityPatterns[user.id] = randomInt(1, 10);
        });
        
        // Product popularity - some products are purchased more often
        const productPopularity = {};
        products.forEach(product => {
          productPopularity[product.id] = randomInt(1, 10);
        });
        
        let txnCounter = 1;
        
        // Generate transactions for each day
        for (let day = 0; day <= 30; day++) {
          const currentDate = new Date(thirtyDaysAgo);
          currentDate.setDate(thirtyDaysAgo.getDate() + day);
          
          // Weekdays have more activity than weekends
          const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
          const transactionsToday = isWeekend ? randomInt(5, 15) : randomInt(10, 25);
          
          // Generate more transactions for today to make it visible
          const isToday = currentDate.toDateString() === now.toDateString();
          const todayMultiplier = isToday ? 3 : 1;
          
          // Generate transactions for this day
          for (let t = 0; t < transactionsToday * todayMultiplier; t++) {
            // Distribute transactions throughout the day (8:00 - 22:00)
            const hour = randomInt(8, 22);
            const minute = randomInt(0, 59);
            const second = randomInt(0, 59);
            
            currentDate.setHours(hour, minute, second);
            const timestamp = currentDate.toISOString();
            
            // Select a user based on activity patterns (more active users appear more often)
            let userPool = [];
            users.forEach(user => {
              // Add user to the pool multiple times based on their activity level
              for (let i = 0; i < userActivityPatterns[user.id]; i++) {
                userPool.push(user);
              }
            });
            const user = randomChoice(userPool);
            const userid = user.id;
            
            // Determine transaction type
            // 60% purchases, 30% top-ups, 10% removals
            const typeRand = Math.random();
            let type, creditDelta, productId;
            
            if (typeRand < 0.6) { // 60% purchase
              type = 'purchase';
              
              // Select a product based on popularity
              let productPool = [];
              products.forEach(product => {
                // Add product to the pool multiple times based on popularity
                for (let i = 0; i < productPopularity[product.id]; i++) {
                  productPool.push(product);
                }
              });
              const product = randomChoice(productPool);
              productId = product.id;
              creditDelta = -product.price;
            } else if (typeRand < 0.9) { // 30% topup
              type = 'topup';
              productId = null;
              // Top-up amounts vary: small (1-5), medium (5-15), large (15-30)
              const topupSizeRand = Math.random();
              if (topupSizeRand < 0.5) {
                creditDelta = randomInt(1, 5);
              } else if (topupSizeRand < 0.8) {
                creditDelta = randomInt(5, 15);
              } else {
                creditDelta = randomInt(15, 30);
              }
            } else { // 10% remove
              type = 'remove';
              productId = null;
              creditDelta = -randomInt(1, 10);
            }
            
            // Insert transaction
            const transactionId = `txn_${txnCounter++}`;
            stmt.run(
              transactionId,
              timestamp,
              userid,
              productId,
              creditDelta,
              type
            );
            
            transactions.push({
              transactionId,
              timestamp,
              userid,
              productId,
              creditDelta,
              type
            });
          }
        }
        
        stmt.finalize(() => {
          console.log(`Added ${transactions.length} sample transactions`);
          resolve(transactions);
        });
      });
    });
  });
}

// Run the script
generateSampleTransactions()
  .then(() => {
    console.log('Sample transactions added successfully!');
    db.close();
  })
  .catch(err => {
    console.error('Error adding sample transactions:', err);
    db.close();
    process.exit(1);
  });
