/**
 * Serveur Express principal
 * 
 * Architecture:
 * - Express.js pour les routes HTTP
 * - CORS pour les requêtes depuis le frontend
 * - Body Parser pour parser le JSON
 * - Routes API pour les endpoints E2E
 * - Fichiers statiques (HTML/CSS/JS) depuis /public
 */

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import apiRoutes from './src/routes/api.js';

// Charger les variables d'environnement (.env)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ========== MIDDLEWARES ==========

// CORS: Autorise les requêtes depuis le frontend (localhost:3000)
app.use(cors({
  origin: '*', // En production: spécifier le domaine du frontend
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// Body Parser: Parser automatiquement le JSON
app.use(bodyParser.json());

// Servir les fichiers statiques (HTML/CSS/JS) depuis le dossier 'public'
app.use(express.static('public'));

// ========== ROUTES API ==========

app.use('/api', apiRoutes);

// Route racine: Servir index.html
app.get('/', (req, res) => {
  res.sendFile('./public/index.html', { root: process.cwd() });
});

// Route pour les erreurs 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route non trouvée',
    path: req.originalUrl,
    hint: 'Consultez GET /api/health pour voir les endpoints disponibles'
  });
});

// ========== DÉMARRAGE DU SERVEUR ==========

app.listen(PORT, () => {
  console.log('\n');
  console.log('╔════════════════════════════════════════╗');
  console.log('║  🚀 Serveur E2E Express démarré!      ║');
  console.log('╠════════════════════════════════════════╣');
  console.log(`║  Port: ${PORT}`.padEnd(41) + '║');
  console.log(`║  URL: http://localhost:${PORT}`.padEnd(41) + '║');
  console.log('║  API: http://localhost:' + PORT + '/api/health ║');
  console.log('╚════════════════════════════════════════╝\n');
});
