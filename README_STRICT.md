# Test_E2E — Strict End-to-End Encryption (E2E)

This project demonstrates a strict End-to-End Encryption flow. In Strict E2E mode the backend:

- stores ONLY public keys (`keys/enterprises/<Name>/public.pem`)
- encrypts messages for enterprises using their public key
- DOES NOT store or accept private keys
- DOES NOT offer a `/api/decrypt` endpoint

The repository contains helper scripts in `scripts/backup/` for local testing only. Do not enable demo endpoints in production.

Quick start (strict E2E):

1. Generate a keypair locally (on the enterprise machine). Example (Node):

   ```cmd
   cd C:\Users\samia\Desktop\Test_E2E
   node scripts\generate_testcompany_keys.cjs
   ```

   This writes `keys/enterprises/TestCompany/public.pem` and `private.pem` locally.

2. Copy the `public.pem` to the backend under `keys/enterprises/<EnterpriseName>/public.pem`.

3. Start the server (backend):

   ```cmd
   cd C:\Users\samia\Desktop\Test_E2E
   npm install
   npm start
   ```

4. Encrypt a message (backend) via the API:

   ```cmd
   curl -X POST http://localhost:3000/api/encrypt -H "Content-Type: application/json" -d "{ \"enterpriseName\": \"TestCompany\", \"message\": \"Hello E2E\" }"
   ```

   The API returns a base64 encrypted message.

5. Decrypt the message on the enterprise side (LOCAL) using the private key. Example Node script (local):

   ```js
   // local_decrypt.js
   const crypto = require('crypto');
   const fs = require('fs');
   const priv = fs.readFileSync('keys/enterprises/TestCompany/private.pem', 'utf8');
   const password = 'test_password';
   const encryptedBase64 = '<paste encrypted message here>';
   const decrypted = crypto.privateDecrypt({ key: priv, passphrase: password, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING }, Buffer.from(encryptedBase64, 'base64'));
   console.log(decrypted.toString('utf8'));
   ```

Security notes:

- Do NOT enable demo key generation endpoint in production. The code requires `ALLOW_KEY_GEN=true` to enable it.
- The private key must remain on the enterprise machine only.

If you want me to remove the demo scripts entirely or add example decryption scripts for enterprises, tell me and I'll add them.
