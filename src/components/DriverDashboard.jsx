import React, { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import InteractiveMap from './InteractiveMap';

export default function DriverDashboard({ setPage }) {
  const { 
    currentUser, 
    bookings, 
    acceptBooking, 
    updateBookingStatus, 
    toggleDriverAvailability, 
    logout 
  } = useContext(AppContext);

  // Auto-logout helper if session clears
  useEffect(() => {
    if (!currentUser) {
      setPage('landing');
    }
  }, [currentUser, setPage]);

  // Find driver's bookings
  const driverBookings = bookings.filter(b => b.driverId === currentUser?.id);
  
  // Find current active booking for this driver
  const activeJob = driverBookings.find(b => b.status !== 'delivered') || null;

  // Find available pending bookings that match this driver's vehicle class
  const availablePendingJobs = bookings.filter(b => 
    b.status === 'pending' && 
    b.vehicleType === currentUser?.vehicleType &&
    currentUser?.isAvailable
  );

  const getVehicleLabel = (type) => {
    switch (type) {
      case 'bike': return '🚲 Eco-E-Bike';
      case 'eloader': return '🛺 UniVolt E-Loader';
      case 'van': return '🚐 Veloce Cargo Van';
      case 'boxtruck': return '🚚 Titan Box Truck';
      case 'heavyhauler': return '🚛 Hercules Heavy Hauler';
      default: return '🚗 Cargo Carrier';
    }
  };

  const getGoodsLabel = (g) => {
    switch (g) {
      case 'groceries': return '🛍️ Local Groceries';
      case 'boxes': return '📦 Moving Boxes';
      case 'furniture': return '🛋️ Furniture';
      case 'house_shift': return '🏢 Dorm/Apt Shifting';
      case 'documents': return '✉️ Documents';
      default: return '📦 Cargo';
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <header className="header-nav">
        <div className="logo" onClick={() => setPage('landing')}>
          <span className="logo-icon">⚡</span> UniRoute
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{currentUser?.name}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: '600' }}>
              {getVehicleLabel(currentUser?.vehicleType)} ({currentUser?.vehicleNo})
            </div>
          </div>
          <button className="btn btn-outline btn-small" onClick={logout}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Driver Statistics Grid */}
      <section className="stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-label">Total Earnings</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            ${currentUser?.earnings?.toFixed(2) || '0.00'}
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-label">Total Trips</div>
          <div className="stat-value">{currentUser?.tripsCount || 0}</div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-label">Customer Rating</div>
          <div className="stat-value" style={{ color: '#fbbf24' }}>
            {currentUser?.rating?.toFixed(1) || '5.0'} ⭐
          </div>
        </div>
        <div className="glass-panel stat-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="stat-label" style={{ marginBottom: '8px' }}>Duty Status</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ 
              fontWeight: '700', 
              fontSize: '0.95rem',
              color: currentUser?.isAvailable ? 'var(--success)' : 'var(--danger)'
            }}>
              {currentUser?.isAvailable ? 'ONLINE & READY' : 'ON JOB / OFFLINE'}
            </span>
            <button 
              className={`btn btn-small ${currentUser?.isAvailable ? 'btn-danger' : 'btn-primary'}`}
              style={{ padding: '6px 12px', fontSize: '0.75rem' }}
              disabled={!!activeJob} // Can't go offline during a job
              onClick={() => toggleDriverAvailability(currentUser.id)}
            >
              Toggle
            </button>
          </div>
        </div>
      </section>

      {/* Main Layout Grid */}
      <div className="dashboard-layout">
        {/* Left Side: Jobs Queues */}
        <div>
          {activeJob ? (
            /* Active Job details on left */
            <div className="glass-panel" style={{ padding: '24px', borderColor: 'var(--secondary)' }}>
              <span className="badge badge-pickup" style={{ marginBottom: '16px' }}>
                📍 Active Delivery Job
              </span>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Job Overview</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                <div style={{ fontSize: '0.95rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Customer: </span>
                  <strong>{activeJob.userName}</strong>
                </div>
                <div style={{ fontSize: '0.95rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Cargo: </span>
                  {getGoodsLabel(activeJob.goodsType)} - <em>{activeJob.description}</em>
                </div>
                <div style={{ fontSize: '0.95rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Weight & Volume: </span>
                  {activeJob.weight} kg | {activeJob.volume?.toFixed(3)} m³
                </div>
                <hr style={{ border: '0', borderTop: '1px solid var(--border-color)' }} />
                <div style={{ fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Pickup From: </span>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>{activeJob.pickupAddress}</div>
                </div>
                <div style={{ fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Dropoff To: </span>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>{activeJob.dropoffAddress}</div>
                </div>
              </div>

              {/* Status progression triggers */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {activeJob.status === 'accepted' && (
                  <button 
                    className="btn btn-secondary"
                    onClick={() => updateBookingStatus(activeJob.id, 'at_pickup')}
                  >
                    📍 I have arrived at Pickup Address
                  </button>
                )}
                {activeJob.status === 'at_pickup' && (
                  <button 
                    className="btn btn-secondary"
                    onClick={() => updateBookingStatus(activeJob.id, 'in_transit')}
                  >
                    🚚 Start Transit (Driving to Dropoff)
                  </button>
                )}
                {activeJob.status === 'in_transit' && (
                  <button 
                    className="btn btn-primary"
                    onClick={() => updateBookingStatus(activeJob.id, 'delivered')}
                  >
                    ✅ Mark Delivery as Completed
                  </button>
                )}
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', fontStyle: 'italic' }}>
                  Updating this status will immediately animate the customer's live tracking map.
                </div>
              </div>
            </div>
          ) : (
            /* Incoming Jobs Board */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Available Requests ({availablePendingJobs.length})</h3>
              
              {!currentUser?.isAvailable && (
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderStyle: 'dashed' }}>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    You are currently **OFFLINE** or **ON JOB**. Toggle your status to Online to view incoming requests matching your {getVehicleLabel(currentUser?.vehicleType)}.
                  </p>
                </div>
              )}

              {currentUser?.isAvailable && availablePendingJobs.length === 0 && (
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderStyle: 'dashed' }}>
                  <div className="loading-spinner" style={{ margin: '0 auto 16px' }}></div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Waiting for shifting or grocery delivery requests matching a <strong>{getVehicleLabel(currentUser?.vehicleType)}</strong>...
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    Tip: Go to your Customer tab, make a new booking with dimensions that suggest your vehicle type, and it will appear here instantly!
                  </p>
                </div>
              )}

              {currentUser?.isAvailable && availablePendingJobs.map(job => (
                <div key={job.id} className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <span className="badge badge-pending">PENDING REQUEST</span>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {getGoodsLabel(job.goodsType)}
                      </div>
                    </div>
                    <span style={{ fontWeight: '800', color: 'var(--success)', fontSize: '1.2rem' }}>
                      ${job.price?.toFixed(2)}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
                    <strong>Details:</strong> {job.description} ({job.weight} kg)
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', marginBottom: '20px', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px' }}>
                    <div>📍 <strong>Pickup:</strong> {job.pickupAddress}</div>
                    <div>🏁 <strong>Dropoff:</strong> {job.dropoffAddress}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button 
                      className="btn btn-primary btn-small" 
                      style={{ flex: 1 }}
                      onClick={() => acceptBooking(job.id, currentUser.id)}
                    >
                      Accept Job
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Past Earnings / Completed Jobs History */}
          <div style={{ marginTop: '32px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Trips Log ({driverBookings.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {driverBookings.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No completed trips recorded yet.</div>
              ) : (
                driverBookings.map(b => (
                  <div key={b.id} className="glass-panel" style={{ padding: '16px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span><strong>{getGoodsLabel(b.goodsType)}</strong></span>
                      <span style={{ color: 'var(--success)', fontWeight: '700' }}>+${b.price?.toFixed(2)}</span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)', marginBottom: '6px' }}>
                      {b.pickupAddress} → {b.dropoffAddress}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                      <span>Status: <strong style={{ color: b.status === 'delivered' ? 'var(--success)' : 'var(--primary)' }}>{b.status.toUpperCase()}</strong></span>
                      <span>{b.rating !== null ? `Rated: ${'⭐'.repeat(b.rating)}` : 'No rating yet'}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Map & Route View */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', height: '100%' }}>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '16px' }}>Live Navigation Map</h3>
            
            {activeJob ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <InteractiveMap 
                  status={activeJob.status} 
                  pickupAddress={activeJob.pickupAddress} 
                  dropoffAddress={activeJob.dropoffAddress} 
                  vehicleType={activeJob.vehicleType}
                />
                
                <div style={{ padding: '16px', background: 'rgba(157, 78, 221, 0.05)', border: '1px solid rgba(157, 78, 221, 0.2)', borderRadius: '12px' }}>
                  <div style={{ fontWeight: '700', color: 'var(--secondary)', marginBottom: '8px' }}>Navigation Mode Active</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Your vehicle is tracked. Move through the logistics statuses using the panels on the left to direct cargo movement.
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ height: '380px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-muted)', padding: '40px 20px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🗺️</div>
                <h4>Navigation Standby</h4>
                <p style={{ fontSize: '0.85rem', marginTop: '8px', maxWidth: '280px' }}>
                  Active routes and navigation directions appear here once you accept a job.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
