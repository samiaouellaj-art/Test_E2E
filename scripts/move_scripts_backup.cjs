const fs = require('fs');
const path = require('path');
const base = process.cwd();
const scriptsDir = path.join(base, 'scripts');
const backupDir = path.join(scriptsDir, 'backup');
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);
const toMove = ['test_decrypt_flow.cjs','local_roundtrip.cjs','local_e2e_test.cjs','verify_keypair_match.cjs','inspect_keys.cjs'];
for (const f of toMove) {
  const p = path.join(scriptsDir, f);
  if (fs.existsSync(p)) {
    fs.renameSync(p, path.join(backupDir, f));
    console.log('moved', f);
  }
}
console.log('done');
