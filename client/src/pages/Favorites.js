import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Button, Dialog, DialogActions, DialogTitle,
  Paper, Chip, TextField, InputAdornment, Select, MenuItem, FormControl,
  InputLabel, IconButton, Tooltip, Breadcrumbs, Link, ToggleButtonGroup,
  ToggleButton, Rating, Divider
} from '@mui/material';
import {
  Favorite, Delete, ShoppingBag, Search, NavigateNext,
  GridView, ViewList, Share, AddShoppingCart, Notifications,
  TrendingDown, FavoriteBorder
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import ProductCard from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Favorites = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, user, toggleFavorite: toggleFav } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState('grid');

  useEffect(() => {
    const fetchFavorites = async () => {
      if (isAuthenticated) {
        try {
          const res = await axios.get('/api/users/favorites');
          setFavorites(res.data);
        } catch (err) {
          toast.error('Favoriler yüklenirken hata oluştu');
        }
      } else {
        const saved = localStorage.getItem('favorites');
        if (saved) {
          try { setFavorites(JSON.parse(saved)); } catch (e) { setFavorites([]); }
        } else {
          // Demo favorites for showcase if empty
          setFavorites([]);
        }
      }
    };

    fetchFavorites();
  }, [isAuthenticated, user?.favorites]);

  const clearAll = async () => {
    if (isAuthenticated) {
      // Backend'de toplu silme endpointi yoksa tek tek veya yeni bir endpoint eklenmeli
      // Şimdilik sadece yerel state ve toast
      toast.info('Lütfen ürünleri tek tek çıkarın veya admin ile iletişime geçin');
    } else {
      setFavorites([]);
      localStorage.removeItem('favorites');
      toast.info('Tüm favoriler temizlendi');
    }
    setClearDialogOpen(false);
  };

  const removeFavorite = async (id) => {
    const res = await toggleFav(id);
    if (res.success) {
      if (!isAuthenticated) {
        setFavorites(favorites.filter(f => (f._id || f) !== id));
      }
      toast.success(res.message);
    } else {
       toast.error(res.error);
     }
   };

  const filtered = useMemo(() => {
    let result = [...favorites];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(s) || p.brand?.name?.toLowerCase().includes(s));
    }
    switch (sort) {
      case 'price-asc': result.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price)); break;
      case 'price-desc': result.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price)); break;
      case 'rating': result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name, 'tr')); break;
      default: result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return result;
  }, [favorites, search, sort]);

  const moveAllToCart = () => {
    favorites.forEach(p => addToCart(p, 1));
    toast.success(`${favorites.length} ürün sepete eklendi!`);
  };

  const shareList = () => {
    const text = `${favorites.length} ürünlük favori listesi 2T E-Ticaret'te!`;
    if (navigator.share) {
      navigator.share({ title: 'Favori Listem', text, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.info('Link kopyalandı!');
    }
  };

  const totalValue = favorites.reduce((sum, p) => sum + (p.salePrice || p.price), 0);
  const totalSaving = favorites.reduce((sum, p) => sum + (p.salePrice ? p.price - p.salePrice : 0), 0);
  const onSaleCount = favorites.filter(p => p.salePrice && p.salePrice < p.price).length;

  // Empty state
  if (favorites.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Paper sx={{
          p: { xs: 4, md: 6 }, textAlign: 'center', borderRadius: 4,
          background: 'linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%)'
        }}>
          <Box sx={{
            width: 120, height: 120, borderRadius: '50%',
            bgcolor: 'white', mx: 'auto', mb: 3,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(244,67,54,0.15)'
          }}>
            <FavoriteBorder sx={{ fontSize: 64, color: 'error.light' }} />
          </Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Favori Listeniz Boş 💔
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
            Beğendiğiniz ürünleri ❤️ simgesine tıklayarak favorilere ekleyebilir,
            daha sonra kolayca bulabilirsiniz. Fiyat düşüşleri için bildirim de alabilirsiniz!
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mb: 4 }}>
            <Button variant="contained" size="large" startIcon={<ShoppingBag />}
              onClick={() => navigate('/products')} sx={{ borderRadius: 2, px: 3 }}>
              Alışverişe Başla
            </Button>
            <Button variant="outlined" size="large" onClick={() => navigate('/categories')}
              sx={{ borderRadius: 2, px: 3 }}>
              Kategorileri Gör
            </Button>
          </Box>

          {/* Features */}
          <Divider sx={{ my: 3 }}>NEDEN FAVORİLER KULLANMALIYIM?</Divider>
          <Grid container spacing={2}>
            {[
              { icon: '❤️', title: 'Kolay Erişim', desc: 'Beğendiğin ürünleri tek tıkla bul' },
              { icon: '📉', title: 'Fiyat Bildirim', desc: 'Fiyat düşünce sana haber verelim' },
              { icon: '🎁', title: 'Hediye Listesi', desc: 'Sevdiklerinle paylaş' }
            ].map((f, i) => (
              <Grid item xs={12} sm={4} key={i}>
                <Box sx={{ p: 2 }}>
                  <Typography variant="h2" sx={{ mb: 1 }}>{f.icon}</Typography>
                  <Typography variant="subtitle2" fontWeight={700}>{f.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{f.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 2 }}>
        <Link underline="hover" color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer' }}>Ana Sayfa</Link>
        <Typography color="text.primary" fontWeight={600}>Favorilerim</Typography>
      </Breadcrumbs>

      {/* Header with stats */}
      <Paper sx={{
        p: { xs: 2.5, md: 3 }, mb: 3, borderRadius: 3,
        background: 'linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%)',
        border: '1px solid', borderColor: 'error.light'
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Favorite sx={{ color: 'error.main', fontSize: 32 }} />
              <Typography variant="h4" fontWeight={800}>Favorilerim</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              <strong>{favorites.length}</strong> ürün favorilerinizde
              {onSaleCount > 0 && (
                <Chip label={`${onSaleCount} ürün indirimde!`} size="small" color="error" sx={{ ml: 1, fontWeight: 700 }} />
              )}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Tooltip title="Paylaş">
              <IconButton onClick={shareList} sx={{ bgcolor: 'white' }}>
                <Share />
              </IconButton>
            </Tooltip>
            <Button variant="contained" startIcon={<AddShoppingCart />} onClick={moveAllToCart}>
              Tümünü Sepete Ekle
            </Button>
            <Button variant="outlined" color="error" startIcon={<Delete />}
              onClick={() => setClearDialogOpen(true)}>
              Temizle
            </Button>
          </Box>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={6} sm={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">Toplam Değer</Typography>
              <Typography variant="h6" fontWeight={800} color="primary">
                ₺{totalValue.toLocaleString('tr-TR')}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">Toplam Tasarruf</Typography>
              <Typography variant="h6" fontWeight={800} color="success.main">
                ₺{totalSaving.toLocaleString('tr-TR')}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">İndirimli Ürün</Typography>
              <Typography variant="h6" fontWeight={800} color="error.main">
                {onSaleCount} adet
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">Ortalama Fiyat</Typography>
              <Typography variant="h6" fontWeight={800}>
                ₺{(totalValue / favorites.length).toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Price drop alert */}
      {onSaleCount > 0 && (
        <Paper sx={{
          p: 2, mb: 3, borderRadius: 2, bgcolor: 'success.50',
          border: '1px solid', borderColor: 'success.main',
          display: 'flex', alignItems: 'center', gap: 1.5
        }}>
          <TrendingDown sx={{ color: 'success.main' }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" fontWeight={700}>
              💸 İyi Haber! Favorilerinizdeki {onSaleCount} ürünün fiyatı düştü
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Toplam ₺{totalSaving.toLocaleString('tr-TR')} tasarruf edebilirsiniz
            </Typography>
          </Box>
          <Button variant="contained" color="success" size="small" startIcon={<Notifications />}>
            Bildirim Al
          </Button>
        </Paper>
      )}

      {/* Filter Bar */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          size="small" placeholder="Favorilerinde ara..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>
          }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Sırala</InputLabel>
          <Select value={sort} label="Sırala" onChange={(e) => setSort(e.target.value)}>
            <MenuItem value="newest">En Yeni Eklenen</MenuItem>
            <MenuItem value="price-asc">Fiyat: Düşük → Yüksek</MenuItem>
            <MenuItem value="price-desc">Fiyat: Yüksek → Düşük</MenuItem>
            <MenuItem value="rating">En Yüksek Puan</MenuItem>
            <MenuItem value="name">İsim (A-Z)</MenuItem>
          </Select>
        </FormControl>
        <ToggleButtonGroup value={view} exclusive onChange={(e, v) => v && setView(v)} size="small">
          <ToggleButton value="grid"><GridView fontSize="small" /></ToggleButton>
          <ToggleButton value="list"><ViewList fontSize="small" /></ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {/* Products Grid */}
      {view === 'grid' ? (
        <Grid container spacing={2.5}>
          {filtered.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box>
          {filtered.map((product) => (
            <Paper key={product._id} sx={{ p: 2, mb: 1.5, borderRadius: 2,
              display: 'flex', gap: 2, alignItems: 'center', cursor: 'pointer',
              '&:hover': { boxShadow: 3 } }}
              onClick={() => navigate(`/product/${product._id}`)}>
              <Box sx={{ width: 80, height: 80, borderRadius: 1, bgcolor: 'grey.100',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <img src={product.images[0]} alt={product.name} style={{ width: '70%', height: '70%', objectFit: 'contain' }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary">{product.brand?.name}</Typography>
                <Typography variant="subtitle1" fontWeight={700}>{product.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={product.rating} readOnly size="small" />
                  {product.salePrice < product.price && (
                    <Chip label={`%${Math.round(((product.price - product.salePrice) / product.price) * 100)} İndirim`}
                      size="small" color="error" sx={{ height: 18, fontSize: 10 }} />
                  )}
                </Box>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                {product.salePrice < product.price && (
                  <Typography variant="caption" sx={{ textDecoration: 'line-through' }}>
                    ₺{product.price.toLocaleString('tr-TR')}
                  </Typography>
                )}
                <Typography variant="h6" fontWeight={800} color="primary">
                  ₺{(product.salePrice || product.price).toLocaleString('tr-TR')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Button size="small" variant="contained" startIcon={<AddShoppingCart fontSize="small" />}
                  onClick={(e) => { e.stopPropagation(); addToCart(product, 1); toast.success('Sepete eklendi!'); }}>
                  Sepete Ekle
                </Button>
                <Button size="small" color="error" startIcon={<Delete fontSize="small" />}
                  onClick={(e) => { e.stopPropagation(); removeFavorite(product._id); }}>
                  Çıkar
                </Button>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      {/* Clear Confirm Dialog */}
      <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
        <DialogTitle>Tüm favorileri temizlemek istediğinize emin misiniz?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>İptal</Button>
          <Button color="error" variant="contained" onClick={clearAll}>Tümünü Sil</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Favorites;
