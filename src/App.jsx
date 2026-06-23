import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import UserDashboard from './components/UserDashboard';
import DriverDashboard from './components/DriverDashboard';

function AppContent() {
  // Simple state router: 'landing' | 'auth' | 'user-dashboard' | 'driver-dashboard'
  const [page, setPage] = useState('landing');

  const renderPage = () => {
    switch (page) {
      case 'landing':
        return <LandingPage setPage={setPage} />;
      case 'auth':
        return <AuthPage setPage={setPage} />;
      case 'user-dashboard':
        return <UserDashboard setPage={setPage} />;
      case 'driver-dashboard':
        return <DriverDashboard setPage={setPage} />;
      default:
        return <LandingPage setPage={setPage} />;
    }
  };

  return (
    <div className="app-root">
      {renderPage()}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
