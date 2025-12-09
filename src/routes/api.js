/**
 * ╔════════════════════════════════════════════════════════════════════════╗
 * ║                        ROUTES API E2E CORRECTES                        ║
 * ╚════════════════════════════════════════════════════════════════════════╝
 * 
 * API Structure:
 * 
 * ENTREPRISE (LOCALEMENT - PAS D'ENDPOINT):
 * ├─ Générer ses clés (Node.js CLI ou autre)
 * └─ Garder clé privée SECRET (jamais partager)
 * 
 * BACKEND:
 * ├─ GET    /api/keys/check/:name     Vérifier sa clé publique existe
 * ├─ GET    /api/keys/:name/public    Charger clé publique pour chiffrer
 * ├─ POST   /api/encrypt              Chiffrer un message
 * ├─ POST   /api/decrypt              Déchiffrer localement (démo)
 * └─ GET    /api/health               Vérifier le serveur
 * 
 * ⚠️  IMPORTANT EN PRODUCTION:
 * - L'entreprise génère ses clés LOCALEMENT (jamais demander au backend)
 * - Seule la clé PUBLIQUE est envoyée au backend
 * - La clé PRIVÉE ne quitte JAMAIS l'entreprise
 */

import express from 'express';
import {
  checkEnterprisePublicKey,
  getEnterprisePublicKeyContent,
  generateEnterpriseKeys
} from '../controllers/keyController.js';
import { encryptMessage } from '../controllers/encryptController.js';
import { decryptMessage } from '../controllers/decryptController.js';

const router = express.Router();

// =====================================================
// 🔑 ENDPOINTS DE GESTION DES CLÉS
// =====================================================

// Vérifier que la clé publique d'une enterprise existe
// GET /api/keys/check/:enterpriseName
router.get('/keys/check/:enterpriseName', checkEnterprisePublicKey);

// DEMO: Générer une paire de clés pour une enterprise (local demo only)
// POST /api/keys/generate
router.post('/keys/generate', generateEnterpriseKeys);

// Backend: Récupérer la clé publique d'une enterprise (pour chiffrer)
// GET /api/keys/:enterpriseName/public
router.get('/keys/:enterpriseName/public', getEnterprisePublicKeyContent);

// =====================================================
// 🔐 ENDPOINTS DE CHIFFREMENT
// =====================================================

// Backend: Chiffrer un message POUR une enterprise
// POST /api/encrypt
// Body: { "enterpriseName": "...", "message": "..." }
router.post('/encrypt', encryptMessage);

// =====================================================
// 🔓 ENDPOINTS DE DÉCHIFFREMENT
// =====================================================

// Enterprise: Déchiffrer un message (appel local en prod!)
// POST /api/decrypt
// Body: { "enterpriseName": "...", "password": "...", "encryptedMessage": "..." }
router.post('/decrypt', decryptMessage);

// =====================================================
// 🏥 ENDPOINT DE SANTÉ
// =====================================================

// Vérifier que le serveur fonctionne
// GET /api/health
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'API E2E opérationnelle 🚀',
    timestamp: new Date().toISOString(),
    architecture: {
      description: 'End-to-End Encryption - Enterprise Generates Keys Locally',
      backend: '✅ Stocke uniquement les clés PUBLIQUES',
      enterprise: '✅ Génère et protège sa clé PRIVÉE LOCALEMENT',
      guarantee: '✅ Backend NE PEUT JAMAIS déchiffrer les messages'
    },
    endpoints: {
      keys: {
        checkPublicKeyExists: 'GET /api/keys/check/:enterpriseName',
        getPublicKeyContent: 'GET /api/keys/:enterpriseName/public'
      },
      messages: {
        encryptByBackend: 'POST /api/encrypt',
        decryptByEnterprise: 'POST /api/decrypt (démo - jamais en production)'
      },
      health: 'GET /api/health'
    },
    securityNote: {
      importantPoint_1: '❌ Enterprise NE doit PAS demander au backend de générer ses clés',
      importantPoint_2: '✅ Enterprise génère ses clés LOCALEMENT',
      importantPoint_3: '✅ Enterprise partage SEULEMENT sa clé publique au backend (via HTTPS)',
      importantPoint_4: '🔒 Clé privée JAMAIS partagée avec le backend'
    }
  });
});

export default router;
