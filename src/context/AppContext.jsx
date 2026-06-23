import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

// Pre-seeded accounts for testing and demonstration
const SEED_USERS = [
  {
    id: 'user_1',
    name: 'tanishk',
    email: 'user@uniroute.com',
    password: 'password123',
    phone: '+1 555-0199',
    role: 'user'
  }
];

const SEED_DRIVERS = [
  {
    id: 'driver_1',
    name: 'Sarah Connor (Bike Rider)',
    email: 'driver-bike@uniroute.com',
    password: 'password123',
    phone: '+1 555-0101',
    role: 'driver',
    vehicleType: 'bike',
    vehicleNo: 'BIKE-E-992',
    isAvailable: true,
    rating: 4.8,
    earnings: 324.50,
    tripsCount: 18
  },
  {
    id: 'driver_2',
    name: 'John Doe (Van Driver)',
    email: 'driver-van@uniroute.com',
    password: 'password123',
    phone: '+1 555-0202',
    role: 'driver',
    vehicleType: 'van',
    vehicleNo: 'VAN-V-404',
    isAvailable: true,
    rating: 4.9,
    earnings: 850.00,
    tripsCount: 24
  },
  {
    id: 'driver_3',
    name: 'Marcus Vance (Truck Driver)',
    email: 'driver-truck@uniroute.com',
    password: 'password123',
    role: 'driver',
    phone: '+1 555-0303',
    vehicleType: 'boxtruck',
    vehicleNo: 'TRK-T-777',
    isAvailable: true,
    rating: 4.7,
    earnings: 1250.00,
    tripsCount: 15
  }
];

const SEED_BOOKINGS = [
  {
    id: 'booking_seed_1',
    userId: 'user_1',
    userName: 'tanishk',
    driverId: 'driver_2',
    driverName: 'John Doe (Van Driver)',
    goodsType: 'furniture',
    description: 'Moving a study desk and a desk chair',
    weight: 45,
    volume: 0.8,
    pickupAddress: 'Chicago (Campus Dorms)',
    dropoffAddress: 'New York City (Hillside Apartments)',
    vehicleType: 'van',
    price: 38.50,
    status: 'delivered',
    date: '2026-06-10T14:30:00Z',
    rating: 5
  },
  {
    id: 'booking_seed_2',
    userId: 'user_1',
    userName: 'tanishk',
    driverId: 'driver_1',
    driverName: 'Sarah Connor (Bike Rider)',
    goodsType: 'groceries',
    description: 'Fresh groceries from Organic Marketplace',
    weight: 8,
    volume: 0.02,
    pickupAddress: 'New York City (Organic Marketplace)',
    dropoffAddress: 'Washington DC (Dorm Room)',
    vehicleType: 'bike',
    price: 9.00,
    status: 'delivered',
    date: '2026-06-11T10:15:00Z',
    rating: 4
  }
];

