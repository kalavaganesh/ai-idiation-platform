import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './DashboardStyles.css';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setProjects([
        { id: 1, name: 'AI Marketing Campaign', progress: 75, members: 4, lastActivity: '2 hours ago' },
        { id: 2, name: 'Product Redesign', progress: 45, members: 6, lastActivity: '1 day ago' },
        { id: 3, name: 'Mobile App Development', progress: 90, members: 8, lastActivity: '30 minutes ago' },
      ]);
      setUser({ name: 'John Doe', avatar: '👨‍💻' });
      setLoading(false);
    }, 1500);
  }, []);

  if (loading) {
    return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your collaborative workspace...</p>
        </div>
    );
  }

  return (
      <div className="dashboard-container slide-in-up">
        <div className="dashboard-header glass-card">
          <div className="welcome-section">
            <div className="user-avatar">{user?.avatar}</div>
            <div className="welcome-content">
              <h1 className="text-gradient">Welcome back, {user?.name}! 🚀</h1>
              <p>Ready to collaborate and create amazing projects with AI assistance?</p>
            </div>
          </div>
          <div className="quick-actions">
            <Link to="/project/new" className="btn btn-primary glow-on-hover">
              <span>🎯</span> New Project
            </Link>
            <Link to="/ai-assistant" className="btn btn-accent">
              <span>🤖</span> AI Assistant
            </Link>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="stats-section glass-card slide-in-left">
            <h3>📊 Your Statistics</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-content">
                  <h4>Active Projects</h4>
                  <span className="stat-number">{projects.length}</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚡</div>
                <div className="stat-content">
                  <h4>AI Assists Today</h4>
                  <span className="stat-number">12</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🤝</div>
                <div className="stat-content">
                  <h4>Team Members</h4>
                  <span className="stat-number">24</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h4>Completed Tasks</h4>
                  <span className="stat-number">156</span>
                </div>
              </div>
            </div>
          </div>

          <div className="projects-section glass-card slide-in-right">
            <h3>🎯 Active Projects</h3>
            <div className="projects-list">
              {projects.map((project, index) => (
                  <div key={project.id} className="project-card glow-on-hover" style={{animationDelay: `${index * 0.1}s`}}>
                    <div className="project-header">
                      <h4>{project.name}</h4>
                      <span className="project-progress">{project.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                          className="progress-fill"
                          style={{ width: `${project.progress}%` }}
                      ></div>
                    </div>
                    <div className="project-footer">
                      <div className="project-info">
                        <span>👥 {project.members} members</span>
                        <span>🕒 {project.lastActivity}</span>
                      </div>
                      <div className="project-actions">
                        <Link to={`/kanban/${project.id}`} className="btn btn-secondary">
                          Kanban
                        </Link>
                        <Link to={`/whiteboard/${project.id}`} className="btn btn-secondary">
                          Whiteboard
                        </Link>
                      </div>
                    </div>
                  </div>
              ))}
            </div>
          </div>
        </div>

        <div className="feature-grid">
          <Link to="/ai-brainstorm" className="feature-card glass-card glow-on-hover slide-in-up">
            <div className="feature-icon">🧠</div>
            <div className="feature-content">
              <h4>AI Brainstorming</h4>
              <p>Generate innovative ideas with AI assistance</p>
            </div>
            <div className="feature-arrow">→</div>
          </Link>

          <Link to="/analytics" className="feature-card glass-card glow-on-hover slide-in-up">
            <div className="feature-icon">📊</div>
            <div className="feature-content">
              <h4>Smart Analytics</h4>
              <p>Track project progress with AI insights</p>
            </div>
            <div className="feature-arrow">→</div>
          </Link>

          <Link to="/documents" className="feature-card glass-card glow-on-hover slide-in-up">
            <div className="feature-icon">📝</div>
            <div className="feature-content">
              <h4>Collaborative Docs</h4>
              <p>Create and edit documents together</p>
            </div>
            <div className="feature-arrow">→</div>
          </Link>

          <Link to="/chat" className="feature-card glass-card glow-on-hover slide-in-up">
            <div className="feature-icon">💬</div>
            <div className="feature-content">
              <h4>Team Chat</h4>
              <p>Real-time communication with AI support</p>
            </div>
            <div className="feature-arrow">→</div>
          </Link>
        </div>
      </div>
  );
};

export default Dashboard;