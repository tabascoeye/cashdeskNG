const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

if (process.argv.length < 2) {
  console.error('Usage: node cache_all_avatars.js [db_path]');
  process.exit(1);
}

const dbPath = process.argv[2] || path.join(__dirname, '../db/data/cashdeskng.db');
const db = new sqlite3.Database(dbPath);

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

async function cacheAvatar(username, avatarUrl) {
  const avatarDir = path.join(__dirname, '../avatars');
  if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir);
  const filePath = path.join(avatarDir, `${username}.png`);
  if (fs.existsSync(filePath)) return `/avatars/${username}.png`;
  // Only cache if it's a Dicebear URL
  if (avatarUrl && avatarUrl.startsWith('https://api.dicebear.com/')) {
    const response = await axios.get(avatarUrl, { responseType: 'arraybuffer' });
    fs.writeFileSync(filePath, response.data);
    return `/avatars/${username}.png`;
  }
  return avatarUrl;
}

(async () => {
  const users = await allAsync(db, 'SELECT id, username, avatarUrl FROM users');
  let updated = 0;
  for (const user of users) {
    let avatarUrl = user.avatarUrl;
    if (!avatarUrl || avatarUrl.startsWith('https://api.dicebear.com/')) {
      const dicebearUrl = avatarUrl || `https://api.dicebear.com/7.x/bottts/png?seed=${encodeURIComponent(user.username)}`;
      const localAvatarUrl = await cacheAvatar(user.username, dicebearUrl);
      if (localAvatarUrl !== avatarUrl) {
        await runAsync(db, 'UPDATE users SET avatarUrl = ? WHERE id = ?', [localAvatarUrl, user.id]);
        updated++;
        console.log(`Updated avatar for ${user.username}`);
      }
    }
  }
  console.log(`Done. Updated ${updated} avatars.`);
  db.close();
})(); 