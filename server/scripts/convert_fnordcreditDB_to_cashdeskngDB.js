const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

function runAsync(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}
function allAsync(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
function getCountAsync(db, table) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT COUNT(*) as count FROM ${table}`, [], (err, row) => {
      if (err) reject(err);
      else resolve(row.count);
    });
  });
}

if (process.argv.length < 4) {
  console.error('Usage: node convert_old_to_cashdeskng.js <old_db_path> <new_db_path>');
  process.exit(1);
}

const srcFile = process.argv[2];
const dstFile = process.argv[3];

if (!fs.existsSync(srcFile)) {
  console.error(`Source database ${srcFile} not found.`);
  process.exit(1);
}
if (fs.existsSync(dstFile)) {
  fs.unlinkSync(dstFile);
}

const src = new sqlite3.Database(srcFile);
const dst = new sqlite3.Database(dstFile);

(async () => {
  // Create schema
  await runAsync(dst, "DROP TABLE IF EXISTS users;");
  await runAsync(dst, "DROP TABLE IF EXISTS products;");
  await runAsync(dst, "DROP TABLE IF EXISTS transactions;");
  await runAsync(dst, "DROP TABLE IF EXISTS settings;");
  await runAsync(dst, `CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT,
    credit REAL,
    lastActivity INTEGER,
    avatarUrl TEXT,
    topUpSound TEXT,
    removeSound TEXT
  );`);
  await runAsync(dst, `CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT,
    price REAL,
    category TEXT,
    ean TEXT,
    image TEXT
  );`);
  await runAsync(dst, `CREATE TABLE transactions (
    transactionId TEXT PRIMARY KEY,
    timestamp TEXT,
    userid INTEGER,
    productId INTEGER,
    creditDelta REAL,
    type TEXT
  );`);
  await runAsync(dst, `CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );`);

  // Insert default settings (e.g., credit limits)
  await runAsync(dst, `INSERT INTO settings (key, value) VALUES (?, ?)`, [
    'credit_limits', JSON.stringify({ min: -50, max: 150 })
  ]);

  // Remap users
  const users = await allAsync(src, 'SELECT id, name, credit, lastchanged, avatar FROM user');
  const userIdMap = {};
  let newUserId = 1;
  for (const row of users) {
    userIdMap[row.id] = newUserId;
    let avatarUrl = row.avatar;
    if (!avatarUrl || avatarUrl.trim() === "") {
      avatarUrl = null;
    }
    await runAsync(dst, `
      INSERT INTO users (id, username, credit, lastActivity, avatarUrl, topUpSound, removeSound)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      newUserId, row.name, row.credit, row.lastchanged, avatarUrl,
      '/audio/top-up/ka-ching.mp3', '/audio/remove/ka-ching.mp3'
    ]);
    newUserId++;
  }

  // Remap products
  const products = await allAsync(src, 'SELECT id, name, price, category, ean, image_path FROM products');
  const productIdMap = {};
  let newProductId = 1;
  for (const row of products) {
    productIdMap[row.id] = newProductId;
    const eanRaw = row.ean || '';
    const eanList = eanRaw.split('|').map(e => e.trim()).filter(e => e);
    const eanJson = JSON.stringify(eanList);
    const priceEur = (row.price || 0) / 100.0;
    const category = (row.category || '').toLowerCase();
    let image = row.image_path || '';
    if (image && !image.startsWith('/')) image = '/' + image;
    await runAsync(dst, `
      INSERT INTO products (id, name, price, category, ean, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [newProductId, row.name, priceEur, category, eanJson, image]);
    newProductId++;
  }

  // Build product name map for transaction matching
  const productNameMap = {};
  for (const row of products) {
    productNameMap[row.name.trim().toLowerCase()] = productIdMap[row.id];
  }

  // Remap transactions
  const transactions = await allAsync(src, 'SELECT id, time, user_id, delta, description FROM "transaction"');
  for (const row of transactions) {
    const desc = (row.description || '').toLowerCase();
    let ttype = 'purchase';
    let productId = null;
    // Regex for euro values: +0,50€ or -5,00€
    const euroMatch = desc.match(/([+-])\s*(\d{1,3}(?:[.,]\d{2})?)\s*€/);
    if (euroMatch) {
      if (euroMatch[1] === '+') ttype = 'topup';
      else if (euroMatch[1] === '-') ttype = 'remove';
    }
    // Try to find a product name in the description
    for (const pname in productNameMap) {
      if (desc.includes(pname)) {
        productId = productNameMap[pname];
        break;
      }
    }
    const newUser = userIdMap[row.user_id];
    const isoTimestamp = new Date(Number(row.time)).toISOString();
    const transactionId = `txn_${row.time}_${Math.floor(Math.random() * 1000)}`;
    await runAsync(dst, `
      INSERT INTO transactions (transactionId, timestamp, userid, productId, creditDelta, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [transactionId, isoTimestamp, newUser, productId, row.delta, ttype]);
  }

  // Output summary
  try {
    const userCount = await getCountAsync(dst, 'users');
    const productCount = await getCountAsync(dst, 'products');
    const txCount = await getCountAsync(dst, 'transactions');
    const settingsCount = await getCountAsync(dst, 'settings');
    console.log('Conversion complete! Output:', dstFile);
    console.log(`Users: ${userCount}`);
    console.log(`Products: ${productCount}`);
    console.log(`Transactions: ${txCount}`);
    console.log(`Settings: ${settingsCount}`);
    console.log('Success!');
  } catch (err) {
    console.error('Conversion finished, but failed to count records:', err);
  }

  src.close();
  dst.close();
})().catch(err => {
  console.error('Error during conversion:', err);
  process.exit(1);
}); 