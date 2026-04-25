import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('pe_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.get(`${API}/auth/me`)
        .then(r => setUser(r.data.user))
        .catch(() => { setToken(null); localStorage.removeItem('pe_token'); })
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, [token]);

  const _save = (t, u) => {
    localStorage.setItem('pe_token', t);
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t); setUser(u);
  };

  const login = async (data) => { const r = await axios.post(`${API}/auth/login`, data); _save(r.data.token, r.data.user); return r.data.user; };
  const register = async (data) => { const r = await axios.post(`${API}/auth/register`, data); _save(r.data.token, r.data.user); return r.data.user; };
  const loginGoogle = async (d) => { const r = await axios.post(`${API}/auth/google`, d); _save(r.data.token, r.data.user); return r.data.user; };
  const sendOTP = async (phone) => { const r = await axios.post(`${API}/auth/send-otp`, { phone }); return r.data; };
  const verifyOTP = async (phone, otp, name) => { const r = await axios.post(`${API}/auth/verify-otp`, { phone, otp, name }); _save(r.data.token, r.data.user); return r.data.user; };
  const logout = () => { localStorage.removeItem('pe_token'); delete axios.defaults.headers.common['Authorization']; setToken(null); setUser(null); };
  const updateUser = useCallback((u) => setUser(u), []);
  const refreshUser = useCallback(async () => { const r = await axios.get(`${API}/auth/me`); setUser(r.data.user); return r.data.user; }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, loginGoogle, sendOTP, verifyOTP, logout, updateUser, refreshUser, API }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { API };
