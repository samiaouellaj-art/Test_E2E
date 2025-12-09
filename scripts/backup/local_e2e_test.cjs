const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const baseDir = 'C:/Users/samia/Desktop/Test_E2E/keys/enterprises/TestCompany';
const pubPath = path.join(baseDir, 'public.pem');
const privPath = path.join(baseDir, 'private.pem');

const pub = fs.readFileSync(pubPath, 'utf8');
const priv = fs.readFileSync(privPath, 'utf8');
const password = 'test_password';

const origMessage = 'Hello E2E local test';

console.log('=== LOCAL E2E TEST ===');
console.log('Message:', origMessage);

// Step 1: Encrypt using public key (simulating backend)
try {
  const encrypted = crypto.publicEncrypt(
    { key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING },
    Buffer.from(origMessage, 'utf8')
  );
  const encryptedB64 = encrypted.toString('base64');
  console.log('✅ Encrypted (base64 length):', encryptedB64.length);

  // Step 2: Decrypt using private key (simulating enterprise)
  const decrypted = crypto.privateDecrypt(
    { key: priv, passphrase: password, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING },
    Buffer.from(encryptedB64, 'base64')
  );
  const decryptedMsg = decrypted.toString('utf8');
  console.log('✅ Decrypted:', decryptedMsg);

  if (decryptedMsg === origMessage) {
    console.log('✅ SUCCESS: E2E roundtrip works perfectly!');
  } else {
    console.log('❌ FAIL: Message mismatch');
    process.exit(1);
  }
} catch (e) {
  console.error('❌ Error:', e.message);
  process.exit(1);
}
