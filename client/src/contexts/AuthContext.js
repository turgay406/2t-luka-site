import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';
const AUTH_BOOTSTRAP_KEY = 'authBootstrap';

const AuthContext = createContext();

// #region debug-point B:auth-helper
const __authDbg = () => Promise.resolve();
// #endregion

// #region debug-point A:admin-login-helper
const __adminLoginDbg = () => Promise.resolve();
// #endregion

const readAuthBootstrap = () => {
  try {
    const raw = localStorage.getItem(AUTH_BOOTSTRAP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch (error) {
    return null;
  }
};

const getInitialState = () => {
  const bootstrap = readAuthBootstrap();
  const token = localStorage.getItem('token') || bootstrap?.token || null;

  return {
    user: bootstrap?.user || null,
    token,
    isAuthenticated: !!(token && bootstrap?.user),
    loading: bootstrap?.user ? false : true
  };
};

const initialState = getInitialState();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'USER_LOADED':
      localStorage.setItem(AUTH_BOOTSTRAP_KEY, JSON.stringify({
        token: state.token || localStorage.getItem('token'),
        user: action.payload
      }));
      return {
        ...state,
        isAuthenticated: true,
        loading: false,
        user: action.payload
      };
    case 'REGISTER_SUCCESS':
    case 'LOGIN_SUCCESS':
      localStorage.setItem('token', action.payload.token);
      if (action.payload?.user) {
        localStorage.setItem(AUTH_BOOTSTRAP_KEY, JSON.stringify({
          token: action.payload.token,
          user: action.payload.user
        }));
      }
      return {
        ...state,
        ...action.payload,
        isAuthenticated: true,
        loading: false
      };
    case 'REGISTER_FAIL':
    case 'AUTH_ERROR':
    case 'LOGIN_FAIL':
    case 'LOGOUT':
      localStorage.removeItem('token');
      localStorage.removeItem(AUTH_BOOTSTRAP_KEY);
      return {
        ...state,
        token: null,
        isAuthenticated: false,
        loading: false,
        user: null
      };
    case 'UPDATE_PROFILE':
    case 'UPDATE_FAVORITES':
      if (state.token && state.user) {
        localStorage.setItem(AUTH_BOOTSTRAP_KEY, JSON.stringify({
          token: state.token,
          user: { ...state.user, ...action.payload }
        }));
      }
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    // #region debug-point B:auth-state-changed
    __authDbg('B', 'Auth state changed', {
      loading: state.loading,
      isAuthenticated: state.isAuthenticated,
      hasToken: !!state.token,
      hasUser: !!state.user,
      role: state.user?.role || null
    });
    // #endregion
  }, [state.isAuthenticated, state.loading, state.token, state.user]);

  // Token'ı axios headers'a ekle
  useEffect(() => {
    if (state.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [state.token]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof window.fetch !== 'function') return;
    if (window.fetch.__withAuthHeader) return;

    const originalFetch = window.fetch.bind(window);
    const wrappedFetch = (input, init = {}) => {
      const token = localStorage.getItem('token');
      const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
      const rawUrl = input instanceof Request ? input.url : String(input);
      let shouldAttach = false;
      try {
        const u = new URL(rawUrl, window.location.origin);
        shouldAttach = u.origin === window.location.origin && u.pathname.startsWith('/api/');
      } catch (e) {
        shouldAttach = false;
      }

      if (shouldAttach && token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return originalFetch(input, { ...init, headers });
    };
    wrappedFetch.__withAuthHeader = true;
    window.fetch = wrappedFetch;
  }, []);

  // Kullanıcı bilgilerini yükle
  const loadUser = async () => {
    const activeToken = state.token || localStorage.getItem('token');
    if (!activeToken) {
      __authDbg('B', 'loadUser skipped: no token');
      dispatch({ type: 'AUTH_ERROR' });
      return;
    }

    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${activeToken}`;
      // #region debug-point B:load-user-start
      __authDbg('B', 'loadUser start', { hasToken: !!activeToken, apiBaseUrl: API_BASE_URL || '(same-origin)' });
      // #endregion
      const res = await axios.get(`${API_BASE_URL}/api/auth/verify`);
      // #region debug-point B:load-user-success
      __authDbg('B', 'loadUser success', { valid: res.data?.valid, hasUser: !!res.data?.user, role: res.data?.user?.role || null });
      // #endregion
      dispatch({
        type: 'USER_LOADED',
        payload: res.data.user
      });
    } catch (err) {
      // #region debug-point B:load-user-error
      __authDbg('B', 'loadUser error', {
        message: err?.message || String(err),
        status: err?.response?.status || null,
        data: err?.response?.data || null
      });
      // #endregion
      dispatch({ type: 'AUTH_ERROR' });
    }
  };

  // Kayıt ol
  const register = async (userData) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const res = await axios.post(`${API_BASE_URL}/api/auth/register`, userData, config);

      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: res.data
      });

      return { success: true, data: res.data };
    } catch (err) {
      const error = err.response?.data?.message || 'Kayıt işlemi başarısız';
      dispatch({ type: 'REGISTER_FAIL' });
      return { success: false, error };
    }
  };

  // Giriş yap
  const login = async (email, password) => {
    try {
      // #region debug-point A:auth-login-start
      __adminLoginDbg('A', 'auth login start', { email, hasPassword: !!password });
      // #endregion
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, { email, password }, config);
      const { token } = res.data;
      // #region debug-point A:auth-login-response
      __adminLoginDbg('A', 'auth login response', {
        hasToken: !!token,
        role: res.data?.user?.role || null,
        userId: res.data?.user?._id || null
      });
      // #endregion

      // Token'ı hemen axios header'ına ekle (useEffect çalışmadan önce syncFavorites için)
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data
      });
      // #region debug-point A:auth-login-dispatched
      __adminLoginDbg('A', 'auth login dispatched', {
        hasToken: !!res.data?.token,
        role: res.data?.user?.role || null
      });
      // #endregion

      // Login akisini bloklamadan favori senkronizasyonunu arka planda yap.
      Promise.resolve()
        .then(() => {
          // #region debug-point D:auth-syncfavorites-start
          __adminLoginDbg('D', 'syncFavorites scheduled after login');
          // #endregion
          return syncFavorites();
        })
        .catch((syncErr) => {
          // #region debug-point D:auth-syncfavorites-error
          __adminLoginDbg('D', 'syncFavorites background error', { message: syncErr?.message || String(syncErr) });
          // #endregion
        });

      return { success: true, data: res.data };
    } catch (err) {
      // #region debug-point A:auth-login-error
      __adminLoginDbg('A', 'auth login error', {
        message: err?.message || String(err),
        status: err?.response?.status || null,
        data: err?.response?.data || null
      });
      // #endregion
      const error = err.response?.data?.message || 'Giriş işlemi başarısız';
      dispatch({ type: 'LOGIN_FAIL' });
      return { success: false, error };
    }
  };

  // Çıkış yap
  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  // Profil güncelle
  const updateProfile = async (profileData) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const res = await axios.put(`${API_BASE_URL}/api/users/profile`, profileData, config);

      dispatch({
        type: 'UPDATE_PROFILE',
        payload: res.data.user
      });

      return { success: true, data: res.data };
    } catch (err) {
      const error = err.response?.data?.message || 'Profil güncellenemedi';
      return { success: false, error };
    }
  };

  // Şifre değiştir
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const res = await axios.put(`${API_BASE_URL}/api/users/change-password`,
        { currentPassword, newPassword },
        config
      );

      return { success: true, data: res.data };
    } catch (err) {
      const error = err.response?.data?.message || 'Şifre değiştirilemedi';
      return { success: false, error };
    }
  };

  // Favori ekle/çıkar
  const toggleFavorite = async (productId) => {
    if (!state.isAuthenticated) {
      // Giriş yapmamış kullanıcılar için local storage yönetimi
      const localFavs = JSON.parse(localStorage.getItem('favorites') || '[]');
      const index = localFavs.findIndex(f => (f._id || f) === productId);

      let newFavs;
      if (index === -1) {
        newFavs = [...localFavs, productId];
      } else {
        newFavs = localFavs.filter(f => (f._id || f) !== productId);
      }

      localStorage.setItem('favorites', JSON.stringify(newFavs));
      return { success: true, message: index === -1 ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı' };
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/users/favorites/${productId}`);

      dispatch({
        type: 'UPDATE_FAVORITES',
        payload: { favorites: res.data.favorites }
      });

      return { success: true, message: res.data.message };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'İşlem başarısız' };
    }
  };

  // Yerel favorileri senkronize et
  const syncFavorites = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const localFavs = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (localFavs.length === 0) return;

    try {
      // Her bir yerel favoriyi backend'e ekle (zaten varsa backend kontrol eder)
      for (const favId of localFavs) {
        const id = favId._id || favId;
        await axios.post(`${API_BASE_URL}/api/users/favorites/${id}`);
      }
      localStorage.removeItem('favorites');
      await loadUser(); // Güncel kullanıcı verilerini çek
    } catch (err) {
      console.error('Favori senkronizasyon hatası:', err);
    }
  };

  // Adres ekle
  const addAddress = async (addressData) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const res = await axios.post(`${API_BASE_URL}/api/users/addresses`, addressData, config);
      const addresses = Array.isArray(res.data?.addresses)
        ? res.data.addresses
        : [...(state.user?.addresses || []), res.data?.address].filter(Boolean);

      dispatch({
        type: 'UPDATE_PROFILE',
        payload: { addresses }
      });

      return { success: true, data: res.data };
    } catch (err) {
      const error = err.response?.data?.message || 'Adres eklenemedi';
      return { success: false, error };
    }
  };

  // Component mount olduğunda kullanıcı bilgilerini yükle
  useEffect(() => {
    const bootstrap = readAuthBootstrap();
    if (bootstrap?.token && bootstrap?.user) {
      __adminLoginDbg('E', 'initial bootstrap auth restored', { role: bootstrap.user?.role || null });
      return;
    }
    // #region debug-point B:load-user-effect
    __authDbg('B', 'initial loadUser effect fired');
    // #endregion
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        addAddress,
        toggleFavorite,
        syncFavorites,
        loadUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 
