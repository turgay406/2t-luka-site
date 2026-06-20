import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Eager-loaded: sadece kritik layout + ana sayfa
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Products from './pages/Products';
import AdminThemeShell from './pages/Admin/AdminThemeShell';
import LiveSupport from './components/LiveSupport/LiveSupport';
import WhatsAppButton from './components/WhatsApp/WhatsAppButton';
import ExitIntentModal from './components/Marketing/ExitIntentModal';
import CartReminderModal from './components/Marketing/CartReminderModal';

// Context
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { SocketProvider } from './contexts/SocketContext';

// Theme
import theme from './theme';

import { useAuth } from './contexts/AuthContext';

const CHUNK_ERROR_PATTERN = /ChunkLoadError|Loading chunk [\d]+ failed|Failed to fetch dynamically imported module/i;
const CHUNK_RETRY_DELAY_MS = 350;

const isChunkLoadError = (error) => {
  const name = String(error?.name || '');
  const message = String(error?.message || error || '');
  return CHUNK_ERROR_PATTERN.test(`${name} ${message}`);
};

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

const hardReloadWithCacheBust = (reason) => {
  if (typeof window === 'undefined') return;
  try {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('__chunk_reload', String(Date.now()));
    if (reason) {
      nextUrl.searchParams.set('__chunk_reason', reason);
    }
    window.location.replace(nextUrl.toString());
  } catch (_) {
    window.location.reload();
  }
};

const lazyRetry = (factory, cacheKey, { exportName } = {}) => lazy(async () => {
  const storageKey = `lazy-reload:${cacheKey}`;
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const module = await factory();
      const resolvedModule = exportName
        ? { default: module?.[exportName] }
        : module;

      if (!resolvedModule?.default) {
        throw new Error(`Lazy export bulunamadi: ${cacheKey}${exportName ? `#${exportName}` : ''}`);
      }

      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(storageKey);
      }

      return resolvedModule;
    } catch (error) {
      lastError = error;

      if (attempt === 0) {
        await wait(CHUNK_RETRY_DELAY_MS);
      }
    }
  }

  if (isChunkLoadError(lastError) && typeof window !== 'undefined') {
    const alreadyReloaded = window.sessionStorage.getItem(storageKey) === '1';

    __appDbg('B', 'Chunk load error detected for lazy route', {
      cacheKey,
      exportName: exportName || null,
      alreadyReloaded,
      error: String(lastError)
    });

    if (!alreadyReloaded) {
      window.sessionStorage.setItem(storageKey, '1');
      hardReloadWithCacheBust(cacheKey);
      return new Promise(() => { });
    }

    window.sessionStorage.removeItem(storageKey);
  }

  throw lastError;
});

const lazyNamedExport = (factory, exportName, cacheKey) => lazyRetry(
  factory,
  cacheKey || exportName,
  { exportName }
);

