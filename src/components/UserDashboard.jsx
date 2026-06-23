import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { suggestVehicle } from '../utils/vehicleSuggestEngine';
import InteractiveMap from './InteractiveMap';

export const CITIES = [
  { name: 'Seattle', x: 80, y: 70 },
  { name: 'San Francisco', x: 60, y: 180 },
  { name: 'Los Angeles', x: 80, y: 260 },
  { name: 'Denver', x: 220, y: 160 },
  { name: 'Houston', x: 280, y: 300 },
  { name: 'Chicago', x: 380, y: 120 },
  { name: 'Boston', x: 520, y: 70 },
  { name: 'New York City', x: 500, y: 110 },
  { name: 'Washington DC', x: 480, y: 160 },
  { name: 'Atlanta', x: 420, y: 240 },
  { name: 'Miami', x: 490, y: 320 }
];

export default function UserDashboard({ setPage }) {
  const { currentUser, bookings, createBooking, rateBooking, logout, updateBookingStatus } = useContext(AppContext);
  
  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'history'
  
  // Form Booking State
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupDetails, setPickupDetails] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [dropoffDetails, setDropoffDetails] = useState('');
  const [goodsType, setGoodsType] = useState('groceries');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [distance, setDistance] = useState('5');
  
  // Suggestion results
  const [suggestion, setSuggestion] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  // Auto-logout helper if session clears
  useEffect(() => {
    if (!currentUser) {
      setPage('landing');
    }
  }, [currentUser, setPage]);

  // Filter bookings for current logged-in user
  const userBookings = bookings.filter(b => b.userId === (currentUser?.id || ''));
  
  // Get active booking (first non-delivered booking) for tracking
  const activeBooking = userBookings.find(b => b.status !== 'delivered') || null;

  // Sync selected booking for tracking map
  useEffect(() => {
    if (activeBooking) {
      setSelectedBookingId(activeBooking.id);
    } else if (userBookings.length > 0 && !selectedBookingId) {
      setSelectedBookingId(userBookings[0].id);
    }
  }, [activeBooking, userBookings, selectedBookingId]);

  const currentTrackingBooking = bookings.find(b => b.id === selectedBookingId) || activeBooking || userBookings[0];

  // Auto calculate distance when pickup/dropoff city changes
  useEffect(() => {
    if (pickupAddress && dropoffAddress) {
      if (pickupAddress === dropoffAddress) {
        setDistance('8'); // local delivery fallback
      } else {
        const p = CITIES.find(c => c.name === pickupAddress);
        const d = CITIES.find(c => c.name === dropoffAddress);
        if (p && d) {
          const dx = p.x - d.x;
          const dy = p.y - d.y;
          // Scale pixel distance to realistic kms (e.g. NYC to Boston ~ 350km)
          const calculatedDist = Math.max(15, Math.round(Math.sqrt(dx * dx + dy * dy) * 6.5));
          setDistance(calculatedDist.toString());
        }
      }
    }
  }, [pickupAddress, dropoffAddress]);

  const handleRunAISuggester = (e) => {
    if (e) e.preventDefault();
    if (!weight || !length || !width || !height) return;

    const result = suggestVehicle({
      goodsType,
      weight,
      length,
      width,
      height,
      distance
    });
    setSuggestion(result);
  };

  // Re-run AI suggester when specifications change
  useEffect(() => {
    if (weight && length && width && height && distance) {
      handleRunAISuggester();
    }
  }, [goodsType, weight, length, width, height, distance]);

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (!suggestion) return;

    const fullPickup = pickupDetails ? `${pickupAddress} (${pickupDetails})` : pickupAddress;
    const fullDropoff = dropoffDetails ? `${dropoffAddress} (${dropoffDetails})` : dropoffAddress;

    const res = createBooking({
      goodsType,
      description: description || `${goodsType} delivery`,
      weight,
      volume: suggestion.volume,
      pickupAddress: fullPickup,
      dropoffAddress: fullDropoff,
      vehicleType: suggestion.vehicle.id,
      price: suggestion.estimatedPrice
    });

    if (res.success) {
      setBookingSuccess(true);
      // Reset form
      setPickupAddress('');
      setPickupDetails('');
      setDropoffAddress('');
      setDropoffDetails('');
      setGoodsType('groceries');
      setDescription('');
      setWeight('');
      setLength('');
      setWidth('');
      setHeight('');
      setDistance('5');
      setSuggestion(null);
      
      // Auto switch tabs after 2 seconds
      setTimeout(() => {
        setBookingSuccess(false);
        setActiveTab('history');
        if (res.booking) {
          setSelectedBookingId(res.booking.id);
        }
      }, 2000);
    }
  };

  const getVehicleName = (id) => {
    switch (id) {
      case 'bike': return 'Eco-E-Bike';
      case 'eloader': return 'UniVolt E-Loader';
      case 'van': return 'Veloce Cargo Van';
      case 'boxtruck': return 'Titan Box Truck';
      case 'heavyhauler': return 'Hercules Heavy Hauler';
      default: return 'Standard Vehicle';
    }
  };

  const getVehicleIcon = (iconName) => {
    switch (iconName) {
      case 'bike': return '🚲';
      case 'eloader': return '🛺';
      case 'van': return '🚐';
      case 'truck': return '🚚';
      case 'heavyhauler': return '🚛';
      default: return '📦';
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
            <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>👤 Customer Account</div>
          </div>
          <button className="btn btn-outline btn-small" onClick={logout}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="dashboard-layout">
        {/* Left Column: Form & History List */}
        <div>
          {/* Navigation tabs */}
          <div className="tabs-container">
            <button 
              className={`tab-btn ${activeTab === 'book' ? 'active' : ''}`}
              onClick={() => setActiveTab('book')}
            >
              📝 Book Cargo
            </button>
            <button 
              className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              📂 History & Tracking ({userBookings.length})
            </button>
          </div>

          {activeTab === 'book' ? (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Request Delivery</h2>
              
              {bookingSuccess && (
                <div style={{ 
                  background: 'var(--success-glow)', 
                  border: '1px solid var(--success)', 
                  color: '#a7f3d0', 
                  padding: '12px', 
                  borderRadius: '6px', 
                  fontSize: '0.95rem', 
                  marginBottom: '20px',
                  textAlign: 'center',
                  fontWeight: 600
                }}>
                  🎉 Booking Placed Successfully! Matching Driver...
                </div>
              )}

              <form onSubmit={handleBookSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Pickup City</label>
                    <select 
                      className="glass-input glass-select"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      required
                    >
                      <option value="">Select Pickup City</option>
                      {CITIES.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Pickup Details (Optional)</label>
                    <input 
                      type="text" 
                      className="glass-input" 
                      placeholder="e.g. 5th Ave / Dorm Room A"
                      value={pickupDetails}
                      onChange={(e) => setPickupDetails(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Dropoff City</label>
                    <select 
                      className="glass-input glass-select"
                      value={dropoffAddress}
                      onChange={(e) => setDropoffAddress(e.target.value)}
                      required
                    >
                      <option value="">Select Dropoff City</option>
                      {CITIES.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Dropoff Details (Optional)</label>
                    <input 
                      type="text" 
                      className="glass-input" 
                      placeholder="e.g. Apt 4C / 100 Main St"
                      value={dropoffDetails}
                      onChange={(e) => setDropoffDetails(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Cargo Type</label>
                    <select 
                      className="glass-input glass-select"
                      value={goodsType}
                      onChange={(e) => setGoodsType(e.target.value)}
                    >
                      <option value="groceries">Local Groceries</option>
                      <option value="boxes">Luggage / Moving Boxes</option>
                      <option value="furniture">Furniture / Appliances</option>
                      <option value="house_shift">House Shifting (Dorm/Apt)</option>
                      <option value="documents">Documents / Parcels</option>
                      <option value="other">Other Cargo</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Approx. Distance (km)</label>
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

                <div className="form-group">
                  <label>Cargo Description</label>
                  <input 
                    type="text" 
                    className="glass-input"
                    placeholder="e.g. 3 moving boxes and a laundry bag"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div style={{ padding: '16px 0 8px', borderTop: '1px solid var(--border-color)', marginTop: '24px' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--text-secondary)' }}>Cargo Dimensions & Weight</h3>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Weight (kg)</label>
                    <input 
                      type="number" 
                      className="glass-input"
                      placeholder="e.g. 25"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
                      min="0.1"
                      step="any"
                    />
                  </div>
                  <div className="form-group">
                    <label>Length (m)</label>
                    <input 
                      type="number" 
                      className="glass-input"
                      placeholder="e.g. 0.8"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      required
                      min="0.05"
                      step="any"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Width (m)</label>
                    <input 
                      type="number" 
                      className="glass-input"
                      placeholder="e.g. 0.6"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      required
                      min="0.05"
                      step="any"
                    />
                  </div>
                  <div className="form-group">
                    <label>Height (m)</label>
                    <input 
                      type="number" 
                      className="glass-input"
                      placeholder="e.g. 0.5"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      required
                      min="0.05"
                      step="any"
                    />
                  </div>
                </div>

                {suggestion && (
                  <div className="glass-panel" style={{ padding: '16px', background: 'rgba(0,242,254,0.02)', borderColor: 'var(--primary)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                        🤖 AI Vehicle Suggested
                      </span>
                      <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--success)' }}>
                        ${suggestion.estimatedPrice}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '2rem' }}>{getVehicleIcon(suggestion.vehicle.icon)}</span>
                      <div>
                        <div style={{ fontWeight: '700' }}>{suggestion.vehicle.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{suggestion.vehicle.type}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', marginTop: '10px', color: 'var(--text-secondary)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                      {suggestion.rationale}
                    </p>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%' }}
                  disabled={!suggestion}
                >
                  Confirm Shifting Request
                </button>
              </form>
            </div>
          ) : (
            /* History List */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {userBookings.length === 0 ? (
                <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
                  <p>You haven't requested any deliveries yet.</p>
                  <button className="btn btn-primary btn-small" style={{ marginTop: '16px' }} onClick={() => setActiveTab('book')}>
                    Create First Booking
                  </button>
                </div>
              ) : (
                userBookings.map(b => (
                  <div 
                    key={b.id} 
                    className={`glass-panel card-clickable ${selectedBookingId === b.id ? 'glass-panel-glow-primary' : ''}`}
                    style={{ padding: '20px' }}
                    onClick={() => setSelectedBookingId(b.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div>
                        <span className={`badge badge-${b.status}`}>
                          {b.status.replace('_', ' ')}
                        </span>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          {new Date(b.date).toLocaleDateString()} at {new Date(b.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <span style={{ fontWeight: '700', color: 'var(--primary)' }}>${b.price}</span>
                    </div>

                    <div style={{ fontSize: '0.9rem', marginBottom: '8px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>From: </span>{b.pickupAddress}
                    </div>
                    <div style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>To: </span>{b.dropoffAddress}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', fontSize: '0.85rem' }}>
                      <div>
                        <span>Vehicle: {getVehicleName(b.vehicleType)}</span>
                      </div>
                      <div>
                        {b.driverName ? (
                          <span style={{ color: 'var(--text-secondary)' }}>Driver: <strong>{b.driverName}</strong></span>
                        ) : (
                          <span style={{ color: 'var(--warning)', fontSize: '0.8rem' }}>Searching for driver...</span>
                        )}
                      </div>
                    </div>

                    {/* Driver Rating Widget (Only for completed bookings with no rating) */}
                    {b.status === 'delivered' && b.rating === null && (
                      <div style={{ marginTop: '16px', background: 'rgba(16, 185, 129, 0.05)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#a7f3d0', marginBottom: '8px' }}>
                          Rate your delivery driver:
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              className="btn btn-outline btn-small"
                              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                rateBooking(b.id, star);
                              }}
                            >
                              {star} ⭐
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {b.status === 'delivered' && b.rating !== null && (
                      <div style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        You rated: {'⭐'.repeat(b.rating)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Column: Tracking & Active Visual Map */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>Real-time Delivery Tracking</h2>
            
            {currentTrackingBooking ? (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <InteractiveMap 
                  status={currentTrackingBooking.status} 
                  pickupAddress={currentTrackingBooking.pickupAddress} 
                  dropoffAddress={currentTrackingBooking.dropoffAddress} 
                  vehicleType={currentTrackingBooking.vehicleType}
                />

                {/* Progress Checklist timeline */}
                <div className="tracking-steps">
                  <div className={`tracking-step ${
                    currentTrackingBooking.status === 'pending' || 
                    currentTrackingBooking.status === 'accepted' || 
                    currentTrackingBooking.status === 'at_pickup' || 
                    currentTrackingBooking.status === 'in_transit' || 
                    currentTrackingBooking.status === 'delivered' ? 'completed' : ''
                  } ${currentTrackingBooking.status === 'pending' ? 'active' : ''}`}>
                    <div className="tracking-step-title">Order Placed & AI Suggested</div>
                    <div className="tracking-step-time">Suggested: {getVehicleName(currentTrackingBooking.vehicleType)}</div>
                  </div>

                  <div className={`tracking-step ${
                    currentTrackingBooking.status === 'accepted' || 
                    currentTrackingBooking.status === 'at_pickup' || 
                    currentTrackingBooking.status === 'in_transit' || 
                    currentTrackingBooking.status === 'delivered' ? 'completed' : ''
                  } ${currentTrackingBooking.status === 'accepted' ? 'active' : ''}`}>
                    <div className="tracking-step-title">Driver Assigned</div>
                    <div className="tracking-step-time">
                      {currentTrackingBooking.driverName ? `Assigned to ${currentTrackingBooking.driverName}` : 'Finding online driver...'}
                    </div>
                  </div>

                  <div className={`tracking-step ${
                    currentTrackingBooking.status === 'at_pickup' || 
                    currentTrackingBooking.status === 'in_transit' || 
                    currentTrackingBooking.status === 'delivered' ? 'completed' : ''
                  } ${currentTrackingBooking.status === 'at_pickup' ? 'active' : ''}`}>
                    <div className="tracking-step-title">At Pickup Location</div>
                    <div className="tracking-step-time">Arrived at: {currentTrackingBooking.pickupAddress}</div>
                  </div>

                  <div className={`tracking-step ${
                    currentTrackingBooking.status === 'in_transit' || 
                    currentTrackingBooking.status === 'delivered' ? 'completed' : ''
                  } ${currentTrackingBooking.status === 'in_transit' ? 'active' : ''}`}>
                    <div className="tracking-step-title">In Transit to Destination</div>
                    <div className="tracking-step-time">Headed to: {currentTrackingBooking.dropoffAddress}</div>
                  </div>

                  <div className={`tracking-step ${
                    currentTrackingBooking.status === 'delivered' ? 'completed' : ''
                  } ${currentTrackingBooking.status === 'delivered' ? 'active' : ''}`}>
                    <div className="tracking-step-title">Delivered</div>
                    <div className="tracking-step-time">Completed successfully</div>
                  </div>
                </div>

                {/* Local Demo Simulation Controls for testing without opening multiple tabs */}
                <div style={{ 
                  marginTop: 'auto', 
                  paddingTop: '24px', 
                  borderTop: '1px solid var(--border-color)',
                  background: 'rgba(0, 242, 254, 0.02)',
                  padding: '16px',
                  borderRadius: '12px',
                  marginTop: '24px',
                  border: '1px dashed rgba(0, 242, 254, 0.15)'
                }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                    🛠️ Demo Simulator Controls
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Since there is no driver active on this device, use these buttons to trigger live map movements!
                  </p>
                  
                  {/* If the order has no driver assigned, user can assign one of our preseeded drivers manually for demo purposes */}
                  {currentTrackingBooking.status === 'pending' && (
                    <button 
                      className="btn btn-outline btn-small"
                      style={{ width: '100%', marginBottom: '8px' }}
                      onClick={() => updateBookingStatus(currentTrackingBooking.id, 'accepted')}
                    >
                      Step 1: Assign Demo Driver
                    </button>
                  )}
                  {currentTrackingBooking.status === 'accepted' && (
                    <button 
                      className="btn btn-outline btn-small"
                      style={{ width: '100%', marginBottom: '8px' }}
                      onClick={() => updateBookingStatus(currentTrackingBooking.id, 'at_pickup')}
                    >
                      Step 2: Arrive at Pickup
                    </button>
                  )}
                  {currentTrackingBooking.status === 'at_pickup' && (
                    <button 
                      className="btn btn-outline btn-small"
                      style={{ width: '100%', marginBottom: '8px' }}
                      onClick={() => updateBookingStatus(currentTrackingBooking.id, 'in_transit')}
                    >
                      Step 3: Start Driving (Transit)
                    </button>
                  )}
                  {currentTrackingBooking.status === 'in_transit' && (
                    <button 
                      className="btn btn-outline btn-small"
                      style={{ width: '100%' }}
                      onClick={() => updateBookingStatus(currentTrackingBooking.id, 'delivered')}
                    >
                      Step 4: Mark Delivered
                    </button>
                  )}
                  {currentTrackingBooking.status === 'delivered' && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600, textAlign: 'center' }}>
                      ✅ Delivery simulation completed.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '12px', padding: '40px 20px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📍</div>
                <h4>No Active Bookings to Track</h4>
                <p style={{ fontSize: '0.85rem', marginTop: '8px', maxWidth: '300px' }}>
                  Once you request a shifting or grocery delivery, the live pathfinding route and driver coordinate tracking will show up here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
