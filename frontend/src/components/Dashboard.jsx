import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data.data || res.data.projects || []);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  return (
    <div className="page-container">
      <h2>Your Projects</h2>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      <ul className="project-list">
        {projects.map(p => (
          <li key={p._id}>
            <div className="project-card">
              <h3>{p.name || p.title || 'Untitled Project'}</h3>
              <div className="actions">
                <Link to={`/projects/${p._id}/ai`}>AI Ideas</Link>
                <Link to={`/projects/${p._id}/board`}>Kanban</Link>
                <Link to={`/projects/${p._id}/whiteboard`}>Whiteboard</Link>
                <Link to={`/projects/${p._id}/chat`}>Chat</Link>
                <Link to={`/projects/${p._id}/documents`}>Documents</Link>
                <Link to={`/projects/${p._id}/analytics`}>Analytics</Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
