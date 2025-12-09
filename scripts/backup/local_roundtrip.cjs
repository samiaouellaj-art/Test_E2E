const fs = require('fs');
const crypto = require('crypto');

const base = 'C:/Users/samia/Desktop/Test_E2E/keys/enterprises/TestCompany';
const pub = fs.readFileSync(base + '/public.pem', 'utf8');
const priv = fs.readFileSync(base + '/private.pem', 'utf8');
const passphrase = 'test_password';

console.log('Public key length:', pub.length);
console.log('Private key length:', priv.length);

const message = Buffer.from('Hello E2E local roundtrip');
try{
  const encrypted = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, message);
  console.log('Encrypted length:', encrypted.length);
  const decrypted = crypto.privateDecrypt({ key: priv, passphrase, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, encrypted);
  console.log('Decrypted:', decrypted.toString());
  console.log('✅ Roundtrip success');
} catch (e){
  console.error('❌ Roundtrip error:', e.message);
  process.exit(1);
}
