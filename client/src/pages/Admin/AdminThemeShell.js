import React, { useMemo } from 'react';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import baseTheme from '../../theme';
import { AdminUiProvider, useAdminUi } from './AdminUiContext';

const buildAdminTheme = (mode) => {
  if (mode === 'dark') {
    return createTheme({
      ...baseTheme,
      palette: {
        ...baseTheme.palette,
        mode: 'dark',
        background: {
          default: '#0B1220',
          paper: '#0F172A',
        },
        text: {
          primary: '#E2E8F0',
          secondary: '#94A3B8',
          disabled: '#64748B',
        },
        divider: alpha('#E2E8F0', 0.12),
      },
      components: {
        ...baseTheme.components,
        MuiPaper: {
          styleOverrides: {
            ...baseTheme.components?.MuiPaper?.styleOverrides,
            root: {
              ...(baseTheme.components?.MuiPaper?.styleOverrides?.root || {}),
              backgroundImage: 'none',
              boxShadow: 'none',
              border: `1px solid ${alpha('#E2E8F0', 0.08)}`,
            },
          },
        },
      },
    });
  }

  return createTheme({
    ...baseTheme,
    palette: {
      ...baseTheme.palette,
      mode: 'light',
    },
  });
};

const AdminThemeInner = ({ children }) => {
  const { mode } = useAdminUi();
  const adminTheme = useMemo(() => buildAdminTheme(mode), [mode]);

  return (
    <ThemeProvider theme={adminTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};

const AdminThemeShell = ({ children }) => {
  return (
    <AdminUiProvider>
      <AdminThemeInner>
        {children}
      </AdminThemeInner>
    </AdminUiProvider>
  );
};

export default AdminThemeShell;

