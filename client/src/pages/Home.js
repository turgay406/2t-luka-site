import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, Button, Chip, alpha,
  Skeleton, useTheme
} from '@mui/material';
import {
  FiArrowRight, FiShare2
} from 'react-icons/fi';
import {
  TbTruckDelivery, TbShieldCheck, TbHeadset, TbAward, TbRocket, TbStar, TbCertificate
} from 'react-icons/tb';
import { HiOutlineCreditCard } from 'react-icons/hi2';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import ProductCard from '../components/ProductCard';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import {
  autoFallbackProducts,
  autoCategoryMeta,
  buildFallbackCategories
} from '../data/autoCatalogDemo';

// #region debug-point E:home-helper
const __homeDbg = () => Promise.resolve();
// #endregion

const features = [
  { icon: <TbTruckDelivery size={32} />, title: 'Hızlı Tedarik', desc: 'Aynı gün kargo ve depodan teslim' },
  { icon: <TbShieldCheck size={32} />, title: 'Orijinal / Eşdeğer Kontrol', desc: 'OEM ve uyumluluk doğrulaması' },
  { icon: <HiOutlineCreditCard size={32} />, title: 'Servise Uygun Ödeme', desc: 'Toplu alım ve bayi ödeme çözümleri' },
  { icon: <TbHeadset size={32} />, title: 'Teknik Destek', desc: 'Plaka, OEM ve araç uyumluluk desteği' },
];

const fallbackBannerSlides = [
  { _id: 'fallback_banner_1', title: 'Plakadan ve OEM Koddan Parça Bul', subtitle: 'Volkswagen, Renault, Fiat, Ford ve daha fazlasi icin hizli yedek parca arama', cta: 'Parça Ara', link: '/products', gradient: 'linear-gradient(135deg, #0f172a, #1d4ed8)', badge: 'OEM DESTEKLI' },
  { _id: 'fallback_banner_2', title: 'Periyodik Bakım Ürünleri Hazır', subtitle: 'Yag, filtre, buji ve balata setlerinde servis odakli kampanyalar', cta: 'Bakım Setlerini Gör', link: '/products?category=Motor Yağları', gradient: 'linear-gradient(135deg, #991b1b, #f97316)', badge: 'SERVİS FİYATI' },
  { _id: 'fallback_banner_3', title: 'Ağır Parçada Güvenli Tedarik', subtitle: 'Debriyaj, amortisor, triger ve elektrik parcalarinda hizli stok takibi', cta: 'Stokları Gör', link: '/products', gradient: 'linear-gradient(135deg, #14532d, #16a34a)', badge: 'AYNI GUN CIKIS' },
];

const fallbackCampaigns = [
  { _id: 'fallback_campaign_1', name: 'Periyodik Bakım Paketi', code: 'BAKIM15', discount: '%15', validUntil: '31.12.2026' },
  { _id: 'fallback_campaign_2', name: 'Ağır Parçada Kargo Bizden', code: 'KARGO2500', discount: 'KARGO', validUntil: '30.09.2026' },
];

