## 📊 Dashboard SQDC - Utilisation du CSV

### ✅ Modifications Effectuées

#### 1️⃣ **Script de Population de la Base de Données** (`database/populate_db.py`)
Le script a été complètement refondu pour utiliser le fichier CSV:

- ✅ **Lecture du CSV**: Charge les 26 KPIs directement du fichier `csv`
- ✅ **7 Catégories Dynamiques**: Les catégories sont créées automatiquement depuis le CSV
  - COÛT 💰
  - DÉLAIS / LIVRAISON ⏱️
  - MAINTENANCE 🔧
  - OPTIMISATION ⚙️
  - PRÉDICTION 🔮
  - QUALITÉ 🎯
  - SÉCURITÉ 🛡️

- ✅ **Valeurs Cibles Intelligentes**: Les targets sont déterminées intelligemment basées sur le type de KPI
- ✅ **Fréquences Mappées**: Les fréquences du CSV sont converties vers les fréquences de mesure
  - "Temps réel" → `per_10min`
  - "Hebdomadaire" → `weekly`
  - "Mensuel" → `daily`
  - etc.

#### 2️⃣ **Base de Données Peuplée**
```
✅ 7 Catégories
✅ 26 KPI avec leurs formules et descriptions
✅ ~738K mesures générées sur 1 an
```

#### 3️⃣ **Service API** (`src/services/api.ts`)
Nouveau service pour récupérer les données depuis la base de données:
- Récupérer les catégories
- Récupérer tous les KPI
- Récupérer les mesures pour une période donnée
- Récupérer les statistiques (avg, min, max, count)

### 🚀 Utilisation

#### Étape 1: Peupler la Base de Données
```bash
cd /home/paul/PFEE/dashboard-sqdc
python3 database/populate_db.py
```

Résultat:
```
📖 Chargement des KPIs depuis le CSV...
🔄 Création du schéma...
🔄 Génération des mesures sur 1 an...
✅ Base de données remplie avec succès!
📊 737811 mesures créées
🎯 26 KPI configurés
📁 Fichier: database/sqdc.db
```

#### Étape 2: Démarrer le Serveur
```bash
npm run server
```

Le serveur sera disponible sur `http://localhost:3001`

API disponible:
- `GET /api/categories` - Liste des catégories
- `GET /api/kpis` - Liste des KPI
- `GET /api/measurements/:kpiId?days=30` - Mesures pour un KPI
- `GET /api/latest/:kpiId` - Dernière mesure
- `GET /api/stats/:kpiId?days=30` - Statistiques

#### Étape 3: Lancer le Dashboard React (optionnel)
```bash
npm start
```

### 📊 Structure de la Base de Données

**Table `categories`**
```
id | name | emoji | description
```

**Table `kpis`**
```
id | category_id | name | unit | target | frequency | formula | description
```

**Table `measurements`**
```
id | kpi_id | measurement_date | value | status
```

### 🔧 Configuration

Le script utilise automatiquement:
- Chemin du CSV: `csv`
- Chemin de la DB: `database/sqdc.db`
- Période: 1 an (365 jours)

### 📈 Données Générées

Les mesures incluent:
- ✅ Valeurs réalistes autour de la cible
- ✅ Statuts (good, warning, critical)
- ✅ Variabilité réaliste selon le type de KPI
- ✅ Fréquences respectées selon le CSV

### 🎯 Prochaines Étapes

1. Mettre à jour le composant `HomePage.tsx` pour utiliser l'API au lieu des données codées en dur
2. Ajouter des filtres par période et catégorie
3. Afficher les détails de chaque KPI avec ses mesures récentes
4. Ajouter des graphiques avec les données réelles