export const AppProvider = ({ children }) => {
  // Load state from localStorage or initialize with seed data
  const [users, setUsers] = useState(() => {
    const data = localStorage.getItem('uniroute_users');
    if (data) {
      const parsed = JSON.parse(data);
      // Migrate old seed user name if present
      return parsed.map(u => u.name === 'Alex Mercer' ? { ...u, name: 'tanishk' } : u);
    }
    return SEED_USERS;
  });

  const [drivers, setDrivers] = useState(() => {
    const data = localStorage.getItem('uniroute_drivers');
    return data ? JSON.parse(data) : SEED_DRIVERS;
  });

  const [bookings, setBookings] = useState(() => {
    const data = localStorage.getItem('uniroute_bookings');
    if (data) {
      const parsed = JSON.parse(data);
      // Migrate old booking user names if present
      return parsed.map(b => b.userName === 'Alex Mercer' ? { ...b, userName: 'tanishk' } : b);
    }
    return SEED_BOOKINGS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const data = localStorage.getItem('uniroute_current_user');
    if (data) {
      const parsed = JSON.parse(data);
      if (parsed.name === 'Alex Mercer') {
        parsed.name = 'tanishk';
      }
      return parsed;
    }
    return null;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('uniroute_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('uniroute_drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    localStorage.setItem('uniroute_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('uniroute_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('uniroute_current_user');
    }
  }, [currentUser]);

  // Auth Operations
  const login = (email, password, role) => {
    if (role === 'user') {
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (user) {
        setCurrentUser(user);
        return { success: true, user };
      }
    } else {
      const driver = drivers.find(d => d.email.toLowerCase() === email.toLowerCase() && d.password === password);
      if (driver) {
        setCurrentUser(driver);
        return { success: true, user: driver };
      }
    }
    return { success: false, message: 'Invalid email or password.' };
  };

  const registerUser = (name, email, phone, password) => {
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase()) || 
                        drivers.some(d => d.email.toLowerCase() === email.toLowerCase());
    
    if (emailExists) {
      return { success: false, message: 'Email already registered.' };
    }

    const newUser = {
      id: `user_${Date.now()}`,
      name,
      email,
      phone,
      password,
      role: 'user'
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { success: true, user: newUser };
  };

  const registerDriver = (name, email, phone, password, vehicleType, vehicleNo) => {
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase()) || 
                        drivers.some(d => d.email.toLowerCase() === email.toLowerCase());
    
    if (emailExists) {
      return { success: false, message: 'Email already registered.' };
    }

    const newDriver = {
      id: `driver_${Date.now()}`,
      name,
      email,
      phone,
      password,
      role: 'driver',
      vehicleType,
      vehicleNo,
      isAvailable: true,
      rating: 5.0,
      earnings: 0,
      tripsCount: 0
    };

    setDrivers(prev => [...prev, newDriver]);
    setCurrentUser(newDriver);
    return { success: true, user: newDriver };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Booking Operations
  const createBooking = (bookingData) => {
    if (!currentUser || currentUser.role !== 'user') {
      return { success: false, message: 'Only logged-in users can book deliveries.' };
    }

    // Try to auto-match with an available driver of the recommended vehicle class
    const compatibleDrivers = drivers.filter(d => 
      d.isAvailable && d.vehicleType === bookingData.vehicleType
    );

    // If none of that type, fallback to any available driver, or set driverId to null (pending)
    let matchedDriver = null;
    if (compatibleDrivers.length > 0) {
      // Pick driver with highest rating
      matchedDriver = compatibleDrivers.sort((a, b) => b.rating - a.rating)[0];
    } else {
      // Pick any online driver as secondary backup
      const anyAvailable = drivers.filter(d => d.isAvailable);
      if (anyAvailable.length > 0) {
        matchedDriver = anyAvailable[0];
      }
    }

    const newBooking = {
      id: `booking_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      driverId: matchedDriver ? matchedDriver.id : null,
      driverName: matchedDriver ? matchedDriver.name : null,
      goodsType: bookingData.goodsType,
      description: bookingData.description,
      weight: parseFloat(bookingData.weight),
      volume: parseFloat(bookingData.volume),
      pickupAddress: bookingData.pickupAddress,
      dropoffAddress: bookingData.dropoffAddress,
      vehicleType: bookingData.vehicleType,
      price: parseFloat(bookingData.price),
      status: matchedDriver ? 'accepted' : 'pending',
      date: new Date().toISOString(),
      rating: null
    };

    // If driver was auto-matched, mark driver as unavailable
    if (matchedDriver) {
      setDrivers(prev => prev.map(d => 
        d.id === matchedDriver.id ? { ...d, isAvailable: false } : d
      ));
    }

    setBookings(prev => [newBooking, ...prev]);
    return { success: true, booking: newBooking };
  };

  // Driver action: Accept booking manually if it was pending
  const acceptBooking = (bookingId, driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    if (!driver) return { success: false, message: 'Driver not found.' };

    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          driverId: driver.id,
          driverName: driver.name,
          status: 'accepted'
        };
      }
      return b;
    }));

    // Mark driver as unavailable while on trip
    setDrivers(prev => prev.map(d => 
      d.id === driverId ? { ...d, isAvailable: false } : d
    ));

    // Update currentUser session if current user is the driver
    if (currentUser && currentUser.id === driverId) {
      setCurrentUser(prev => ({ ...prev, isAvailable: false }));
    }

    return { success: true };
  };

  // Update Booking Status (accepted -> at_pickup -> in_transit -> delivered)
  const updateBookingStatus = (bookingId, status) => {
    let completedBooking = null;

    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        const updated = { ...b, status };
        if (status === 'delivered') {
          completedBooking = updated;
        }
        return updated;
      }
      return b;
    }));

    // If delivered, free the driver and credit their earnings
    if (status === 'delivered' && completedBooking) {
      const dId = completedBooking.driverId;
      setDrivers(prev => prev.map(d => {
        if (d.id === dId) {
          const updatedDriver = {
            ...d,
            isAvailable: true,
            earnings: d.earnings + completedBooking.price,
            tripsCount: d.tripsCount + 1
          };
          
          // Sync current session if driver is currently logged in
          if (currentUser && currentUser.id === dId) {
            setCurrentUser(updatedDriver);
          }
          return updatedDriver;
        }
        return d;
      }));
    }
  };

  // Driver action: Change availability
  const toggleDriverAvailability = (driverId) => {
    let updatedDriver = null;
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        updatedDriver = { ...d, isAvailable: !d.isAvailable };
        return updatedDriver;
      }
      return d;
    }));

    if (currentUser && currentUser.id === driverId && updatedDriver) {
      setCurrentUser(updatedDriver);
    }
  };

  // User Action: Rate a completed booking
  const rateBooking = (bookingId, rating) => {
    let ratedBooking = null;
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        ratedBooking = { ...b, rating: parseInt(rating) };
        return ratedBooking;
      }
      return b;
    }));

    // Re-calculate driver's average rating
    if (ratedBooking && ratedBooking.driverId) {
      const dId = ratedBooking.driverId;
      setBookings(prevBookings => {
        const driverBookings = prevBookings.filter(b => b.driverId === dId && b.rating !== null);
        const totalRating = driverBookings.reduce((sum, b) => sum + b.rating, 0);
        const avgRating = driverBookings.length > 0 ? parseFloat((totalRating / driverBookings.length).toFixed(1)) : 5.0;

        setDrivers(prevDrivers => prevDrivers.map(d => {
          if (d.id === dId) {
            const updated = { ...d, rating: avgRating };
            if (currentUser && currentUser.id === dId) {
              setCurrentUser(updated);
            }
            return updated;
          }
          return d;
        }));
        return prevBookings;
      });
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      drivers,
      bookings,
      login,
      registerUser,
      registerDriver,
      logout,
      createBooking,
      acceptBooking,
      updateBookingStatus,
      toggleDriverAvailability,
      rateBooking
    }}>
      {children}
    </AppContext.Provider>
  );
};