const ProductDetail = lazyRetry(() => import('./pages/ProductDetail'), 'ProductDetail');
const Cart = lazyRetry(() => import('./pages/Cart'), 'Cart');
const Checkout = lazyRetry(() => import('./pages/Checkout'), 'Checkout');
const Login = lazyRetry(() => import('./pages/Auth/Login'), 'Login');
const Register = lazyRetry(() => import('./pages/Auth/Register'), 'Register');
const Dashboard = lazyRetry(() => import('./pages/Dashboard'), 'Dashboard');
const Profile = lazyRetry(() => import('./pages/Profile'), 'Profile');
const Brands = lazyRetry(() => import('./pages/Brands'), 'Brands');
const Categories = lazyRetry(() => import('./pages/Categories'), 'Categories');
const Reports = lazyRetry(() => import('./pages/Reports'), 'Reports');
const PaymentIntegrations = lazyRetry(() => import('./pages/PaymentIntegrations'), 'PaymentIntegrations');
const ShippingIntegrations = lazyRetry(() => import('./pages/ShippingIntegrations'), 'ShippingIntegrations');
const AdminPanel = lazyRetry(() => import('./pages/Admin/AdminPanel'), 'AdminPanel');
const Favorites = lazyRetry(() => import('./pages/Favorites'), 'Favorites');
const Blog = lazyRetry(() => import('./pages/Blog'), 'Blog');
const PostDetail = lazyRetry(() => import('./pages/PostDetail'), 'PostDetail');
const OrderTracking = lazyRetry(() => import('./pages/OrderTracking'), 'OrderTracking');
const Orders = lazyRetry(() => import('./pages/Orders'), 'Orders');
const Contact = lazyNamedExport(() => import('./pages/StaticPages'), 'Contact', 'StaticPages:Contact');
const About = lazyNamedExport(() => import('./pages/StaticPages'), 'ManagedAbout', 'StaticPages:ManagedAbout');
const Careers = lazyNamedExport(() => import('./pages/StaticPages'), 'Careers', 'StaticPages:Careers');
const StoresPage = lazyNamedExport(() => import('./pages/StaticPages'), 'StoresPage', 'StaticPages:StoresPage');
const HelpCenterPage = lazyNamedExport(() => import('./pages/StaticPages'), 'HelpCenterPage', 'StaticPages:HelpCenterPage');
const ReturnsPage = lazyNamedExport(() => import('./pages/StaticPages'), 'ReturnsPage', 'StaticPages:ReturnsPage');
const FAQ = lazyNamedExport(() => import('./pages/StaticPages'), 'FAQ', 'StaticPages:FAQ');
const Privacy = lazyNamedExport(() => import('./pages/StaticPages'), 'Privacy', 'StaticPages:Privacy');
const Terms = lazyNamedExport(() => import('./pages/StaticPages'), 'Terms', 'StaticPages:Terms');
const Cookies = lazyNamedExport(() => import('./pages/StaticPages'), 'Cookies', 'StaticPages:Cookies');
const KVKK = lazyNamedExport(() => import('./pages/StaticPages'), 'KVKK', 'StaticPages:KVKK');
const StaticCampaigns = lazyNamedExport(() => import('./pages/StaticPages'), 'Campaigns', 'StaticPages:Campaigns');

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

class OptionalWidgetsBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    __appDbg('B', 'Optional widgets boundary caught render error', {
      error: String(error),
      stack: errorInfo?.componentStack || ''
    });
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    __appDbg('B', 'Route boundary caught render error', {
      error: String(error),
      stack: errorInfo?.componentStack || ''
    });
  }

  handleReload = () => {
    if (typeof window !== 'undefined') {
      hardReloadWithCacheBust('route-boundary');
    }
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    const isChunkError = isChunkLoadError(this.state.error);

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '40vh',
          gap: 2,
          px: 3,
          textAlign: 'center'
        }}
      >
        <Typography variant="h5" fontWeight={700}>
          {isChunkError ? 'Sayfa modulu yeniden yukleniyor' : 'Sayfa yuklenemedi'}
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 560 }}>
          {isChunkError
            ? 'Gecici bir paket yukleme sorunu algilandi. Tekrar denemek icin sayfayi yenileyebilirsiniz.'
            : 'Bu rota render edilirken beklenmeyen bir hata olustu.'}
        </Typography>
        <Button variant="contained" color="secondary" onClick={this.handleReload}>
          Sayfayi Yenile
        </Button>
      </Box>
    );
  }
}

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
      <Route path="/careers" element={<Careers />} />
      <Route path="/stores" element={<StoresPage />} />
      <Route path="/help-center" element={<HelpCenterPage />} />
      <Route path="/returns" element={<ReturnsPage />} />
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
        <RouteErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <NormalRoutes />
          </Suspense>
        </RouteErrorBoundary>
      </main>
      {!hidePublicLayout && <Footer />}

      {!hidePublicLayout && (
        <OptionalWidgetsBoundary>
          <DeferredPublicWidgets />
        </OptionalWidgetsBoundary>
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
    if (window.__markAppBootstrapped) {
      window.__markAppBootstrapped();
    } else if (window.__hideInitialLoader) {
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
