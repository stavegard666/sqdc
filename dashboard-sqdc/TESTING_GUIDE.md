# 🧪 Guide de Test Complet

## ✅ Vérifier que tout fonctionne

### Étape 1: Peupler la Base de Données
```bash
cd /home/paul/PFEE/dashboard-sqdc
python3 database/populate_db.py
```

**Résultat attendu:**
```
📖 Chargement des KPIs depuis le CSV...
🔄 Création du schéma...
🔄 Génération des mesures sur 1 an...
✅ Base de données remplie avec succès!
📊 737811 mesures créées
🎯 26 KPI configurés
📁 Fichier: database/sqdc.db
```

### Étape 2: Vérifier la Base de Données
```bash
sqlite3 database/sqdc.db ".mode column" ".headers on" \
  "SELECT COUNT(*) as categories FROM categories; \
   SELECT COUNT(*) as kpis FROM kpis; \
   SELECT COUNT(*) as measurements FROM measurements;"
```

**Résultat attendu:**
```
7
26
737811
```

### Étape 3: Démarrer le Serveur API
```bash
npm run server
```

**Résultat attendu:**
```
✅ Base de données connectée
🚀 Serveur SQDC démarré sur http://localhost:3001
📊 API disponible sur http://localhost:3001/api
```

### Étape 4: Tester les Endpoints API

#### Test 1: Catégories
```bash
curl -s http://localhost:3001/api/categories | python3 -m json.tool | head -20
```

#### Test 2: KPIs
```bash
curl -s http://localhost:3001/api/kpis | python3 -m json.tool | head -30
```

#### Test 3: Mesures pour un KPI
```bash
curl -s "http://localhost:3001/api/measurements/1?days=30" | python3 -m json.tool | head -20
```

#### Test 4: Statistiques
```bash
curl -s "http://localhost:3001/api/stats/1?days=30" | python3 -m json.tool
```

### Étape 5: Lancer le Dashboard React
```bash
npm start
```

**Résultat attendu:**
- Dashboard ouvre sur `http://localhost:3000`
- Les 7 catégories s'affichent
- Les KPIs du CSV se chargent
- Les mesures s'affichent
- Pas d'erreurs de connexion à l'API

## 📊 Tests Manuels du Dashboard

### HomePage (Accueil)
1. ✅ Vérifier que les 7 catégories s'affichent
2. ✅ Vérifier que les 26 KPI s'affichent (3-4 par catégorie)
3. ✅ Vérifier les statistiques (Total, Bon, Attention, Critique)
4. ✅ Vérifier la performance globale
5. ✅ Tester les filtres de période (Aujourd'hui, Semaine, 7j, 30j, An)
6. ✅ Vérifier les alertes critiques

### Page Détail (Qualité, Maintenance, etc.)
1. ✅ Vérifier que les KPIs de la catégorie s'affichent
2. ✅ Cliquer sur un KPI pour le sélectionner
3. ✅ Vérifier l'affichage:
   - Description
   - Formule
   - Unité, Cible, Fréquence
   - Stats (Moyenne, Min, Max)
   - Tableau des mesures
4. ✅ Tester les filtres de période (7j, 30j, 90j, 1an)
5. ✅ Exporter en Excel
6. ✅ Vérifier que l'Excel contient les bonnes données

## 🐛 Dépannage

### Problème: "Erreur lors de la récupération des données"
**Solution:** Vérifier que le serveur est lancé
```bash
npm run server
```

### Problème: "Impossible de se connecter à localhost:3001"
**Solution:** Vérifier que le port 3001 est libre
```bash
lsof -i :3001  # Voir ce qui utilise le port
```

### Problème: "Catégorie non trouvée"
**Solution:** Vérifier que les catégories existent dans la DB
```bash
sqlite3 database/sqdc.db "SELECT * FROM categories;"
```

### Problème: "Aucune mesure trouvée"
**Solution:** Vérifier que les mesures existent
```bash
sqlite3 database/sqdc.db "SELECT COUNT(*) FROM measurements WHERE kpi_id = 1;"
```

## 🎯 Liste de Vérification

- [ ] Base de données créée et peuplée
- [ ] 7 catégories dans la DB
- [ ] 26 KPI dans la DB
- [ ] ~738K mesures dans la DB
- [ ] Serveur API démarre correctement
- [ ] Endpoints API répondent correctement
- [ ] HomePage affiche les données
- [ ] DetailPage affiche les données
- [ ] Filtres de période fonctionnent
- [ ] Export Excel fonctionne
- [ ] Pas d'erreurs TypeScript/JavaScript

## 📈 Performance

- **Temps de chargement initial:** ~1-2 secondes
- **Mesures par KPI:** 28-30K mesures
- **Taille DB:** ~50MB
- **Temps de requête API:** <100ms

## 🔗 Ressources Utiles

- **Port serveur:** 3001
- **URL API:** http://localhost:3001/api
- **DB:** `/database/sqdc.db`
- **CSV:** `/csv`

## ✅ Validation Finale

Quand tout fonctionne correctement:
1. ✅ Homepage affiche toutes les catégories et KPIs
2. ✅ DetailPage affiche les KPIs avec détails
3. ✅ Les mesures se chargent correctement
4. ✅ L'export Excel fonctionne
5. ✅ Pas d'erreurs dans la console
6. ✅ Les filtres de période changent les données
7. ✅ Les statuts (good/warning/critical) s'affichent correctement
