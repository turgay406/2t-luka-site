import React, { createContext, useContext, useMemo, useState } from 'react';

const AdminUiContext = createContext(null);

const getStored = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const setStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
  }
};

export const AdminUiProvider = ({ children }) => {
  const [mode, setMode] = useState(() => getStored('admin.ui.mode', 'light'));
  const [focusMode, setFocusMode] = useState(() => getStored('admin.ui.focusMode', false));

  const toggleMode = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      setStored('admin.ui.mode', next);
      return next;
    });
  };

  const toggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      setStored('admin.ui.focusMode', next);
      return next;
    });
  };

  const value = useMemo(() => ({
    mode,
    focusMode,
    toggleMode,
    toggleFocusMode,
    setMode: (next) => {
      setStored('admin.ui.mode', next);
      setMode(next);
    },
    setFocusMode: (next) => {
      setStored('admin.ui.focusMode', next);
      setFocusMode(next);
    }
  }), [focusMode, mode]);

  return (
    <AdminUiContext.Provider value={value}>
      {children}
    </AdminUiContext.Provider>
  );
};

export const useAdminUi = () => {
  const ctx = useContext(AdminUiContext);
  if (!ctx) {
    throw new Error('useAdminUi must be used within AdminUiProvider');
  }
  return ctx;
};

