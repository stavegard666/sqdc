#!/bin/bash
# 🚀 Script de démarrage du Dashboard SQDC

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║        🎉 DASHBOARD SQDC - INTÉGRATION CSV COMPLÈTE           ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Variables
PROJECT_DIR="/home/paul/PFEE/dashboard-sqdc"
DB_FILE="$PROJECT_DIR/database/sqdc.db"

echo "📍 Répertoire du projet: $PROJECT_DIR"
echo ""

# Vérifier si on est dans le bon répertoire
cd "$PROJECT_DIR" || exit 1

# ========== ÉTAPE 1: Peupler la Base de Données ==========
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ÉTAPE 1: Peupler la Base de Données"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📖 Chargement du CSV et création de la base de données..."
echo "Commande: python3 database/populate_db.py"
echo ""
python3 database/populate_db.py
echo ""

# Vérifier que la DB existe
if [ -f "$DB_FILE" ]; then
    echo "✅ Base de données créée avec succès: $DB_FILE"
    echo ""
else
    echo "❌ Erreur: Base de données non créée"
    exit 1
fi

# ========== ÉTAPE 2: Vérifier la Base de Données ==========
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ÉTAPE 2: Vérifier les données"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Nombre de catégories, KPI et mesures:"
sqlite3 "$DB_FILE" "SELECT 'Catégories: ' || COUNT(*) FROM categories; SELECT 'KPI: ' || COUNT(*) FROM kpis; SELECT 'Mesures: ' || COUNT(*) FROM measurements;"
echo ""

# ========== ÉTAPE 3: Démarrer le Serveur ==========
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ÉTAPE 3: Démarrer le Serveur API"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 Commande: npm run server"
echo ""
echo "Le serveur sera accessible sur: http://localhost:3001"
echo "API endpoints:"
echo "  - GET /api/categories"
echo "  - GET /api/kpis"
echo "  - GET /api/measurements/:kpiId?days=30"
echo "  - GET /api/stats/:kpiId?days=30"
echo ""
echo "⏳ Démarrage du serveur en arrière-plan..."
npm run server &
SERVER_PID=$!
echo "🔑 PID du serveur: $SERVER_PID"
echo ""
sleep 3

# ========== ÉTAPE 4: Tester l'API ==========
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ÉTAPE 4: Test des endpoints API"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test 1: Categories
echo "🔍 Test 1: GET /api/categories"
curl -s http://localhost:3001/api/categories | python3 -m json.tool | head -15
echo ""

# Test 2: KPIs
echo "🔍 Test 2: GET /api/kpis (premiers 3)"
curl -s http://localhost:3001/api/kpis | python3 -m json.tool | head -30
echo ""

# Test 3: Measurements
echo "🔍 Test 3: GET /api/measurements/1?days=30 (premiers 3)"
curl -s "http://localhost:3001/api/measurements/1?days=30" | python3 -m json.tool | head -30
echo ""

# Test 4: Stats
echo "🔍 Test 4: GET /api/stats/1?days=30"
curl -s "http://localhost:3001/api/stats/1?days=30" | python3 -m json.tool
echo ""

# ========== ÉTAPE 5: Démarrer React ==========
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ÉTAPE 5: Démarrer le Dashboard React"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 Commande: npm start"
echo ""
echo "Le dashboard sera accessible sur: http://localhost:3000"
echo ""
echo "✨ Le serveur API tourne en arrière-plan (PID: $SERVER_PID)"
echo "   Pour arrêter: kill $SERVER_PID"
echo ""
echo "🎬 Démarrage de React..."
echo ""

npm start

# ========== CLEANUP ==========
echo ""
echo "🧹 Arrêt du serveur API..."
kill $SERVER_PID
echo "✅ Serveur arrêté"
