import React, { useEffect, useRef } from 'react';

interface MeasurementChartProps {
  measurements: any[];
  kpiName: string;
  kpiUnit: string;
  target?: number;
}

export const MeasurementChart: React.FC<MeasurementChartProps> = ({
  measurements,
  kpiName,
  kpiUnit,
  target,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || measurements.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Préparer les données - utiliser que les mesures du KPI sélectionné
    const uniqueMeasurements = measurements.reduce((acc: any[], curr: any) => {
      // Éviter les doublons par date
      if (!acc.find(m => m.measurement_date === curr.measurement_date)) {
        acc.push(curr);
      }
      return acc;
    }, []);

    const data = uniqueMeasurements
      .sort((a, b) => new Date(a.measurement_date).getTime() - new Date(b.measurement_date).getTime())
      .slice(-50);

    if (data.length === 0) return;

    const values = data.map((m: any) => parseFloat(m.value));
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    // Dimensions du canvas
    const padding = 60;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;

    // NETTOYER complètement le canvas avant de dessiner
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Arrière-plan
    ctx.fillStyle = 'rgba(50, 50, 100, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grille
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvas.width - padding, y);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();

    // Dessiner la ligne
    ctx.strokeStyle = '#6496ff';
    ctx.lineWidth = 2;
    ctx.beginPath();

    data.forEach((measurement: any, index: number) => {
      const value = parseFloat(measurement.value);
      const x = padding + (width / (data.length - 1 || 1)) * index;
      const y = canvas.height - padding - ((value - minValue) / range) * height;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Dessiner les points
    ctx.fillStyle = '#6496ff';
    data.forEach((measurement: any, index: number) => {
      const value = parseFloat(measurement.value);
      const x = padding + (width / (data.length - 1 || 1)) * index;
      const y = canvas.height - padding - ((value - minValue) / range) * height;

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ligne cible
    if (target) {
      if (target >= minValue && target <= maxValue) {
        const targetY = canvas.height - padding - ((target - minValue) / range) * height;
        ctx.strokeStyle = 'rgba(255, 193, 7, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(padding, targetY);
        ctx.lineTo(canvas.width - padding, targetY);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Labels Y
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const value = minValue + (range / 5) * i;
      const y = canvas.height - padding - (height / 5) * i;
      ctx.fillText(value.toFixed(1), padding - 10, y + 4);
    }

    // Label unité
    ctx.textAlign = 'center';
    ctx.fillText(kpiUnit, padding - 30, padding - 10);
  }, [measurements, kpiName, kpiUnit, target]);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <canvas
        ref={canvasRef}
        width={800}
        height={400}
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '6px',
          backgroundColor: 'rgba(50, 50, 100, 0.3)',
        }}
      />
      <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', textAlign: 'center' }}>
        📊 Dernières {Math.min(measurements.length, 50)} mesures
      </div>
    </div>
  );
};
