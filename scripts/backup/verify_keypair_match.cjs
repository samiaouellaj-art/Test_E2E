const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const baseDir = 'C:/Users/samia/Desktop/Test_E2E/keys/enterprises/TestCompany';
const pubPath = path.join(baseDir, 'public.pem');
const privPath = path.join(baseDir, 'private.pem');

const pubFileContent = fs.readFileSync(pubPath, 'utf8').trim();
const privFileContent = fs.readFileSync(privPath, 'utf8').trim();

try {
  // Load both keys
  const pubKeyObj = crypto.createPublicKey({ key: pubFileContent, format: 'pem' });
  const privKeyObj = crypto.createPrivateKey({ 
    key: privFileContent, 
    format: 'pem',
    passphrase: 'test_password'
  });

  // Export public key from private key
  const pubFromPrivate = privKeyObj.publicKey.export({ type: 'spki', format: 'pem' });

  console.log('PUBLIC KEY FROM FILE (first 50 chars):');
  console.log(pubFileContent.slice(0, 50));

  console.log('\nPUBLIC KEY DERIVED FROM PRIVATE (first 50 chars):');
  console.log(pubFromPrivate.slice(0, 50));

  // Compare
  const fileEqual = pubFileContent.trim() === pubFromPrivate.trim();
  
  if (fileEqual) {
    console.log('\n✅ SUCCESS: Keys are a matched pair!');
  } else {
    console.log('\n❌ MISMATCH: Public key file and public key from private key DO NOT MATCH!');
    console.log('\nThis means public.pem and private.pem are from different key generations!');
    console.log('\nFull public.pem:');
    console.log(pubFileContent);
    console.log('\nFull public from private.pem:');
    console.log(pubFromPrivate);
    process.exit(1);
  }
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}
