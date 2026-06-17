import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, Chip, alpha, TextField,
  InputAdornment, ToggleButtonGroup, ToggleButton, Rating,
  Button, Breadcrumbs, Link, Tabs, Tab
} from '@mui/material';
import {
  Search, Star, Verified, TrendingUp, NavigateNext, GridView,
  ViewList, ArrowForward, FormatListNumbered
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import {
  autoFallbackProducts,
  buildFallbackBrands
} from '../data/autoCatalogDemo';

const Brands = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');
  const [tab, setTab] = useState(0);
  const [brands, setBrands] = useState(buildFallbackBrands(autoFallbackProducts));

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const [brandsRes, productsRes] = await Promise.all([
          fetchWithTimeout('/api/brands', { signal: controller.signal }, 4000),
          fetchWithTimeout('/api/products?limit=250', { signal: controller.signal }, 4000)
        ]);

        const brandsData = await brandsRes.json().catch(() => []);
        const productsData = await productsRes.json().catch(() => ({}));
        if (!brandsRes.ok || !productsRes.ok) {
          throw new Error('Marka katalogu alinamadi');
        }

        const items = Array.isArray(productsData?.products) && productsData.products.length
          ? productsData.products
          : autoFallbackProducts;
        const counts = items.reduce((acc, product) => {
          const name = product.brand?.name;
          if (!name) return acc;
          acc[name] = (acc[name] || 0) + 1;
          return acc;
        }, {});

        const fallback = buildFallbackBrands(items);
        const byName = new Map(fallback.map((item) => [item.name, item]));
        const merged = (Array.isArray(brandsData) && brandsData.length ? brandsData : fallback).map((item, index) => {
          const name = item.name;
          const meta = byName.get(name) || fallback[index] || {};
          return {
            _id: item._id || meta._id || `brand_${index + 1}`,
            name,
            count: counts[name] || meta.count || 0,
            color: meta.color || '#1f2937',
            initial: meta.initial || name[0]?.toUpperCase() || 'G',
            rating: meta.rating || 4.6,
            verified: true,
            featured: Boolean(meta.featured),
            country: meta.country || 'Global',
            founded: meta.founded || 2000,
            desc: meta.desc || 'Yedek parca markasi'
          };
        });

        setBrands(merged);
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setBrands(buildFallbackBrands(autoFallbackProducts));
          toast.warning(error?.message || 'Demo markalar acildi');
        }
      }
    };

    load();
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    let result = [...brands];
    if (search) {
      result = result.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
    }
    if (tab === 1) result = result.filter((item) => item.featured);
    if (tab === 2) result = [...result].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    if (tab === 3) result = [...result].sort((a, b) => b.count - a.count);
    return result;
  }, [brands, search, tab]);

  const groupedByLetter = useMemo(() => {
    const groups = {};
    [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'tr')).forEach((brand) => {
      const letter = brand.name[0].toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(brand);
    });
    return groups;
  }, [filtered]);

  const featuredBrands = brands.filter((item) => item.featured);
  const totalProducts = brands.reduce((sum, item) => sum + Number(item.count || 0), 0);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 2 }}>
        <Link underline="hover" color="inherit" onClick={() => navigate('/')} sx={{ cursor: 'pointer' }}>Ana Sayfa</Link>
        <Typography color="text.primary" fontWeight={600}>Markalar</Typography>
      </Breadcrumbs>

      <Paper sx={{
        p: { xs: 3, md: 4 }, mb: 4, borderRadius: 4, color: 'white',
        background: 'linear-gradient(135deg, #111827 0%, #2563eb 100%)',
        position: 'relative', overflow: 'hidden'
      }}>
        <Box sx={{
          position: 'absolute', top: -20, right: -20,
          width: 180, height: 180, borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.1)'
        }} />
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="h3" fontWeight={900} gutterBottom>
            Oto Parca Markalari
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.95, mb: 3, fontWeight: 400 }}>
            <strong>{brands.length}</strong> servis odakli marka, <strong>{totalProducts}+</strong> demo ve mock urun
          </Typography>

          <TextField
            fullWidth size="medium" placeholder="Marka ara... (Bosch, Valeo, SKF...)"
            value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{
              maxWidth: 500,
              '& .MuiOutlinedInput-root': {
                bgcolor: 'rgba(255,255,255,0.95)', borderRadius: 3,
              },
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' }
            }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search /></InputAdornment>
            }}
          />
        </Box>
      </Paper>

      {tab !== 1 && (
        <Paper sx={{
          p: 2.5, mb: 3, borderRadius: 3, bgcolor: 'primary.50',
          border: '1px solid', borderColor: 'primary.200'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Verified color="primary" />
            <Typography variant="subtitle1" fontWeight={800}>Servislerde One Cikan Markalar</Typography>
          </Box>
          <Box sx={{
            display: 'flex', gap: 1.5, overflowX: 'auto', pb: 1,
            '&::-webkit-scrollbar': { height: 4 }
          }}>
            {featuredBrands.map((b) => (
              <Box key={b._id}
                onClick={() => navigate(`/products?brand=${b.name}`)}
                sx={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  cursor: 'pointer', minWidth: 80,
                  '&:hover': { transform: 'translateY(-2px)' }, transition: 'all 0.2s'
                }}>
                <Box sx={{
                  width: 48, height: 48, borderRadius: '50%',
                  bgcolor: b.color, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22, fontWeight: 800, mb: 0.5,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  {b.initial}
                </Box>
                <Typography variant="caption" fontWeight={700} sx={{ textAlign: 'center' }}>
                  {b.name}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ borderBottom: 0 }}>
          <Tab label={`Tumu (${brands.length})`} sx={{ minHeight: 40 }} />
          <Tab icon={<Verified fontSize="small" />} iconPosition="start" label={`One Cikan (${featuredBrands.length})`} sx={{ minHeight: 40 }} />
          <Tab icon={<FormatListNumbered fontSize="small" />} iconPosition="start" label="A-Z" sx={{ minHeight: 40 }} />
          <Tab icon={<TrendingUp fontSize="small" />} iconPosition="start" label="Populer" sx={{ minHeight: 40 }} />
        </Tabs>
        <ToggleButtonGroup value={view} exclusive onChange={(e, v) => v && setView(v)} size="small">
          <ToggleButton value="grid"><GridView fontSize="small" /></ToggleButton>
          <ToggleButton value="list"><ViewList fontSize="small" /></ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {tab === 2 ? (
        <Box>
          {Object.keys(groupedByLetter).sort().map((letter) => (
            <Box key={letter} sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                <Box sx={{
                  width: 36, height: 36, borderRadius: 1.5,
                  bgcolor: 'primary.main', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: 18
                }}>
                  {letter}
                </Box>
                <Typography variant="subtitle2" color="text.secondary">
                  {groupedByLetter[letter].length} marka
                </Typography>
              </Box>
              <Grid container spacing={2}>
                {groupedByLetter[letter].map((brand) => (
                  <Grid item xs={12} sm={6} md={3} key={brand._id}>
                    <BrandListItem brand={brand} navigate={navigate} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
        </Box>
      ) : view === 'grid' ? (
        <Grid container spacing={2.5}>
          {filtered.map((brand) => (
            <Grid item xs={6} sm={4} md={3} key={brand._id}>
              <BrandCard brand={brand} navigate={navigate} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box>
          {filtered.map((brand) => (
            <BrandListItem key={brand._id} brand={brand} navigate={navigate} />
          ))}
        </Box>
      )}

      {filtered.length === 0 && (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
          <Box sx={{ fontSize: 64, mb: 2 }}>🔍</Box>
          <Typography variant="h6" fontWeight={700}>Marka Bulunamadı</Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            "{search}" araması için sonuç bulunamadı.
          </Typography>
          <Button variant="contained" onClick={() => setSearch('')}>Aramayı Temizle</Button>
        </Paper>
      )}
    </Container>
  );
};
// Grid card component
const BrandCard = ({ brand, navigate }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5, textAlign: 'center', cursor: 'pointer', border: '2px solid',
      borderColor: 'divider', borderRadius: 3, transition: 'all 0.3s',
      position: 'relative', height: '100%',
      '&:hover': {
        borderColor: brand.color,
        transform: 'translateY(-6px)',
        boxShadow: `0 16px 40px ${alpha(brand.color, 0.25)}`,
      }
    }}
    onClick={() => navigate(`/products?brand=${brand.name}`)}
  >
    {brand.featured && (
      <Chip
        icon={<Star sx={{ fontSize: 12 }} />}
        label="FAVORİ" size="small"
        sx={{
          position: 'absolute', top: 8, right: 8,
          height: 18, fontSize: 9, fontWeight: 800,
          bgcolor: 'warning.main', color: 'white'
        }}
      />
    )}

    <Box sx={{
      width: 72, height: 72, borderRadius: '50%', mx: 'auto', mb: 1.5,
      bgcolor: brand.color, color: 'white', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: 32, fontWeight: 900,
      boxShadow: `0 8px 20px ${alpha(brand.color, 0.4)}`,
      transition: 'transform 0.3s'
    }}>
      {brand.initial}
    </Box>

    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 0.3 }}>
      <Typography variant="subtitle1" fontWeight={800}>{brand.name}</Typography>
      {brand.verified && <Verified color="primary" sx={{ fontSize: 14 }} />}
    </Box>
    <Typography variant="caption" color="text.secondary" display="block">
      {brand.country} • {brand.founded}
    </Typography>
    <Typography variant="caption" color="text.secondary" display="block" mb={1}
      sx={{ fontSize: 11, fontStyle: 'italic' }}>
      "{brand.desc}"
    </Typography>

    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.3, mb: 1 }}>
      <Rating value={brand.rating} readOnly size="small" precision={0.1} />
      <Typography variant="caption" fontWeight={700}>{brand.rating}</Typography>
    </Box>

    <Chip
      label={`${brand.count} ürün`} size="small"
      sx={{
        fontWeight: 700, bgcolor: alpha(brand.color, 0.1),
        color: brand.color
      }}
    />
  </Paper>
);

const BrandListItem = ({ brand, navigate }) => (
  <Paper
    sx={{
      p: 2, mb: 1.5, borderRadius: 2, display: 'flex', alignItems: 'center',
      gap: 2, cursor: 'pointer', transition: 'all 0.2s',
      '&:hover': { boxShadow: 4, borderColor: brand.color },
      border: '1px solid', borderColor: 'divider'
    }}
    onClick={() => navigate(`/products?brand=${brand.name}`)}
  >
    <Box sx={{
      width: 52, height: 52, borderRadius: '50%',
      bgcolor: brand.color, color: 'white',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 24, fontWeight: 900, flexShrink: 0
    }}>
      {brand.initial}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography variant="subtitle1" fontWeight={800}>{brand.name}</Typography>
        {brand.verified && <Verified color="primary" sx={{ fontSize: 16 }} />}
        {brand.featured && <Chip label="FAVORİ" size="small" sx={{ height: 16, fontSize: 9, bgcolor: 'warning.main', color: 'white' }} />}
      </Box>
      <Typography variant="caption" color="text.secondary">
        {brand.country} • {brand.founded} • {brand.desc}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
        <Rating value={brand.rating} readOnly size="small" precision={0.1} />
        <Typography variant="caption" fontWeight={600}>{brand.rating}</Typography>
      </Box>
    </Box>
    <Box sx={{ textAlign: 'right' }}>
      <Chip label={`${brand.count} ürün`} size="small" sx={{ fontWeight: 700, bgcolor: alpha(brand.color, 0.1), color: brand.color, mb: 0.5 }} />
      <Box>
        <Button size="small" endIcon={<ArrowForward fontSize="small" />}
          sx={{ color: brand.color }}>
          Ürünleri Gör
        </Button>
      </Box>
    </Box>
  </Paper>
);

export default Brands;
