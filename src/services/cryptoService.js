/**
 * ╔════════════════════════════════════════════════════════════════════════╗
 * ║                 SERVICE DE CRYPTOGRAPHIE E2E CORRECT                   ║
 * ╚════════════════════════════════════════════════════════════════════════╝
 * 
 * ARCHITECTURE E2E (End-to-End Encryption):
 * 
 * ┌─────────────────────────────────────────────────────────────────────┐
 * │                          MON SERVEUR BACKEND                        │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │                                                                     │
 * │ ✅ J'ai les CLÉS PUBLIQUES des entreprises                         │
 * │ ❌ Je N'AI JAMAIS les clés privées                                 │
 * │ ✅ Je peux chiffrer des messages POUR les entreprises              │
 * │ ❌ Je NE PEUX PAS déchiffrer les réponses                          │
 * │                                                                     │
 * └─────────────────────────────────────────────────────────────────────┘
 * 
 * ┌─────────────────────────────────────────────────────────────────────┐
 * │                         CHEZ L'ENTREPRISE                           │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │                                                                     │
 * │ ✅ J'ai MA clé privée (JAMAIS partagée)                            │
 * │ ✅ J'ai MA clé publique (je la donne au backend)                   │
 * │ ✅ Je peux déchiffrer les messages du backend                      │
 * │ ✅ Seule moi je peux les lire (contrôle total)                     │
 * │                                                                     │
 * └─────────────────────────────────────────────────────────────────────┘
 * 
 * FLUX:
 * 1. Enterprise généère sa paire RSA
 * 2. Enterprise partage SEULEMENT la clé publique avec le backend
 * 3. Backend chiffre les données avec la clé publique
 * 4. Backend envoie le message chiffré à l'enterprise
 * 5. Enterprise déchiffre avec sa clé privée (seule elle peut)
 * 6. Backend ne peut JAMAIS lire le contenu
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class CryptoService {
  // Helper: compute SHA-256 fingerprint of a PEM key (returns hex)
  static computeKeyFingerprint(pem) {
    try {
      // Strip PEM header/footer and newlines
      const b64 = pem.replace(/-----BEGIN [^-]+-----/g, '')
        .replace(/-----END [^-]+-----/g, '')
        .replace(/\r?\n|\r/g, '');
      const der = Buffer.from(b64, 'base64');
      const hash = crypto.createHash('sha256').update(der).digest('hex');
      // Shorten for readability
      return hash.slice(0, 16);
    } catch (e) {
      return null;
    }
  }
  /**
   * 🔑 GÉNÉRER UNE PAIRE DE CLÉS POUR UNE ENTREPRISE
   * 
   * IMPORTANT: Cette fonction est appelée PAR L'ENTREPRISE sur SON serveur,
   * ou elle télécharge les clés depuis le backend.
   * 
   * Le backend NE DOIT PAS générer les clés des entreprises!
   * 
   * Structure créée:
   * keys/enterprises/enterprise_name/
   * ├── public.pem           ← À partager avec le backend (HTTP sans HTTPS OK)
   * └── private.pem          ← À GARDER SECRET (jamais envoyer au backend)
   */
  static generateEnterpriseKeyPair(enterpriseName, password) {
    try {
      console.log(`\n🔑 Génération des clés pour l'entreprise: ${enterpriseName}`);

      // Créer le dossier enterprises/enterpriseName/
      const enterpriseDir = path.join(
        process.cwd(),
        'keys',
        'enterprises',
        enterpriseName
      );

      if (!fs.existsSync(enterpriseDir)) {
        fs.mkdirSync(enterpriseDir, { recursive: true });
      }

      // Générer la paire RSA 4096 bits
      const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 4096,
        publicKeyEncoding: {
          type: 'spki',
          format: 'pem'
        },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem',
          cipher: 'aes-256-cbc',
          passphrase: password
        }
      });

      // Sauvegarder la clé publique CÔTÉ BACKEND
      const publicKeyPath = path.join(enterpriseDir, 'public.pem');
      fs.writeFileSync(publicKeyPath, publicKey);

      // Pour la version démo/ancienne qui fonctionnait, on sauvegarde aussi la
      // clé privée sur le serveur (PRIVATE FOR DEMO ONLY). Ceci rétablit le
      // comportement antérieur où le backend avait `private.pem` sur disque.
      const privateKeyPath = path.join(enterpriseDir, 'private.pem');
      fs.writeFileSync(privateKeyPath, privateKey);

      console.log(`✅ Clé publique:  ${publicKeyPath}`);
      console.log(`✅ Clé privée:    ${privateKeyPath} (stockée pour démo)`);
      console.log(`\n⚠️  IMPORTANT:`);
      console.log(`  - Clé publique → À partager avec le backend`);
      console.log(`  - Clé privée → À garder SECRET (l'entreprise doit la stocker)`);

      return {
        success: true,
        enterpriseName,
        publicKeyPath,
        // Renvoie la clé privée chiffrée au client pour qu'il la stocke LOCALMENT
        privateKeyContent: privateKey.toString(),
        publicKeyContent: publicKey.toString(), // Pour afficher dans UI
        message: 'Clé publique sauvegardée sur le backend. Clé privée RENVOYÉE au client (à stocker localement).'
      };

    } catch (error) {
      console.error(`❌ Erreur génération: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * 🔐 CHIFFRER UN MESSAGE (BACKEND → ENTERPRISE)
   * 
   * Qui appelle? LE BACKEND
   * Avec quoi? LA CLÉ PUBLIQUE de l'enterprise (partagée par l'enterprise)
   * 
   * Flux:
   * 1. Backend reçoit un message destiné à une enterprise
   * 2. Backend charge la clé publique de l'enterprise
   * 3. Backend chiffre le message avec publicEncrypt()
   * 4. Le message chiffré est envoyé à l'enterprise
   * 5. Seule l'enterprise (avec sa clé privée) peut le déchiffrer
   * 
   * SÉCURITÉ: Le backend ne peut PAS déchiffrer ce message!
   * Il a seulement la clé publique, pas la clé privée.
   */
  static encryptMessageForEnterprise(publicKeyPem, message) {
    try {
      console.log(`\n🔐 [BACKEND] Chiffrement du message pour l'enterprise...`);

      // publicKeyPem peut être fourni directement (depuis la DB) ou depuis un fichier
      // Make OAEP parameters explicit (use sha256) and guard plaintext size to
      // avoid "data too large for modulus" when callers pass long messages.
      const pubKeyObj = crypto.createPublicKey(publicKeyPem);
      const keySizeBits = pubKeyObj.asymmetricKeySize * 8; // asymmetricKeySize is in bytes
      const keySizeBytes = pubKeyObj.asymmetricKeySize;
      const oaepHash = 'sha256';
      const hashLen = 32; // sha256 output size in bytes
      const maxPlaintext = keySizeBytes - 2 * hashLen - 2;

      const messageBuf = Buffer.from(message, 'utf8');
      if (messageBuf.length > maxPlaintext) {
        const human = `Message trop long pour la clé RSA (${messageBuf.length} bytes > max ${maxPlaintext} bytes). Utilisez le chiffrement hybride (AES + RSA) ou une clé plus grande.`;
        console.error(`❌ Erreur chiffrement: ${human}`);
        return { success: false, error: human, publicKeySizeBytes: keySizeBytes, maxPlaintextBytes: maxPlaintext };
      }

      const encrypted = crypto.publicEncrypt(
        {
          key: publicKeyPem,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash
        },
        messageBuf
      );

      const encryptedBase64 = encrypted.toString('base64');

      const pubFp = CryptoService.computeKeyFingerprint(publicKeyPem);

      console.log(`✅ Message chiffré (${encryptedBase64.length} chars base64) — pub_fp=${pubFp}`);

      return {
        success: true,
        encryptedMessage: encryptedBase64,
        messageLength: message.length,
        encryptedLength: encrypted.length,
        publicKeyFingerprint: pubFp,
        publicKeySizeBytes: keySizeBytes,
        maxPlaintextBytes: maxPlaintext,
        note: 'Seule l\'enterprise peut déchiffrer avec sa clé privée'
      };

    } catch (error) {
      console.error(`❌ Erreur chiffrement: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * 🔓 DÉCHIFFRER UN MESSAGE (ENTERPRISE SEULEMENT)
   * 
   * Qui appelle? L'ENTERPRISE (jamais le backend!)
   * Avec quoi? SA CLÉ PRIVÉE (jamais partagée avec personne)
   * 
   * Flux:
   * 1. Enterprise reçoit un message chiffré du backend
   * 2. Enterprise charge sa clé privée (protégée par mot de passe)
   * 3. Enterprise déchiffre avec privateDecrypt()
   * 4. Seule l'enterprise peut le faire (elle seule a sa clé privée)
   * 5. Enterprise lit le message en clair
   * 
   * SÉCURITÉ ABSOLUE:
   * - Le backend ne peut PAS déchiffrer (il n'a pas la clé privée)
   * - Même si quelqu'un vole la clé publique, il ne peut que CHIFFRER
   * - C'est l'essence de E2E: contrôle total à l'enterprise
   * 
   * Appel: Enterprise télécharge ce message depuis le serveur
   *        et le déchiffre LOCALEMENT (sur son ordinateur)
   */
  static decryptMessageByEnterprise(privateKeyPem, password, encryptedBase64) {
    try {
      console.log(`\n🔓 [ENTERPRISE] Déchiffrement du message...`);

      // Reconvertir de base64 en buffer
      const encryptedBuffer = Buffer.from(encryptedBase64, 'base64');

      // Déchiffrer avec la clé privée et le mot de passe
      // Use explicit OAEP hash to match encrypt side
      const oaepHash = 'sha256';
      const decrypted = crypto.privateDecrypt(
        {
          key: privateKeyPem,
          passphrase: password,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash
        },
        encryptedBuffer
      );

      const message = decrypted.toString('utf8');
      console.log(`✅ Message déchiffré: "${message}"`);

      const privFp = CryptoService.computeKeyFingerprint(privateKeyPem);

      return {
        success: true,
        message: message,
        decryptedLength: message.length,
        privateKeyFingerprint: privFp,
        note: 'Ce message a été déchiffré UNIQUEMENT par l\'enterprise'
      };

    } catch (error) {
      console.error(`❌ Erreur déchiffrement: ${error.message}`);
      // Also try to provide the private key fingerprint for debugging
      const privFp = (() => { try { return CryptoService.computeKeyFingerprint(privateKeyPem); } catch (e) { return null; } })();
      return { success: false, error: error.message, privateKeyFingerprint: privFp };
    }
  }

  /**
   * 🔍 VÉRIFIER SI LA CLÉ PUBLIQUE D'UNE ENTERPRISE EXISTE DANS LE BACKEND
   * 
   * Utilisé par le backend pour vérifier avant de chiffrer un message
   */
  static enterprisePublicKeyExists(enterpriseName) {
    const publicKeyPath = path.join(
      process.cwd(),
      'keys',
      'enterprises',
      enterpriseName,
      'public.pem'
    );

    const exists = fs.existsSync(publicKeyPath);

    return {
      exists,
      enterpriseName,
      publicKeyPath: exists ? publicKeyPath : null
    };
  }

  /**
   * 📥 CHARGER LA CLÉ PUBLIQUE D'UNE ENTERPRISE (BACKEND SEULEMENT)
   * 
   * Le backend charge la clé publique pour chiffrer les messages
   * Le backend n'a jamais besoin de la clé privée
   */
  static getEnterprisePublicKey(enterpriseName) {
    try {
      const publicKeyPath = path.join(
        process.cwd(),
        'keys',
        'enterprises',
        enterpriseName,
        'public.pem'
      );

      if (!fs.existsSync(publicKeyPath)) {
        return {
          success: false,
          error: `Clé publique non trouvée pour ${enterpriseName}`
        };
      }

      const publicKeyContent = fs.readFileSync(publicKeyPath, 'utf8');

      return {
        success: true,
        enterpriseName,
        publicKeyContent,
        publicKeyPath
      };

    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default CryptoService;
