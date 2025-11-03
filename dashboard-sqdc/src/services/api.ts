// Service pour les appels API vers le serveur backend
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

export interface Category {
  id: number;
  name: string;
  emoji: string;
  description: string;
}

export interface KPI {
  id: number;
  category_id: number;
  name: string;
  unit: string;
  target: number;
  frequency: string;
  formula: string;
  description: string;
}

export interface Measurement {
  id: number;
  kpi_id: number;
  measurement_date: string;
  value: number;
  status: string;
}

export interface Stats {
  count: number;
  avg: number;
  min: number;
  max: number;
}

// Récupérer les catégories
export async function fetchCategories(): Promise<Category[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/categories`);
    if (!response.ok) throw new Error('Erreur API');
    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la récupération des catégories:', error);
    return [];
  }
}

// Récupérer les KPI
export async function fetchKPIs(): Promise<KPI[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/kpis`);
    if (!response.ok) throw new Error('Erreur API');
    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la récupération des KPI:', error);
    return [];
  }
}

// Récupérer les mesures pour un KPI
export async function fetchMeasurements(kpiId: number, days: number = 30): Promise<Measurement[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/measurements/${kpiId}?days=${days}`);
    if (!response.ok) throw new Error('Erreur API');
    return await response.json();
  } catch (error) {
    console.error(`Erreur lors de la récupération des mesures pour le KPI ${kpiId}:`, error);
    return [];
  }
}

// Récupérer la dernière mesure pour un KPI
export async function fetchLatestMeasurement(kpiId: number): Promise<Measurement | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/latest/${kpiId}`);
    if (!response.ok) throw new Error('Erreur API');
    const data = await response.json();
    return data || null;
  } catch (error) {
    console.error(`Erreur lors de la récupération de la dernière mesure pour le KPI ${kpiId}:`, error);
    return null;
  }
}

// Récupérer les statistiques pour un KPI
export async function fetchStats(kpiId: number, days: number = 30): Promise<Stats | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/stats/${kpiId}?days=${days}`);
    if (!response.ok) throw new Error('Erreur API');
    return await response.json();
  } catch (error) {
    console.error(`Erreur lors de la récupération des stats pour le KPI ${kpiId}:`, error);
    return null;
  }
}

// Récupérer les données formatées pour le dashboard
export async function fetchDashboardData() {
  try {
    const [categories, kpis] = await Promise.all([
      fetchCategories(),
      fetchKPIs()
    ]);
    
    // Organiser les KPI par catégorie
    const dataByCategory: { [key: number]: KPI[] } = {};
    
    for (const kpi of kpis) {
      if (!dataByCategory[kpi.category_id]) {
        dataByCategory[kpi.category_id] = [];
      }
      dataByCategory[kpi.category_id].push(kpi);
    }
    
    return {
      categories,
      kpis,
      dataByCategory
    };
  } catch (error) {
    console.error('Erreur lors de la récupération des données du dashboard:', error);
    return null;
  }
}
