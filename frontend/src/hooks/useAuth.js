import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

export default function useAuth() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authForm, setAuthForm] = useState({ email: '', password: '', fullName: '' });

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  }, []);

  const apiFetch = useCallback(async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    if (!res.ok) {
      if (res.status === 401) {
        logout();
        throw new Error("Unauthorized");
      }
      const data = await res.json();
      throw new Error(data.detail || "Request failed");
    }
    return res.json();
  }, [token, logout]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegistering) {
        // Register user
        await apiFetch("/auth/register", {
          method: 'POST',
          body: JSON.stringify({
            email: authForm.email,
            password: authForm.password,
            full_name: authForm.fullName || null
          })
        });
        setIsRegistering(false);
        setAuthForm(prev => ({ ...prev, password: '' }));
        alert("Registration successful! You can now log in.");
      } else {
        // Login and retrieve token
        const formData = new URLSearchParams();
        formData.append("username", authForm.email);
        formData.append("password", authForm.password);
        
        const data = await fetch(`${API_BASE}/auth/token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        }).then(res => {
          if (!res.ok) throw new Error("Invalid credentials");
          return res.json();
        });
        
        localStorage.setItem('token', data.access_token);
        setToken(data.access_token);
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  // Get current user profile info when token is set
  useEffect(() => {
    if (token) {
      apiFetch("/auth/me")
        .then(data => {
          setUser(data);
        })
        .catch(() => logout());
    } else {
      setUser(null);
    }
  }, [token, apiFetch, logout]);

  const updateFinancialProfile = useCallback(async (profileData) => {
    try {
      const data = await apiFetch("/auth/financial-profile", {
        method: 'PUT',
        body: JSON.stringify({
          mrr_base: profileData.mrr,
          cac_base: profileData.cac,
          churn_base: profileData.churn_rate,
          cash_base: profileData.cash_balance,
          burn_base: profileData.burn_rate,
          custom_enabled: profileData.enabled
        })
      });
      setUser(data);
      return data;
    } catch (err) {
      console.error("Failed to update financial profile:", err);
      throw err;
    }
  }, [apiFetch]);

  return {
    token,
    user,
    isRegistering,
    setIsRegistering,
    authError,
    setAuthError,
    authForm,
    setAuthForm,
    logout,
    apiFetch,
    handleAuthSubmit,
    updateFinancialProfile
  };
}
