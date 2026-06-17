import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, Chip, alpha, TextField,
  InputAdornment, Tabs, Tab, Breadcrumbs, Link, Card, CardContent,
  Button
} from '@mui/material';
import {
  Search, TrendingUp, LocalOffer, NavigateNext, GridView,
  ViewModule, ArrowForward, Whatshot
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import {
  autoFallbackProducts,
  autoCategoryMeta,
  buildFallbackCategories
} from '../data/autoCatalogDemo';

const Categories = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState(0);
  const [categories, setCategories] = useState(buildFallbackCategories(autoFallbackProducts));

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const [categoriesRes, productsRes] = await Promise.all([
          fetchWithTimeout('/api/categories', { signal: controller.signal }, 4000),
          fetchWithTimeout('/api/products?limit=250', { signal: controller.signal }, 4000)
        ]);

        const categoriesData = await categoriesRes.json().catch(() => []);
        const productsData = await productsRes.json().catch(() => ({}));
        if (!categoriesRes.ok || !productsRes.ok) {
          throw new Error('Kategori katalogu alinamadi');
        }

        const items = Array.isArray(productsData?.products) && productsData.products.length
          ? productsData.products
          : autoFallbackProducts;
        const countMap = items.reduce((acc, product) => {
          const name = product.category?.name;
          if (!name) return acc;
          acc[name] = (acc[name] || 0) + 1;
          return acc;
        }, {});

        const loadedCategories = (Array.isArray(categoriesData) && categoriesData.length ? categoriesData : buildFallbackCategories(items))
          .map((item, index) => {
            const name = item.name;
            const meta = autoCategoryMeta[name] || {};
            return {
              _id: item._id || `cat_${index + 1}`,
              name,
              count: countMap[name] || item.count || 0,
              color: meta.color || '#1f2937',
              icon: meta.icon || '🔧',
              desc: meta.desc || 'Oto yedek parca grubu',
              trending: Boolean(meta.trending),
              subCategories: meta.subCategories || []
            };
          });

        setCategories(loadedCategories);
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setCategories(buildFallbackCategories(autoFallbackProducts));
          toast.warning(error?.message || 'Demo kategoriler acildi');
        }
      }
    };

    load();
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    let result = [...categories];
    if (search) {
      const needle = search.toLowerCase();
      result = result.filter((item) => item.name.toLowerCase().includes(needle) || item.desc.toLowerCase().includes(needle));
    }
    if (tab === 1) result = result.filter((item) => item.trending);
    if (tab === 2) result = [...result].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    return result;
  }, [categories, search, tab]);

  const totalProducts = categories.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const trendingCats = categories.filter((item) => item.trending);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 2 }}>
        <Link underline="hover" color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer' }}>Ana Sayfa</Link>
        <Typography color="text.primary" fontWeight={600}>Kategoriler</Typography>
      </Breadcrumbs>

      <Paper sx={{
        p: { xs: 3, md: 4 }, mb: 4, borderRadius: 4, color: 'white',
        background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)',
        position: 'relative', overflow: 'hidden'
      }}>
        <Box sx={{
          position: 'absolute', top: -30, right: -30,
          width: 200, height: 200, borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.1)'
        }} />
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="h3" fontWeight={900} gutterBottom>
            Oto Parca Kategorileri
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.95, mb: 3, fontWeight: 400 }}>
            <strong>{categories.length}</strong> kategori, <strong>{totalProducts.toLocaleString('tr-TR')}+</strong> demo ve mock urun arasindan hizli secim yapin
          </Typography>

          <TextField
            fullWidth size="medium" placeholder="Fren, filtre, aydinlatma..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{
              maxWidth: 500,
              '& .MuiOutlinedInput-root': {
                bgcolor: 'rgba(255,255,255,0.95)', borderRadius: 3,
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
              },
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' }
            }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search /></InputAdornment>
            }}
          />
        </Box>
      </Paper>

      {trendingCats.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, borderRadius: 3, bgcolor: 'warning.50',
          border: '1px solid', borderColor: 'warning.200' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Whatshot color="error" />
            <Typography variant="subtitle1" fontWeight={800}>Hizli Donen Kategoriler</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {trendingCats.map((c) => (
              <Chip
                key={c._id}
                label={`${c.name} (${c.count})`}
                onClick={() => navigate(`/products?category=${c.name}`)}
                sx={{
                  bgcolor: alpha(c.color, 0.1), color: c.color,
                  fontWeight: 700, '&:hover': { bgcolor: alpha(c.color, 0.2) }
                }}
                clickable
              />
            ))}
          </Box>
        </Paper>
      )}

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab icon={<GridView fontSize="small" />} iconPosition="start" label={`Tumu (${categories.length})`} sx={{ minHeight: 48 }} />
        <Tab icon={<TrendingUp fontSize="small" />} iconPosition="start" label={`Trend (${trendingCats.length})`} sx={{ minHeight: 48 }} />
        <Tab icon={<ViewModule fontSize="small" />} iconPosition="start" label="A-Z" sx={{ minHeight: 48 }} />
      </Tabs>

      <Grid container spacing={2.5}>
        {filtered.map((cat) => (
          <Grid item xs={6} sm={4} md={3} key={cat._id}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5, textAlign: 'center', cursor: 'pointer', border: '2px solid',
                borderColor: 'divider', borderRadius: 3, transition: 'all 0.3s',
                position: 'relative', overflow: 'hidden', height: '100%',
                '&:hover': {
                  borderColor: cat.color,
                  transform: 'translateY(-6px)',
                  boxShadow: `0 16px 40px ${alpha(cat.color, 0.25)}`,
                  '& .cat-icon': { transform: 'scale(1.15) rotate(-5deg)' },
                  '& .cat-arrow': { transform: 'translateX(4px)', opacity: 1 }
                }
              }}
              onClick={() => navigate(`/products?category=${cat.name}`)}
            >
              {cat.trending && (
                <Chip
                  icon={<Whatshot sx={{ fontSize: 12 }} />}
                  label="HOT" size="small"
                  sx={{
                    position: 'absolute', top: 8, right: 8,
                    height: 18, fontSize: 9, fontWeight: 800,
                    bgcolor: 'error.main', color: 'white'
                  }}
                />
              )}

              <Box
                className="cat-icon"
                sx={{
                  width: 80, height: 80, borderRadius: 3, mx: 'auto', mb: 1.5,
                  bgcolor: alpha(cat.color, 0.1), color: cat.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'transform 0.4s'
                }}>
                <Typography sx={{ fontSize: 40 }}>{cat.icon}</Typography>
              </Box>

              <Typography variant="subtitle1" fontWeight={800}>{cat.name}</Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={1}
                sx={{
                  display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  minHeight: 30
                }}>
                {cat.desc}
              </Typography>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4, justifyContent: 'center', mb: 1.5, minHeight: 24 }}>
                {cat.subCategories.slice(0, 3).map((sub) => (
                  <Chip
                    key={sub} label={sub} size="small" variant="outlined"
                    sx={{ height: 18, fontSize: 9 }}
                  />
                ))}
              </Box>

              <Box sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5,
                p: 1, borderRadius: 2,
                bgcolor: alpha(cat.color, 0.05),
                border: '1px dashed', borderColor: alpha(cat.color, 0.3)
              }}>
                <Typography variant="caption" fontWeight={700} color={cat.color}>
                  {cat.count} ürün
                </Typography>
                <ArrowForward
                  className="cat-arrow"
                  sx={{ fontSize: 14, color: cat.color, opacity: 0.5, transition: 'all 0.3s' }}
                />
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {filtered.length === 0 && (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
          <Box sx={{ fontSize: 64, mb: 2 }}>🔍</Box>
          <Typography variant="h6" fontWeight={700}>Kategori Bulunamadı</Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            "{search}" araması için sonuç bulunamadı.
          </Typography>
          <Button variant="contained" onClick={() => setSearch('')}>Aramayı Temizle</Button>
        </Paper>
      )}

      <Card sx={{
        mt: 5, p: 3, borderRadius: 4,
        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
        textAlign: 'center'
      }}>
        <CardContent>
          <LocalOffer sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
          <Typography variant="h5" fontWeight={800} gutterBottom>
            Aradiginiz Parcayi Bulamadiniz mi?
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            OEM, marka ve stok kodu aramasi ile tum katalogu urunler sayfasinda tarayin
          </Typography>
          <Button variant="contained" size="large" endIcon={<ArrowForward />}
            onClick={() => navigate('/products')} sx={{ borderRadius: 2, px: 4 }}>
            Tum Urunleri Goster
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Categories;
