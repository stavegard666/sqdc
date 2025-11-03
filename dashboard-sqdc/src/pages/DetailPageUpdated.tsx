import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useDashboardData } from '../hooks/useDashboardData';
import '../styles/DetailPage.css';

interface DetailPageProps {
  category: string;
}

const getCategoryColor = (categoryName: string): string => {
  const colors: { [key: string]: string } = {
    'SÉCURITÉ': '#ff6b6b',
    'QUALITÉ': '#4ecdc4',
    'DÉLAIS / LIVRAISON': '#ffe66d',
    'COÛTS': '#95e1d3',
    'MAINTENANCE': '#f38181',
    'COÛT': '#ffd93d',
    'OPTIMISATION': '#a8e6cf',
    'PRÉDICTION': '#dda0dd'
  };
  return colors[categoryName] || '#6c5ce7';
};

export const DetailPage: React.FC<DetailPageProps> = ({ category }) => {
  const dashboardData = useDashboardData(365);
  const [selectedKPIId, setSelectedKPIId] = useState<number | null>(null);
  const [timeRange, setTimeRange] = useState<number>(30);

  // Mapper les catégories
  const categoryMap: { [key: string]: string } = {
    'security': 'SÉCURITÉ',
    'quality': 'QUALITÉ',
    'delays': 'DÉLAIS / LIVRAISON',
    'costs': 'COÛTS',
    'maintenance': 'MAINTENANCE'
  };

  // Trouver la catégorie par le slug
  const categoryData = useMemo(() => {
    if (!dashboardData.categories.length) return null;
    const categoryName = categoryMap[category];
    return dashboardData.categories.find(c => c.name === categoryName);
  }, [dashboardData.categories, category]);

  // Obtenir les KPI de cette catégorie
  const categoryKPIs = useMemo(() => {
    if (!categoryData || !dashboardData.kpis.length) return [];
    return dashboardData.kpis.filter(kpi => kpi.category_id === categoryData.id);
  }, [categoryData, dashboardData.kpis]);

  // Sélectionner automatiquement le premier KPI
  if (selectedKPIId === null && categoryKPIs.length > 0) {
    setSelectedKPIId(categoryKPIs[0].id);
  }

  const selectedKPI = selectedKPIId 
    ? dashboardData.kpis.find(k => k.id === selectedKPIId)
    : null;

  const measurements = selectedKPIId 
    ? dashboardData.measurementsMap.get(selectedKPIId) || []
    : [];

  const stats = selectedKPIId 
    ? dashboardData.statsMap.get(selectedKPIId)
    : null;

  // Filtrer les mesures par plage de temps
  const filteredMeasurements = useMemo(() => {
    if (timeRange <= 0) return measurements;
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - timeRange);
    
    return measurements.filter(m => 
      new Date(m.measurement_date) >= cutoffDate
    );
  }, [measurements, timeRange]);

  // Export to Excel
  const exportToExcel = () => {
    if (!selectedKPI || filteredMeasurements.length === 0) return;

    const data = filteredMeasurements.map(m => ({
      Date: new Date(m.measurement_date).toLocaleString('fr-FR'),
      Valeur: m.value,
      Statut: m.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Mesures');

    const summary = [
      ['KPI', selectedKPI.name],
      ['Unité', selectedKPI.unit],
      ['Cible', selectedKPI.target],
      ['Fréquence', selectedKPI.frequency],
      ['Nombre de mesures', filteredMeasurements.length],
      ['Date d\'export', new Date().toLocaleString('fr-FR')],
    ];
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summary);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Résumé');

    const filename = `${selectedKPI.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, filename);
  };

  if (dashboardData.loading) {
    return (
      <div className="detail-page">
        <p style={{ textAlign: 'center', padding: '2rem' }}>⏳ Chargement...</p>
      </div>
    );
  }

  if (!categoryData) {
    return (
      <div className="detail-page">
        <p style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>Catégorie non trouvée</p>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-header" style={{ borderTopColor: getCategoryColor(categoryData.name) }}>
        <h1>
          {categoryData.emoji} {categoryData.name}
        </h1>
        <p>{categoryData.description}</p>
      </div>

      <div className="detail-content">
        <div className="kpi-selector">
          <h2>Sélectionner un KPI:</h2>
          <div className="kpi-list">
            {categoryKPIs.map(kpi => (
              <button
                key={kpi.id}
                className={`kpi-selector-item ${selectedKPIId === kpi.id ? 'active' : ''}`}
                onClick={() => setSelectedKPIId(kpi.id)}
                style={{ 
                  borderLeftColor: selectedKPIId === kpi.id 
                    ? getCategoryColor(categoryData.name) 
                    : 'transparent'
                }}
              >
                <div className="kpi-selector-name">{kpi.name}</div>
                <div className="kpi-selector-unit">{kpi.unit}</div>
              </button>
            ))}
          </div>
        </div>

        {selectedKPI && (
          <div className="kpi-details">
            <div className="kpi-info-header">
              <h2>{selectedKPI.name}</h2>
              <button className="export-btn" onClick={exportToExcel}>
                📥 Exporter en Excel
              </button>
            </div>

            <div className="kpi-info-grid">
              <div className="info-card">
                <div className="info-label">Unité</div>
                <div className="info-value">{selectedKPI.unit}</div>
              </div>
              <div className="info-card">
                <div className="info-label">Cible</div>
                <div className="info-value">{selectedKPI.target}</div>
              </div>
              <div className="info-card">
                <div className="info-label">Fréquence</div>
                <div className="info-value">{selectedKPI.frequency}</div>
              </div>
              {stats && (
                <>
                  <div className="info-card">
                    <div className="info-label">Moyenne</div>
                    <div className="info-value">{stats.avg?.toFixed(2) || 'N/A'}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Min</div>
                    <div className="info-value">{stats.min?.toFixed(2) || 'N/A'}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Max</div>
                    <div className="info-value">{stats.max?.toFixed(2) || 'N/A'}</div>
                  </div>
                </>
              )}
            </div>

            <div className="kpi-description-section">
              <h3>Description</h3>
              <p>{selectedKPI.description}</p>
              <h3>Formule</h3>
              <p className="formula">{selectedKPI.formula}</p>
            </div>

            <div className="time-range-section">
              <h3>Plage de temps</h3>
              <div className="time-buttons">
                <button 
                  className={timeRange === 7 ? 'active' : ''} 
                  onClick={() => setTimeRange(7)}
                >
                  7 jours
                </button>
                <button 
                  className={timeRange === 30 ? 'active' : ''} 
                  onClick={() => setTimeRange(30)}
                >
                  30 jours
                </button>
                <button 
                  className={timeRange === 90 ? 'active' : ''} 
                  onClick={() => setTimeRange(90)}
                >
                  90 jours
                </button>
                <button 
                  className={timeRange === 365 ? 'active' : ''} 
                  onClick={() => setTimeRange(365)}
                >
                  1 an
                </button>
              </div>
            </div>

            <div className="measurements-section">
              <h3>Mesures ({filteredMeasurements.length})</h3>
              <div className="measurements-table">
                <div className="table-header">
                  <div className="table-col">Date</div>
                  <div className="table-col">Valeur</div>
                  <div className="table-col">Statut</div>
                </div>
                {filteredMeasurements.length > 0 ? (
                  filteredMeasurements.slice(-20).reverse().map((m, i) => (
                    <div key={i} className="table-row">
                      <div className="table-col">
                        {new Date(m.measurement_date).toLocaleString('fr-FR')}
                      </div>
                      <div className="table-col">{m.value}</div>
                      <div className="table-col">
                        <span className={`status-badge status-${m.status}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="table-row">
                    <div className="table-col" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                      Aucune mesure trouvée
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
