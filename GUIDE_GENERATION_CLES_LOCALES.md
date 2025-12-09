# 🔐 Guide: Générer les clés E2E LOCALEMENT (Bonne pratique)

## ❌ Ce qu'on NE DOIT PAS faire

```
Backend génère les clés → ❌ DANGEREUX
  ├─ Clé privée stockée chez backend → RISQUE DE VOL
  ├─ Backend peut déchiffrer tout → Pas du E2E
  └─ Sécurité compromise
```

## ✅ Ce qu'on DOIT faire

```
Enterprise génère les clés LOCALEMENT → ✅ CORRECT
  ├─ Clé privée JAMAIS partagée → SÉCURISÉ
  ├─ Backend a seulement clé publique → Du VRAI E2E
  └─ Sécurité garantie
```

---

## 🚀 Étape 1: L'Enterprise génère ses clés LOCALEMENT

### Option A: Utiliser Node.js CLI (Recommandé)

L'enterprise crée un fichier `generate-keys.js` **LOCALEMENT SUR SON SERVEUR**:

```javascript
// generate-keys.js (à exécuter sur le serveur de l'enterprise)

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const enterpriseName = process.argv[2] || 'MyEnterprise';
const password = process.argv[3] || 'my_secure_password';

// Créer le dossier des clés
const keysDir = path.join(process.cwd(), 'keys', 'enterprise');
if (!fs.existsSync(keysDir)) {
  fs.mkdirSync(keysDir, { recursive: true });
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

// Sauvegarder les clés
const publicKeyPath = path.join(keysDir, 'public.pem');
const privateKeyPath = path.join(keysDir, 'private.pem');

fs.writeFileSync(publicKeyPath, publicKey);
fs.writeFileSync(privateKeyPath, privateKey);

console.log(`\n✅ Clés générées avec succès!`);
console.log(`📁 Dossier: ${keysDir}`);
console.log(`🔓 Clé publique: ${publicKeyPath}`);
console.log(`🔒 Clé privée: ${privateKeyPath}`);
console.log(`\n⚠️  IMPORTANT:`);
console.log(`  1. Clé privée (private.pem) → GARDER SECRET (jamais partager)`);
console.log(`  2. Clé publique (public.pem) → Envoyer au backend via HTTPS`);
console.log(`  3. Mot de passe: "${password}" → Garder pour déchiffrer`);
```

**Exécuter:**
```bash
node generate-keys.js MyEnterprise my_secure_password
```

### Option B: Utiliser OpenSSL (Alternative)

L'enterprise peut aussi générer avec OpenSSL:

```bash
# Générer la clé privée (chiffrée)
openssl genrsa -aes256 -out private.pem -passout pass:my_password 4096

# Extraire la clé publique
openssl rsa -in private.pem -passin pass:my_password -pubout -out public.pem
```

---

## 🔐 Étape 2: Enterprise partage SEULEMENT la clé publique

### ✅ Copier la clé publique:

```bash
cat keys/enterprise/public.pem
```

**Le contenu ressemble à:**
```
-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA0Zn3L...
... (beaucoup de lignes)
-----END PUBLIC KEY-----
```

### 📤 Envoyer au backend (HTTPS obligatoire!):

L'enterprise envoie via un formulaire HTTPS ou API:

```bash
curl -X POST https://backend.example.com/api/keys/upload \
  -H "Content-Type: application/json" \
  -d '{
    "enterpriseName": "MyEnterprise",
    "publicKey": "-----BEGIN PUBLIC KEY-----\nMIICIj...\n-----END PUBLIC KEY-----"
  }'
```

**⚠️ JAMAIS la clé privée!**

---

## 🔑 Étape 3: Backend reçoit la clé publique

Backend stocke la clé publique dans `keys/enterprises/MyEnterprise/public.pem`

```
keys/enterprises/
└── MyEnterprise/
    └── public.pem  ← Reçue du client via HTTPS
```

---

