const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Servir les fichiers statiques de la React app
app.use(express.static(path.join(__dirname, 'public')));

let db;

// Initialiser la base de données
function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(
      path.join(__dirname, 'database', 'sqdc.db'),
      (err) => {
        if (err) {
          console.error('❌ Erreur de connexion:', err);
          reject(err);
        } else {
          console.log('✅ Base de données connectée');
          resolve();
        }
      }
    );
  });
}

// Routes API

// Obtenir les catégories
app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows || []);
  });
});

// Obtenir les KPI
app.get('/api/kpis', (req, res) => {
  db.all('SELECT * FROM kpis', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows || []);
  });
});

// Obtenir les mesures pour un KPI
app.get('/api/measurements/:kpiId', (req, res) => {
  try {
    const { kpiId } = req.params;
    const days = parseInt(req.query.days || 30);
    
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);
    
    let query = 'SELECT * FROM measurements WHERE kpi_id = ?';
    const params = [kpiId];
    
    if (days > 0) {
      query += ' AND measurement_date >= ?';
      params.push(fromDate.toISOString());
    }
    
    query += ' ORDER BY measurement_date ASC';
    
    db.all(query, params, (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows || []);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir la dernière mesure pour un KPI
app.get('/api/latest/:kpiId', (req, res) => {
  try {
    const { kpiId } = req.params;
    
    db.get(
      'SELECT * FROM measurements WHERE kpi_id = ? ORDER BY measurement_date DESC LIMIT 1',
      [kpiId],
      (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json(row || {});
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir les statistiques pour un KPI
app.get('/api/stats/:kpiId', (req, res) => {
  try {
    const { kpiId } = req.params;
    const days = parseInt(req.query.days || 30);
    
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);
    
    let query = `SELECT 
      COUNT(*) as count,
      AVG(value) as avg,
      MIN(value) as min,
      MAX(value) as max
    FROM measurements 
    WHERE kpi_id = ?`;
    const params = [kpiId];
    
    if (days > 0) {
      query += ' AND measurement_date >= ?';
      params.push(fromDate.toISOString());
    }
    
    db.get(query, params, (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(row || {});
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Servir l'app React sur toutes les autres routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Démarrer le serveur
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Serveur SQDC démarré sur http://localhost:${PORT}`);
    console.log(`📊 API disponible sur http://localhost:${PORT}/api`);
  });
}).catch(err => {
  console.error('❌ Erreur lors de l\'initialisation:', err);
  process.exit(1);
});
