// import React, { useState } from 'react';
// import api from '../../services/api';
//
// export default function Register() {
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [role, setRole] = useState('member');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//
//   const onSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');
//     try {
//       const res = await api.post('/auth/register', { name, email, password, role });
//       localStorage.setItem('token', res.data.token);
//       window.location.href = '/';
//     } catch (err) {
//       setError(err.response?.data?.message || 'Registration failed');
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   return (
//     <div className="auth-container">
//       <h2>Register</h2>
//       <form onSubmit={onSubmit}>
//         <input placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} required />
//         <input type="email" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
//         <input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
//         <select value={role} onChange={(e)=>setRole(e.target.value)}>
//           <option value="admin">Admin</option>
//           <option value="manager">Project Manager</option>
//           <option value="member">Team Member</option>
//           <option value="guest">Guest</option>
//         </select>
//         <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
//         {error && <p className="error">{error}</p>}
//       </form>
//     </div>
//   );
// }









import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AuthStyles.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { name, email, password, confirmPassword } = formData;

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // CHANGED: Updated API URL to match your backend
      const res = await axios.post('http://localhost:3000/api/v1/auth/register', {
        name,
        email,
        password
      });
      localStorage.setItem('token', res.data.token);
      navigate('/');
    } catch (error) {
      setError(error.response?.data?.message || error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="auth-container">
        <div className="auth-background">
          <div className="floating-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
          </div>
        </div>

        <div className="auth-content">
          <div className="welcome-section slide-in-left">
            <div className="welcome-icon">✨</div>
            <h1 className="welcome-title text-gradient">
              Join the Future of<br />
              Collaborative<br />
              Innovation
            </h1>
            <p className="welcome-description">
              Start your journey with AI-powered collaboration tools designed
              to amplify creativity and streamline project management.
            </p>
            <div className="feature-highlights">
              <div className="feature-item">
                <span className="feature-icon">🤖</span>
                <span>AI Assistant Integration</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">⚡</span>
                <span>Real-time Collaboration</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🎯</span>
                <span>Smart Task Management</span>
              </div>
            </div>
          </div>

          <div className="auth-form-section slide-in-right">
            <div className="auth-card glass-card">
              <div className="auth-header">
                <h2>Create Account</h2>
                <p>Start collaborating with AI-powered tools</p>
              </div>

              <form onSubmit={onSubmit} className="auth-form">
                {error && <div className="error-message">{error}</div>}

                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                      type="text"
                      id="name"
                      name="name"
                      value={name}
                      onChange={onChange}
                      required
                      className="form-input"
                      placeholder="Enter your full name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                      type="email"
                      id="email"
                      name="email"
                      value={email}
                      onChange={onChange}
                      required
                      className="form-input"
                      placeholder="Enter your email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                      type="password"
                      id="password"
                      name="password"
                      value={password}
                      onChange={onChange}
                      required
                      className="form-input"
                      placeholder="Create a password"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={confirmPassword}
                      onChange={onChange}
                      required
                      className="form-input"
                      placeholder="Confirm your password"
                  />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-full"
                    disabled={loading}
                >
                  {loading ? <div className="loading-spinner-small"></div> : 'Create Account'}
                </button>
              </form>

              <div className="auth-footer">
                <p>Already have an account?</p>
                <Link to="/login" className="auth-link">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default Register;