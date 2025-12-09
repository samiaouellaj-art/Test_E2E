# 🔌 ENDPOINTS API - Test E2E Express

## 📋 Structure

Cette API implémente une **architecture E2E correcte** où:
- ✅ L'enterprise génère ses clés LOCALEMENT
- ✅ L'enterprise partage SEULEMENT la clé publique
- ❌ Le backend ne génère PAS les clés
- ❌ Le backend n'a JAMAIS la clé privée

## Format: Method | URL | Description

### ✅ Health Check
```
GET | /api/health | Vérifie que l'API fonctionne
```

**Requête:**
```bash
curl http://localhost:3000/api/health
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "message": "API E2E est opérationnelle! 🚀",
  "endpoints": {
    "checkKeys": "GET /api/keys/check/:enterpriseName",
    "getPublicKey": "GET /api/keys/:enterpriseName/public",
    "encrypt": "POST /api/encrypt",
    "decrypt": "POST /api/decrypt"
  }
}
```

---

## 🔑 GESTION DES CLÉS

### ❌ SUPPRIMÉ: Générer une paire RSA

**Ancien endpoint:**
```
POST | /api/keys/generate  ← N'EXISTE PLUS!
```

**Pourquoi?** C'est DANGEREUX pour une architecture E2E!

**Solution:** L'enterprise génère les clés LOCALEMENT
→ Voir le fichier `GUIDE_GENERATION_CLES_LOCALES.md`

---

### 1️⃣ Vérifier si la clé publique existe
```
GET | /api/keys/check/:enterpriseName | Vérifie qu'une clé publique est présente
```

**Requête:**
```bash
curl http://localhost:3000/api/keys/check/TestCompany
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "enterpriseName": "TestCompany",
  "exists": true,
  "message": "✅ Clé publique trouvée pour TestCompany"
}
```

---

### 2️⃣ Charger la clé publique (pour le backend)
```
GET | /api/keys/:enterpriseName/public | Récupère la clé publique pour chiffrer
```

**Requête:**
```bash
curl http://localhost:3000/api/keys/TestCompany/public
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "enterpriseName": "TestCompany",
  "publicKeyContent": "-----BEGIN PUBLIC KEY-----\nMIICIjANBgkq...",
  "publicKeyPath": "keys/enterprises/TestCompany/public.pem",
  "message": "Clé publique chargée (utilisée pour chiffrer les messages)"
}
```

---

## ✉️ CHIFFREMENT / DÉCHIFFREMENT

### 3️⃣ Chiffrer un message
```
POST | /api/encrypt | Le backend chiffre un message pour l'enterprise
```

**Requête:**
```bash
curl -X POST http://localhost:3000/api/encrypt \
  -H "Content-Type: application/json" \
  -d '{
    "enterpriseName": "TestCompany",
    "message": "Ceci est un message secret"
  }'
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "enterpriseName": "TestCompany",
  "encryptedMessage": "base64_encoded_encrypted_data...",
  "securityNote": "Ce message est chiffré avec la clé publique de l'enterprise",
  "warning": "Seule l'enterprise (avec sa clé privée) peut le déchiffrer",
  "message": "✅ Message chiffré avec succès"
}
```

---

### 4️⃣ Déchiffrer un message
```
POST | /api/decrypt | L'enterprise déchiffre un message (DÉMO avec clé privée)
```

**⚠️ ATTENTION EN PRODUCTION:**
- Cet endpoint est pour la DÉMO seulement
- En production, l'enterprise déchiffre LOCALEMENT (pas via API)
- Jamais envoyer la clé privée au backend!

**Requête:**
```bash
curl -X POST http://localhost:3000/api/decrypt \
  -H "Content-Type: application/json" \
  -d '{
    "enterpriseName": "TestCompany",
    "encryptedMessage": "base64_encoded_encrypted_data...",
    "password": "my_password_from_generation"
  }'
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "enterpriseName": "TestCompany",
  "decryptedMessage": "Ceci est un message secret",
  "securityWarning": "⚠️ EN PRODUCTION: Ne jamais déchiffrer via API",
  "message": "✅ Message déchiffré avec succès"
}
```

---

