@echo off
REM Script de démarrage rapide pour Test_E2E Express

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║     🚀 Test E2E Encryption - Express.js           ║
echo ║                                                    ║
echo ║  Démarrage du serveur...                           ║
echo ╚════════════════════════════════════════════════════╝
echo.

REM Vérifier que npm est installé
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ ERREUR: npm n'est pas trouvé
    echo Installez Node.js depuis https://nodejs.org
    pause
    exit /b 1
)

REM Vérifier que package.json existe
if not exist "package.json" (
    echo ❌ ERREUR: package.json n'existe pas
    echo Assurez-vous d'être dans le dossier Test_E2E
    pause
    exit /b 1
)

REM Vérifier que node_modules existe, sinon installer
if not exist "node_modules" (
    echo ⏳ Installation des dépendances...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ ERREUR lors de l'installation des dépendances
        pause
        exit /b 1
    )
)

REM Démarrer le serveur
echo.
echo ✅ Démarrage du serveur...
echo.
call npm start
