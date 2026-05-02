/* eslint react-refresh/only-export-components: "off" */
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  const decodeUsernameFromToken = (jwt) => {
    try {
      const payloadPart = jwt.split('.')[1];
      if (!payloadPart) return null;
      const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const parsed = JSON.parse(jsonPayload);
      return parsed?.username || null;
    } catch {
      return null;
    }
  };

  const [user, setUser] = useState(() => {
    const cachedToken = localStorage.getItem('token');
    const cachedUsername = localStorage.getItem('username');
    if (!cachedToken) return null;
    if (cachedUsername) return { username: cachedUsername };
    const decoded = decodeUsernameFromToken(cachedToken);
    return decoded ? { username: decoded } : null;
  });

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  };

  useEffect(() => {
    if (!token) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      return;
    }

    // Validate token in the background.
    fetch('/api/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Invalid token');
      })
      .then(data => {
        setUser({ username: data.username });
        localStorage.setItem('username', data.username);
      })
      .catch((error) => {
        console.log('Profile fetch failed', error);
        // Only logout on explicit auth failure (network errors should not reset the app).
        if (error.message === 'Invalid token') {
          logout();
        }
      });
  }, [token]);

  const login = async (username, password) => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error);
    }
    const data = await res.json();
    setToken(data.token);
    setUser({ username: data.username });
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
  };

  const register = async (username, password) => {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error);
    }
    const data = await res.json();
    setToken(data.token);
    setUser({ username: data.username });
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
