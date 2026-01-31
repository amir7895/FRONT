import React, { createContext, useState, useContext, useEffect } from 'react';
import { mockLogin, mockSignup } from '../utils/mockAPI';
import { loginUser, signupUser } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [useLiveAPI, setUseLiveAPI] = useState(() => localStorage.getItem('useLiveAPI') === 'true');

  useEffect(() => {
    // Check for stored user data on mount
    const storedUser = localStorage.getItem('steakzUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Keep local state in sync if toggle is changed elsewhere
  useEffect(() => {
    const handleStorage = () => {
      setUseLiveAPI(localStorage.getItem('useLiveAPI') === 'true');
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = async (email, password, remember = false) => {
    try {
      // Guard against undefined inputs
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      const live = localStorage.getItem('useLiveAPI') === 'true';
      if (live) {
        // Use real backend login
        const res = await loginUser(email, password);
        if (res?.token && res?.user) {
          const enrichedUser = { ...res.user, token: res.token };
          setUser(enrichedUser);
          // Persist
          if (remember) {
            localStorage.setItem('steakzUser', JSON.stringify(enrichedUser));
          } else {
            sessionStorage.setItem('steakzUser', JSON.stringify(enrichedUser));
          }
          localStorage.setItem('authToken', res.token);
          return { success: true, user: enrichedUser };
        }
        throw new Error(res?.message || 'Login failed');
      } else {
        // Fallback to mock login
        const response = await mockLogin(email, password);
        setUser(response.user);
        
        if (remember) {
          localStorage.setItem('steakzUser', JSON.stringify(response.user));
        } else {
          sessionStorage.setItem('steakzUser', JSON.stringify(response.user));
        }
        
        return response;
      }
    } catch (error) {
      throw error;
    }
  };

  const signup = async (email, password, name) => {
    try {
      // Guard against undefined inputs
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      const live = localStorage.getItem('useLiveAPI') === 'true';
      if (live) {
        // Default branchId = 1 if not provided via UI
        const res = await signupUser(email, password, 1);
        if (res?.token && res?.user) {
          const enrichedUser = { ...res.user, token: res.token };
          setUser(enrichedUser);
          localStorage.setItem('steakzUser', JSON.stringify(enrichedUser));
          localStorage.setItem('authToken', res.token);
          return { success: true, user: enrichedUser };
        }
        throw new Error(res?.message || 'Signup failed');
      } else {
        const userData = { email, password, name };
        const response = await mockSignup(userData);
        setUser(response.user);
        localStorage.setItem('steakzUser', JSON.stringify(response.user));
        return response;
      }
    } catch (error) {
      console.error('Signup failed in AuthContext:', error.message);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('steakzUser');
    sessionStorage.removeItem('steakzUser');
    localStorage.removeItem('cart'); // Clear cart on logout
    localStorage.removeItem('authToken');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, isAuthenticated: !!user, useLiveAPI, setUseLiveAPI }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);