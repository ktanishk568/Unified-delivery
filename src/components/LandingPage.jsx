import React, { useState } from 'react';
import { suggestVehicle } from '../utils/vehicleSuggestEngine';

export default function LandingPage({ setPage }) {
  // AI Suggester widget state
  const [goodsType, setGoodsType] = useState('groceries');
  const [weight, setWeight] = useState('10');
  const [length, setLength] = useState('0.4');
  const [width, setWidth] = useState('0.3');
  const [height, setHeight] = useState('0.3');
  const [distance, setDistance] = useState('5');
  const [suggestion, setSuggestion] = useState(null);

  const handleSuggest = (e) => {
    e.preventDefault();
    const result = suggestVehicle({
      goodsType,
      weight: parseFloat(weight),
      length: parseFloat(length),
      width: parseFloat(width),
      height: parseFloat(height),
      distance: parseFloat(distance)
    });
    setSuggestion(result);
  };

  const getVehicleIcon = (iconName) => {
    switch (iconName) {
      case 'bike': return '🚲';
      case 'eloader': return '🛺';
      case 'van': return ' Vans 🚐';
      case 'truck': return '🚚';
      case 'heavyhauler': return '🚛';
      default: return '📦';
    }
  };

  return (
    <div className="container">
      {/* Navigation */}
      <header className="header-nav">
        <div className="logo" onClick={() => setPage('landing')}>
          <span className="logo-icon">⚡</span> UniRoute
        </div>
        <nav className="nav-links">
          <span className="nav-link active" onClick={() => setPage('landing')}>Home</span>
          <span className="nav-link" onClick={() => setPage('auth')}>Login</span>
          <button className="btn btn-primary btn-small" onClick={() => setPage('auth')}>
            Get Started
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section style={{ textAlign: 'center', padding: '60px 0 40px', maxWidth: '800px', margin: '0 auto' }}>
        <span className="badge badge-accepted" style={{ marginBottom: '16px' }}>
          ✨ AI-Powered Logistics for Campus & City
        </span>
        <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1', marginBottom: '24px', fontWeight: '800' }}>
          Move Anything, <span style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Smarter & Faster</span>
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '32px', color: 'var(--text-secondary)' }}>
          Whether you are a local grocery shop delivering fresh produce, a student relocating dorms, or a working professional shifting apartments—our AI Suggester finds the perfect, most affordable vehicle for you instantly.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => setPage('auth')}>
            Book a Delivery
          </button>
          <button className="btn btn-outline" onClick={() => setPage('auth')}>
            Join as Driver
          </button>
        </div>
      </section>

      {/* Core Features / Services Grid */}
      <section style={{ padding: '60px 0' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '2rem' }}>Designed For All Your Moving Needs</h2>
        <div className="grid-3">
          <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ fontSize: '2.5rem' }}>🛍️</div>
            <h3>Local Grocery Stores</h3>
            <p>On-demand courier delivery for grocery stores. Get fresh food and daily essentials delivered to customers using eco-friendly E-Bikes and E-Loaders.</p>
          </div>
          <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ fontSize: '2.5rem' }}>🎒</div>
            <h3>Student Dorm Shifting</h3>
            <p>Affordable relocation helper for college students. Load suitcases, boxes, study furniture, and laundry bags. Low prices fitting a student budget.</p>
          </div>
          <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ fontSize: '2.5rem' }}>💼</div>
            <h3>Apartment Shifting</h3>
            <p>Perfect for working professionals shifting 1-2 BHK apartments. Titan box trucks and professional delivery drivers handle tables, couches, and appliances.</p>
          </div>
        </div>
      </section>

      {/* Interactive AI Suggester Widget Section */}
      <section style={{ padding: '60px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="grid-2" style={{ alignItems: 'center' }}>
          {/* Form Side */}
          <div>
            <span className="badge badge-pending" style={{ marginBottom: '12px' }}>📊 Smart Calculator</span>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '16px' }}>Try the AI Auto-Vehicle Suggester</h2>
            <p style={{ marginBottom: '32px' }}>
              Input your cargo dimensions and weight below. Our algorithm calculates volume and dimensions to recommend the most optimal, eco-friendly, and cost-efficient vehicle.
            </p>

            <form onSubmit={handleSuggest} className="glass-panel" style={{ padding: '24px' }}>
              <div className="form-group">
                <label>Cargo Category</label>
                <select 
                  className="glass-input glass-select"
                  value={goodsType}
                  onChange={(e) => setGoodsType(e.target.value)}
                >
                  <option value="groceries">Groceries & Small Parcels</option>
                  <option value="boxes">Boxes & Luggage</option>
                  <option value="furniture">Furniture & Appliances</option>
                  <option value="house_shift">House Shifting (Entire Room/Apt)</option>
                  <option value="documents">Documents & Envelopes</option>
                  <option value="other">Other Bulky Cargo</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Weight (kg)</label>
                  <input 
                    type="number" 
                    className="glass-input" 
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    required
                    min="0.1"
                    step="any"
                  />
                </div>
                <div className="form-group">
                  <label>Trip Distance (km)</label>
                  <input 
                    type="number" 
                    className="glass-input" 
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    required
                    min="1"
                  />
                </div>
              </div>

              <label>Dimensions (Length × Width × Height in Meters)</label>
              <div className="form-row-3">
                <div className="form-group">
                  <input 
                    type="number" 
                    placeholder="L (m)"
                    className="glass-input" 
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    required
                    min="0.05"
                    step="any"
                  />
                </div>
                <div className="form-group">
                  <input 
                    type="number" 
                    placeholder="W (m)"
                    className="glass-input" 
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    required
                    min="0.05"
                    step="any"
                  />
                </div>
                <div className="form-group">
                  <input 
                    type="number" 
                    placeholder="H (m)"
                    className="glass-input" 
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    required
                    min="0.05"
                    step="any"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                ⚡ Suggest Best Vehicle
              </button>
            </form>
          </div>

          {/* Results Side */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {suggestion ? (
              <div className="glass-panel glass-panel-glow-primary" style={{ padding: '32px', width: '100%', maxWidth: '450px' }}>
                <span className="badge badge-delivered" style={{ marginBottom: '16px' }}>
                  🎯 Recommendation Ready
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                  <div style={{ fontSize: '3.5rem', background: 'rgba(0, 242, 254, 0.1)', padding: '12px', borderRadius: '12px' }}>
                    {getVehicleIcon(suggestion.vehicle.icon)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{suggestion.vehicle.name}</h3>
                    <p style={{ color: 'var(--primary)', fontWeight: '600' }}>{suggestion.vehicle.type}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span>Estimated Price:</span>
                  <span style={{ fontWeight: '700', color: 'var(--success)', fontSize: '1.2rem' }}>${suggestion.estimatedPrice}</span>
                </div>

                <div style={{ display: 'flex', justifyBetween: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                  <span>Calculated Volume:</span>
                  <span style={{ color: 'var(--text-primary)' }}>{suggestion.volume.toFixed(3)} m³</span>
                </div>

                <div style={{ display: 'flex', justifyBetween: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                  <span>Carbon Impact:</span>
                  <span style={{ color: suggestion.vehicle.emissions.includes('Zero') || suggestion.vehicle.emissions.includes('Low') ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                    {suggestion.vehicle.emissions}
                  </span>
                </div>

                <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px' }}>AI Decision Log:</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{suggestion.rationale}</p>
                </div>

                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '24px' }}
                  onClick={() => setPage('auth')}
                >
                  Confirm & Book This Vehicle
                </button>
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '40px', width: '100%', maxWidth: '450px', textAlign: 'center', borderStyle: 'dashed' }}>
                <div className="animated-float" style={{ fontSize: '4rem', marginBottom: '20px' }}>🤖</div>
                <h3>Awaiting Cargo Details</h3>
                <p style={{ marginTop: '12px', fontSize: '0.95rem' }}>
                  Fill in the goods size and weight inputs on the left to trigger the AI auto-suggester.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '40px 0 20px', textAlign: 'center', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <p>© 2026 UniRoute Logistics Inc. All rights reserved.</p>
        <p style={{ marginTop: '8px' }}>Designed for local merchants, student relocations, and city shifting.</p>
      </footer>
    </div>
  );
}
