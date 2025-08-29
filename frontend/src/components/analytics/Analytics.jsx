import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function Analytics() {
  const { projectId } = useParams();
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/analytics/projects/${projectId}/progress`);
        setProgress(res.data.data || []);
      } catch (e) {
        // Fallback demo data
        setProgress([
          { date: '2025-08-01', completed: 2 },
          { date: '2025-08-08', completed: 5 },
          { date: '2025-08-15', completed: 9 },
        ]);
      }
    };
    load();
  }, [projectId]);

  const data = {
    labels: progress.map(p => p.date),
    datasets: [{ label: 'Completed Tasks', data: progress.map(p => p.completed), borderColor: 'rgb(75, 192, 192)' }]
  };

  return (
    <div className="page-container">
      <h2>Analytics</h2>
      <Line data={data} />
    </div>
  );
}
