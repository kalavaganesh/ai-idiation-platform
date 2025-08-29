import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/Dashboard';
import IdeaGenerator from './components/ai/IdeaGenerator';
import Whiteboard from './components/whiteboard/Whiteboard';
import KanbanBoard from './components/kanban/KanbanBoard';
import Chat from './components/chat/Chat';
import Documents from './components/documents/Documents';
import Analytics from './components/analytics/Analytics';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  return (
    <div className="app-container">
      <nav className="navbar">
        <Link to="/">Home</Link>
        <div className="spacer" />
        {localStorage.getItem('token') ? (
          <button onClick={() => { localStorage.removeItem('token'); window.location.href = '/login'; }}>Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/projects/:projectId/ai" element={<ProtectedRoute><IdeaGenerator /></ProtectedRoute>} />
        <Route path="/projects/:projectId/whiteboard" element={<ProtectedRoute><Whiteboard /></ProtectedRoute>} />
        <Route path="/projects/:projectId/board" element={<ProtectedRoute><KanbanBoard /></ProtectedRoute>} />
        <Route path="/projects/:projectId/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/projects/:projectId/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
        <Route path="/projects/:projectId/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default App;
