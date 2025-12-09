const http = require('http');

function makeRequest(method, path, data){
  return new Promise((resolve,reject)=>{
    const body = JSON.stringify(data);
    const opts = { hostname:'localhost', port:3000, path, method, headers: {'Content-Type':'application/json','Content-Length': Buffer.byteLength(body)} };
    const req = http.request(opts, res=>{
      let b=''; res.on('data', c=>b+=c); res.on('end', ()=>{
        try{ resolve(JSON.parse(b)); }catch(e){ reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body); req.end();
  });
}

(async ()=>{
  try{
    console.log('Encrypting...');
    const enc = await makeRequest('POST','/api/encrypt',{ enterpriseName:'TestCompany', message:'Hello E2E' });
    console.log('encrypt result', enc.success);
    if(!enc.success) { console.error(enc); process.exit(1); }
    const encrypted = enc.encryptedMessage || enc.data?.encryptedMessage || enc.data?.encryptedMessage;
    console.log('Encrypted length:', encrypted?.length);
    console.log('Public key fingerprint:', enc.publicKeyFingerprint);
    console.log('First 100 chars of encrypted:', encrypted?.substring(0, 100));
    console.log('Decrypting...');
    const dec = await makeRequest('POST','/api/decrypt',{ enterpriseName:'TestCompany', password:'test_password', encryptedMessage: encrypted });
    console.log('decrypt result:', JSON.stringify(dec, null, 2));
  }catch(e){ console.error('Error', e); process.exit(1);} 
})();
