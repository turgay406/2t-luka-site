import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Drawer, AppBar, Toolbar, List, Typography, IconButton,
  ListItem, ListItemButton, ListItemIcon, ListItemText, Badge, Avatar, Chip, Tooltip,
  InputBase, Paper, Stack, useTheme, alpha, Button, Dialog, DialogContent, Divider,
  CircularProgress
} from '@mui/material';
import {
  Menu as MenuIcon, Search, Home, FiberManualRecord, NotificationsActive,
  SpaceDashboard, Storefront, PeopleAlt, ReceiptLong, Campaign, PhotoLibrary,
  Assessment, Tune, ExitToApp, Hub, TravelExplore, SupportAgent, LocalShipping,
  AutoAwesome, Bolt, KeyboardCommandKey, TaskAlt, RocketLaunch, DarkMode, LightMode, Shield, HealthAndSafety, Article
} from '@mui/icons-material';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useAdminUi } from './AdminUiContext';

// Admin bileşenleri
import AdminDashboard from './components/AdminDashboard';
import ProductManagement from './components/ProductManagement';
import OrderManagement from './components/OrderManagement';
import UserManagement from './components/UserManagement';
import CampaignManagement from './components/CampaignManagement';
import BannerManagement from './components/BannerManagement';
import Analytics from './components/Analytics';
import AdminSettings from './components/AdminSettings';
import IntegrationCenter from './components/IntegrationCenterV2';
import SeoSocialCenter from './components/SeoSocialCenter';
import SupportAutomationCenter from './components/SupportAutomationCenter';
import OperationsCenter from './components/OperationsCenter';
import ShippingManagement from './components/ShippingManagement';
import SystemHealth from './components/SystemHealth';
import AuditLog from './components/AuditLog';
import CategoryManagement from './components/CategoryManagement';
import BrandManagement from './components/BrandManagement';
import ContentPageManagement from './components/ContentPageManagement';

const drawerWidth = 280;

const MotionBox = motion(Box);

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

// #region debug-point C:admin-panel-helper
const __adminPanelDbg = () => Promise.resolve();
// #endregion

