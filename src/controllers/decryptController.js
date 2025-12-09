/**
 * ╔════════════════════════════════════════════════════════════════════════╗
 * ║           CONTROLLER: Déchiffrement (Enterprise SEULEMENT)             ║
 * ╚════════════════════════════════════════════════════════════════════════╝
 * 
 * 🔓 SEULE L'ENTERPRISE peut déchiffrer les messages
 * 
 * Flux:
 * 1. Enterprise reçoit un message chiffré depuis le backend
 * 2. Enterprise charge sa clé PRIVÉE (stockée localement)
 * 3. Enterprise entre son mot de passe (déverrouille la clé privée)
 * 4. Enterprise appelle ce endpoint pour déchiffrer
 * 5. Le message en clair est révélé
 * 
 * ✅ Seule l'enterprise peut faire cette opération
 * ❌ Le backend ne peut PAS déchiffrer (pas de clé privée)
 * 
 * SÉCURITÉ: 
 * - La clé privée ne doit JAMAIS être envoyée au serveur
 * - Dans un vrai système: Déchiffrer est fait LOCALEMENT chez l'enterprise
 * - Ce endpoint est juste pour la démo (en prod: déchiffrement local)
 */

import CryptoService from '../services/cryptoService.js';
import fs from 'fs';
import path from 'path';

export const decryptMessage = (req, res) => {
  const { enterpriseName, password, encryptedMessage } = req.body;

  // Validation
  if (!enterpriseName || !password || !encryptedMessage) {
    return res.status(400).json({
      success: false,
      error: 'enterpriseName, password et encryptedMessage sont requis'
    });
  }

  try {
    // Vérifier que la clé privée existe
    const privateKeyPath = path.join(
      process.cwd(),
      'keys',
      'enterprises',
      enterpriseName,
      'private.pem'
    );

    if (!fs.existsSync(privateKeyPath)) {
      return res.status(404).json({
        success: false,
        error: `Enterprise ${enterpriseName} non trouvée`
      });
    }

    // Charger la clé privée depuis le fichier
    // ⚠️ IMPORTANT: En production, l'enterprise ne doit JAMAIS uploader sa clé privée!
    //              Elle doit déchiffrer LOCALEMENT sur son ordinateur.
    const privateKeyContent = fs.readFileSync(privateKeyPath, 'utf8');

    // Déchiffrer
    const result = CryptoService.decryptMessageByEnterprise(
      privateKeyContent,
      password,
      encryptedMessage
    );

    if (result.success) {
      res.status(200).json({
        success: true,
        enterpriseName,
        decryptedMessage: result.message,
        decryptedLength: result.decryptedLength,
        privateKeyFingerprint: result.privateKeyFingerprint || null,
        note: '✅ Message déchiffré par ' + enterpriseName + ' seulement',
        security: ' Seule cette enterprise pouvait déchiffrer ce message'
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        hint: 'Vérifiez le mot de passe et que le message chiffré est valide',
        privateKeyFingerprint: result.privateKeyFingerprint || null
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
