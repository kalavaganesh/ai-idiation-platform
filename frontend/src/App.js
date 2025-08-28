import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Layout components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Auth components
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// Main components
import Dashboard from './components/Dashboard';
import AIIdeation from './components/ai/AIIdeation';
import Whiteboard from './components/whiteboard/Whiteboard';
import KanbanBoard from './components/kanban/KanbanBoard';
import Chat from './components/chat/Chat';
import Documents from './components/documents/Documents';
import Analytics from './components/analytics/Analytics';

// Context providers
import { AuthProvider } from './context/AuthContext';

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <div className="app">
            <Header />
            <main className="main-content">
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected routes */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/ai-ideation" element={<AIIdeation />} />
                <Route path="/whiteboard/:id?" element={<Whiteboard />} />
                <Route path="/kanban/:projectId" element={<KanbanBoard />} />
                <Route path="/chat/:projectId?" element={<Chat />} />
                <Route path="/documents/:projectId?" element={<Documents />} />
                <Route path="/analytics" element={<Analytics />} />
                
                {/* Redirect to dashboard if logged in, otherwise to login */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                
                {/* 404 route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;