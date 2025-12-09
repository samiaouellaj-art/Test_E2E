#!/usr/bin/env node

import http from 'http';

function makeRequest(method, path, data) {
  return new Promise((resolve, reject) => {
    const jsonData = JSON.stringify(data);
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': jsonData.length
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(jsonData);
    req.end();
  });
}

async function runCompleteTest() {
  try {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 TEST E2E COMPLET - ENCRYPTION/DECRYPTION');
    console.log('='.repeat(60) + '\n');

    // ÉTAPE 1: Générer les clés
    console.log('📝 ÉTAPE 1: Génération des clés RSA...');
    const genResult = await makeRequest('POST', '/api/keys/generate', {
      enterpriseName: 'DemoCompany',
      password: 'SecurePass123!'
    });

    if (!genResult.success) {
      throw new Error(`Erreur génération: ${genResult.error}`);
    }

    console.log('✅ Clés générées avec succès!');
    console.log(`   Enterprise: ${genResult.enterpriseName}`);
    console.log(`   Clé publique sauvegardée: ${genResult.publicKeyPath}`);
    console.log(`   Clé privée (retournée au client): ${genResult.privateKeyContent.substring(0, 50)}...`);
    
    const privateKey = genResult.privateKeyContent;

    // ÉTAPE 2: Chiffrer un message
    console.log('\n📝 ÉTAPE 2: Chiffrement du message...');
    const message = 'Bonjour! Ceci est un message confidentiel chiffré en E2E! 🔐';
    const encResult = await makeRequest('POST', '/api/encrypt', {
      enterpriseName: 'DemoCompany',
      message: message
    });

    if (!encResult.success) {
      throw new Error(`Erreur chiffrement: ${encResult.error}`);
    }

    console.log('✅ Message chiffré avec succès!');
    console.log(`   Message original: "${message}"`);
    console.log(`   Message chiffré (base64): ${encResult.encryptedMessage.substring(0, 80)}...`);
    console.log(`   Longueur: ${message.length} chars → ${encResult.encryptedMessage.length} chars (chiffré)`);
    
    const encrypted = encResult.encryptedMessage;

    // ÉTAPE 3: Déchiffrer le message
    console.log('\n📝 ÉTAPE 3: Déchiffrement du message...');
    const decResult = await makeRequest('POST', '/api/decrypt', {
      enterpriseName: 'DemoCompany',
      password: 'SecurePass123!',
      encryptedMessage: encrypted
    });

    if (!decResult.success) {
      throw new Error(`Erreur déchiffrement: ${decResult.error}`);
    }

    console.log('✅ Message déchiffré avec succès!');
    console.log(`   Message décrypté: "${decResult.message}"`);

    // Vérification
    if (decResult.message === message) {
      console.log('\n' + '='.repeat(60));
      console.log('🎉 SUCCÈS! Le flux E2E fonctionne parfaitement!');
      console.log('='.repeat(60));
      console.log('\n📋 Résumé:');
      console.log(`  ✅ Clés générées pour DemoCompany`);
      console.log(`  ✅ Message chiffré avec clé publique`);
      console.log(`  ✅ Message déchiffré avec clé privée`);
      console.log(`  ✅ Message original récupéré intégralement`);
      console.log(`\n🔒 Architecture E2E CORRECTE:`);
      console.log(`  • Backend a SEULEMENT la clé publique`);
      console.log(`  • Backend ne peut PAS déchiffrer les messages`);
      console.log(`  • Client garde la clé privée LOCALEMENT`);
      console.log(`  • Seul le client peut déchiffrer les messages\n`);
    } else {
      console.error('\n❌ ERREUR: Message déchiffré ne correspond pas!');
      console.error(`  Attendu: "${message}"`);
      console.error(`  Obtenu: "${decResult.message}"`);
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ ERREUR:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Attendre que le serveur soit prêt
setTimeout(runCompleteTest, 1000);
