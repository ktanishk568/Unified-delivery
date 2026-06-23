import React, { useEffect, useRef, useState } from 'react';

export default function InteractiveMap({ status, pickupAddress, dropoffAddress, vehicleType }) {
  const canvasRef = useRef(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  const animationRef = useRef(null);
  
  // Static nodes representing "city hubs" on our grid
  const hubs = [
    { name: 'Seattle', x: 80, y: 70, label: 'Seattle' },
    { name: 'San Francisco', x: 60, y: 180, label: 'San Francisco' },
    { name: 'Los Angeles', x: 80, y: 260, label: 'Los Angeles' },
    { name: 'Denver', x: 220, y: 160, label: 'Denver' },
    { name: 'Houston', x: 280, y: 300, label: 'Houston' },
    { name: 'Chicago', x: 380, y: 120, label: 'Chicago' },
    { name: 'Boston', x: 520, y: 70, label: 'Boston' },
    { name: 'New York City', x: 500, y: 110, label: 'New York' },
    { name: 'Washington DC', x: 480, y: 160, label: 'Washington' },
    { name: 'Atlanta', x: 420, y: 240, label: 'Atlanta' },
    { name: 'Miami', x: 490, y: 320, label: 'Miami' }
  ];

  // Derive coordinates based on address names, fallback to random but stable grid coords
  const getCoords = (address, defaultHubIndex) => {
    if (!address) return hubs[defaultHubIndex];
    
    const matchedHub = hubs.find(h => 
      address.toLowerCase().includes(h.label.toLowerCase()) || 
      address.toLowerCase().includes(h.name.toLowerCase()) ||
      h.name.toLowerCase().includes(address.toLowerCase())
    );

    if (matchedHub) return matchedHub;

    // Deterministic hash based on address string to keep points stable on re-renders
    let hash = 0;
    for (let i = 0; i < address.length; i++) {
      hash = address.charCodeAt(i) + ((hash << 5) - hash);
    }
    const x = 100 + Math.abs(hash % 400);
    const y = 80 + Math.abs((hash >> 8) % 220);
    return { x, y, label: address.substring(0, 15) + '...' };
  };

  const pickupNode = getCoords(pickupAddress, 0);
  const dropoffNode = getCoords(dropoffAddress, 7); // Default to New York City
  const driverBaseNode = { x: Math.max(10, pickupNode.x - 30), y: Math.min(370, pickupNode.y + 20), label: 'Driver Base' }; // Driver starts near pickup

  // Reset or run animation loop depending on status
  useEffect(() => {
    let startTime = null;
    const duration = 8000; // 8 seconds transit animation

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      setAnimationProgress(progress);
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    if (status === 'accepted' || status === 'in_transit') {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      setAnimationProgress(1); // Stay at terminal point
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [status]);

  // Main Canvas Draw Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid background
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    const gridSize = 30;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw main city streets (connecting nodes)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    hubs.forEach((h1, i) => {
      hubs.forEach((h2, j) => {
        // connect nearby hubs
        const dist = Math.hypot(h1.x - h2.x, h1.y - h2.y);
        if (i !== j && dist < 250) {
          ctx.beginPath();
          ctx.moveTo(h1.x, h1.y);
          ctx.lineTo(h2.x, h2.y);
          ctx.stroke();
        }
      });
    });

    // Draw roads connecting pickup/dropoff/base specifically
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(driverBaseNode.x, driverBaseNode.y);
    ctx.lineTo(pickupNode.x, pickupNode.y);
    ctx.lineTo(dropoffNode.x, dropoffNode.y);
    ctx.stroke();

    // Draw city hub markers
    hubs.forEach(h => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Node text labels
      ctx.fillStyle = '#64748b';
      ctx.font = '10px "Plus Jakarta Sans"';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, h.x, h.y - 10);
    });

    // Draw Pickup Location (Green Pulsing Marker)
    const timeScale = Date.now() * 0.005;
    const pulseSize = 6 + Math.sin(timeScale) * 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#10b981';
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(pickupNode.x, pickupNode.y, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pickupNode.x, pickupNode.y, pulseSize, 0, Math.PI * 2);
    ctx.stroke();
    
    // Draw Dropoff Location (Red Pulsing Marker)
    ctx.shadowColor = '#ef4444';
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(dropoffNode.x, dropoffNode.y, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
    ctx.beginPath();
    ctx.arc(dropoffNode.x, dropoffNode.y, pulseSize, 0, Math.PI * 2);
    ctx.stroke();

    // Reset shadow for drawing routes
    ctx.shadowBlur = 0;

    // Calculate vehicle position based on status
    let vehX = driverBaseNode.x;
    let vehY = driverBaseNode.y;
    let heading = 0;

    const lerp = (start, end, amt) => start + (end - start) * amt;

    if (status === 'pending') {
      // Vehicle is at driver base
      vehX = driverBaseNode.x;
      vehY = driverBaseNode.y;
    } else if (status === 'accepted') {
      // Animate from Driver Base to Pickup
      vehX = lerp(driverBaseNode.x, pickupNode.x, animationProgress);
      vehY = lerp(driverBaseNode.y, pickupNode.y, animationProgress);
      heading = Math.atan2(pickupNode.y - driverBaseNode.y, pickupNode.x - driverBaseNode.x);
    } else if (status === 'at_pickup') {
      // Parked at Pickup
      vehX = pickupNode.x;
      vehY = pickupNode.y;
    } else if (status === 'in_transit') {
      // Animate from Pickup to Dropoff
      vehX = lerp(pickupNode.x, dropoffNode.x, animationProgress);
      vehY = lerp(pickupNode.y, dropoffNode.y, animationProgress);
      heading = Math.atan2(dropoffNode.y - pickupNode.y, dropoffNode.x - pickupNode.x);
    } else if (status === 'delivered') {
      // Parked at Dropoff
      vehX = dropoffNode.x;
      vehY = dropoffNode.y;
    }

    // Draw active moving route line (glowing trailing effect)
    if (status === 'in_transit' && animationProgress > 0) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f2fe';
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pickupNode.x, pickupNode.y);
      ctx.lineTo(vehX, vehY);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (status === 'accepted' && animationProgress > 0) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#9d4edd';
      ctx.strokeStyle = 'rgba(157, 78, 221, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(driverBaseNode.x, driverBaseNode.y);
      ctx.lineTo(vehX, vehY);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Draw Vehicle representation
    ctx.save();
    ctx.translate(vehX, vehY);
    ctx.rotate(heading);
    
    // Glowing aura
    ctx.shadowBlur = 15;
    ctx.shadowColor = status === 'in_transit' ? '#00f2fe' : '#9d4edd';
    ctx.fillStyle = status === 'in_transit' ? '#00f2fe' : '#9d4edd';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    
    // Arrow marker pointing direction
    ctx.fillStyle = '#060913';
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Text labels for Pickup and Dropoff
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 10px "Outfit"';
    ctx.textAlign = 'left';
    ctx.fillText('PICKUP', pickupNode.x + 10, pickupNode.y + 4);
    
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px "Outfit"';
    ctx.fillText('DROPOFF', dropoffNode.x + 10, dropoffNode.y + 4);

  }, [pickupNode.x, pickupNode.y, dropoffNode.x, dropoffNode.y, animationProgress, status]);

  const getStatusText = () => {
    switch(status) {
      case 'pending': return 'Searching for driver...';
      case 'accepted': return 'Driver heading to pickup...';
      case 'at_pickup': return 'Driver arrived at pickup location';
      case 'in_transit': return 'Transit in progress...';
      case 'delivered': return 'Successfully Delivered!';
      default: return 'Awaiting status...';
    }
  };

  const getVehicleLabel = () => {
    switch(vehicleType) {
      case 'bike': return '🚲 Eco-E-Bike';
      case 'eloader': return '🛺 UniVolt E-Loader';
      case 'van': return '🚐 Veloce Cargo Van';
      case 'boxtruck': return '🚚 Titan Box Truck';
      case 'heavyhauler': return '🚛 Hercules Heavy Hauler';
      default: return '🚗 Vehicle';
    }
  };

  return (
    <div className="map-canvas-container">
      <div className="map-status-overlay">
        <div>
          <span className="map-status-dot" style={{ 
            backgroundColor: status === 'delivered' ? '#10b981' : 
                             status === 'pending' ? '#f59e0b' : '#00f2fe',
            boxShadow: status === 'delivered' ? '0 0 8px #10b981' : 
                       status === 'pending' ? '0 0 8px #f59e0b' : '0 0 8px #00f2fe'
          }}></span>
          <span style={{ marginLeft: '8px', fontSize: '0.85rem', fontWeight: 600 }}>
            {getStatusText()}
          </span>
        </div>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>
          {getVehicleLabel()}
        </div>
      </div>
      <canvas 
        ref={canvasRef} 
        width={600} 
        height={380} 
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  );
}
