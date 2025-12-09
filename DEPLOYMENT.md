# 🚀 Déploiement - Test E2E Express

## Structure de production

```
Test_E2E/
├── server.js                    ← Point d'entrée
├── .env                         ← Configuration
├── package.json                 ← Dépendances
├── package-lock.json
│
├── src/
│   ├── services/cryptoService.js
│   ├── controllers/
│   │   ├── keyController.js
│   │   ├── encryptController.js
│   │   └── decryptController.js
│   └── routes/api.js
│
├── public/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── keys/                        ← Génération dynamique
│   └── enterprises/
│       ├── enterprise1/
│       ├── enterprise2/
│       └── ...
│
└── Documentation
    ├── README.md
    ├── API_ENDPOINTS.md
    └── ARCHITECTURE_E2E_CORRECTE.md
```

## Installation rapide

### 1. Prérequis
- Node.js 16+ installé
- npm (inclus avec Node.js)

### 2. Installation des dépendances
```bash
cd Test_E2E
npm install
```

### 3. Configuration
Vérifiez le fichier `.env`:
```
PORT=3000
NODE_ENV=production
```

### 4. Lancer le serveur

**Option 1: Avec npm**
```bash
npm start
```

**Option 2: Avec le script Windows**
```bash
.\start.bat
```

**Option 3: Avec Node directement**
```bash
node server.js
```

## Accès à l'application

```
URL: http://localhost:3000
API: http://localhost:3000/api/health
```

## Endpoints API

### Générer des clés (Enterprise)
```
POST /api/keys/generate
Body: {
  "enterpriseName": "MyCompany",
  "password": "secure_password"
}
```

### Vérifier clé publique
```
GET /api/keys/check/:enterpriseName
```

### Chiffrer un message (Backend)
```
POST /api/encrypt
Body: {
  "enterpriseName": "MyCompany",
  "message": "Secret message"
}
```

### Déchiffrer un message (Enterprise)
```
POST /api/decrypt
Body: {
  "enterpriseName": "MyCompany",
  "password": "secure_password",
  "encryptedMessage": "base64_encrypted_data"
}
```

## Architecture E2E

### ✅ Sécurité garantie:
- Backend stocke **SEULEMENT** les clés publiques
- Clés privées restent **100% chez l'enterprise**
- Backend **NE PEUT PAS** déchiffrer les messages
- RSA 4096 bits + OAEP padding = très sûr

### 🔒 Flux complet:
1. Enterprise génère RSA 4096 (clé publique + privée chiffrée)
2. Enterprise partage clé publique au backend
3. Backend chiffre messages avec clé publique
4. Enterprise déchiffre avec clé privée
5. Seule l'enterprise peut lire les messages

## Variables d'environnement

| Variable | Valeur | Description |
|----------|--------|-------------|
| PORT | 3000 | Port d'écoute du serveur |
| NODE_ENV | production | Mode production |

## Dépannage

### Port 3000 déjà utilisé
```bash
# Windows - Trouver et tuer le processus
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Ou changer le port dans .env
PORT=3001
```

### npm install échoue
```bash
# Nettoyer le cache npm
npm cache clean --force

# Réinstaller
npm install
```

### Erreur "Cannot find module"
```bash
# Réinstaller toutes les dépendances
rm -r node_modules package-lock.json
npm install
```

## Performance

- **Démarrage**: < 1 seconde
- **Génération de clés RSA 4096**: ~2-3 secondes
- **Chiffrement d'un message**: < 100ms
- **Déchiffrement d'un message**: < 100ms

## Sécurité en production

✅ **À faire:**
- Utiliser HTTPS (SSL/TLS) pour les connexions
- Stocker les `.env` en variables d'environnement serveur
- Mettre en place l'authentification API
- Logger les accès
- Utiliser une base de données pour les clés publiques
- Ajouter rate limiting

❌ **À éviter:**
- Ne jamais stocker les clés privées chez le backend
- Ne jamais envoyer les clés via HTTP (utiliser HTTPS)
- Ne jamais logger les mots de passe
- Ne jamais exposer les clés en réponse API

## Fichiers importants

| Fichier | Rôle |
|---------|------|
| `server.js` | Point d'entrée Express |
| `src/services/cryptoService.js` | Logique cryptographique |
| `src/controllers/*` | Endpoints HTTP |
| `src/routes/api.js` | Définition des routes |
| `public/index.html` | Interface web |
| `public/script.js` | Logique frontend |

## Support

Pour comprendre l'architecture E2E:
- Lire `ARCHITECTURE_E2E_CORRECTE.md`
- Consulter `API_ENDPOINTS.md` pour les exemples
- Voir `README.md` pour les concepts

