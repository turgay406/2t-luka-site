import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Box, Badge, Drawer,
  List, ListItem, ListItemText, ListItemIcon, InputBase, Menu, MenuItem,
  useMediaQuery, useTheme, Divider, Tooltip, Container, alpha
} from '@mui/material';
import {
  Menu as MenuIcon
} from '@mui/icons-material';
import { HiOutlineHome, HiOutlineShoppingBag, HiOutlineTag, HiOutlineHeart, HiOutlineBell, HiOutlineUser, HiOutlineXMark } from 'react-icons/hi2';
import { FiSearch, FiShoppingCart } from 'react-icons/fi';
import { TbCategory, TbHeadset } from 'react-icons/tb';
import { BsFire } from 'react-icons/bs';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { headerCategories } from '../../data/autoCatalogDemo';

const navItems = [
  { label: 'Ana Sayfa', path: '/', icon: <HiOutlineHome size={20} /> },
  { label: 'Ürünler', path: '/products', icon: <HiOutlineShoppingBag size={20} /> },
  { label: 'Kategoriler', path: '/categories', icon: <TbCategory size={20} />, hasMega: true },
  { label: 'Markalar', path: '/brands', icon: <HiOutlineTag size={20} /> },
  { label: 'Servis Kampanyalari', path: '/campaigns', icon: <HiOutlineHeart size={20} />, hot: true },
];

const Header = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const { items } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
    navigate('/');
  };

  return (
    <>
      {/* Announcement bar */}
      <Box sx={{
        background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
        color: 'white', py: 0.8, textAlign: 'center', fontSize: 12, fontWeight: 700, letterSpacing: '0.05em'
      }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              <BsFire size={14} style={{ marginRight: 4 }} /> 2500 TL UZERI HIZLI KARGO
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              PLAKA VE OEM DESTEKLI SIPARIS HATTI: <strong>0850 305 85 35</strong>
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              <TbHeadset size={14} style={{ marginRight: 4 }} /> SERVISLERE OZEL TOPLU TEKLIF
            </Box>
          </Box>
        </Container>
      </Box>

      <AppBar position="sticky">
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2, height: { xs: 64, md: 80 } }}>
            {isMobile && (
              <IconButton edge="start" onClick={() => setDrawerOpen(true)}>
                <MenuIcon />
              </IconButton>
            )}

            {/* Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={() => navigate('/')}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '12px',
                background: theme.palette.secondary.main,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 900, color: 'white', fontSize: 20, boxShadow: '0 4px 12px rgba(99,102,241,0.3)'
              }}>
                2T
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: theme.palette.primary.main, display: { xs: 'none', sm: 'block' } }}>
                LUKA
              </Typography>
            </Box>

            {/* Desktop Navigation */}
            {!isMobile && (
              <Box sx={{ display: 'flex', gap: 1, ml: 4 }}>
                {navItems.map((item) => (
                  <Button
                    key={item.label}
                    component={RouterLink}
                    to={item.path}
                    sx={{
                      color: theme.palette.text.primary,
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      '&:hover': { color: theme.palette.secondary.main, bgcolor: 'transparent' }
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Box>
            )}

            {/* Search Bar */}
            {!isMobile && (
              <Box component="form" onSubmit={handleSearch} sx={{ flex: 1, mx: 4, position: 'relative' }}>
                <Box sx={{
                  display: 'flex', alignItems: 'center',
                  bgcolor: alpha(theme.palette.text.primary, 0.04),
                  borderRadius: '12px', px: 2, py: 1,
                  transition: 'all 0.2s',
                  border: '1px solid transparent',
                  '&:focus-within': {
                    bgcolor: 'white',
                    borderColor: theme.palette.secondary.main,
                    boxShadow: `0 0 0 4px ${alpha(theme.palette.secondary.main, 0.1)}`
                  }
                }}>
                  <FiSearch size={20} style={{ color: theme.palette.text.secondary, marginRight: 8, flexShrink: 0 }} />
                  <InputBase
                    fullWidth
                    placeholder="OEM kodu, marka veya parca adi yazin..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{ fontWeight: 500, color: theme.palette.text.primary }}
                  />
                </Box>
              </Box>
            )}

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 1 } }}>
              {!isMobile && (
                <>
                  <Tooltip title="Favorilerim">
                    <IconButton onClick={() => navigate('/favorites')}>
                      <HiOutlineHeart size={22} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Bildirimler">
                    <IconButton>
                      <Badge badgeContent={3} color="secondary">
                        <HiOutlineBell size={22} />
                      </Badge>
                    </IconButton>
                  </Tooltip>
                </>
              )}

              <IconButton onClick={() => navigate('/cart')}>
                <Badge badgeContent={cartItemCount} color="secondary">
                  <FiShoppingCart size={22} />
                </Badge>
              </IconButton>

              <Button
                variant="outlined"
                color="primary"
                onClick={isAuthenticated ? (e) => setAnchorEl(e.currentTarget) : () => navigate('/login')}
                startIcon={<HiOutlineUser size={20} />}
                sx={{ ml: 1, borderRadius: '10px', display: { xs: 'none', sm: 'flex' } }}
              >
                {isAuthenticated ? user.firstName : 'Giriş Yap'}
              </Button>

              {isMobile && (
                <IconButton onClick={() => navigate('/login')}>
                  <HiOutlineUser size={22} />
                </IconButton>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* User Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        PaperProps={{
          sx: { mt: 1.5, minWidth: 200, borderRadius: '16px', boxShadow: theme.shadows[4] }
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2">{user?.firstName} {user?.lastName}</Typography>
          <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }}>Profilim</MenuItem>
        <MenuItem onClick={() => { navigate('/orders'); setAnchorEl(null); }}>Siparişlerim</MenuItem>
        {user?.role === 'admin' && (
          <MenuItem onClick={() => { navigate('/admin'); setAnchorEl(null); }}>Admin Paneli</MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>Çıkış Yap</MenuItem>
      </Menu>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={800}>MENÜ</Typography>
            <IconButton onClick={() => setDrawerOpen(false)}><HiOutlineXMark size={24} /></IconButton>
          </Box>
          <List>
            {navItems.map((item) => (
              <ListItem button key={item.label} onClick={() => { navigate(item.path); setDrawerOpen(false); }}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 700 }} />
              </ListItem>
            ))}
          </List>
          <Divider sx={{ my: 2 }} />
          <Typography variant="overline" color="text.secondary" sx={{ px: 2 }}>Kategoriler</Typography>
          <List>
            {headerCategories.map((c) => (
              <ListItem button key={c.name} onClick={() => { navigate('/products?category=' + c.name); setDrawerOpen(false); }}>
                <ListItemIcon sx={{ minWidth: 40 }}>{c.emoji}</ListItemIcon>
                <ListItemText primary={c.name} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Header;
