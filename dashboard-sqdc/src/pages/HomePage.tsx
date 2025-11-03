import React, { useState, useMemo } from 'react';
import { KPICard } from '../components/KPICard';
import { useDashboardData } from '../hooks/useDashboardData';
import '../styles/HomePage.css';

const getCategoryColor = (categoryName: string): string => {
  const colors: { [key: string]: string } = {
    'SÉCURITÉ': '#ff6b6b',
    'QUALITÉ': '#4ecdc4',
    'DÉLAIS / LIVRAISON': '#ffd93d',
    'COÛTS': '#95e1d3',
    'MAINTENANCE': '#f38181',
    'COÛT': '#ffd93d',
    'OPTIMISATION': '#6bcf7f',
    'PRÉDICTION': '#a29bfe'
  };
  return colors[categoryName] || '#6c5ce7';
};

export const HomePage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'last7' | 'month' | 'year'>('month');
  
  const getDaysFromTimeRange = (range: 'today' | 'week' | 'last7' | 'month' | 'year'): number => {
    switch (range) {
      case 'today': return 0;
      case 'week': {
        const today = new Date();
        const dayOfWeek = today.getDay();
        return dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      }
      case 'last7': return 7;
      case 'month': return 30;
      case 'year': return 365;
      default: return 30;
    }
  };

  const days = getDaysFromTimeRange(timeRange);
  const dashboardData = useDashboardData(days);
  
  const { stats, topKPIs, avgPerformance, criticalAlerts } = useMemo(() => {
    if (dashboardData.loading || !dashboardData.kpis.length) {
      return {
        stats: { total: 0, good: 0, warning: 0, critical: 0 },
        topKPIs: {},
        avgPerformance: 0,
        criticalAlerts: []
      };
    }

    const kpisWithStatus: any[] = dashboardData.kpis.map(kpi => {
      const stats = dashboardData.statsMap.get(kpi.id);
      
      let status = 'good';
      let value = stats?.avg ?? 0;

      if (value > 0 && kpi.target > 0) {
        const tolerance = kpi.target * 0.1;
        
        if (['rebut', 'dpu', 'défaut', 'incident', 'downtime', 'rework', 'retour', 'coût'].some(word => kpi.name.toLowerCase().includes(word))) {
          if (value > kpi.target + tolerance * 2) status = 'critical';
          else if (value > kpi.target + tolerance) status = 'warning';
        } else {
          if (value < kpi.target - tolerance * 2) status = 'critical';
          else if (value < kpi.target - tolerance) status = 'warning';
        }
      }

      return { ...kpi, status, value: Math.round(value * 100) / 100 };
    });

    const statCounts = {
      total: kpisWithStatus.length,
      good: kpisWithStatus.filter(k => k.status === 'good').length,
      warning: kpisWithStatus.filter(k => k.status === 'warning').length,
      critical: kpisWithStatus.filter(k => k.status === 'critical').length
    };

    const topKPIsMap: any = {};
    dashboardData.categories.forEach(cat => {
      topKPIsMap[cat.id] = kpisWithStatus
        .filter(k => k.category_id === cat.id)
        .slice(0, 2);
    });

    const alerts = kpisWithStatus
      .filter(k => k.status === 'critical' || k.status === 'warning')
      .sort((a, b) => (b.status === 'critical' ? 1 : -1));

    const performance = Math.round(
      ((statCounts.good * 100 + statCounts.warning * 50) / (statCounts.total * 100)) * 100
    );

    return {
      stats: statCounts,
      topKPIs: topKPIsMap,
      avgPerformance: performance,
      criticalAlerts: alerts
    };
  }, [dashboardData]);

  if (dashboardData.loading) {
    return (
      <div className="home-page">
        <div className="stats-overview">
          <p style={{ textAlign: 'center', padding: '2rem' }}>⏳ Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (dashboardData.error) {
    return (
      <div className="home-page">
        <div className="stats-overview">
          <p style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>❌ {dashboardData.error}</p>
          <p style={{ textAlign: 'center' }}>Assurez-vous que le serveur API est lancé: <code>npm run server</code></p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <div className="stats-overview">
        <div className="overview-header">
          <h1>📊 Dashboard SQDC</h1>
          <div className="time-range-selector">
            <button className={`time-btn ${timeRange === 'today' ? 'active' : ''}`} onClick={() => setTimeRange('today')}>Aujourd'hui</button>
            <button className={`time-btn ${timeRange === 'week' ? 'active' : ''}`} onClick={() => setTimeRange('week')}>Cette semaine</button>
            <button className={`time-btn ${timeRange === 'last7' ? 'active' : ''}`} onClick={() => setTimeRange('last7')}>7 derniers jours</button>
            <button className={`time-btn ${timeRange === 'month' ? 'active' : ''}`} onClick={() => setTimeRange('month')}>Ce mois</button>
            <button className={`time-btn ${timeRange === 'year' ? 'active' : ''}`} onClick={() => setTimeRange('year')}>Cette année</button>
          </div>
        </div>

        {/* STATS EN HAUT - 4 STATS */}
        <div className="top-stats-bar">
          <div className="top-stat-card">
            <div className="top-stat-label">Total KPI</div>
            <div className="top-stat-value">{stats.total}</div>
          </div>
          <div className="top-stat-card good">
            <div className="top-stat-label">✅ Bon</div>
            <div className="top-stat-value">{stats.good}</div>
          </div>
          <div className="top-stat-card warning">
            <div className="top-stat-label">⚠️ Attention</div>
            <div className="top-stat-value">{stats.warning}</div>
          </div>
          <div className="top-stat-card critical">
            <div className="top-stat-label">🔴 Critique</div>
            <div className="top-stat-value">{stats.critical}</div>
          </div>
        </div>
      </div>

      <div className="main-grid">
        {/* ALERTES EN TANT QUE CARD */}
        <div className="category-section alerts-card">
          <div className="category-header">
            <h2 style={{ color: '#ff7675' }}>
              🚨 Alertes ({criticalAlerts.length})
            </h2>
          </div>
          {criticalAlerts.length > 0 ? (
            <div className="alerts-grid">
              {criticalAlerts.map(alert => (
                <div key={alert.id} className={`alert-item-card alert-${alert.status}`}>
                  <div className="alert-status-icon">
                    {alert.status === 'critical' ? '🔴' : '⚠️'}
                  </div>
                  <div className="alert-card-info">
                    <div className="alert-card-name">{alert.name}</div>
                    <div className="alert-card-value">{(alert.value).toFixed(2)} {alert.unit}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="alerts-empty-card">
              <p>✅ Aucune alerte</p>
              <p className="sub-text">Tous les KPIs sont en bon état</p>
            </div>
          )}
        </div>

        {/* CATEGORIES */}
        {dashboardData.categories.map(category => {
          const categoryKPIs = topKPIs[category.id] || [];
          
          if (categoryKPIs.length === 0) return null;

          return (
            <div key={category.id} className="category-section">
              <div className="category-header">
                <h2 style={{ color: getCategoryColor(category.name) }}>
                  {category.emoji} {category.name}
                </h2>
              </div>
              <div className="kpi-grid">
                {categoryKPIs.map((kpi: any) => (
                  <KPICard
                    key={kpi.id}
                    kpi={kpi}
                    color={getCategoryColor(category.name)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
