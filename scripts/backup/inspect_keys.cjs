const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const baseDir = 'C:/Users/samia/Desktop/Test_E2E/keys/enterprises/TestCompany';
const pubPath = path.join(baseDir, 'public.pem');
const privPath = path.join(baseDir, 'private.pem');

const pub = fs.readFileSync(pubPath, 'utf8');
const priv = fs.readFileSync(privPath, 'utf8');

try {
  const pubKey = crypto.createPublicKey({ key: pub, format: 'pem' });
  const privKey = crypto.createPrivateKey({ key: priv, format: 'pem', passphrase: 'test_password' });

  const pubDetails = pubKey.asymmetricKeyDetails;
  const privDetails = privKey.asymmetricKeyDetails;

  console.log('PUBLIC KEY:');
  console.log('  Type:', pubDetails.type);
  console.log('  Key size (bits):', pubDetails.modulusLength);

  console.log('\nPRIVATE KEY:');
  console.log('  Type:', privDetails.type);
  console.log('  Key size (bits):', privDetails.modulusLength);

  if (pubDetails.modulusLength === privDetails.modulusLength) {
    console.log('\n✅ Key sizes match!');
  } else {
    console.log('\n❌ KEY SIZE MISMATCH!');
    console.log(`   Public: ${pubDetails.modulusLength} bits`);
    console.log(`   Private: ${privDetails.modulusLength} bits`);
    process.exit(1);
  }
} catch (e) {
  console.error('Error parsing keys:', e.message);
  process.exit(1);
}
