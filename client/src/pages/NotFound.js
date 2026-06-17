import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Container, Paper, TextField, Grid, IconButton,
  InputAdornment, Chip, alpha
} from '@mui/material';
import {
  Home, Search, ArrowBack, ShoppingBag, LocalOffer, Help, Phone,
  Email, ChevronRight, Favorite, AccountCircle, Storefront
} from '@mui/icons-material';

const NotFound = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [glitch, setGlitch] = useState(false);

  // Animasyon için periyodik glitch efekti
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 300);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const popularPages = [
    { icon: <Home />, label: 'Ana Sayfa', path: '/', color: '#1976d2' },
    { icon: <Storefront />, label: 'Ürünler', path: '/products', color: '#4caf50' },
    { icon: <LocalOffer />, label: 'Kampanyalar', path: '/campaigns', color: '#e91e63' },
    { icon: <ShoppingBag />, label: 'Sepetim', path: '/cart', color: '#ff9800' },
    { icon: <Favorite />, label: 'Favoriler', path: '/favorites', color: '#f44336' },
    { icon: <AccountCircle />, label: 'Hesabım', path: '/profile', color: '#9c27b0' },
  ];

  const quickSearches = ['iPhone 15', 'Laptop', 'Spor Ayakkabı', 'Bluetooth Kulaklık', 'Akıllı Saat'];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 200px)',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      py: { xs: 4, md: 8 }
    }}>
      <Container maxWidth="md">
        <style>{`
          @keyframes glitch {
            0% { transform: translate(0); }
            20% { transform: translate(-2px, 2px); }
            40% { transform: translate(-2px, -2px); }
            60% { transform: translate(2px, 2px); }
            80% { transform: translate(2px, -2px); }
            100% { transform: translate(0); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-20px); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          .glitch-active {
            animation: glitch 0.3s linear;
          }
          .floating {
            animation: float 3s ease-in-out infinite;
          }
          .pulsing {
            animation: pulse 2s ease-in-out infinite;
          }
        `}</style>

        <Paper sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0,0,0,0.1)' }}>
          {/* Animated 404 */}
          <Box sx={{ position: 'relative', mb: 3 }}>
            <Typography
              className={glitch ? 'glitch-active' : ''}
              sx={{
                fontSize: { xs: '7rem', md: '12rem' },
                fontWeight: 900,
                lineHeight: 1,
                background: 'linear-gradient(135deg, #1976d2 0%, #9c27b0 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 4px 20px rgba(25,118,210,0.2)',
              }}>
              404
            </Typography>
            <Box className="floating" sx={{
              position: 'absolute', top: '20%', right: { xs: '10%', md: '25%' },
              fontSize: { xs: 40, md: 60 }
            }}>
              🚀
            </Box>
            <Box className="floating" sx={{
              position: 'absolute', top: '60%', left: { xs: '10%', md: '20%' },
              fontSize: { xs: 30, md: 50 }, animationDelay: '1s'
            }}>
              ⭐
            </Box>
          </Box>

          <Typography variant="h4" fontWeight={800} gutterBottom>
            Hop! Sayfayı Kaybettik 🔍
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 480, mx: 'auto' }}>
            Aradığınız sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.
            Üzülmeyin, size yardımcı olalım!
          </Typography>

          {/* Quick Search */}
          <Box component="form" onSubmit={handleSearch} sx={{ maxWidth: 500, mx: 'auto', mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Ne aramıştınız?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="medium"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Button type="submit" variant="contained" size="small" sx={{ borderRadius: 2 }}>
                      Ara
                    </Button>
                  </InputAdornment>
                ),
                sx: { borderRadius: 3, bgcolor: 'background.paper' }
              }}
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 1.5, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5, alignSelf: 'center' }}>
                Popüler:
              </Typography>
              {quickSearches.map((q, i) => (
                <Chip
                  key={i} label={q} size="small" clickable
                  onClick={() => navigate(`/products?search=${encodeURIComponent(q)}`)}
                  sx={{ fontSize: 11 }}
                />
              ))}
            </Box>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mb: 4 }}>
            <Button
              variant="contained" startIcon={<Home />} onClick={() => navigate('/')}
              size="large" sx={{ borderRadius: 2, px: 3, py: 1.5, boxShadow: 3 }}>
              Ana Sayfaya Dön
            </Button>
            <Button
              variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate(-1)}
              size="large" sx={{ borderRadius: 2, px: 3, py: 1.5 }}>
              Geri Git
            </Button>
          </Box>

          {/* Popular Pages Grid */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: 'text.secondary' }}>
              VEYA POPÜLER SAYFALARDAN BİRİNE GİDİN
            </Typography>
            <Grid container spacing={2}>
              {popularPages.map((page, i) => (
                <Grid item xs={6} sm={4} key={i}>
                  <Paper
                    onClick={() => navigate(page.path)}
                    elevation={0}
                    sx={{
                      p: 2, cursor: 'pointer', border: '1px solid', borderColor: 'divider',
                      borderRadius: 2, transition: 'all 0.2s', textAlign: 'center',
                      '&:hover': {
                        borderColor: page.color,
                        bgcolor: alpha(page.color, 0.05),
                        transform: 'translateY(-2px)',
                        boxShadow: `0 6px 16px ${alpha(page.color, 0.2)}`
                      }
                    }}>
                    <Box sx={{ color: page.color, mb: 0.5 }}>
                      {React.cloneElement(page.icon, { sx: { fontSize: 28 } })}
                    </Box>
                    <Typography variant="body2" fontWeight={600}>{page.label}</Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Help Section */}
          <Paper sx={{
            p: 2.5, borderRadius: 3, mt: 4,
            background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 2
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, textAlign: 'left' }}>
              <Help sx={{ fontSize: 36, color: 'primary.main' }} />
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>Hala yardıma mı ihtiyacınız var?</Typography>
                <Typography variant="caption" color="text.secondary">
                  Müşteri hizmetlerimiz 7/24 hizmetinizde
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton color="primary" onClick={() => window.open('tel:08501234567')}
                sx={{ bgcolor: 'white' }} title="Telefon">
                <Phone />
              </IconButton>
              <IconButton color="primary" onClick={() => navigate('/contact')}
                sx={{ bgcolor: 'white' }} title="E-posta">
                <Email />
              </IconButton>
              <Button variant="contained" endIcon={<ChevronRight />} onClick={() => navigate('/contact')}>
                İletişim
              </Button>
            </Box>
          </Paper>

          {/* Fun Stat */}
          <Box className="pulsing" sx={{ mt: 3 }}>
            <Typography variant="caption" color="text.secondary">
              💡 İpucu: Hata kodu <strong>404</strong>, dünyada bilinen en ünlü hata kodlarından biridir!
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default NotFound;
