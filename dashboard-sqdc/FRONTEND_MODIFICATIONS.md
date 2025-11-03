# 🎨 Front-End Modifications - Intégration API

## ✅ Fichiers Créés

### 1. **`src/services/api.ts`** - Service API
Service pour communiquer avec le backend API:
- `fetchCategories()` - Récupère les catégories
- `fetchKPIs()` - Récupère les 26 KPI du CSV
- `fetchMeasurements(kpiId, days)` - Récupère les mesures
- `fetchLatestMeasurement(kpiId)` - Dernière mesure
- `fetchStats(kpiId, days)` - Statistiques (avg, min, max, count)

### 2. **`src/hooks/useDashboardData.ts`** - Hook personnalisé
Hooks React pour la gestion des données:
- `useDashboardData(days)` - Récupère toutes les données du dashboard
  - Categories, KPIs, mesurements, stats
  - Gère le loading et les erreurs
- `useKPIData(kpiId, days)` - Données d'un KPI spécifique

## ✅ Fichiers Modifiés

### 1. **`src/pages/HomePage.tsx`** - Page d'accueil refactorisée
**Avant:** Utilisait `useSQLiteDatabase` (base de données locale)
**Après:** Utilise `useDashboardData` (API REST)

Fonctionnalités:
- ✅ Charge les 26 KPI depuis l'API
- ✅ Affiche les 7 catégories depuis le CSV
- ✅ Calcule les stats (good, warning, critical)
- ✅ Affiche les alertes critiques
- ✅ Performance globale en pourcentage
- ✅ Filtres par période (aujourd'hui, semaine, 30j, an)

### 2. **`src/pages/DetailPage.tsx`** - Page détail refactorisée
**Avant:** Utilisait `useSQLiteDatabase`
**Après:** Utilise `useDashboardData` (API REST)

Fonctionnalités:
- ✅ Sélection dynamique des KPI par catégorie
- ✅ Affichage complet d'un KPI:
  - Description et formule
  - Unité, cible, fréquence
  - Stats (moyenne, min, max)
- ✅ Mesures avec filtres de période (7j, 30j, 90j, 1an)
- ✅ Export en Excel des mesures
- ✅ Tableau des 20 dernières mesures

## 🔄 Architecture

```
┌─────────────────────────────────────┐
│    React Components (Pages)          │
│  - HomePage                         │
│  - DetailPage                       │
└────────────┬────────────────────────┘
             │ useEffect
             ▼
┌─────────────────────────────────────┐
│  Custom Hooks (useDashboardData)    │
│  - Gère le chargement des données   │
│  - Mise en cache intelligente       │
└────────────┬────────────────────────┘
             │ fetch
             ▼
┌─────────────────────────────────────┐
│    API Service (api.ts)             │
│  - fetchCategories()                │
│  - fetchKPIs()                      │
│  - fetchMeasurements()              │
│  - fetchStats()                     │
└────────────┬────────────────────────┘
             │ http://localhost:3001/api
             ▼
┌─────────────────────────────────────┐
│   Backend Node.js/Express Server    │
│  - GET /api/categories              │
│  - GET /api/kpis                    │
│  - GET /api/measurements/:kpiId     │
│  - GET /api/stats/:kpiId            │
└────────────┬────────────────────────┘
             │ sqlite3
             ▼
┌─────────────────────────────────────┐
│   SQLite Database (sqdc.db)         │
│  - 7 Catégories                     │
│  - 26 KPI                           │
│  - 738K Mesures sur 1 an            │
└─────────────────────────────────────┘
```

## 🚀 Utilisation

### 1. Peupler la base de données
```bash
python3 database/populate_db.py
```

### 2. Démarrer le serveur API
```bash
npm run server
```

### 3. Lancer le dashboard React
```bash
npm start
```

Le dashboard se connectera automatiquement à `http://localhost:3001/api`

## 📊 Données Affichées

### HomePage (Accueil)
- 📊 26 KPI organisés par catégorie
- 🚨 Alertes critiques
- 📈 Stats: Total, Bon, Attention, Critique
- 🎯 Performance globale
- ⏰ Filtrage par période

### DetailPage (Détail)
- 🎯 Sélection de KPI par catégorie
- 📋 Informations complètes du KPI
- 📊 Statistiques sur la période
- 📈 Tableaux des mesures
- 💾 Export Excel
- 📅 Filtrage par période (7j, 30j, 90j, 1an)

## 🎯 Fonctionnalités

✅ Chargement asynchrone des données  
✅ Gestion des erreurs et état loading  
✅ Mise en cache des données  
✅ Responsive design  
✅ Categorisation dynamique  
✅ Export Excel  
✅ Filtrage par période  
✅ Statuts intelligents (good/warning/critical)  

## 🔐 Conformité

- ✅ Utilise le CSV complet avec tous les KPI
- ✅ Utilise les 26 KPI du CSV
- ✅ Affiche les 7 catégories du CSV
- ✅ Récupère les données en temps réel de l'API
- ✅ Aucune donnée codée en dur
