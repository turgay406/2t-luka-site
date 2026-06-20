import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Button, Chip, Rating,
  Tabs, Tab, IconButton, Paper, Divider, Avatar, TextField,
  Alert, LinearProgress, Stack,
  useTheme, alpha, Breadcrumbs, Link
} from '@mui/material';
import {
  Favorite, FavoriteBorder, Verified,
  LocalShipping, NavigateNext,
  ShoppingBag, Remove, Add, GppGood
} from '@mui/icons-material';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import ProductCard from '../components/ProductCard';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';

const ProductDetail = () => {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, user, toggleFavorite: toggleFav } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [tabValue, setTabValue] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const isFavorite = user?.favorites?.some(f => (f._id || f) === id) ||
    JSON.parse(localStorage.getItem('favorites') || '[]').some(f => (f._id || f) === id);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      setReviewsLoading(true);
      try {
        const productRes = await fetchWithTimeout(`/api/products/${id}`, { signal: controller.signal }, 5000);
        const productData = await productRes.json().catch(() => ({}));
        if (!productRes.ok) throw new Error(productData?.message || 'Urun yuklenemedi');
        setProduct(productData);

        const [relatedRes, reviewsRes] = await Promise.all([
          fetchWithTimeout(`/api/products/${id}/similar`, { signal: controller.signal }, 5000),
          fetchWithTimeout(`/api/reviews/product/${id}`, { signal: controller.signal }, 5000)
        ]);

        const relatedData = await relatedRes.json().catch(() => []);
        const reviewsData = await reviewsRes.json().catch(() => ({}));

        setRelatedProducts(Array.isArray(relatedData)
          ? relatedData.filter((p) => p._id !== id).slice(0, 4)
          : []);
        setReviews(Array.isArray(reviewsData?.reviews) ? reviewsData.reviews : []);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          toast.error(err?.message || 'Urun detayi yuklenemedi');
        }
      } finally {
        setLoading(false);
        setReviewsLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, [id]);

  const compatibilityText = useMemo(() => {
    if (!Array.isArray(product?.compatibleVehicles) || product.compatibleVehicles.length === 0) return [];
    return product.compatibleVehicles.map((item, index) => {
      const years = [item?.yearStart, item?.yearEnd].filter(Boolean).join(' - ');
      return {
        key: `${item?.make || 'vehicle'}_${index}`,
        label: [item?.make, item?.model, years].filter(Boolean).join(' ')
      };
    });
  }, [product]);

  const handleAddToCart = () => {
    if (product.stock > 0) {
      const result = addToCart(product, quantity);
      if (result?.success) {
        toast.success(`${quantity} adet ürün sepete eklendi!`);
      }
    }
  };

  const handleFavoriteToggle = async () => {
    const res = await toggleFav(id);
    if (res.success) toast.success(res.message);
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) {
      toast.error('Yorum yazmak icin giris yapmalisiniz');
      navigate('/login');
      return;
    }
    if (!newReview.comment.trim()) {
      toast.error('Lutfen yorum metni girin');
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await fetchWithTimeout(`/api/reviews/product/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: newReview.rating,
          comment: newReview.comment.trim()
        })
      }, 5000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Yorum kaydedilemedi');
      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
      if (data?.product) setProduct(data.product);
      setNewReview({ rating: 5, comment: '' });
      setShowReviewForm(false);
      toast.success(data?.message || 'Yorumunuz kaydedildi');
    } catch (err) {
      toast.error(err?.message || 'Yorum kaydedilemedi');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LinearProgress color="secondary" sx={{ height: 4 }} />;
  if (!product) return <Container sx={{ py: 10 }}><Alert severity="error">Ürün bulunamadı.</Alert></Container>;

  const finalPrice = product.salePrice || product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 4 }}>
        <Link component={Button} onClick={() => navigate('/')} underline="hover" color="inherit">Ana Sayfa</Link>
        <Link component={Button} onClick={() => navigate('/products')} underline="hover" color="inherit">Ürünler</Link>
        <Typography color="text.primary" fontWeight={700}>{product.name}</Typography>
      </Breadcrumbs>

      <Grid container spacing={6}>
        {/* Left: Images */}
        <Grid item xs={12} md={6}>
          <Box sx={{ position: 'sticky', top: 100 }}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 4, overflow: 'hidden', bgcolor: '#f8fafc',
                mb: 2, border: '1px solid', borderColor: 'divider'
              }}
            >
              <Box
                component="img"
                src={product.images?.[selectedImage] || '/default-product.svg'}
                sx={{ width: '100%', height: 500, objectFit: 'contain', p: 4 }}
              />
            </Paper>
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
              {product.images?.map((img, i) => (
                <Paper
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  sx={{
                    width: 80, height: 80, flexShrink: 0, cursor: 'pointer',
                    borderRadius: 2, border: '2px solid',
                    borderColor: selectedImage === i ? theme.palette.secondary.main : 'transparent',
                    overflow: 'hidden', p: 1, bgcolor: '#f8fafc'
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </Paper>
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Right: Info */}
        <Grid item xs={12} md={6}>
          <Box>
            <Chip
              label={product.brand?.name || 'LUKA SEÇİMİ'}
              color="secondary"
              size="small"
              sx={{ fontWeight: 800, borderRadius: '6px', mb: 2 }}
            />
            <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap' }}>
              {product.category?.name && <Chip label={product.category.name} variant="outlined" size="small" />}
              {product.qualityType && <Chip label={product.qualityType} variant="outlined" size="small" color="primary" />}
              {product.isFeatured && <Chip label="Onerilen Parca" size="small" color="success" />}
            </Stack>
            <Typography variant="h2" gutterBottom sx={{ mb: 1 }}>{product.name}</Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Rating value={product.rating || 0} precision={0.5} readOnly />
              <Typography variant="body2" color="text.secondary" fontWeight={600}>
                {reviews.length} Değerlendirme
              </Typography>
              <Divider orientation="vertical" flexItem />
              <Typography variant="body2" color={product.stock > 0 ? 'success.main' : 'error.main'} fontWeight={700}>
                {product.stock > 0 ? 'Stokta Var' : 'Stokta Yok'}
              </Typography>
            </Box>

            <Box sx={{ bgcolor: alpha(theme.palette.secondary.main, 0.03), p: 3, borderRadius: 4, mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2, mb: 1 }}>
                <Typography variant="h3" fontWeight={900} color="primary">
                  ₺{finalPrice.toLocaleString('tr-TR')}
                </Typography>
                {hasDiscount && (
                  <Typography variant="h5" color="text.secondary" sx={{ textDecoration: 'line-through', opacity: 0.5 }}>
                    ₺{product.price.toLocaleString('tr-TR')}
                  </Typography>
                )}
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Verified sx={{ fontSize: 14 }} /> KDV Dahil Fiyattır
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap' }}>
                {product.sku && <Chip size="small" label={`SKU: ${product.sku}`} />}
                {product.stockCode && <Chip size="small" label={`Stok: ${product.stockCode}`} />}
                {product.barcode && <Chip size="small" label={`Barkod: ${product.barcode}`} />}
                {product.oemCode && <Chip size="small" label={`OEM: ${product.oemCode}`} color="secondary" />}
              </Stack>
            </Box>

            {/* Quantity and Add to Cart */}
            <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
              <Box sx={{
                display: 'flex', alignItems: 'center', bgcolor: '#f1f5f9',
                borderRadius: '12px', border: '1px solid', borderColor: 'divider'
              }}>
                <IconButton onClick={() => setQuantity(q => Math.max(1, q - 1))} size="small">
                  <Remove />
                </IconButton>
                <Typography sx={{ width: 40, textAlign: 'center', fontWeight: 800 }}>{quantity}</Typography>
                <IconButton onClick={() => setQuantity(q => q + 1)} size="small">
                  <Add />
                </IconButton>
              </Box>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                startIcon={<ShoppingBag />}
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                sx={{ borderRadius: '12px', py: 1.8, fontSize: '1.1rem' }}
              >
                SEPETE EKLE
              </Button>
              <IconButton
                onClick={handleFavoriteToggle}
                sx={{
                  borderRadius: '12px', border: '1px solid', borderColor: 'divider',
                  color: isFavorite ? 'error.main' : 'inherit'
                }}
              >
                {isFavorite ? <Favorite /> : <FavoriteBorder />}
              </IconButton>
            </Box>

            {/* Trust Points */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', gap: 1.5, p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <LocalShipping color="secondary" />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={800}>Hızlı Teslimat</Typography>
                    <Typography variant="caption" color="text.secondary">24 Saatte Kargoda</Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', gap: 1.5, p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <GppGood color="secondary" />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={800}>Güvenli Ödeme</Typography>
                    <Typography variant="caption" color="text.secondary">%100 Güvenli Altyapı</Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                  <Typography variant="subtitle2" fontWeight={800} gutterBottom>
                    Uyumluluk ve Teknik Bilgiler
                  </Typography>
                  <Stack spacing={1}>
                    {product.oemCodes?.length > 0 && (
                      <Typography variant="body2" color="text.secondary">
                        OEM Kodlari: {product.oemCodes.join(', ')}
                      </Typography>
                    )}
                    {product.barcode && (
                      <Typography variant="body2" color="text.secondary">
                        Barkod: {product.barcode}
                      </Typography>
                    )}
                    {product.partType && (
                      <Typography variant="body2" color="text.secondary">
                        Parca Tipi: {product.partType}
                      </Typography>
                    )}
                    {product.warrantyNote && (
                      <Typography variant="body2" color="text.secondary">
                        Garanti: {product.warrantyNote}
                      </Typography>
                    )}
                    {compatibilityText.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', pt: 0.5 }}>
                        {compatibilityText.map((item) => (
                          <Chip key={item.key} label={item.label} size="small" variant="outlined" />
                        ))}
                      </Box>
                    )}
                  </Stack>
                </Paper>
              </Grid>
            </Grid>

            <Divider sx={{ mb: 4 }} />

            {/* Tabs */}
            <Tabs
              value={tabValue}
              onChange={(e, v) => setTabValue(v)}
              textColor="secondary"
              indicatorColor="secondary"
              sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
            >
              <Tab label="Ürün Açıklaması" sx={{ fontWeight: 800 }} />
              <Tab label={`Yorumlar (${reviews.length})`} sx={{ fontWeight: 800 }} />
              <Tab label="Taksit Seçenekleri" sx={{ fontWeight: 800 }} />
            </Tabs>

            <Box sx={{ minHeight: 200 }}>
              {tabValue === 0 && (
                <Stack spacing={2}>
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    {product.description || 'Bu ürün için henüz bir açıklama girilmemiş.'}
                  </Typography>
                  {product.shortDescription && (
                    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                      <Typography variant="subtitle2" fontWeight={800} gutterBottom>Kisa Aciklama</Typography>
                      <Typography variant="body2" color="text.secondary">{product.shortDescription}</Typography>
                    </Paper>
                  )}
                </Stack>
              )}
              {tabValue === 1 && (
                <Box>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mb: 3, borderRadius: '10px' }}
                    onClick={() => setShowReviewForm(!showReviewForm)}
                  >
                    Yorum Yap
                  </Button>

                  {showReviewForm && (
                    <Paper sx={{ p: 3, mb: 4, borderRadius: 3, bgcolor: '#f8fafc' }}>
                      <Typography variant="subtitle2" fontWeight={800} gutterBottom>Puanınız</Typography>
                      <Rating
                        value={newReview.rating}
                        onChange={(e, v) => setNewReview({ ...newReview, rating: v })}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="Ürün hakkındaki düşünceleriniz..."
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        sx={{ mb: 2, bgcolor: 'white' }}
                      />
                      <Button
                        variant="contained"
                        color="secondary"
                        disabled={submittingReview}
                        onClick={handleSubmitReview}
                        sx={{ borderRadius: '8px' }}
                      >
                        {submittingReview ? 'Gonderiliyor...' : 'Gonder'}
                      </Button>
                    </Paper>
                  )}

                  {reviewsLoading ? (
                    <LinearProgress color="secondary" sx={{ borderRadius: 4 }} />
                  ) : reviews.length === 0 ? (
                    <Typography color="text.secondary">Henüz yorum yapılmamış.</Typography>
                  ) : (
                    reviews.map((r) => (
                      <Box key={r._id} sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.secondary.main }}>
                              {r.user?.firstName?.[0]}
                            </Avatar>
                            <Typography variant="subtitle2" fontWeight={800}>
                              {r.user?.firstName} {r.user?.lastName?.[0]}.
                            </Typography>
                          </Box>
                          <Rating value={r.rating} size="small" readOnly />
                        </Box>
                        <Typography variant="body2" color="text.secondary">{r.comment}</Typography>
                        <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: 'block' }}>
                          {new Date(r.createdAt).toLocaleDateString('tr-TR')}
                        </Typography>
                        <Divider sx={{ mt: 2 }} />
                      </Box>
                    ))
                  )}
                </Box>
              )}
              {tabValue === 2 && (
                <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom>Taksit ve Odeme Bilgisi</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    Kredi karti, havale/EFT ve mobil odeme secenekleri desteklenir. Servis ve filo siparislerinde
                    toplu alim icin ozel teklif acilabilir. Siparis oncesinde odeme ve teslimat kosullari siparis
                    ozetinde ayrica gosterilir.
                  </Typography>
                </Paper>
              )}
            </Box>
          </Box>
        </Grid>
      </Grid>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <Box sx={{ mt: 10 }}>
          <Typography variant="h4" fontWeight={800} gutterBottom sx={{ mb: 4 }}>Benzer Ürünler</Typography>
          <Grid container spacing={3}>
            {relatedProducts.map((p) => (
              <Grid item xs={12} sm={6} md={3} key={p._id}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default ProductDetail;
