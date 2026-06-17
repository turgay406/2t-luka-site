import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, TextField, Select, MenuItem,
  FormControl, InputLabel, Chip, Pagination, Slider, IconButton, InputAdornment,
  Button, Drawer, useMediaQuery, useTheme, ToggleButtonGroup, ToggleButton,
  Breadcrumbs, Link, Divider, alpha, Skeleton
} from '@mui/material';
import {
  Search, Close, Tune, GridView, ViewList, Sort, TrendingUp,
  LocalOffer, NewReleases, Star, NavigateNext, BuildCircle, FilterAltOffOutlined
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import ProductCard from '../components/ProductCard';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import {
  autoFallbackProducts,
  buildFallbackBrands,
  buildFallbackCategories,
  autoCategoryMeta
} from '../data/autoCatalogDemo';

const sortOptions = [
  { value: 'newest', label: 'Yeni Gelenler', icon: <NewReleases fontSize="small" /> },
  { value: 'popular', label: 'Cok Satanlar', icon: <TrendingUp fontSize="small" /> },
  { value: 'price-asc', label: 'Fiyat Artan', icon: <Sort fontSize="small" /> },
  { value: 'price-desc', label: 'Fiyat Azalan', icon: <Sort fontSize="small" /> },
  { value: 'rating', label: 'En Yuksek Puan', icon: <Star fontSize="small" /> },
  { value: 'discount', label: 'En Iyi Indirim', icon: <LocalOffer fontSize="small" /> }
];

const PER_PAGE = 12;
const ALL_OPTION = 'Tumu';

const getPriceBounds = (items) => {
  const prices = items
    .map((item) => item.salePrice ?? item.price)
    .filter((value) => Number.isFinite(Number(value)))
    .map(Number);

  if (!prices.length) return [0, 10000];
  return [Math.min(...prices), Math.max(...prices)];
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState(autoFallbackProducts);
  const [categories, setCategories] = useState([ALL_OPTION, ...buildFallbackCategories(autoFallbackProducts).map((item) => item.name)]);
  const [brands, setBrands] = useState([ALL_OPTION, ...buildFallbackBrands(autoFallbackProducts).map((item) => item.name)]);
  const [availableRange, setAvailableRange] = useState(getPriceBounds(autoFallbackProducts));

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || ALL_OPTION);
  const [brand, setBrand] = useState(searchParams.get('brand') || ALL_OPTION);
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [priceRange, setPriceRange] = useState(getPriceBounds(autoFallbackProducts));
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));
  const [initialHasQueryPriceRange] = useState(() => Boolean(searchParams.get('minPrice') || searchParams.get('maxPrice')));

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        const [productsRes, categoriesRes, brandsRes, rangeRes] = await Promise.all([
          fetchWithTimeout('/api/products?limit=250', { signal: controller.signal }, 4000),
          fetchWithTimeout('/api/products/categories/all', { signal: controller.signal }, 4000),
          fetchWithTimeout('/api/products/brands/all', { signal: controller.signal }, 4000),
          fetchWithTimeout('/api/products/price-range', { signal: controller.signal }, 4000)
        ]);

        const productsData = await productsRes.json().catch(() => ({}));
        const categoriesData = await categoriesRes.json().catch(() => []);
        const brandsData = await brandsRes.json().catch(() => []);
        const rangeData = await rangeRes.json().catch(() => ({}));

        if (!productsRes.ok) {
          throw new Error(productsData?.message || 'Katalog verisi alinamadi');
        }

        const loadedProducts = Array.isArray(productsData?.products) && productsData.products.length
          ? productsData.products
          : autoFallbackProducts;
        const fallbackCategories = buildFallbackCategories(loadedProducts);
        const fallbackBrands = buildFallbackBrands(loadedProducts);
        const loadedRange = Number.isFinite(Number(rangeData?.minPrice)) && Number.isFinite(Number(rangeData?.maxPrice))
          ? [Number(rangeData.minPrice), Number(rangeData.maxPrice)]
          : getPriceBounds(loadedProducts);

        setProducts(loadedProducts);
        setCategories([
          ALL_OPTION,
          ...(Array.isArray(categoriesData) && categoriesData.length
            ? categoriesData.map((item) => item.name).filter(Boolean)
            : fallbackCategories.map((item) => item.name))
        ]);
        setBrands([
          ALL_OPTION,
          ...(Array.isArray(brandsData) && brandsData.length
            ? brandsData.map((item) => item.name).filter(Boolean)
            : fallbackBrands.map((item) => item.name))
        ]);
        setAvailableRange(loadedRange);
        setPriceRange((prev) => (initialHasQueryPriceRange ? prev : loadedRange));
      } catch (error) {
        if (error?.name !== 'AbortError') {
          const fallbackCategories = buildFallbackCategories(autoFallbackProducts);
          const fallbackBrands = buildFallbackBrands(autoFallbackProducts);
          setProducts(autoFallbackProducts);
          setCategories([ALL_OPTION, ...fallbackCategories.map((item) => item.name)]);
          setBrands([ALL_OPTION, ...fallbackBrands.map((item) => item.name)]);
          const fallbackRange = getPriceBounds(autoFallbackProducts);
          setAvailableRange(fallbackRange);
          setPriceRange((prev) => (initialHasQueryPriceRange ? prev : fallbackRange));
          toast.warning(error?.message || 'Demo katalog acildi');
        }
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [initialHasQueryPriceRange]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category !== ALL_OPTION) params.set('category', category);
    if (brand !== ALL_OPTION) params.set('brand', brand);
    if (sort !== 'newest') params.set('sort', sort);
    if (priceRange[0] !== availableRange[0]) params.set('minPrice', String(priceRange[0]));
    if (priceRange[1] !== availableRange[1]) params.set('maxPrice', String(priceRange[1]));
    if (page > 1) params.set('page', String(page));
    setSearchParams(params, { replace: true });
  }, [availableRange, brand, category, page, priceRange, search, setSearchParams, sort]);

  useEffect(() => {
    const minParam = Number(searchParams.get('minPrice'));
    const maxParam = Number(searchParams.get('maxPrice'));
    if (Number.isFinite(minParam) && Number.isFinite(maxParam)) {
      setPriceRange([minParam, maxParam]);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    let result = [...products];
    const needle = search.trim().toLowerCase();

    if (needle) {
      result = result.filter((product) => {
        const haystack = [
          product.name,
          product.brand?.name,
          product.category?.name,
          product.oemCode,
          product.stockCode,
          product.sku
        ].filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(needle);
      });
    }

    if (category !== ALL_OPTION) {
      result = result.filter((product) => product.category?.name === category);
    }

    if (brand !== ALL_OPTION) {
      result = result.filter((product) => product.brand?.name === brand);
    }

    result = result.filter((product) => {
      const effectivePrice = Number(product.salePrice ?? product.price ?? 0);
      return effectivePrice >= priceRange[0] && effectivePrice <= priceRange[1];
    });

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => (a.salePrice ?? a.price ?? 0) - (b.salePrice ?? b.price ?? 0));
        break;
      case 'price-desc':
        result.sort((a, b) => (b.salePrice ?? b.price ?? 0) - (a.salePrice ?? a.price ?? 0));
        break;
      case 'rating':
        result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        break;
      case 'popular':
        result.sort((a, b) => Number(b.soldCount || b.sold || 0) - Number(a.soldCount || a.sold || 0));
        break;
      case 'discount':
        result.sort((a, b) => {
          const aDiscount = a.salePrice ? (a.price - a.salePrice) / a.price : 0;
          const bDiscount = b.salePrice ? (b.price - b.salePrice) / b.price : 0;
          return bDiscount - aDiscount;
        });
        break;
      default:
        result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
    }

    return result;
  }, [brand, category, priceRange, products, search, sort]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [page, totalPages]);

  const clearFilters = () => {
    setSearch('');
    setCategory(ALL_OPTION);
    setBrand(ALL_OPTION);
    setSort('newest');
    setPriceRange(availableRange);
    setPage(1);
    setSearchParams({});
  };

  const categoryCards = useMemo(() => {
    const counts = filtered.reduce((acc, product) => {
      const name = product.category?.name;
      if (!name) return acc;
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});

    return Object.keys(counts).map((name) => ({
      name,
      count: counts[name],
      ...(autoCategoryMeta[name] || {})
    }));
  }, [filtered]);

  const filterPanel = (
    <Box sx={{ p: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight={800}>Filtreler</Typography>
        {(category !== ALL_OPTION || brand !== ALL_OPTION || search || sort !== 'newest') && (
          <Button size="small" onClick={clearFilters} color="error" sx={{ fontWeight: 700 }}>
            Temizle
          </Button>
        )}
      </Box>

      <Typography variant="subtitle2" fontWeight={800} gutterBottom sx={{ mb: 2 }}>
        Kategoriler
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 4 }}>
        {categories.map((name) => {
          const meta = autoCategoryMeta[name] || {};
          return (
            <Box
              key={name}
              onClick={() => { setCategory(name); setPage(1); }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1.5,
                borderRadius: 2,
                cursor: 'pointer',
                transition: 'all 0.2s',
                bgcolor: category === name ? alpha(theme.palette.secondary.main, 0.08) : 'transparent',
                color: category === name ? theme.palette.secondary.main : 'text.primary',
                '&:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.04) }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography sx={{ fontSize: '1.2rem' }}>{meta.icon || '🔧'}</Typography>
                <Typography variant="body2" fontWeight={category === name ? 800 : 500}>{name}</Typography>
              </Box>
              {category === name && <BuildCircle sx={{ fontSize: 16 }} />}
            </Box>
          );
        })}
      </Box>

      <Divider sx={{ mb: 4 }} />

      <Typography variant="subtitle2" fontWeight={800} gutterBottom sx={{ mb: 2 }}>
        Markalar
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 4 }}>
        {brands.map((item) => (
          <Chip
            key={item}
            label={item}
            clickable
            onClick={() => { setBrand(item); setPage(1); }}
            sx={{
              fontWeight: 700,
              borderRadius: '8px',
              bgcolor: brand === item ? theme.palette.primary.main : 'transparent',
              color: brand === item ? 'white' : 'text.primary',
              border: '1px solid',
              borderColor: brand === item ? theme.palette.primary.main : alpha(theme.palette.divider, 0.8),
              '&:hover': { bgcolor: brand === item ? theme.palette.primary.main : alpha(theme.palette.divider, 0.1) }
            }}
          />
        ))}
      </Box>

      <Divider sx={{ mb: 4 }} />

      <Typography variant="subtitle2" fontWeight={800} gutterBottom sx={{ mb: 3 }}>
        Fiyat Araligi
      </Typography>
      <Slider
        value={priceRange}
        onChange={(event, value) => { setPriceRange(value); setPage(1); }}
        valueLabelDisplay="auto"
        min={availableRange[0]}
        max={availableRange[1]}
        step={100}
        color="secondary"
        valueLabelFormat={(value) => `₺${Number(value).toLocaleString('tr-TR')}`}
        sx={{ mb: 2, ml: 1, width: '90%' }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1 }}>
        <Typography variant="caption" fontWeight={700}>₺{priceRange[0].toLocaleString('tr-TR')}</Typography>
        <Typography variant="caption" fontWeight={700}>₺{priceRange[1].toLocaleString('tr-TR')}</Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', pb: 10 }}>
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          py: { xs: 4, md: 8 },
          mb: 6
        }}
      >
        <Container maxWidth="lg">
          <Breadcrumbs separator={<NavigateNext fontSize="small" sx={{ color: 'rgba(255,255,255,0.5)' }} />} sx={{ mb: 2 }}>
            <Link onClick={() => navigate('/')} sx={{ color: 'rgba(255,255,255,0.7)', cursor: 'pointer', textDecoration: 'none' }}>
              Ana Sayfa
            </Link>
            <Typography sx={{ color: 'white', fontWeight: 700 }}>Urunler</Typography>
          </Breadcrumbs>
          <Typography variant="h2" fontWeight={900} gutterBottom>Oto Yedek Parca Katalogu</Typography>
          <Typography variant="h6" sx={{ opacity: 0.88, fontWeight: 400, maxWidth: 720 }}>
            OEM kodu, stok kodu, kategori ve marka bazli filtreleme ile fren, filtre, elektrik ve bakim urunlerini hizli bulun.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg">
        <Paper sx={{ p: 2.5, mb: 4, borderRadius: 4, bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
          <Grid container spacing={2}>
            {categoryCards.slice(0, 4).map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item.name}>
                <Paper
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 3, height: '100%', cursor: 'pointer' }}
                  onClick={() => { setCategory(item.name); setPage(1); }}
                >
                  <Typography variant="h4" sx={{ mb: 1 }}>{item.icon || '🔧'}</Typography>
                  <Typography fontWeight={800}>{item.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{item.count} uygun urun</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Paper>

        <Grid container spacing={4}>
          {!isMobile && (
            <Grid item md={3}>
              <Paper sx={{ p: 3, borderRadius: 4, position: 'sticky', top: 100 }}>
                {filterPanel}
              </Paper>
            </Grid>
          )}

          <Grid item xs={12} md={9}>
            <Paper
              sx={{
                p: 2,
                mb: 4,
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 250 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="OEM, marka, stok kodu veya urun adi ara..."
                  value={search}
                  onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
                    sx: { borderRadius: '10px', bgcolor: 'white' }
                  }}
                />
                {isMobile && (
                  <IconButton onClick={() => setFilterOpen(true)} sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <Tune />
                  </IconButton>
                )}
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>Siralama</InputLabel>
                  <Select value={sort} label="Siralama" onChange={(event) => setSort(event.target.value)} sx={{ borderRadius: '10px' }}>
                    {sortOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {option.icon}
                          {option.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <ToggleButtonGroup
                  value={viewMode}
                  exclusive
                  onChange={(event, value) => value && setViewMode(value)}
                  size="small"
                  sx={{ display: { xs: 'none', sm: 'flex' } }}
                >
                  <ToggleButton value="grid" sx={{ borderRadius: '10px 0 0 10px' }}><GridView fontSize="small" /></ToggleButton>
                  <ToggleButton value="list" sx={{ borderRadius: '0 10px 10px 0' }}><ViewList fontSize="small" /></ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Paper>

            {(category !== ALL_OPTION || brand !== ALL_OPTION || search) && (
              <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {search && <Chip label={`Arama: ${search}`} onDelete={() => setSearch('')} size="small" />}
                {category !== ALL_OPTION && <Chip label={category} onDelete={() => setCategory(ALL_OPTION)} size="small" color="secondary" />}
                {brand !== ALL_OPTION && <Chip label={brand} onDelete={() => setBrand(ALL_OPTION)} size="small" color="primary" />}
              </Box>
            )}

            <AnimatePresence mode="wait">
              {loading ? (
                <Grid container spacing={3} key="loading">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <Grid item xs={12} sm={6} lg={4} key={index}>
                      <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 4 }} />
                    </Grid>
                  ))}
                </Grid>
              ) : paginated.length > 0 ? (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {filtered.length} urun bulundu
                    </Typography>
                    <Chip label="Demo katalog ve canli mock uyumlu" variant="outlined" size="small" />
                  </Box>
                  <Grid container spacing={3}>
                    {paginated.map((product) => (
                      <Grid item xs={12} sm={6} lg={viewMode === 'grid' ? 4 : 12} key={product._id}>
                        <ProductCard product={product} />
                      </Grid>
                    ))}
                  </Grid>
                </motion.div>
              ) : (
                <Box key="empty" sx={{ py: 10, textAlign: 'center' }}>
                  <FilterAltOffOutlined sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h5" fontWeight={800} gutterBottom>Sonuc Bulunamadi</Typography>
                  <Typography color="text.secondary" mb={4}>
                    OEM kodu, marka veya kategori filtrelerini temizleyerek tekrar deneyin.
                  </Typography>
                  <Button variant="contained" onClick={clearFilters} sx={{ borderRadius: '12px' }}>
                    Tum Urunleri Goster
                  </Button>
                </Box>
              )}
            </AnimatePresence>

            {totalPages > 1 && (
              <Box sx={{ mt: 6, display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(event, value) => { setPage(value); window.scrollTo(0, 0); }}
                  color="secondary"
                  size="large"
                  sx={{ '& .MuiPaginationItem-root': { fontWeight: 800, borderRadius: '10px' } }}
                />
              </Box>
            )}
          </Grid>
        </Grid>
      </Container>

      <Drawer anchor="right" open={filterOpen} onClose={() => setFilterOpen(false)}>
        <Box sx={{ width: 300, p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={800}>Filtreler</Typography>
            <IconButton onClick={() => setFilterOpen(false)}><Close /></IconButton>
          </Box>
          {filterPanel}
          <Button
            fullWidth
            variant="contained"
            color="secondary"
            onClick={() => setFilterOpen(false)}
            sx={{ mt: 4, py: 1.5, borderRadius: '12px', fontWeight: 800 }}
          >
            Uygula
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
};

export default Products;
