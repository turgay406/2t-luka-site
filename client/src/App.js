import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress } from '@mui/material';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Eager-loaded: sadece kritik layout + ana sayfa
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

// Context
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { SocketProvider } from './contexts/SocketContext';

// Theme
import theme from './theme';

import { useAuth } from './contexts/AuthContext';

const lazyNamedExport = (factory, exportName) => lazy(() => (
  factory().then((module) => ({ default: module[exportName] }))
));

const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Brands = lazy(() => import('./pages/Brands'));
const Categories = lazy(() => import('./pages/Categories'));
const Reports = lazy(() => import('./pages/Reports'));
const PaymentIntegrations = lazy(() => import('./pages/PaymentIntegrations'));
const ShippingIntegrations = lazy(() => import('./pages/ShippingIntegrations'));
const AdminPanel = lazy(() => import('./pages/Admin/AdminPanel'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Blog = lazy(() => import('./pages/Blog'));
const PostDetail = lazy(() => import('./pages/PostDetail'));
const OrderTracking = lazy(() => import('./pages/OrderTracking'));
const Orders = lazy(() => import('./pages/Orders'));
const AdminThemeShell = lazy(() => import('./pages/Admin/AdminThemeShell'));
const LiveSupport = lazy(() => import('./components/LiveSupport/LiveSupport'));
const WhatsAppButton = lazy(() => import('./components/WhatsApp/WhatsAppButton'));
const ExitIntentModal = lazy(() => import('./components/Marketing/ExitIntentModal'));
const CartReminderModal = lazy(() => import('./components/Marketing/CartReminderModal'));
const Contact = lazyNamedExport(() => import('./pages/StaticPages'), 'Contact');
const About = lazyNamedExport(() => import('./pages/StaticPages'), 'About');
const FAQ = lazyNamedExport(() => import('./pages/StaticPages'), 'FAQ');
const Privacy = lazyNamedExport(() => import('./pages/StaticPages'), 'Privacy');
const Terms = lazyNamedExport(() => import('./pages/StaticPages'), 'Terms');
const Cookies = lazyNamedExport(() => import('./pages/StaticPages'), 'Cookies');
const KVKK = lazyNamedExport(() => import('./pages/StaticPages'), 'KVKK');
const StaticCampaigns = lazyNamedExport(() => import('./pages/StaticPages'), 'Campaigns');

const readBootstrappedAdmin = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('authBootstrap');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user?.role === 'admin') {
      return parsed.user;
    }
  } catch (error) {
    return null;
  }
  return null;
};

const isLocalAdminBypassEnabled = () => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
};

// #region debug-point A:app-helper
const __appDbg = (hypothesisId, msg, data = {}) => {
  if (window.logToPage) {
    const payload = data && Object.keys(data).length ? ` ${JSON.stringify(data)}` : '';
    window.logToPage(`[app:${hypothesisId}] ${msg}${payload}`);
  }
  if (window.__reportDebugEvent) {
    return window.__reportDebugEvent('client/src/App.js', hypothesisId, msg, data);
  }
  return Promise.resolve();
};
// #endregion

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000
    }
  }
});

const RouteFallback = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '40vh' }}>
    <CircularProgress color="secondary" />
  </Box>
);

const DeferredPublicWidgets = () => {
  const [showWidgets, setShowWidgets] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let timeoutId = null;
    let idleId = null;

    const enableWidgets = () => setShowWidgets(true);

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(enableWidgets, { timeout: 2000 });
    } else {
      timeoutId = window.setTimeout(enableWidgets, 1200);
    }

    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  if (!showWidgets) return null;

  return (
    <Suspense fallback={null}>
      <LiveSupport />
      <WhatsAppButton />
      <ExitIntentModal />
      <CartReminderModal />
    </Suspense>
  );
};

// ScrollToTop Component
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const bootstrappedAdmin = readBootstrappedAdmin();
  const localAdminBypass = isLocalAdminBypassEnabled();
  const isAdmin = localAdminBypass || user?.role === 'admin' || bootstrappedAdmin?.role === 'admin';
  const isAuthed = localAdminBypass || isAuthenticated || !!bootstrappedAdmin;
  const isRouteLoading = !localAdminBypass && loading && !bootstrappedAdmin;

  useEffect(() => {
    // #region debug-point B:admin-route-state
    __appDbg('B', 'AdminRoute state observed', {
      loading,
      isAuthenticated,
      role: user?.role || bootstrappedAdmin?.role || null,
      bootstrappedAdmin: !!bootstrappedAdmin,
      localAdminBypass
    });
    // #endregion
  }, [bootstrappedAdmin, isAuthenticated, loading, localAdminBypass, user]);

  if (isRouteLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (!isAuthed) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const NormalRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/brands" element={<Brands />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/favorites" element={<Favorites />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<PostDetail />} />
      <Route path="/order-tracking" element={<OrderTracking />} />
      <Route path="/campaigns" element={<StaticCampaigns />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/about" element={<About />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/cookies" element={<Cookies />} />
      <Route path="/kvkk" element={<KVKK />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/payment-integrations" element={<PaymentIntegrations />} />
      <Route path="/shipping-integrations" element={<ShippingIntegrations />} />
      <Route path="/dashboard/*" element={<Dashboard />} />
      <Route
        path="/admin/*"
        element={(
          <AdminRoute>
            <AdminThemeShell>
              <AdminPanel />
            </AdminThemeShell>
          </AdminRoute>
        )}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const AppShell = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const isDashboard = pathname.startsWith('/dashboard');
  const hidePublicLayout = isAdmin || isDashboard;

  useEffect(() => {
    // #region debug-point A:app-shell-route
    __appDbg('A', 'AppShell route resolved', { pathname, hidePublicLayout });
    // #endregion
  }, [hidePublicLayout, pathname]);

  return (
    <div className="App">
      {!hidePublicLayout && <Header />}
      <main style={{ minHeight: 'calc(100vh - 200px)' }}>
        <Suspense fallback={<RouteFallback />}>
          <NormalRoutes />
        </Suspense>
      </main>
      {!hidePublicLayout && <Footer />}

      {!hidePublicLayout && (
        <DeferredPublicWidgets />
      )}

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
};

function App() {
  useEffect(() => {
    // #region debug-point A:app-mounted
    __appDbg('A', 'App mounted', { href: window.location.href });
    // #endregion
    if (window.__hideInitialLoader) {
      window.__hideInitialLoader();
      // #region debug-point E:loader-hide-called
      __appDbg('E', 'window.__hideInitialLoader invoked by App');
      // #endregion
    }

    // #region debug-point C:app-dom-check
    window.setTimeout(() => {
      const root = document.getElementById('root');
      const appNode = document.querySelector('.App');
      const mainNode = document.querySelector('main');
      const headerNode = document.querySelector('header');
      __appDbg('C', 'App post-mount DOM check', {
        hasRoot: !!root,
        hasAppNode: !!appNode,
        hasMainNode: !!mainNode,
        hasHeaderNode: !!headerNode,
        rootChildren: root?.childElementCount || 0,
        appTextSample: (appNode?.textContent || '').trim().slice(0, 200),
        pathname: window.location.pathname
      });
    }, 1500);
    // #endregion
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <CartProvider>
            <SocketProvider>
              <Router>
                <ScrollToTop />
                <AppShell />
              </Router>
            </SocketProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
