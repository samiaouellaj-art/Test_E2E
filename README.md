# Mini-Projet : Comprendre le Chiffrement End-to-End (E2E) avec Python

## 📚 Objectif

Ce projet démontre le chiffrement **asymétrique (RSA)** utilisé pour le chiffrement End-to-End (E2E).
Tu vas apprendre :
- Comment générer des paires de clés cryptographiques
- Comment chiffrer un message avec une clé publique
- Comment déchiffrer un message avec une clé privée
- Pourquoi le backend ne peut pas lire les messages privés

## 🚀 Démarrage rapide

### 1. Installer les dépendances
```bash
pip install -r requirements.txt
```

### 2. Générer les clés (une seule fois)
```bash
python generate_keys.py
```
Cela crée un dossier `keys/TestCompany/` avec :
- `private.pem` : Clé privée (SECRET, jamais partager!)
- `public.pem` : Clé publique (peut être partagée)

### 3. Exécuter le test complet
```bash
python test_e2e_flow.py
```

## 📖 Structure du projet

- **generate_keys.py** : Génère les paires de clés RSA
- **backend_simulator.py** : Simule le backend qui chiffre les messages
- **company_simulator.py** : Simule l'entreprise qui déchiffre les messages
- **test_e2e_flow.py** : Démontre le flux E2E complet

## 🔐 Concepts clés

### Chiffrement Asymétrique (RSA)
- **Clé publique** : Utilisée pour chiffrer (peut être partagée)
- **Clé privée** : Utilisée pour déchiffrer (doit rester secrète)
- **Garantie** : Seul le propriétaire de la clé privée peut déchiffrer

### Flux E2E dans Smart Service
1. **Entreprise** génère sa paire de clés
2. **Entreprise** partage sa clé publique avec le backend
3. **Backend** chiffre les messages destinés à l'entreprise avec sa clé publique
4. **Entreprise** reçoit les messages chiffrés
5. **Entreprise** déchiffre avec sa clé privée (seule elle peut le faire)
6. **Backend** ne peut JAMAIS lire le message sans la clé privée

## 💡 Points importants

⚠️ **La clé privée doit JAMAIS être partagée avec le backend**
✅ **La clé publique peut être envoyée par HTTP sans sécuriser la connexion**
✅ **Les messages chiffrés sont lisibles seulement par celui qui a la clé privée**

## 🛠️ Dépannage sur Windows

Si tu as des erreurs d'import, assure-toi que :
1. Python 3.6+ est installé
2. Tu as exécuté `pip install -r requirements.txt`
3. Tu es dans le bon dossier (`Test_E2E`)

## 📝 Prochaines étapes (apprentissage avancé)

- Ajouter des signatures numériques pour vérifier l'intégrité
- Implémenter une combinaison de chiffrement symétrique + asymétrique (hybride)
- Ajouter un horodatage aux messages chiffrés
- Implémenter une révocation de clé