## 🔄 Flux Complet de Chiffrement E2E

```
┌─────────────────────────────────────┐
│   ENTREPRISE (Serveur Local)        │
├─────────────────────────────────────┤
│                                     │
│ 🔑 Génère sa paire RSA:            │
│   ├─ private.pem (GARDER SECRET)   │
│   └─ public.pem                    │
│                                     │
│ 📤 Envoie SEULEMENT public.pem     │
│    au backend via HTTPS             │
│                                     │
└──────────────┬──────────────────────┘
               │ (HTTPS)
               ↓
┌─────────────────────────────────────┐
│   BACKEND (Mon Serveur)             │
├─────────────────────────────────────┤
│                                     │
│ 📁 Stocke:                          │
│   keys/enterprises/MyEnterprise/    │
│   └── public.pem  ✅              │
│                                     │
│ 🔐 Chiffre les messages:            │
│   message.encrypted =               │
│   RSA.encrypt(public.pem, msg)     │
│                                     │
│ 📤 Envoie message chiffré           │
│                                     │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│   ENTREPRISE (Récupère message)     │
├─────────────────────────────────────┤
│                                     │
│ 🔓 Déchiffre LOCALEMENT:           │
│   message =                         │
│   RSA.decrypt(private.pem, msg)    │
│                                     │
│ ✅ Seule l'enterprise peut lire!   │
│ ❌ Backend NE PEUT PAS lire!       │
│                                     │
└─────────────────────────────────────┘
```

---

## 📋 Checklist Sécurité

- [ ] ✅ Enterprise génère les clés LOCALEMENT (pas demander au backend)
- [ ] ✅ Clé privée JAMAIS partagée (reste chez l'enterprise)
- [ ] ✅ Clé publique partagée via HTTPS (pas HTTP)
- [ ] ✅ Backend stocke SEULEMENT la clé publique
- [ ] ✅ Backend chiffre avec la clé publique
- [ ] ✅ Backend NE PEUT PAS déchiffrer (pas de clé privée)
- [ ] ✅ Enterprise déchiffre LOCALEMENT avec clé privée

---

## 🚨 Endpoints du Backend

### ✅ Endpoint ACTIF: Vérifier la clé publique

```bash
GET /api/keys/check/MyEnterprise
```

Réponse:
```json
{
  "success": true,
  "enterpriseName": "MyEnterprise",
  "exists": true,
  "message": "✅ Clé publique trouvée"
}
```

### ✅ Endpoint ACTIF: Charger la clé publique

```bash
GET /api/keys/MyEnterprise/public
```

Réponse:
```json
{
  "success": true,
  "enterpriseName": "MyEnterprise",
  "publicKeyContent": "-----BEGIN PUBLIC KEY-----\n...",
  "message": "Clé publique chargée (utilisée pour chiffrer)"
}
```

### ❌ Endpoint SUPPRIMÉ: Générer les clés

```
POST /api/keys/generate  ← N'EXISTE PLUS! ❌
```

**Pourquoi?** Parce que c'est DANGEREUX pour l'E2E!

---

## 📚 Résumé

| Aspect | Avant (DANGEREUX) | Après (CORRECT) |
|--------|------------------|-----------------|
| **Qui génère les clés?** | Backend ❌ | Enterprise ✅ |
| **Où est la clé privée?** | Backend ❌ | Enterprise ✅ |
| **Le backend peut déchiffrer?** | OUI ❌ | NON ✅ |
| **Type de chiffrement** | Faux E2E ❌ | Vrai E2E ✅ |
| **Sécurité** | Compromise ❌ | Garantie ✅ |

---

## 🎯 Prochaines Étapes

1. **Enterprise:** Générer les clés localement
2. **Enterprise:** Envoyer la clé publique au backend via HTTPS
3. **Backend:** Peut maintenant chiffrer les messages
4. **Enterprise:** Reçoit et déchiffre localement

C'est du VRAI E2E! 🎉
