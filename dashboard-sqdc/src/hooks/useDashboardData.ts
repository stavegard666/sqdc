import { useState, useEffect } from 'react';
import {
  fetchCategories,
  fetchKPIs,
  fetchMeasurements,
  fetchLatestMeasurement,
  fetchStats,
  Category,
  KPI,
  Measurement,
  Stats
} from '../services/api';

export interface DashboardData {
  categories: Category[];
  kpis: KPI[];
  measurementsMap: Map<number, Measurement[]>;
  statsMap: Map<number, Stats | null>;
  loading: boolean;
  error: string | null;
}

export const useDashboardData = (days: number = 30) => {
  const [data, setData] = useState<DashboardData>({
    categories: [],
    kpis: [],
    measurementsMap: new Map(),
    statsMap: new Map(),
    loading: true,
    error: null
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setData(prev => ({ ...prev, loading: true, error: null }));

        // Charger les catégories et KPI
        const [categories, kpis] = await Promise.all([
          fetchCategories(),
          fetchKPIs()
        ]);

        // Charger les mesures et statistiques pour chaque KPI
        const measurementsMap = new Map<number, Measurement[]>();
        const statsMap = new Map<number, Stats | null>();

        await Promise.all(
          kpis.map(async (kpi) => {
            const [measurements, stats] = await Promise.all([
              fetchMeasurements(kpi.id, days),
              fetchStats(kpi.id, days)
            ]);
            measurementsMap.set(kpi.id, measurements);
            statsMap.set(kpi.id, stats);
          })
        );

        setData({
          categories,
          kpis,
          measurementsMap,
          statsMap,
          loading: false,
          error: null
        });
      } catch (error) {
        setData(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Erreur lors du chargement des données'
        }));
      }
    };

    loadData();
  }, [days]);

  return data;
};

// Hook pour récupérer les données d'un KPI spécifique
export const useKPIData = (kpiId: number, days: number = 30) => {
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const allKpis = await fetchKPIs();
        const kpiData = allKpis.find(k => k.id === kpiId);

        if (!kpiData) {
          throw new Error('KPI non trouvé');
        }

        const [measurementsData, statsData] = await Promise.all([
          fetchMeasurements(kpiId, days),
          fetchStats(kpiId, days)
        ]);

        setKpi(kpiData);
        setMeasurements(measurementsData);
        setStats(statsData);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur');
        setLoading(false);
      }
    };

    loadData();
  }, [kpiId, days]);

  return { kpi, measurements, stats, loading, error };
};
