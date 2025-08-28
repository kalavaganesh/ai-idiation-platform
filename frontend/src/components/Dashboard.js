import React, { useContext, useState, useEffect } from 'react';
import { 
  Container, 
  Grid, 
  Paper, 
  Typography, 
  Box, 
  Button, 
  Card, 
  CardContent, 
  CardActions,
  CircularProgress
} from '@mui/material';
import { Link } from 'react-router-dom';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TaskIcon from '@mui/icons-material/Assignment';
import ChatIcon from '@mui/icons-material/Chat';
import DocumentIcon from '@mui/icons-material/Description';
import AnalyticsIcon from '@mui/icons-material/BarChart';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
  const { user, isAuthenticated, loading } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [recentIdeas, setRecentIdeas] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      // Mock data for demonstration
      setProjects([
        { id: 1, name: 'Smart Home Automation', tasks: 12, members: 5, progress: 75 },
        { id: 2, name: 'E-commerce Mobile App', tasks: 8, members: 3, progress: 40 },
        { id: 3, name: 'Healthcare Platform', tasks: 15, members: 7, progress: 20 }
      ]);
      
      setRecentIdeas([
        { id: 1, title: 'AI-powered customer service chatbot', category: 'Automation' },
        { id: 2, title: 'Blockchain for supply chain tracking', category: 'Technology' },
        { id: 3, title: 'Augmented reality shopping experience', category: 'E-commerce' }
      ]);
      
      setLoadingData(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  const features = [
    { 
      title: 'AI Ideation', 
      description: 'Generate creative ideas with AI assistance', 
      icon: <LightbulbIcon fontSize="large" color="primary" />,
      link: '/ai-ideation'
    },
    { 
      title: 'Collaborative Whiteboard', 
      description: 'Visual brainstorming with your team', 
      icon: <DashboardIcon fontSize="large" color="primary" />,
      link: '/whiteboard'
    },
    { 
      title: 'Task Management', 
      description: 'Organize and track project tasks', 
      icon: <TaskIcon fontSize="large" color="primary" />,
      link: '/kanban'
    },
    { 
      title: 'Team Chat', 
      description: 'Real-time communication', 
      icon: <ChatIcon fontSize="large" color="primary" />,
      link: '/chat'
    },
    { 
      title: 'Document Collaboration', 
      description: 'Create and edit documents together', 
      icon: <DocumentIcon fontSize="large" color="primary" />,
      link: '/documents'
    },
    { 
      title: 'Analytics', 
      description: 'Track project progress and insights', 
      icon: <AnalyticsIcon fontSize="large" color="primary" />,
      link: '/analytics'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome{user ? `, ${user.name}` : ''}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Your collaborative AI-powered workspace for ideation and project management
        </Typography>
      </Box>

      {/* Features */}
      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4 }}>
        Platform Features
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                  {feature.icon}
                </Box>
                <Typography variant="h6" component="h3" align="center" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center">
                  {feature.description}
                </Typography>
              </CardContent>
              <CardActions>
                <Button 
                  component={Link} 
                  to={feature.link} 
                  fullWidth 
                  variant="contained" 
                  color="primary"
                >
                  Explore
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Projects */}
      {isAuthenticated && (
        <>
          <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4 }}>
            Your Projects
          </Typography>
          {loadingData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {projects.map((project) => (
                <Grid item xs={12} md={4} key={project.id}>
                  <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 200 }}>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {project.name}
                    </Typography>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" paragraph>
                        Tasks: {project.tasks} | Team: {project.members} members
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: '100%', mr: 1 }}>
                          <LinearProgress variant="determinate" value={project.progress} />
                        </Box>
                        <Box sx={{ minWidth: 35 }}>
                          <Typography variant="body2" color="text.secondary">{`${Math.round(
                            project.progress,
                          )}%`}</Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Button 
                      component={Link} 
                      to={`/kanban/${project.id}`} 
                      variant="outlined" 
                      color="primary"
                    >
                      View Project
                    </Button>
                  </Paper>
                </Grid>
              ))}
              <Grid item xs={12} md={4}>
                <Paper 
                  sx={{ 
                    p: 2, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    height: 200,
                    border: '2px dashed #ccc',
                    backgroundColor: 'background.default'
                  }}
                >
                  <Button 
                    variant="contained" 
                    color="primary"
                    component={Link}
                    to="/projects/new"
                    sx={{ mb: 2 }}
                  >
                    Create New Project
                  </Button>
                  <Typography variant="body2" color="text.secondary" align="center">
                    Start a new collaborative project
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          )}
        </>
      )}

      {/* Recent Ideas */}
      {isAuthenticated && (
        <>
          <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 4 }}>
            Recent AI-Generated Ideas
          </Typography>
          {loadingData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              {recentIdeas.map((idea) => (
                <Grid item xs={12} md={4} key={idea.id}>
                  <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 150 }}>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {idea.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Category: {idea.category}
                    </Typography>
                    <Box sx={{ mt: 'auto' }}>
                      <Button 
                        component={Link} 
                        to={`/ai-ideation?idea=${idea.id}`} 
                        variant="outlined" 
                        color="primary"
                        size="small"
                      >
                        View Details
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              ))}
              <Grid item xs={12} md={4}>
                <Paper 
                  sx={{ 
                    p: 2, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    height: 150,
                    border: '2px dashed #ccc',
                    backgroundColor: 'background.default'
                  }}
                >
                  <Button 
                    variant="contained" 
                    color="primary"
                    component={Link}
                    to="/ai-ideation"
                    sx={{ mb: 2 }}
                  >
                    Generate New Ideas
                  </Button>
                  <Typography variant="body2" color="text.secondary" align="center">
                    Use AI to spark creativity
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          )}
        </>
      )}

      {/* Call to action for non-authenticated users */}
      {!isAuthenticated && (
        <Box sx={{ mt: 6, textAlign: 'center' }}>
          <Paper sx={{ p: 4, backgroundColor: 'primary.light', color: 'white' }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Ready to boost your team's productivity?
            </Typography>
            <Typography variant="body1" paragraph>
              Sign up now to access all features and start collaborating with your team.
            </Typography>
            <Button 
              component={Link} 
              to="/register" 
              variant="contained" 
              color="secondary" 
              size="large"
              sx={{ mr: 2 }}
            >
              Sign Up
            </Button>
            <Button 
              component={Link} 
              to="/login" 
              variant="outlined" 
              sx={{ color: 'white', borderColor: 'white' }}
            >
              Log In
            </Button>
          </Paper>
        </Box>
      )}
    </Container>
  );
};

// Add missing LinearProgress component
const LinearProgress = ({ variant, value }) => {
  return (
    <Box sx={{ 
      width: '100%', 
      height: 8, 
      backgroundColor: '#e0e0e0', 
      borderRadius: 4,
      overflow: 'hidden'
    }}>
      <Box 
        sx={{ 
          width: `${value}%`, 
          height: '100%', 
          backgroundColor: 'primary.main',
          borderRadius: 4
        }} 
      />
    </Box>
  );
};

export default Dashboard;