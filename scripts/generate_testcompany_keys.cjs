const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

try {
  const enterpriseDir = path.join(process.cwd(), 'keys', 'enterprises', 'TestCompany');
  if (!fs.existsSync(enterpriseDir)) fs.mkdirSync(enterpriseDir, { recursive: true });

  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 4096,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase: 'test_password' }
  });

  fs.writeFileSync(path.join(enterpriseDir, 'public.pem'), publicKey);
  fs.writeFileSync(path.join(enterpriseDir, 'private.pem'), privateKey);

  console.log('Wrote public.pem and private.pem for TestCompany at', enterpriseDir);
} catch (e) {
  console.error('Error generating keys:', e);
  process.exit(1);
}