const AdminPanelContent = () => {
  const theme = useTheme();
  const { mode, focusMode, toggleMode, toggleFocusMode } = useAdminUi();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications] = useState([
    { id: 'n1', title: 'Dusuk stok uyarisi', detail: 'iPhone 15 Pro stok 3 adet', tone: 'warning', target: '/admin/products' },
    { id: 'n2', title: 'Yeni siparis', detail: 'ORD-A1B2C3 hazirlaniyor', tone: 'info', target: '/admin/orders' },
    { id: 'n3', title: 'Kargo ayari degisti', detail: 'Ucretsiz kargo esigi guncellendi', tone: 'success', target: '/admin/shipping' },
  ]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [commandSearch, setCommandSearch] = useState('');
  const [clock, setClock] = useState(new Date());
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const mainMenuItems = useMemo(() => [
    { text: 'Dashboard', icon: <SpaceDashboard />, path: '/admin', section: 'Genel' },
    { text: 'Ürün Yönetimi', icon: <Storefront />, path: '/admin/products', badge: '87', section: 'Katalog' },
    { text: 'Kategori Yönetimi', icon: <Storefront />, path: '/admin/categories', section: 'Katalog' },
    { text: 'Marka Yönetimi', icon: <Storefront />, path: '/admin/brands', section: 'Katalog' },
    { text: 'Sipariş Yönetimi', icon: <ReceiptLong />, path: '/admin/orders', badge: '12', section: 'Operasyon' },
    { text: 'Kullanıcı Yönetimi', icon: <PeopleAlt />, path: '/admin/users', section: 'Müşteri' },
    { text: 'Kampanyalar', icon: <Campaign />, path: '/admin/campaigns', badge: '3', section: 'Pazarlama' },
    { text: 'Banner Yönetimi', icon: <PhotoLibrary />, path: '/admin/banners', section: 'Pazarlama' },
    { text: 'Destek & Otomasyon', icon: <SupportAgent />, path: '/admin/support', badge: 'VIP', section: 'Pazarlama' },
    { text: 'Analitikler', icon: <Assessment />, path: '/admin/analytics', badge: 'YENİ', section: 'Raporlama' },
    { text: 'SEO & Sosyal', icon: <TravelExplore />, path: '/admin/seo-social', section: 'Raporlama' },
    { text: 'İçerik Sayfalari', icon: <Article />, path: '/admin/content-pages', section: 'Pazarlama' },
    { text: 'Entegrasyon Merkezi', icon: <Hub />, path: '/admin/integrations', section: 'Sistem' },
    { text: 'Kargo Entegrasyonlari', icon: <LocalShipping />, path: '/admin/shipping', section: 'Sistem' },
    { text: 'Operasyon Merkezi', icon: <LocalShipping />, path: '/admin/operations', section: 'Sistem' },
    { text: 'Sistem Sagligi', icon: <HealthAndSafety />, path: '/admin/system-health', section: 'Sistem' },
    { text: 'Denetim Kayitlari', icon: <Shield />, path: '/admin/audit', section: 'Sistem' },
    { text: 'Ayarlar', icon: <Tune />, path: '/admin/settings', section: 'Sistem' },
  ], []);

  useEffect(() => {
    const interval = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(true);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const filteredMenuItems = useMemo(() => {
    const query = navSearch.trim().toLowerCase();
    if (!query) {
      return mainMenuItems;
    }

    return mainMenuItems.filter((item) => (
      `${item.text} ${item.section}`.toLowerCase().includes(query)
    ));
  }, [mainMenuItems, navSearch]);

  const groupedMenu = filteredMenuItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {});

  const currentPage = mainMenuItems.find(i => i.path === location.pathname)?.text || 'Yönetim Paneli';
  const commandActions = useMemo(() => {
    const routeActions = mainMenuItems.map((item) => ({
      type: 'route',
      title: item.text,
      description: `${item.section} modulu`,
      icon: item.icon,
      action: () => navigate(item.path)
    }));

    const utilityActions = [
      {
        type: 'utility',
        title: 'Ana siteyi ac',
        description: 'Magaza vitrinine git',
        icon: <Home />,
        action: () => navigate('/')
      },
      {
        type: 'utility',
        title: 'Odak modunu degistir',
        description: 'Panelde daha temiz bir gorunum kullan',
        icon: <AutoAwesome />,
        action: toggleFocusMode
      },
      {
        type: 'utility',
        title: 'Tema modunu degistir',
        description: mode === 'dark' ? 'Aydinlik temaya gec' : 'Karanlik temaya gec',
        icon: mode === 'dark' ? <LightMode /> : <DarkMode />,
        action: toggleMode
      },
      {
        type: 'utility',
        title: 'Bildirimleri ac',
        description: 'Yonetim bildirim merkezini ac',
        icon: <NotificationsActive />,
        action: () => setNotificationsOpen(true)
      },
      {
        type: 'utility',
        title: 'Cikis yap',
        description: 'Admin oturumunu kapat',
        icon: <ExitToApp />,
        action: logout
      }
    ];

    const query = commandSearch.trim().toLowerCase();
    return [...routeActions, ...utilityActions].filter((item) => (
      !query || `${item.title} ${item.description}`.toLowerCase().includes(query)
    ));
  }, [commandSearch, logout, mainMenuItems, mode, navigate, toggleFocusMode, toggleMode]);

  const adminHealthCards = [
    { label: 'Sistem Durumu', value: 'Stabil', tone: 'success', icon: <TaskAlt fontSize="small" /> },
    { label: 'Canli Kampanya', value: '6 aktif', tone: 'secondary', icon: <RocketLaunch fontSize="small" /> },
    { label: 'Bugunku Gorev', value: '14 islem', tone: 'warning', icon: <Bolt fontSize="small" /> }
  ];

  const drawer = (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: '#0F172A',
      color: 'white',
      borderRight: '1px solid',
      borderColor: alpha('#ffffff', 0.1)
    }}>
      {/* Brand Section */}
      <Toolbar sx={{ px: 3, py: 4 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{
            width: 40, height: 40, borderRadius: 2,
            bgcolor: theme.palette.secondary.main,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 8px 16px -4px ${alpha(theme.palette.secondary.main, 0.5)}`
          }}>
            <Storefront sx={{ color: 'white', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={900} sx={{ letterSpacing: -0.5, lineHeight: 1 }}>
              LUKA<Box component="span" sx={{ color: theme.palette.secondary.main }}>ADMIN</Box>
            </Typography>
            <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.5), fontWeight: 600 }}>
              Sürüm 2.4.0
            </Typography>
          </Box>
        </Stack>
      </Toolbar>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 4 }}>
        <Paper sx={{
          p: 1.1,
          mb: 2,
          borderRadius: 3,
          bgcolor: alpha('#ffffff', 0.06),
          border: '1px solid',
          borderColor: alpha('#ffffff', 0.08)
        }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Search sx={{ fontSize: 18, color: alpha('#ffffff', 0.55) }} />
            <InputBase
              value={navSearch}
              onChange={(event) => setNavSearch(event.target.value)}
              placeholder="Modul ara..."
              sx={{ color: 'white', fontSize: 14, flex: 1 }}
            />
          </Stack>
        </Paper>

        {Object.entries(groupedMenu).map(([section, items]) => (
          <Box key={section} sx={{ mb: 3 }}>
            <Typography variant="caption" sx={{
              px: 2, mb: 1, display: 'block',
              color: alpha('#ffffff', 0.4),
              fontWeight: 800, textTransform: 'uppercase',
              letterSpacing: 1.5, fontSize: 10
            }}>
              {section}
            </Typography>
            <List sx={{ p: 0 }}>
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      onClick={() => { navigate(item.path); setMobileOpen(false); }}
                      sx={{
                        borderRadius: 3,
                        py: 1.2,
                        px: 2,
                        transition: 'all 0.2s',
                        bgcolor: isActive ? alpha(theme.palette.secondary.main, 0.15) : 'transparent',
                        color: isActive ? theme.palette.secondary.light : alpha('#ffffff', 0.7),
                        '&:hover': {
                          bgcolor: alpha('#ffffff', 0.05),
                          color: 'white'
                        }
                      }}>
                      <ListItemIcon sx={{
                        minWidth: 38,
                        color: 'inherit',
                        '& svg': { fontSize: 22 }
                      }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{
                          fontWeight: isActive ? 800 : 500,
                          fontSize: 14
                        }}
                      />
                      {item.badge && (
                        <Chip
                          label={item.badge}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: 10,
                            fontWeight: 900,
                            bgcolor: item.badge === 'YENİ' ? 'success.main' : 'secondary.main',
                            color: 'white',
                            border: 'none'
                          }}
                        />
                      )}
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}

        {!Object.keys(groupedMenu).length && (
          <Paper sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: alpha('#ffffff', 0.04),
            border: '1px dashed',
            borderColor: alpha('#ffffff', 0.12)
          }}>
            <Typography variant="body2" fontWeight={700}>Sonuc bulunamadi</Typography>
            <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.55) }}>
              Farkli bir anahtar kelime deneyin veya Ctrl+K ile komut paletini acin.
            </Typography>
          </Paper>
        )}
      </Box>

      {/* Footer / User Profile */}
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Paper sx={{
          p: 2, mb: 1.5, borderRadius: 4,
          bgcolor: alpha(theme.palette.secondary.main, 0.14),
          border: '1px solid',
          borderColor: alpha(theme.palette.secondary.light, 0.25)
        }}>
          <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.72), display: 'block', mb: 1 }}>
            YONETIM OZETI
          </Typography>
          <Stack spacing={1}>
            {adminHealthCards.map((card) => (
              <Stack key={card.label} direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ color: `${card.tone}.light`, display: 'flex' }}>{card.icon}</Box>
                  <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.88) }}>{card.label}</Typography>
                </Stack>
                <Chip label={card.value} size="small" color={card.tone} sx={{ fontWeight: 800 }} />
              </Stack>
            ))}
          </Stack>
        </Paper>

        <Paper sx={{
          p: 2, borderRadius: 4,
          bgcolor: alpha('#ffffff', 0.03),
          border: '1px solid',
          borderColor: alpha('#ffffff', 0.08)
        }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{
              width: 40, height: 40,
              bgcolor: theme.palette.secondary.main,
              fontWeight: 800, fontSize: 16
            }}>
              {user?.firstName?.[0] || 'A'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={800} noWrap>
                {user?.firstName || 'Admin'} {user?.lastName || ''}
              </Typography>
              <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.5), display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FiberManualRecord sx={{ fontSize: 8, color: 'success.main' }} /> Aktif
              </Typography>
            </Box>
            <IconButton size="small" sx={{ color: alpha('#ffffff', 0.5) }} onClick={logout}>
              <ExitToApp fontSize="small" />
            </IconButton>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: theme.palette.background.default, minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: alpha(theme.palette.background.paper, mode === 'dark' ? 0.72 : 0.85),
          backdropFilter: 'blur(12px)',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: alpha(theme.palette.divider, 0.08),
          boxShadow: focusMode ? 'none' : `0 18px 48px -28px ${alpha('#0F172A', 0.28)}`
        }}
      >
        <Toolbar sx={{ px: { xs: 2, sm: 4 }, gap: 2 }}>
          <IconButton color="inherit" edge="start" onClick={handleDrawerToggle}
            sx={{ mr: 0, display: { sm: 'none' } }}>
            <MenuIcon />
          </IconButton>

          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" fontWeight={900} sx={{ letterSpacing: -0.5, color: theme.palette.text.primary }}>
              {currentPage}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Hoş geldin, {user?.firstName || 'Admin'} 👋
            </Typography>
          </Box>

          <Box sx={{ flex: 1 }} />

          {/* Search */}
          <Box sx={{
            display: { xs: 'none', md: 'flex' }, alignItems: 'center',
            bgcolor: alpha(theme.palette.text.primary, mode === 'dark' ? 0.08 : 0.04),
            borderRadius: 3, px: 2, py: 0.8, minWidth: 300,
            border: '1px solid transparent',
            transition: 'all 0.2s',
            '&:focus-within': {
              bgcolor: theme.palette.background.paper,
              borderColor: theme.palette.secondary.main,
              boxShadow: `0 0 0 4px ${alpha(theme.palette.secondary.main, 0.1)}`
            }
          }}>
            <Search sx={{ fontSize: 20, color: 'text.disabled', mr: 1.5 }} />
            <InputBase
              value={commandSearch}
              onChange={(event) => setCommandSearch(event.target.value)}
              onFocus={() => setCommandOpen(true)}
              placeholder="Ara (Ürün, Sipariş, Müşteri...)"
              sx={{ flex: 1, fontSize: 14, fontWeight: 500 }}
            />
          </Box>

          <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', lg: 'flex' } }}>
            <Chip
              icon={<TaskAlt />}
              label="Sistem stabil"
              color="success"
              variant="outlined"
              sx={{ bgcolor: alpha(theme.palette.success.light, mode === 'dark' ? 0.16 : 0.08), fontWeight: 700 }}
            />
            <Chip
              icon={<Bolt />}
              label={clock.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
              variant="outlined"
              sx={{ bgcolor: theme.palette.background.paper, fontWeight: 700 }}
            />
          </Stack>

          <Stack direction="row" spacing={1}>
            <Button
              onClick={() => setCommandOpen(true)}
              variant="contained"
              startIcon={<AutoAwesome />}
              sx={{
                display: { xs: 'none', md: 'inline-flex' },
                borderRadius: 3,
                textTransform: 'none',
                fontWeight: 800,
                boxShadow: 'none'
              }}
            >
              Hizli Aksiyonlar
            </Button>
            <Tooltip title="Siteye Git">
              <IconButton onClick={() => navigate('/')} sx={{ bgcolor: alpha(theme.palette.text.primary, mode === 'dark' ? 0.12 : 0.04), borderRadius: 2 }}>
                <Home sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Bildirimler">
              <IconButton onClick={() => setNotificationsOpen(true)} sx={{ bgcolor: alpha(theme.palette.text.primary, mode === 'dark' ? 0.12 : 0.04), borderRadius: 2 }}>
                <Badge badgeContent={notifications.length} color="error" overlap="circular">
                  <NotificationsActive sx={{ fontSize: 20 }} />
                </Badge>
              </IconButton>
            </Tooltip>
            <Tooltip title={mode === 'dark' ? 'Aydinlik tema' : 'Karanlik tema'}>
              <IconButton onClick={toggleMode} sx={{ bgcolor: alpha(theme.palette.text.primary, mode === 'dark' ? 0.12 : 0.04), borderRadius: 2 }}>
                {mode === 'dark' ? <LightMode sx={{ fontSize: 20 }} /> : <DarkMode sx={{ fontSize: 20 }} />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Komut Paleti">
              <IconButton onClick={() => setCommandOpen(true)} sx={{ bgcolor: alpha(theme.palette.text.primary, mode === 'dark' ? 0.12 : 0.04), borderRadius: 2 }}>
                <KeyboardCommandKey sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>

        <Box sx={{ px: { xs: 2, sm: 4 }, pb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            label={location.pathname}
            size="small"
            sx={{ bgcolor: theme.palette.background.paper, fontWeight: 700, borderRadius: 2 }}
          />
          <Chip
            label={focusMode ? 'Odak modu acik' : 'Premium gorunum'}
            size="small"
            onClick={toggleFocusMode}
            color={focusMode ? 'secondary' : 'default'}
            variant="outlined"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          />
          <Chip
            label={`${notifications.length} yeni bildirim`}
            size="small"
            color="warning"
            variant="outlined"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          />
        </Box>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' }
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' }
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{
        flexGrow: 1,
        p: { xs: 2, sm: 4 },
        width: { sm: `calc(100% - ${drawerWidth}px)` },
        mt: 12,
        minHeight: '100vh'
      }}>
        <AnimatePresence mode="wait">
          <MotionBox
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Routes>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<ProductManagement />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route path="brands" element={<BrandManagement />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="campaigns" element={<CampaignManagement />} />
              <Route path="banners" element={<BannerManagement />} />
              <Route path="support" element={<SupportAutomationCenter />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="seo-social" element={<SeoSocialCenter />} />
              <Route path="content-pages" element={<ContentPageManagement />} />
              <Route path="integrations" element={<IntegrationCenter />} />
              <Route path="shipping" element={<ShippingManagement />} />
              <Route path="operations" element={<OperationsCenter />} />
              <Route path="system-health" element={<SystemHealth />} />
              <Route path="audit" element={<AuditLog />} />
              <Route path="settings" element={<AdminSettings />} />
            </Routes>
          </MotionBox>
        </AnimatePresence>
      </Box>

      <Drawer
        anchor="right"
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: 360,
            p: 2,
            borderLeft: '1px solid',
            borderColor: 'divider',
            bgcolor: theme.palette.background.default
          }
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={800}>Bildirim Merkezi</Typography>
          <Chip label={`${notifications.length}`} color="warning" size="small" />
        </Stack>
        <Stack spacing={1.2}>
          {notifications.map((n) => (
            <Paper
              key={n.id}
              variant="outlined"
              sx={{ p: 2, borderRadius: 3, cursor: 'pointer' }}
              onClick={() => {
                setNotificationsOpen(false);
                if (n.target) navigate(n.target);
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                <Typography fontWeight={800}>{n.title}</Typography>
                <Chip size="small" label={n.tone} color={n.tone === 'warning' ? 'warning' : n.tone === 'success' ? 'success' : 'info'} />
              </Stack>
              <Typography variant="body2" color="text.secondary">{n.detail}</Typography>
            </Paper>
          ))}
          {notifications.length === 0 && (
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="body2" color="text.secondary">Bildirim yok</Typography>
            </Paper>
          )}
        </Stack>
      </Drawer>

      <Dialog
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: 'hidden',
            bgcolor: '#F8FAFC'
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Paper sx={{
              px: 2,
              py: 1.2,
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              boxShadow: 'none',
              border: '1px solid',
              borderColor: alpha(theme.palette.secondary.main, 0.18)
            }}>
              <Search color="action" />
              <InputBase
                autoFocus
                value={commandSearch}
                onChange={(event) => setCommandSearch(event.target.value)}
                placeholder="Modul, islem veya ayar ara..."
                sx={{ flex: 1, fontSize: 15 }}
              />
              <Chip label="Ctrl+K" size="small" />
            </Paper>
          </Box>

          <Box sx={{ p: 1.5 }}>
            <Typography variant="caption" sx={{ px: 1.5, color: 'text.secondary', fontWeight: 700 }}>
              ONERILEN ISLEMLER
            </Typography>
            <List sx={{ py: 1 }}>
              {commandActions.map((action, index) => (
                <React.Fragment key={`${action.title}-${index}`}>
                  <ListItem disablePadding>
                    <ListItemButton
                      onClick={() => {
                        action.action();
                        setCommandOpen(false);
                        setCommandSearch('');
                      }}
                      sx={{ borderRadius: 3, py: 1.25 }}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>{action.icon}</ListItemIcon>
                      <ListItemText
                        primary={action.title}
                        secondary={action.description}
                        primaryTypographyProps={{ fontWeight: 800 }}
                        secondaryTypographyProps={{ fontSize: 12 }}
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < commandActions.length - 1 && <Divider sx={{ mx: 1 }} />}
                </React.Fragment>
              ))}
            </List>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

const AdminPanel = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const bootstrappedAdmin = readBootstrappedAdmin();
  const localAdminBypass = isLocalAdminBypassEnabled();
  const isAdmin = localAdminBypass || user?.role === 'admin' || bootstrappedAdmin?.role === 'admin';
  const isAuthed = localAdminBypass || isAuthenticated || !!bootstrappedAdmin;
  const isPanelLoading = !localAdminBypass && loading && !bootstrappedAdmin;

  useEffect(() => {
    // #region debug-point C:admin-panel-state
    __adminPanelDbg('C', 'AdminPanel state observed', {
      loading: isPanelLoading,
      isAuthenticated: isAuthed,
      role: user?.role || bootstrappedAdmin?.role || null,
      bootstrappedAdmin: !!bootstrappedAdmin,
      localAdminBypass
    });
    // #endregion
    if (!isPanelLoading && (!isAuthed || !isAdmin)) {
      // #region debug-point C:admin-panel-redirect
      __adminPanelDbg('C', 'AdminPanel redirecting to login', {
        isAuthenticated: isAuthed,
        role: user?.role || bootstrappedAdmin?.role || null
      });
      // #endregion
      navigate('/login', { replace: true });
    }
  }, [bootstrappedAdmin, isAdmin, isAuthed, isPanelLoading, localAdminBypass, navigate, user]);

  if (isPanelLoading) {
    // #region debug-point C:admin-panel-loading-render
    __adminPanelDbg('C', 'AdminPanel rendering loading spinner');
    // #endregion
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (!isAuthed || !isAdmin) {
    // #region debug-point C:admin-panel-navigate-render
    __adminPanelDbg('C', 'AdminPanel render returned Navigate', {
      isAuthenticated: isAuthed,
      role: user?.role || bootstrappedAdmin?.role || null
    });
    // #endregion
    return <Navigate to="/login" replace />;
  }

  // #region debug-point C:admin-panel-content-render
  __adminPanelDbg('C', 'AdminPanel rendering content', { role: user?.role || null });
  // #endregion
  return <AdminPanelContent />;
};

export default AdminPanel;
