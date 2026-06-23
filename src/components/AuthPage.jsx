import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';

export default function AuthPage({ setPage }) {
  const { login, registerUser, registerDriver } = useContext(AppContext);
  
  // Auth configuration tabs
  const [role, setRole] = useState('user'); // 'user' | 'driver'
  const [isLoginMode, setIsLoginMode] = useState(true); // login | register
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [vehicleType, setVehicleType] = useState('bike');
  const [vehicleNo, setVehicleNo] = useState('');
  
  // Error handling
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isLoginMode) {
      const res = login(email, password, role);
      if (res.success) {
        setPage(role === 'user' ? 'user-dashboard' : 'driver-dashboard');
      } else {
        setErrorMsg(res.message);
      }
    } else {
      if (role === 'user') {
        const res = registerUser(name, email, phone, password);
        if (res.success) {
          setPage('user-dashboard');
        } else {
          setErrorMsg(res.message);
        }
      } else {
        if (!vehicleNo.trim()) {
          setErrorMsg('Vehicle registration number is required.');
          return;
        }
        const res = registerDriver(name, email, phone, password, vehicleType, vehicleNo);
        if (res.success) {
          setPage('driver-dashboard');
        } else {
          setErrorMsg(res.message);
        }
      }
    }
  };

  const triggerDemoLogin = (demoEmail, demoRole) => {
    setErrorMsg('');
    const res = login(demoEmail, 'password123', demoRole);
    if (res.success) {
      setPage(demoRole === 'user' ? 'user-dashboard' : 'driver-dashboard');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '550px', padding: '60px 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div className="logo" style={{ justifyContent: 'center', fontSize: '2.2rem', marginBottom: '12px' }} onClick={() => setPage('landing')}>
          <span className="logo-icon">⚡</span> UniRoute
        </div>
        <p>Log in or Register to continue to booking & tracking</p>
      </div>

      <div className="glass-panel" style={{ padding: '32px' }}>
        {/* Role Selection Tabs */}
        <div className="tabs-container">
          <button 
            className={`tab-btn ${role === 'user' ? 'active' : ''}`}
            onClick={() => {
              setRole('user');
              setErrorMsg('');
            }}
          >
            👤 Customer / Shop
          </button>
          <button 
            className={`tab-btn ${role === 'driver' ? 'active' : ''}`}
            onClick={() => {
              setRole('driver');
              setErrorMsg('');
            }}
          >
            🛵 Driver / Carrier
          </button>
        </div>

        <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>
          {isLoginMode ? 'Welcome Back' : 'Create Account'}
        </h2>

        {errorMsg && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.3)', 
            color: '#fca5a5', 
            padding: '12px', 
            borderRadius: '6px', 
            fontSize: '0.9rem', 
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="e.g. Alex Mercer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              className="glass-input" 
              placeholder="e.g. alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {!isLoginMode && (
            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                className="glass-input" 
                placeholder="e.g. +1 (555) 019-9922"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          )}

          {/* Driver specific register options */}
          {!isLoginMode && role === 'driver' && (
            <div className="form-row">
              <div className="form-group">
                <label>Vehicle Class</label>
                <select 
                  className="glass-input glass-select"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                >
                  <option value="bike">🚲 Eco-E-Bike</option>
                  <option value="eloader">🛺 UniVolt E-Loader</option>
                  <option value="van">🚐 Veloce Cargo Van</option>
                  <option value="boxtruck">🚚 Titan Box Truck</option>
                  <option value="heavyhauler">🚛 Hercules Heavy Hauler</option>
                </select>
              </div>
              <div className="form-group">
                <label>Vehicle Number Plate</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="e.g. VAN-404-XYZ"
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  required={role === 'driver'}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="glass-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
            {isLoginMode ? 'Login Securely' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            {isLoginMode ? "Don't have an account? " : "Already have an account? "}
          </span>
          <span 
            style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
            onClick={() => {
              setIsLoginMode(!isLoginMode);
              setErrorMsg('');
            }}
          >
            {isLoginMode ? 'Register Here' : 'Login Here'}
          </span>
        </div>

        {/* Demo Credentials Box */}
        <div className="demo-box">
          <div className="demo-title">
            <span>⚡</span> Quick Demo Login (One-Click)
          </div>
          <div className="demo-credentials">
            <div className="demo-credential-row">
              <span>👤 User: user@uniroute.com</span>
              <button 
                className="btn btn-outline btn-small" 
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                onClick={() => triggerDemoLogin('user@uniroute.com', 'user')}
              >
                Login
              </button>
            </div>
            <hr style={{ border: '0', borderTop: '1px solid rgba(255,255,255,0.05)', margin: '4px 0' }} />
            <div className="demo-credential-row">
              <span>🚲 Rider: driver-bike@uniroute.com</span>
              <button 
                className="btn btn-outline btn-small" 
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                onClick={() => triggerDemoLogin('driver-bike@uniroute.com', 'driver')}
              >
                Login
              </button>
            </div>
            <div className="demo-credential-row">
              <span>🚐 Van: driver-van@uniroute.com</span>
              <button 
                className="btn btn-outline btn-small" 
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                onClick={() => triggerDemoLogin('driver-van@uniroute.com', 'driver')}
              >
                Login
              </button>
            </div>
            <div className="demo-credential-row">
              <span>🚚 Truck: driver-truck@uniroute.com</span>
              <button 
                className="btn btn-outline btn-small" 
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                onClick={() => triggerDemoLogin('driver-truck@uniroute.com', 'driver')}
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <span className="nav-link" onClick={() => setPage('landing')}>← Back to Homepage</span>
      </div>
    </div>
  );
}