const Home = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [products, setProducts] = useState(autoFallbackProducts);
  const [categories, setCategories] = useState(buildFallbackCategories(autoFallbackProducts));
  const [banners, setBanners] = useState(fallbackBannerSlides);
  const [campaigns, setCampaigns] = useState(fallbackCampaigns);
  const [loading, setLoading] = useState(true);
  const highlightedCampaign = useMemo(() => campaigns[0] || fallbackCampaigns[0], [campaigns]);

  useEffect(() => {
    // #region debug-point E:home-mounted
    __homeDbg('E', 'Home mounted');
    // #endregion
    fetchHomeData();

  }, []);

  const fetchHomeData = async () => {
    setLoading(true);
    try {
      // #region debug-point E:products-fetch-start
      __homeDbg('E', 'fetchHomeData start');
      // #endregion
      const [productsRes, categoriesRes, bannersRes, campaignsRes] = await Promise.all([
        fetchWithTimeout('/api/products?limit=12', {}, 4000),
        fetchWithTimeout('/api/categories', {}, 4000),
        fetchWithTimeout('/api/banners', {}, 4000),
        fetchWithTimeout('/api/marketing/campaigns', {}, 4000)
      ]);

      const productsData = await productsRes.json().catch(() => ({}));
      const categoriesData = await categoriesRes.json().catch(() => []);
      const bannersData = await bannersRes.json().catch(() => []);
      const campaignsData = await campaignsRes.json().catch(() => []);

      // #region debug-point E:products-fetch-success
      __homeDbg('E', 'fetchHomeData success', {
        hasProductsArray: Array.isArray(productsData?.products),
        productCount: Array.isArray(productsData?.products) ? productsData.products.length : null,
        categoryCount: Array.isArray(categoriesData) ? categoriesData.length : null,
        bannerCount: Array.isArray(bannersData) ? bannersData.length : null,
        campaignCount: Array.isArray(campaignsData) ? campaignsData.length : null
      });
      // #endregion
      if (!productsRes.ok) throw new Error(productsData?.message || 'Urunler alinamadi');

      const loadedProducts = Array.isArray(productsData?.products) && productsData.products.length
        ? productsData.products
        : autoFallbackProducts;

      const categoryCounts = loadedProducts.reduce((acc, product) => {
        const name = product?.category?.name;
        if (!name) return acc;
        acc[name] = (acc[name] || 0) + 1;
        return acc;
      }, {});

      const loadedCategories = (Array.isArray(categoriesData) && categoriesData.length
        ? categoriesData
        : buildFallbackCategories(loadedProducts)
      ).map((item, index) => {
        const meta = autoCategoryMeta[item.name] || {};
        return {
          _id: item._id || `home_cat_${index + 1}`,
          name: item.name,
          count: categoryCounts[item.name] || item.count || 0,
          icon: meta.icon || '🔧',
          color: meta.color || '#334155'
        };
      });

      const loadedBanners = Array.isArray(bannersData) && bannersData.length
        ? bannersData.map((item, index) => ({
          ...item,
          _id: item._id || `home_banner_${index + 1}`,
          cta: item.cta || 'İncele',
          badge: index === 0 ? 'OEM DESTEKLI' : (index === 1 ? 'SERVİS FİYATI' : 'HIZLI TEDARIK')
        }))
        : fallbackBannerSlides;

      const loadedCampaigns = Array.isArray(campaignsData) && campaignsData.length
        ? campaignsData
        : fallbackCampaigns;

      setProducts(loadedProducts);
      setCategories(loadedCategories);
      setBanners(loadedBanners);
      setCampaigns(loadedCampaigns);
    } catch (err) {
      // #region debug-point E:products-fetch-error
      __homeDbg('E', 'fetchHomeData error', { message: err?.message || String(err) });
      // #endregion
      setProducts(autoFallbackProducts);
      setCategories(buildFallbackCategories(autoFallbackProducts));
      setBanners(fallbackBannerSlides);
      setCampaigns(fallbackCampaigns);
    }
    setLoading(false);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Luka Oto Yedek Parca',
        text: 'Luka Oto Yedek Parca katalogunu inceleyin!',
        url: window.location.origin
      });
    } else {
      navigator.clipboard.writeText(window.location.origin);
      alert('Bağlantı kopyalandı!');
    }
  };

  const sectionTitle = (title, subtitle, link) => (
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <Box>
        <Typography variant="h3" fontWeight={700} sx={{ mb: 1 }}>{title}</Typography>
        <Typography variant="body1" color="text.secondary">{subtitle}</Typography>
      </Box>
      <Button
        endIcon={<FiArrowRight size={20} />}
        onClick={() => navigate(link || '/products')}
        sx={{ fontWeight: 700, borderRadius: '10px' }}
      >
        Tümünü Gör
      </Button>
    </Box>
  );

  return (
    <Box>
      {/* Hero Slider */}
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        <Swiper
          modules={[Pagination, Autoplay]}
          slidesPerView={1}
          loop
          autoplay={{ delay: 6000 }}
          pagination={{ clickable: true }}
          style={{ height: '70vh', minHeight: '500px' }}
        >
          {banners.map((slide) => (
            <SwiperSlide key={slide._id || slide.id}>
              <Box sx={{
                height: '100%', position: 'relative',
                display: 'flex', alignItems: 'center',
                background: slide.gradient || 'linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(37,99,235,0.82) 100%)',
                color: 'white'
              }}>
                <Container maxWidth="lg">
                  <Box sx={{ maxWidth: 600 }}>
                    <Chip
                      label={slide.badge}
                      sx={{
                        bgcolor: theme.palette.secondary.main, color: 'white',
                        fontWeight: 800, mb: 2, borderRadius: '8px',
                        boxShadow: '0 4px 15px rgba(99,102,241,0.4)'
                      }}
                    />
                    <Typography variant="h3" sx={{ mb: 2, textShadow: '0 4px 20px rgba(0,0,0,0.4)', fontWeight: 700 }}>
                      {slide.title}
                    </Typography>
                    <Typography variant="h5" sx={{ mb: 4, opacity: 0.9, fontWeight: 400 }}>
                      {slide.subtitle}
                    </Typography>
                    <Button
                      variant="contained" color="secondary" size="large"
                      sx={{ px: 5, py: 1.8, borderRadius: '12px', fontSize: '1.1rem' }}
                      onClick={() => navigate(slide.link || '/products')}
                    >
                      {slide.cta}
                    </Button>
                  </Box>
                </Container>
              </Box>
            </SwiperSlide>
          ))}
        </Swiper>
      </Box>

      {/* Trust Badges */}
      <Container maxWidth="lg" sx={{ mt: -5, position: 'relative', zIndex: 10 }}>
        <Paper className="glass-card" sx={{ p: 4, borderRadius: 4, boxShadow: '0 8px 32px rgba(99,102,241,0.08)' }}>
          <Grid container spacing={3}>
            {features.map((f, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{
                    p: 1.5, borderRadius: '12px', bgcolor: alpha(theme.palette.secondary.main, 0.1),
                    color: theme.palette.secondary.main
                  }}>
                    {f.icon}
                  </Box>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={800}>{f.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{f.desc}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>

      {/* Categories Grid */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        {sectionTitle('Parça Kategorilerini Keşfet', 'Aracınıza uygun yedek parçaları kategori bazında filtreleyin')}
        <Grid container spacing={3}>
          {categories.slice(0, 8).map((cat) => (
            <Grid item xs={6} sm={4} md={1.5} key={cat._id}>
              <Paper
                onClick={() => navigate(`/products?category=${cat.name}`)}
                sx={{
                  p: 3, textAlign: 'center', cursor: 'pointer',
                  transition: 'all 0.3s', borderRadius: 4,
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    bgcolor: alpha(cat.color, 0.05),
                    borderColor: cat.color
                  },
                  border: '1px solid', borderColor: 'transparent'
                }}
              >
                <Typography variant="h3" sx={{ mb: 1.5 }}>{cat.icon}</Typography>
                <Typography variant="subtitle2" fontWeight={800}>{cat.name}</Typography>
                <Typography variant="caption" color="text.secondary">{cat.count} Ürün</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Products */}
      <Box sx={{ bgcolor: alpha(theme.palette.primary.main, 0.02), py: 10 }}>
        <Container maxWidth="lg">
          {sectionTitle('Öne Çıkan Parçalar', 'Servislerin ve bireysel kullanıcıların en çok tercih ettiği ürünler')}
          <Grid container spacing={3}>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 4 }} />
                </Grid>
              ))
            ) : (
              products.slice(0, 4).map((p) => (
                <Grid item xs={12} sm={6} md={3} key={p._id}>
                  <ProductCard product={p} />
                </Grid>
              ))
            )}
          </Grid>
        </Container>
      </Box>

      {/* Campaign Banner */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Paper sx={{
          borderRadius: 6, overflow: 'hidden',
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white', position: 'relative'
        }} className="noise-overlay">
          <Grid container alignItems="center">
            <Grid item xs={12} md={6} sx={{ p: { xs: 4, md: 8 } }}>
              <Typography variant="h2" sx={{ mb: 2, fontWeight: 700 }}>
                {highlightedCampaign?.name || 'Bayi ve Servis Ağına Katılın'}
              </Typography>
              <Typography variant="h6" sx={{ mb: 4, opacity: 0.8, fontWeight: 400 }}>
                {highlightedCampaign?.discount
                  ? `${highlightedCampaign.discount} avantajli teklif, OEM katalog destegi ve oncelikli tedarik ile servis operasyonunu hizlandirin.`
                  : 'Toplu alım indirimi, OEM katalog desteği, özel fiyat listesi ve öncelikli tedarik avantajlarıyla çalışın.'}
              </Typography>
              {highlightedCampaign?.code && (
                <Chip
                  label={`Kupon: ${highlightedCampaign.code}`}
                  sx={{ mb: 3, bgcolor: 'rgba(255,255,255,0.14)', color: 'white', fontWeight: 800 }}
                />
              )}
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained" color="secondary" size="large"
                  onClick={() => navigate('/campaigns')}
                  sx={{ px: 4, py: 1.5, borderRadius: '12px', fontWeight: 800 }}
                >
                  KAMPANYALARI GOR
                </Button>
                <Button
                  variant="outlined" color="inherit" size="large"
                  onClick={handleShare}
                  startIcon={<FiShare2 size={20} />}
                  sx={{ px: 4, py: 1.5, borderRadius: '12px', fontWeight: 800, borderColor: 'rgba(255,255,255,0.5)' }}
                >
                  PAYLAŞ
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' }, position: 'relative', height: 400 }}>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1486006920555-c77dcf18193c?w=1920&h=1080&fit=crop&auto=format&q=80"
                sx={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
              />
            </Grid>
          </Grid>
        </Paper>
      </Container>

      {/* Trending Now */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        {sectionTitle('Trend Parçalar', 'Hızlı dönen ve en çok talep gören yedek parçalar')}
        <Grid container spacing={3}>
          {products.slice(4, 12).map((p) => (
            <Grid item xs={12} sm={6} md={3} key={p._id}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Why Us Section */}
      <Box sx={{ py: 10, borderTop: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ color: theme.palette.secondary.main, mb: 2, display: 'inline-flex' }}><TbAward size={48} /></Box>
                <Typography variant="h6" gutterBottom>Uyumluluk Kontrolü</Typography>
                <Typography variant="body2" color="text.secondary">Parça seçiminde OEM, marka ve araç uyumluluğu önceliklidir.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ color: theme.palette.secondary.main, mb: 2, display: 'inline-flex' }}><TbRocket size={48} /></Box>
                <Typography variant="h6" gutterBottom>Hızlı Teslimat</Typography>
                <Typography variant="body2" color="text.secondary">Stoktaki ürünler aynı gün kargoya verilir, ağır parçalar planlı sevk edilir.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ color: theme.palette.secondary.main, mb: 2, display: 'inline-flex' }}><TbStar size={48} /></Box>
                <Typography variant="h6" gutterBottom>Servis ve Filo Desteği</Typography>
                <Typography variant="body2" color="text.secondary">Atölye, servis ve filo müşterileri için özel operasyon akışı sunulur.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ color: theme.palette.secondary.main, mb: 2, display: 'inline-flex' }}><TbCertificate size={48} /></Box>
                <Typography variant="h6" gutterBottom>Garanti ve İade</Typography>
                <Typography variant="body2" color="text.secondary">Ürün bazlı garanti, kolay iade ve teknik destek süreçleri yönetilir.</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default React.memo(Home);