## 📚 Résumé des changements
  "success": true,
  "message": "Clés générées pour TestCompany",
  "companyName": "TestCompany",
  "privateKeyPath": "keys/TestCompany/private.pem",
  "publicKeyPath": "keys/TestCompany/public.pem",
  "info": "Gardez le mot de passe secrètement! Il est nécessaire pour déchiffrer."
}
```

**Validations:**
- ✅ companyName requis (non vide)
- ✅ password requis (min 6 caractères)

**Erreurs possibles:**
- ❌ 400: Champs manquants
- ❌ 500: Erreur lors de la génération

---

### 2️⃣ Vérifier le statut des clés
```
GET | /api/keys/status/:companyName | Vérifie si les clés existent
```

**Requête:**
```bash
curl http://localhost:3000/api/keys/status/TestCompany
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "exists": true,
  "companyName": "TestCompany",
  "message": "Clés trouvées pour TestCompany"
}
```

ou si les clés n'existent pas:

```json
{
  "success": false,
  "exists": false,
  "companyName": "TestCompany",
  "message": "Pas de clés pour TestCompany. Générez-les d'abord."
}
```

---

## 🔐 CHIFFREMENT / DÉCHIFFREMENT

### 3️⃣ Chiffrer un message
```
POST | /api/encrypt | Chiffre un message avec la clé publique
```

**Requête:**
```bash
curl -X POST http://localhost:3000/api/encrypt \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "TestCompany",
    "message": "Ceci est un message secret!"
  }'
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "companyName": "TestCompany",
  "originalMessage": "Ceci est un message secret!",
  "encryptedMessage": "XkJa3Fk9k2jsd9sdfjk+8skdjhSDFJHsdflSDf==",
  "encryptedLength": 512,
  "info": "Ce message ne peut être déchiffré que par celui qui possède la clé privée!"
}
```

**Validations:**
- ✅ companyName requis
- ✅ message requis (non vide)
- ✅ Les clés doivent exister pour cette entreprise

**Erreurs possibles:**
- ❌ 400: Champs manquants
- ❌ 404: Clés non trouvées
- ❌ 500: Erreur lors du chiffrement

**Notes:**
- Le message original est visible dans la réponse (à titre démonstratif)
- Le encryptedMessage est en base64
- Chaque message chiffré est différent (OAEP padding ajoute du hasard)

---

### 4️⃣ Déchiffrer un message
```
POST | /api/decrypt | Déchiffre un message avec la clé privée
```

**Requête:**
```bash
curl -X POST http://localhost:3000/api/decrypt \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "TestCompany",
    "password": "MySecurePassword123",
    "encryptedMessage": "XkJa3Fk9k2jsd9sdfjk+8skdjhSDFJHsdflSDf=="
  }'
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "companyName": "TestCompany",
  "decryptedMessage": "Ceci est un message secret!",
  "decryptedLength": 31,
  "info": "Message déchiffré avec succès! Seule la clé privée pouvait faire ça."
}
```

**Validations:**
- ✅ companyName requis
- ✅ password requis (doit être le bon!)
- ✅ encryptedMessage requis
- ✅ Les clés doivent exister pour cette entreprise

**Erreurs possibles:**
- ❌ 400: Champs manquants
- ❌ 404: Clés non trouvées
- ❌ 500: Erreur lors du déchiffrement (mauvais mot de passe?)

**Notes:**
- Le mot de passe doit être exact (sensible à la casse)
- Si le mot de passe est faux, le déchiffrement échouera
- Le message chiffré ne doit pas être modifié

---

## 🎬 FLUX COMPLET EXEMPLE

### Étape 1: Générer les clés
```bash
curl -X POST http://localhost:3000/api/keys/generate \
  -H "Content-Type: application/json" \
  -d '{"companyName":"MyCompany","password":"secret123"}'
```

Réponse: Clés créées dans `keys/MyCompany/`

---

### Étape 2: Chiffrer un message
```bash
curl -X POST http://localhost:3000/api/encrypt \
  -H "Content-Type: application/json" \
  -d '{"companyName":"MyCompany","message":"Hello World"}'
```

Réponse: `encryptedMessage: "base64_data..."`

Copier le `encryptedMessage`

---

### Étape 3: Déchiffrer le message
```bash
curl -X POST http://localhost:3000/api/decrypt \
  -H "Content-Type: application/json" \
  -d '{
    "companyName":"MyCompany",
    "password":"secret123",
    "encryptedMessage":"base64_data..."
  }'
```

Réponse: `decryptedMessage: "Hello World"` ✅

---

## 📊 CODES DE RÉPONSE

| Code | Signification |
|------|---------------|
| 200  | OK - Requête réussie |
| 201  | Created - Ressource créée |
| 400  | Bad Request - Données invalides |
| 404  | Not Found - Ressource non trouvée |
| 500  | Server Error - Erreur serveur |

---

## 🔒 SÉCURITÉ

### À faire ✅
- ✅ Utilisez HTTPS en production (pas HTTP)
- ✅ Validez tous les inputs
- ✅ Protégez les endpoints avec authentification
- ✅ Loggez les accès
- ✅ Utilisez des mots de passe forts
- ✅ Stockez les clés en lieu sûr

### À éviter ❌
- ❌ N'exposez jamais la clé privée
- ❌ N'envoyez jamais le mot de passe par HTTP
- ❌ Ne trustez pas le client (validez côté serveur)
- ❌ Ne stockez pas les clés en clair
- ❌ Ne mélangez pas les clés de différentes entreprises

---

## 🧪 TESTER AVEC POSTMAN

1. **Importer les endpoints**
   - Créer une nouvelle collection "Test E2E"
   
2. **POST /api/keys/generate**
   - Aller à: `http://localhost:3000/api/keys/generate`
   - Méthode: POST
   - Body (raw JSON):
   ```json
   {
     "companyName": "TestCompany",
     "password": "test_password"
   }
   ```

3. **POST /api/encrypt**
   - Aller à: `http://localhost:3000/api/encrypt`
   - Méthode: POST
   - Body (raw JSON):
   ```json
   {
     "companyName": "TestCompany",
     "message": "Bonjour"
   }
   ```

4. **POST /api/decrypt**
   - Aller à: `http://localhost:3000/api/decrypt`
   - Méthode: POST
   - Body (raw JSON, remplacer XXX par le message chiffré):
   ```json
   {
     "companyName": "TestCompany",
     "password": "test_password",
     "encryptedMessage": "XXX"
   }
   ```

---

## 📝 NOTES

- Tous les messages chiffrés sont en base64
- La clé privée est stockée chiffrée avec AES-256
- Les clés sont stockées dans le dossier `keys/`
- Chaque entreprise a son propre dossier de clés
- Le message original est visible dans la réponse (démo seulement)

---

**Créé avec ❤️ pour tester le chiffrement E2E avec Express.js**
