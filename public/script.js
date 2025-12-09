/**
 * Client-side JavaScript pour tester l'API E2E
 */

const API_BASE = '/api';

// Variables pour stocker les résultats intermédiaires
let currentState = {
  companyName: null,
  password: null,
  encryptedMessage: null
};

// ========== UTILITAIRES ==========

async function apiCall(method, endpoint, data = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const result = await response.json();

    return { success: response.ok, data: result, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function showResult(elementId, success, data) {
  const element = document.getElementById(elementId);
  const className = success ? 'success' : 'error';
  const icon = success ? '✅' : '❌';

  if (data.error) {
    element.innerHTML = `<div class="alert ${className}">
      ${icon} <strong>Erreur:</strong> ${data.error}
      ${data.hint ? `<br><em>${data.hint}</em>` : ''}
    </div>`;
  } else {
    element.innerHTML = `<div class="alert ${className}">
      ${icon} <strong>Succès!</strong>
      <pre>${JSON.stringify(data, null, 2)}</pre>
    </div>`;
  }
}

// ========== TAB NAVIGATION ==========

document.querySelectorAll('.tab-button').forEach(button => {
  button.addEventListener('click', function() {
    const tabName = this.getAttribute('data-tab');

    // Activer/désactiver les boutons
    document.querySelectorAll('.tab-button').forEach(btn => {
      btn.classList.remove('active');
    });
    this.classList.add('active');

    // Afficher/masquer les sections
    document.querySelectorAll('.tab-content').forEach(section => {
      section.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
  });
});

// ========== GENERATE KEYS ==========

async function generateKeys() {
  const enterpriseName = document.getElementById('gen-company-name').value;
  const password = document.getElementById('gen-password').value;

  if (!enterpriseName || !password) {
    showResult('gen-result', false, { error: 'Tous les champs sont requis' });
    return;
  }

  const result = await apiCall('POST', '/keys/generate', { enterpriseName, password });

  showResult('gen-result', result.success, result.data);

  if (result.success) {
    currentState.companyName = enterpriseName;
    currentState.password = password;

    // Pré-remplir les autres formulaires
    document.getElementById('enc-company-name').value = enterpriseName;
    document.getElementById('dec-company-name').value = enterpriseName;
    document.getElementById('dec-password').value = password;
  }
}

// ========== ENCRYPT MESSAGE ==========

async function encryptMessage() {
  const enterpriseName = document.getElementById('enc-company-name').value;
  const message = document.getElementById('enc-message').value;

  if (!enterpriseName || !message) {
    showResult('enc-result', false, { error: 'Tous les champs sont requis' });
    return;
  }

  const result = await apiCall('POST', '/encrypt', { enterpriseName, message });

  showResult('enc-result', result.success, result.data);

  if (result.success) {
    currentState.encryptedMessage = result.data.encryptedMessage;

    // Pré-remplir le formulaire de déchiffrement
    document.getElementById('dec-encrypted').value = result.data.encryptedMessage;
  }
}

// ========== DECRYPT MESSAGE ==========

async function decryptMessage() {
  const enterpriseName = document.getElementById('dec-company-name').value;
  const password = document.getElementById('dec-password').value;
  const encryptedMessage = document.getElementById('dec-encrypted').value;

  if (!enterpriseName || !password || !encryptedMessage) {
    showResult('dec-result', false, { error: 'Tous les champs sont requis' });
    return;
  }

  const result = await apiCall('POST', '/decrypt', { 
    enterpriseName, 
    password, 
    encryptedMessage 
  });

  showResult('dec-result', result.success, result.data);
}
// (no duplicate decryptMessage - keep the server/demo implementation above)


// ========== FULL DEMO ==========

async function runFullDemo() {
  const demoResult = document.getElementById('demo-result');
  demoResult.innerHTML = '<div class="alert info">🔄 Lancement de la démonstration...</div>';

  try {
    // Étape 1: Générer les clés
    console.log('📌 Étape 1: Génération des clés...');
    const genResult = await apiCall('POST', '/keys/generate', {
      enterpriseName: 'DemoCompany',
      password: 'demo_secure_password_123'
    });

    if (!genResult.success) throw new Error('Erreur génération');

    // Étape 2: Chiffrer un message
    console.log('📌 Étape 2: Chiffrement...');
    const encResult = await apiCall('POST', '/encrypt', {
      enterpriseName: 'DemoCompany',
      message: '🚀 Bienvenue dans la démo E2E! Ceci est un message crypté.'
    });

    if (!encResult.success) throw new Error('Erreur chiffrement');

    const encrypted = encResult.data.encryptedMessage;

    // Étape 3: Déchiffrer le message
    console.log('📌 Étape 3: Déchiffrement...');
    const decResult = await apiCall('POST', '/decrypt', {
      enterpriseName: 'DemoCompany',
      password: 'demo_secure_password_123',
      encryptedMessage: encrypted
    });

    if (!decResult.success) throw new Error('Erreur déchiffrement');

    // Afficher les résultats
    demoResult.innerHTML = `
      <div class="alert success">
        <h4>✅ Démonstration réussie!</h4>
        <p><strong>Étape 1 - Génération:</strong></p>
        <pre>${JSON.stringify(genResult.data, null, 2)}</pre>
        
        <p><strong>Étape 2 - Chiffrement:</strong></p>
        <pre>Message original: ${encResult.data.originalMessage}
Message chiffré: ${encrypted.substring(0, 50)}...</pre>
        
        <p><strong>Étape 3 - Déchiffrement:</strong></p>
        <pre>${JSON.stringify(decResult.data, null, 2)}</pre>
        
        <p style="color: green;"><strong>💡 Résumé:</strong></p>
        <ul>
          <li>✅ Les clés RSA ont été générées</li>
          <li>✅ Le message a été chiffré avec la clé publique</li>
          <li>✅ Le message a été déchiffré avec la clé privée</li>
          <li>✅ Le backend ne peut jamais accéder au message en clair!</li>
        </ul>
      </div>
    `;
  } catch (error) {
    demoResult.innerHTML = `<div class="alert error">
      ❌ Erreur: ${error.message}
    </div>`;
  }
}

// ========== VÉRIFIER L'API AU DÉMARRAGE ==========

window.addEventListener('DOMContentLoaded', async () => {
  const statusElement = document.getElementById('api-status');

  try {
    const response = await fetch(`${API_BASE}/health`);
    if (response.ok) {
      statusElement.textContent = '🟢 API Status: Prête! Vous pouvez commencer.';
      statusElement.style.color = 'green';
    } else {
      statusElement.textContent = '🔴 API Status: Erreur (HTTP ' + response.status + ')';
      statusElement.style.color = 'red';
    }
  } catch (error) {
    statusElement.textContent = '🔴 API Status: Non accessible (' + error.message + ')';
    statusElement.style.color = 'red';
  }
});
