/**
 * ╔════════════════════════════════════════════════════════════════════════╗
 * ║                  CONTROLLER: Gestion des clés E2E                      ║
 * ╚════════════════════════════════════════════════════════════════════════╝
 * 
 * IMPORTANT: Architecture E2E Correcte
 * 
 * Dans un vrai système E2E:
 * - ❌ Le backend N'a PAS d'endpoint pour générer les clés
 * - ✅ L'enterprise génère ses propres clés LOCALEMENT
 * - ✅ L'enterprise partage SEULEMENT sa clé publique au backend (via HTTPS)
 * - ✅ Le backend JAMAIS ne voit la clé privée
 * 
 * Les endpoints ci-dessous permettent au backend de:
 * 1. Vérifier qu'une clé publique existe
 * 2. Charger la clé publique pour chiffrer les messages
 */

import CryptoService from '../services/cryptoService.js';

/**
 * 🔑 GÉNÉRER UNE PAIRE DE CLÉS POUR UNE ENTERPRISE (DÉMO LOCALE)
 * Endpoint: POST /api/keys/generate
 * Body: { enterpriseName, password }
 * NOTE: En production, l'entreprise doit générer ses clés LOCALEMENT.
 */
export const generateEnterpriseKeys = (req, res) => {
  const { enterpriseName, password } = req.body;


  if (!enterpriseName || !password) {
    return res.status(400).json({ success: false, error: 'enterpriseName et password sont requis' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, error: 'Le mot de passe doit faire au moins 6 caractères' });
  }

  const result = CryptoService.generateEnterpriseKeyPair(enterpriseName, password);

  if (result.success) {
    return res.status(201).json({ success: true, ...result });
  }

  return res.status(500).json({ success: false, error: result.error });
};


/**
 * 🔍 VÉRIFIER QU'UNE ENTERPRISE A UNE CLÉ PUBLIQUE
 * 
 * Endpoint: GET /api/keys/check/:enterpriseName
 */
export const checkEnterprisePublicKey = (req, res) => {
  const { enterpriseName } = req.params;

  if (!enterpriseName) {
    return res.status(400).json({
      success: false,
      error: 'enterpriseName est requis'
    });
  }

  const result = CryptoService.enterprisePublicKeyExists(enterpriseName);

  res.json({
    success: result.exists,
    enterpriseName: result.enterpriseName,
    exists: result.exists,
    message: result.exists
      ? `✅ Clé publique trouvée pour ${enterpriseName}`
      : `❌ Pas de clé publique pour ${enterpriseName}`
  });
};

/**
 * 📥 RÉCUPÉRER LA CLÉ PUBLIQUE D'UNE ENTERPRISE (pour le backend)
 * 
 * Endpoint: GET /api/keys/:enterpriseName/public
 * 
 * Le backend utilise ce endpoint pour récupérer la clé publique
 * et l'utiliser pour chiffrer les messages
 */
export const getEnterprisePublicKeyContent = (req, res) => {
  const { enterpriseName } = req.params;

  if (!enterpriseName) {
    return res.status(400).json({
      success: false,
      error: 'enterpriseName est requis'
    });
  }

  const result = CryptoService.getEnterprisePublicKey(enterpriseName);

  if (result.success) {
    res.json({
      success: true,
      enterpriseName: result.enterpriseName,
      publicKeyContent: result.publicKeyContent,
      publicKeyPath: result.publicKeyPath,
      message: 'Clé publique chargée (utilisée pour chiffrer les messages)'
    });
  } else {
    res.status(404).json({
      success: false,
      error: result.error
    });
  }
};
