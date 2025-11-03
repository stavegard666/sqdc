import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useDashboardData } from '../hooks/useDashboardData';
import { MeasurementChart } from '../components/MeasurementChart';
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
    'OPTIMISATION': '#6bcf7f',
    'PRÉDICTION': '#a29bfe'
  };
  return colors[categoryName] || '#6c5ce7';
};

export const DetailPage: React.FC<DetailPageProps> = ({ category }) => {
  const dashboardData = useDashboardData(365);
  const [selectedKPIId, setSelectedKPIId] = useState<number | null>(null);
  const [timeRange, setTimeRange] = useState<number>(30);
  const [showTableModal, setShowTableModal] = useState<boolean>(false);
  const [showTimeRangeModal, setShowTimeRangeModal] = useState<boolean>(false);
  const [modalAction, setModalAction] = useState<'export' | 'chart' | null>(null);
  const [selectedModalTimeRange, setSelectedModalTimeRange] = useState<number>(30);
  const [tableTimeRange, setTableTimeRange] = useState<number>(30);
  const measurementsRef = React.useRef<HTMLDivElement>(null);

  // Mapper les catégories
  const categoryMap: { [key: string]: string } = {
    'security': 'SÉCURITÉ',
    'quality': 'QUALITÉ',
    'delays': 'DÉLAIS / LIVRAISON',
    'costs': 'COÛTS',
    'maintenance': 'MAINTENANCE',
    'optimisation': 'OPTIMISATION',
    'prediction': 'PRÉDICTION'
  };

  // Trouver la catégorie par le slug
  const categoryData = useMemo(() => {
    if (!dashboardData.categories.length) return null;
    const categoryName = categoryMap[category];
    return dashboardData.categories.find((c: any) => c.name === categoryName);
  }, [dashboardData.categories, category]);

  // Obtenir les KPI de cette catégorie
  const categoryKPIs = useMemo(() => {
    if (!categoryData || !dashboardData.kpis.length) return [];
    return dashboardData.kpis.filter((kpi: any) => kpi.category_id === categoryData.id);
  }, [categoryData, dashboardData.kpis]);

  // Sélectionner automatiquement le premier KPI
  React.useEffect(() => {
    if (selectedKPIId === null && categoryKPIs.length > 0) {
      setSelectedKPIId(categoryKPIs[0].id);
    }
  }, [categoryKPIs, selectedKPIId]);

  const selectedKPI = selectedKPIId 
    ? dashboardData.kpis.find((k: any) => k.id === selectedKPIId)
    : null;

  const measurements = selectedKPIId 
    ? dashboardData.measurementsMap.get(selectedKPIId) || []
    : [];

  // Filtrer les mesures par plage de temps
  const filteredMeasurements = useMemo(() => {
    if (timeRange <= 0) return measurements;
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - timeRange);
    
    return measurements.filter((m: any) => 
      new Date(m.measurement_date) >= cutoffDate
    );
  }, [measurements, timeRange]);

  // Filtrer les mesures pour la modal de tableau
  const tableFilteredMeasurements = useMemo(() => {
    if (tableTimeRange <= 0) return measurements;
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - tableTimeRange);
    
    return measurements.filter((m: any) => 
      new Date(m.measurement_date) >= cutoffDate
    );
  }, [measurements, tableTimeRange]);

  // Calculer les stats basées sur les mesures filtrées
  const filteredStats = useMemo(() => {
    if (filteredMeasurements.length === 0) return null;
    
    const values = filteredMeasurements.map((m: any) => parseFloat(m.value));
    return {
      avg: values.reduce((a: number, b: number) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }, [filteredMeasurements]);

  // Export to Excel with specific time range
  const exportToExcel = (range: number) => {
    if (!selectedKPI || !measurements.length) return;

    // Filtrer les mesures par plage de temps sélectionnée
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - range);
    
    const dataToExport = measurements.filter((m: any) => 
      new Date(m.measurement_date) >= cutoffDate
    );

    if (dataToExport.length === 0) {
      alert('Aucune mesure trouvée pour cette plage de temps');
      return;
    }

    const data = dataToExport.map((m: any) => ({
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
      ['Nombre de mesures', dataToExport.length],
      ['Plage de temps', `${range} jours`],
      ['Date d\'export', new Date().toLocaleString('fr-FR')],
    ];
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summary);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Résumé');

    const filename = `${selectedKPI.name.replace(/\s+/g, '_')}_${range}j_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, filename);
    setShowTimeRangeModal(false);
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
          <div className="action-buttons">
            <button 
              className="btn btn-export" 
              onClick={() => {
                setModalAction('export');
                setShowTimeRangeModal(true);
              }}
            >
              📥 Exporter en Excel
            </button>
            <button 
              className="btn btn-chart" 
              onClick={() => {
                setShowTableModal(true);
              }}
            >
              📊 Afficher le Graphe
            </button>
          </div>

          <h2>Sélectionner un KPI:</h2>
          <div className="kpi-list">
            {categoryKPIs.map((kpi: any) => (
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
              {filteredStats && (
                <div className="time-range-stats">
                  <div className="time-range-stat-item">
                    <div className="time-range-stat-label">Min</div>
                    <div className="time-range-stat-value">{filteredStats.min?.toFixed(2)}</div>
                  </div>
                  <div className="time-range-stat-item">
                    <div className="time-range-stat-label">Moyenne</div>
                    <div className="time-range-stat-value">{filteredStats.avg?.toFixed(2)}</div>
                  </div>
                  <div className="time-range-stat-item">
                    <div className="time-range-stat-label">Max</div>
                    <div className="time-range-stat-value">{filteredStats.max?.toFixed(2)}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="measurements-section" ref={measurementsRef}>
              <h3>Mesures ({filteredMeasurements.length})</h3>
              <div className="measurements-table">
                <div className="table-header">
                  <div className="table-col">Date</div>
                  <div className="table-col">Valeur</div>
                  <div className="table-col">Statut</div>
                </div>
                {filteredMeasurements.length > 0 ? (
                  filteredMeasurements.slice(-20).reverse().map((m: any, i: number) => (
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

      {/* TIME RANGE MODAL */}
      {showTimeRangeModal && (
        <div className="modal-overlay" onClick={() => setShowTimeRangeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Sélectionner la plage de temps</h3>
            <p>Quelle plage de temps souhaitez-vous pour {modalAction === 'export' ? 'exporter' : 'afficher'}?</p>
            
            <div className="modal-time-options">
              <button 
                className={`modal-time-btn ${selectedModalTimeRange === 7 ? 'active' : ''}`}
                onClick={() => setSelectedModalTimeRange(7)}
              >
                7 jours
              </button>
              <button 
                className={`modal-time-btn ${selectedModalTimeRange === 30 ? 'active' : ''}`}
                onClick={() => setSelectedModalTimeRange(30)}
              >
                30 jours
              </button>
              <button 
                className={`modal-time-btn ${selectedModalTimeRange === 90 ? 'active' : ''}`}
                onClick={() => setSelectedModalTimeRange(90)}
              >
                90 jours
              </button>
              <button 
                className={`modal-time-btn ${selectedModalTimeRange === 365 ? 'active' : ''}`}
                onClick={() => setSelectedModalTimeRange(365)}
              >
                1 an
              </button>
            </div>

            <div className="modal-actions">
              <button 
                className="modal-btn modal-btn-cancel"
                onClick={() => setShowTimeRangeModal(false)}
              >
                Annuler
              </button>
              <button 
                className="modal-btn modal-btn-confirm"
                onClick={() => {
                  if (modalAction === 'export') {
                    exportToExcel(selectedModalTimeRange);
                  } else if (modalAction === 'chart') {
                    setTimeRange(selectedModalTimeRange);
                    setShowTimeRangeModal(false);
                    // Scroller vers le tableau
                    setTimeout(() => {
                      measurementsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 300);
                  }
                }}
              >
                {modalAction === 'export' ? 'Exporter' : 'Afficher'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TABLE MODAL */}
      {showTableModal && selectedKPI && (
        <div className="modal-overlay" onClick={() => setShowTableModal(false)}>
          <div className="table-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="table-modal-header">
              <h3>📊 Graphique - {selectedKPI.name}</h3>
              <button className="modal-close" onClick={() => setShowTableModal(false)}>✕</button>
            </div>

            <div className="table-modal-time-selector">
              <button 
                className={`table-time-btn ${tableTimeRange === 7 ? 'active' : ''}`}
                onClick={() => setTableTimeRange(7)}
              >
                7 jours
              </button>
              <button 
                className={`table-time-btn ${tableTimeRange === 30 ? 'active' : ''}`}
                onClick={() => setTableTimeRange(30)}
              >
                30 jours
              </button>
              <button 
                className={`table-time-btn ${tableTimeRange === 90 ? 'active' : ''}`}
                onClick={() => setTableTimeRange(90)}
              >
                90 jours
              </button>
              <button 
                className={`table-time-btn ${tableTimeRange === 365 ? 'active' : ''}`}
                onClick={() => setTableTimeRange(365)}
              >
                1 an
              </button>
            </div>

            <div className="table-modal-body">
              <MeasurementChart 
                measurements={tableFilteredMeasurements}
                kpiName={selectedKPI.name}
                kpiUnit={selectedKPI.unit}
                target={selectedKPI.target ? parseFloat(selectedKPI.target.toString()) : undefined}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
