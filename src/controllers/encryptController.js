/**
 * ╔════════════════════════════════════════════════════════════════════════╗
 * ║            CONTROLLER: Chiffrement (Backend → Enterprise)              ║
 * ╚════════════════════════════════════════════════════════════════════════╝
 * 
 * 🔐 LE BACKEND chiffre les messages POUR une enterprise
 * 
 * Flux:
 * 1. Backend reçoit un message destiné à une enterprise
 * 2. Backend charge la clé PUBLIQUE de l'enterprise
 * 3. Backend chiffre le message avec publicEncrypt()
 * 4. Message chiffré est envoyé à l'enterprise
 * 5. SEULE l'enterprise (avec sa clé privée) peut déchiffrer
 * 
 * ✅ Le backend peut faire cette opération
 * ❌ Le backend ne peut PAS lire le message après chiffrement
 */

import CryptoService from '../services/cryptoService.js';

export const encryptMessage = (req, res) => {
  const { enterpriseName, message } = req.body;

  // Validation
  if (!enterpriseName || !message) {
    return res.status(400).json({
      success: false,
      error: 'enterpriseName et message sont requis'
    });
  }

  if (message.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Le message ne peut pas être vide'
    });
  }

  // Vérifier que la clé publique existe
  const keyExists = CryptoService.enterprisePublicKeyExists(enterpriseName);
  if (!keyExists.exists) {
    return res.status(404).json({
      success: false,
      error: `Clé publique non trouvée pour ${enterpriseName}`
    });
  }

  // Récupérer la clé publique
  const keyResult = CryptoService.getEnterprisePublicKey(enterpriseName);
  if (!keyResult.success) {
    return res.status(500).json({
      success: false,
      error: keyResult.error
    });
  }

  // Chiffrer le message
  const encryptResult = CryptoService.encryptMessageForEnterprise(
    keyResult.publicKeyContent,
    message
  );

  if (encryptResult.success) {
    res.status(200).json({
      success: true,
      enterpriseName,
      originalMessage: message,
      encryptedMessage: encryptResult.encryptedMessage,
      messageLength: encryptResult.messageLength,
      encryptedLength: encryptResult.encryptedLength,
      publicKeyFingerprint: encryptResult.publicKeyFingerprint,
      note: '🔐 Ce message ne peut être déchiffré que par ' + enterpriseName,
      warning: '❌ Le backend ne peut PAS le relire (pas de clé privée)'
    });
  } else {
    res.status(500).json({
      success: false,
      error: encryptResult.error
    });
  }
};
