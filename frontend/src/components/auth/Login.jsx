// import React, { useState } from 'react';
// import api from '../../services/api';
//
// export default function Login() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//
//   const onSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');
//     try {
//       const res = await api.post('/auth/login', { email, password });
//       localStorage.setItem('token', res.data.token);
//       window.location.href = '/';
//     } catch (err) {
//       setError(err.response?.data?.message || 'Login failed');
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   return (
//     <div className="auth-container">
//       <h2>Login</h2>
//       <form onSubmit={onSubmit}>
//         <input type="email" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
//         <input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
//         <button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
//         {error && <p className="error">{error}</p>}
//       </form>
//     </div>
//   );
// }





import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AuthStyles.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { email, password } = formData;

    const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            console.log('Attempting login with:', { email });

            // CHANGED: Updated API URL to match your backend
            const res = await axios.post('http://localhost:3000/api/v1/auth/login', formData, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            console.log('Login successful:', res.data);
            localStorage.setItem('token', res.data.token);
            navigate('/');
        } catch (error) {
            console.error('Login error:', error);

            if (error.code === 'ECONNREFUSED') {
                setError('Cannot connect to server. Please make sure the backend is running.');
            } else if (error.response) {
                setError(error.response.data?.message || error.response.data?.error || 'Login failed');
            } else if (error.request) {
                setError('Network error. Please check your connection.');
            } else {
                setError('An unexpected error occurred');
            }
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
                    <div className="welcome-icon">🚀</div>
                    <h1 className="welcome-title text-gradient">
                        Collaborative AI-Powered<br />
                        Ideation & Project<br />
                        Management Platform
                    </h1>
                    <p className="welcome-description">
                        Transform your ideas into reality with intelligent collaboration,
                        real-time brainstorming, and AI-assisted project management.
                    </p>
                    <div className="feature-highlights">
                        <div className="feature-item">
                            <span className="feature-icon">🧠</span>
                            <span>AI-Powered Brainstorming</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🎨</span>
                            <span>Collaborative Whiteboards</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📊</span>
                            <span>Smart Project Analytics</span>
                        </div>
                    </div>
                </div>

                <div className="auth-form-section slide-in-right">
                    <div className="auth-card glass-card">
                        <div className="auth-header">
                            <h2>Welcome Back</h2>
                            <p>Sign in to continue your collaborative journey</p>
                        </div>

                        <form onSubmit={onSubmit} className="auth-form">
                            {error && <div className="error-message">{error}</div>}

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
                                    placeholder="Enter your password"
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-full"
                                disabled={loading}
                            >
                                {loading ? <div className="loading-spinner-small"></div> : 'Sign In'}
                            </button>
                        </form>

                        <div className="auth-footer">
                            <p>Don't have an account?</p>
                            <Link to="/register" className="auth-link">
                                Create Account
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
