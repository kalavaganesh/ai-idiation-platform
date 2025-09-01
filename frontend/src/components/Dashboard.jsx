
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [deletingProject, setDeletingProject] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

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

  const openCreateModal = () => {
    setProjectName('');
    setProjectDescription('');
    setShowModal(true);
  };

  const closeCreateModal = () => {
    setShowModal(false);
    setProjectName('');
    setProjectDescription('');
  };

  const createNewProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    setCreating(true);
    try {
      const projectData = {
        name: projectName.trim(),
        description: projectDescription.trim() || 'No description provided'
      };

      const res = await api.post('/projects', projectData);
      const newProject = res.data.data;

      setProjects([newProject, ...projects]);
      setError('');
      closeCreateModal();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const openDeleteModal = (project) => {
    setDeletingProject(project);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeletingProject(null);
  };

  const confirmDeleteProject = async () => {
    if (!deletingProject) return;

    try {
      await api.delete(`/projects/${deletingProject._id}`);

      // Remove project from the list
      setProjects(projects.filter(p => p._id !== deletingProject._id));
      setError('');
      closeDeleteModal();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to delete project');
      closeDeleteModal();
    }
  };

  return (
      <div className="page-container">
        <div className="dashboard-header">
          <h2>Your Projects</h2>
          <button onClick={openCreateModal} className="create-btn">
            + Create New Project
          </button>
        </div>

        {loading && <p>Loading...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && projects.length === 0 && (
            <div className="empty-state">
              <p>No projects yet. Create your first project to get started!</p>
              <button onClick={openCreateModal} className="create-btn-large">
                + Create New Project
              </button>
            </div>
        )}

        <ul className="project-list">
          {projects.map(p => (
              <li key={p._id}>
                <div className="project-card">
                  <div className="project-header">
                    <h3>{p.name || p.title || 'Untitled Project'}</h3>
                    <button
                        className="delete-project-btn"
                        onClick={() => openDeleteModal(p)}
                        title="Delete Project"
                    >
                      🗑️
                    </button>
                  </div>
                  <p>{p.description}</p>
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

        {/* Create Project Modal */}
        {showModal && (
            <div className="modal-overlay">
              <div className="modal">
                <h3>Create New Project</h3>
                <form onSubmit={createNewProject}>
                  <input
                      type="text"
                      placeholder="Project Name"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      required
                      autoFocus
                  />
                  <textarea
                      placeholder="Project Description (optional)"
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      rows="3"
                  />
                  <div className="modal-actions">
                    <button type="button" onClick={closeCreateModal} className="cancel-btn">
                      Cancel
                    </button>
                    <button type="submit" disabled={creating || !projectName.trim()}>
                      {creating ? 'Creating...' : 'Create Project'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && deletingProject && (
            <div className="modal-overlay">
              <div className="modal">
                <h3>Delete Project</h3>
                <p>
                  Are you sure you want to delete <strong>"{deletingProject.name}"</strong>?
                </p>
                <p className="warning-text">
                  This action cannot be undone. All project data including whiteboards,
                  kanban boards, chat messages, and documents will be permanently deleted.
                </p>
                <div className="modal-actions">
                  <button type="button" onClick={closeDeleteModal} className="cancel-btn">
                    Cancel
                  </button>
                  <button
                      type="button"
                      onClick={confirmDeleteProject}
                      className="delete-btn"
                  >
                    Delete Project
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}