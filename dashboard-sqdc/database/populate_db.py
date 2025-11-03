#!/usr/bin/env python3
import sqlite3
import random
from datetime import datetime, timedelta
import math
import csv

# Configuration de la base de données
DB_PATH = 'database/sqdc.db'
CSV_PATH = 'csv'

# Emojis par catégorie
CATEGORY_EMOJIS = {
    'MAINTENANCE': '🔧',
    'PRÉDICTION': '🔮',
    'DÉLAIS / LIVRAISON': '⏱️',
    'QUALITÉ': '🎯',
    'OPTIMISATION': '⚙️',
    'COÛT': '💰',
    'SÉCURITÉ': '🛡️'
}

# Fréquence de mesure mappée
FREQUENCY_MAPPING = {
    'Temps réel': 'per_10min',
    'Hebdomadaire': 'weekly',
    'Mensuel': 'daily',
    'Trimestriel': 'per_3days',
    'Statique': 'daily',
    'Journalier': 'daily'
}

def load_kpis_from_csv():
    """Charge les KPIs depuis le fichier CSV"""
    kpis = []
    categories_set = set()
    kpi_id = 1
    
    # Valeurs cibles par défaut basées sur le type de KPI
    TARGET_DEFAULTS = {
        'Taux': 95,
        'Efficacité': 80,
        'Temps': 100,
        'Coût': 1000,
        'Rendement': 85,
        'Défauts': 0.5,
        'OEE': 80,
        'TRS': 85,
        'Rebut': 1.5,
        'Retouche': 2.0,
        'Retours': 0.8,
        'Fréquence': 1.0,
        'Incidents': 8,
        'Conformité': 95,
        'MTBF': 400,
        'MTTR': 2.5,
        'Maintenance': 70,
        'Productivité': 8.0,
        'Cycle': 50,
        'Downtime': 1.5,
        'Changeover': 30,
        'Utilisation': 90,
        'Consommation': 100,
        'Variance': 0.5
    }
    
    with open(CSV_PATH, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            category = row['Catégorie']
            categories_set.add(category)
            
            kpi_name = row['KPI (Indicateur)']
            
            # Déterminer la valeur cible basée sur le nom du KPI
            target = 0
            for key, value in TARGET_DEFAULTS.items():
                if key in kpi_name:
                    target = value
                    break
            
            # Si pas de cible trouvée, utiliser une valeur par défaut
            if target == 0:
                if '%' in row['Unité']:
                    target = 90
                elif any(x in row['Unité'] for x in ['€', 'coût']):
                    target = 1000
                else:
                    target = 100
            
            frequency = FREQUENCY_MAPPING.get(row['Fréquence'], 'daily')
            
            kpis.append({
                'id': kpi_id,
                'category': category,
                'name': kpi_name,
                'unit': row['Unité'],
                'target': target,
                'frequency': frequency,
                'formula': row['Formule de Calcul'],
                'description': row['Objectif'],
                'priority': row['Priorité']
            })
            kpi_id += 1
    
    return kpis, list(categories_set)

# Créer les catégories dynamiquement
def create_categories_from_csv():
    """Crée la liste des catégories depuis le CSV"""
    _, categories_list = load_kpis_from_csv()
    categories = []
    for i, cat in enumerate(sorted(categories_list), 1):
        categories.append({
            'id': i,
            'name': cat,
            'emoji': CATEGORY_EMOJIS.get(cat, '📊'),
            'description': f'Indicateurs de {cat.lower()}'
        })
    return categories

# Charger les données du CSV
KPIS, _ = load_kpis_from_csv()
CATEGORIES = create_categories_from_csv()

# Créer un mapping catégorie -> id
CATEGORY_MAP = {cat['name']: cat['id'] for cat in CATEGORIES}

def get_frequency_minutes(frequency):
    """Retourne le nombre de minutes entre les mesures"""
    frequencies = {
        'per_10min': 10,
        'per_30min': 30,
        'hourly': 60,
        'daily': 1440,  # 24h
        'weekly': 10080,  # 7 jours
        'per_3days': 4320  # 3 jours
    }
    return frequencies.get(frequency, 1440)

def generate_value(kpi_name, target, variance_range=0.2):
    """Génère une valeur réaliste autour de la cible"""
    if target == 0:
        return 0
    
    variance = (random.random() - 0.5) * 2 * variance_range
    value = target * (1 + variance)
    
    # Ajouter du bruit réaliste pour certains KPI
    if any(x in kpi_name.lower() for x in ['taux', 'dpu', 'cycle', 'temps']):
        noise = (random.random() - 0.5) * 0.3 * target
        value += noise
    
    return max(0, round(value, 2))

def determine_status(kpi_name, value, target):
    """Détermine le statut (good, warning, critical)"""
    if target == 0:
        return 'good'
    
    tolerance = abs(target * 0.1)
    
    # KPI où plus bas est mieux (rebut, taux défauts, temps, incidents)
    if any(x in kpi_name.lower() for x in ['rebut', 'dpu', 'défaut', 'incident', 'downtime', 'rework', 'retour', 'coût']):
        if value > target + tolerance * 2:
            return 'critical'
        elif value > target + tolerance:
            return 'warning'
    else:
        # KPI où plus haut est mieux (rendement, taux, efficacité)
        if value < target - tolerance * 2:
            return 'critical'
        elif value < target - tolerance:
            return 'warning'
    
    return 'good'

def populate_database():
    """Remplit la base de données sur 1 an"""
    print("📖 Chargement des KPIs depuis le CSV...")
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Créer les tables d'abord
    print("🔄 Création du schéma...")
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          emoji TEXT,
          description TEXT
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS kpis (
          id INTEGER PRIMARY KEY,
          category_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          unit TEXT,
          target REAL,
          frequency TEXT,
          formula TEXT,
          description TEXT,
          FOREIGN KEY(category_id) REFERENCES categories(id)
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS measurements (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          kpi_id INTEGER NOT NULL,
          measurement_date DATETIME NOT NULL,
          value REAL NOT NULL,
          status TEXT,
          FOREIGN KEY(kpi_id) REFERENCES kpis(id)
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          kpi_id INTEGER NOT NULL,
          alert_type TEXT,
          severity TEXT,
          message TEXT,
          created_at DATETIME,
          FOREIGN KEY(kpi_id) REFERENCES kpis(id)
        )
    ''')
    
    # Supprimer les anciennes données
    cursor.execute('DELETE FROM measurements')
    cursor.execute('DELETE FROM alerts')
    cursor.execute('DELETE FROM kpis')
    cursor.execute('DELETE FROM categories')
    
    # Insérer les catégories
    for cat in CATEGORIES:
        cursor.execute(
            'INSERT INTO categories (id, name, emoji, description) VALUES (?, ?, ?, ?)',
            (cat['id'], cat['name'], cat['emoji'], cat['description'])
        )
    
    # Insérer les KPI avec les catégories du CSV
    for kpi in KPIS:
        category_id = CATEGORY_MAP.get(kpi['category'], 1)  # Default to 1 if not found
        cursor.execute(
            'INSERT INTO kpis (id, category_id, name, unit, target, frequency, formula, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            (kpi['id'], category_id, kpi['name'], kpi['unit'], kpi['target'], kpi['frequency'], kpi['formula'], kpi['description'])
        )
    
    # Générer les mesures sur 1 an
    end_date = datetime.now()
    start_date = end_date - timedelta(days=365)
    
    print("🔄 Génération des mesures sur 1 an...")
    measurements_count = 0
    
    for kpi in KPIS:
        kpi_id = kpi['id']
        kpi_name = kpi['name']
        target = kpi['target']
        frequency_minutes = get_frequency_minutes(kpi['frequency'])
        
        current_date = start_date
        while current_date <= end_date:
            value = generate_value(kpi_name, target)
            status = determine_status(kpi_name, value, target)
            
            cursor.execute(
                'INSERT INTO measurements (kpi_id, measurement_date, value, status) VALUES (?, ?, ?, ?)',
                (kpi_id, current_date.isoformat(), value, status)
            )
            measurements_count += 1
            
            current_date += timedelta(minutes=frequency_minutes)
    
    conn.commit()
    conn.close()
    
    print(f"✅ Base de données remplie avec succès!")
    print(f"📊 {measurements_count} mesures créées")
    print(f"🎯 {len(KPIS)} KPI configurés")
    print(f"📁 Fichier: {DB_PATH}")

if __name__ == '__main__':
    populate_database()
