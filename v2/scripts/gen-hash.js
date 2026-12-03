const bcrypt = require('bcryptjs');
const fs = require('fs');

const PASSWORD = 'Admin@Portfolio2025!';

bcrypt.hash(PASSWORD, 12).then(hash => {
  const selfTest = bcrypt.compareSync(PASSWORD, hash);
  console.log('Hash:', hash);
  console.log('Self-test:', selfTest);
  
  const sql = "UPDATE admin_users SET password_hash = '" + hash + "' WHERE email = 'anirudhkurgund@gmail.com';";
  fs.writeFileSync('reset-admin.sql', sql, 'utf8');
  console.log('Written to reset-admin.sql');
});
