import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, Button, IconButton, TextField,
  Divider, LinearProgress,
  useTheme, alpha, Avatar
} from '@mui/material';
import {
  Delete, Add, Remove, LocalShipping,
  ShoppingBag, GppGood as Security
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { toast } from 'react-toastify';

const Cart = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    items,
    subtotal,
    shipping,
    total,
    appliedCoupons,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    freeShippingThreshold
  } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);

  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplying(true);
    const result = await applyCoupon(couponCode.trim());
    setApplying(false);
    if (result.success) {
      setCouponCode('');
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  if (items.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 12 }}>
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 6, border: '1px solid', borderColor: 'divider' }}>
          <Avatar sx={{ width: 100, height: 100, bgcolor: alpha(theme.palette.secondary.main, 0.1), color: theme.palette.secondary.main, mx: 'auto', mb: 3 }}>
            <ShoppingBag sx={{ fontSize: 50 }} />
          </Avatar>
          <Typography variant="h4" fontWeight={800} gutterBottom>Sepetiniz Henüz Boş</Typography>
          <Typography variant="body1" color="text.secondary" mb={4}>
            Görünüşe göre sepetinizde ürün yok. Hemen alışverişe başlayıp harika ürünler keşfedin!
          </Typography>
          <Button 
            variant="contained" color="secondary" size="large" 
            onClick={() => navigate('/products')}
            sx={{ borderRadius: '12px', px: 5, py: 1.8, fontWeight: 800 }}
          >
            ALIŞVERİŞE BAŞLA
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography variant="h3" fontWeight={800} gutterBottom sx={{ mb: 4 }}>Alışveriş Sepetim</Typography>
      
      <Grid container spacing={4}>
        {/* Cart List */}
        <Grid item xs={12} md={8}>
          {/* Free Shipping Progress */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: 4, bgcolor: alpha(theme.palette.secondary.main, 0.03), border: '1px solid', borderColor: alpha(theme.palette.secondary.main, 0.1) }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
              <LocalShipping color="secondary" />
              <Typography variant="subtitle2" fontWeight={800}>
                {subtotal >= freeShippingThreshold ? 
                  'Tebrikler! Kargo bedava avantajından yararlanıyorsunuz.' : 
                  `Ücretsiz kargo için ₺${(freeShippingThreshold - subtotal).toLocaleString('tr-TR')} daha ekleyin.`
                }
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={freeShippingProgress} 
              color="secondary"
              sx={{ height: 8, borderRadius: 4, bgcolor: alpha(theme.palette.secondary.main, 0.1) }}
            />
          </Paper>

          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={`${item.product._id}-${item.variant || 'default'}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                layout
              >
                <Paper sx={{ p: 2.5, mb: 2, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={3} sm={2}>
                      <Box 
                        component="img" 
                        src={item.product.images?.[0] || '/default-product.svg'} 
                        sx={{ width: '100%', height: 80, objectFit: 'contain', bgcolor: '#f8fafc', borderRadius: 2, p: 1 }}
                      />
                    </Grid>
                    <Grid item xs={9} sm={5}>
                      <Typography variant="subtitle1" fontWeight={800} noWrap>{item.product.name}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Marka: {item.product.brand?.name || 'GENEL'}
                      </Typography>
                      <Button 
                        startIcon={<Delete />} 
                        size="small" 
                        color="error" 
                        onClick={() => removeFromCart(item.product._id, item.variant)}
                        sx={{ mt: 0.5, textTransform: 'none', fontWeight: 600 }}
                      >
                        Kaldır
                      </Button>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: '10px', width: 'fit-content' }}>
                        <IconButton size="small" onClick={() => updateQuantity(item.product._id, item.variant, item.quantity - 1)}>
                          <Remove fontSize="small" />
                        </IconButton>
                        <Typography sx={{ width: 30, textAlign: 'center', fontWeight: 800 }}>{item.quantity}</Typography>
                        <IconButton size="small" onClick={() => updateQuantity(item.product._id, item.variant, item.quantity + 1)}>
                          <Add fontSize="small" />
                        </IconButton>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={2} sx={{ textAlign: 'right' }}>
                      <Typography variant="subtitle1" fontWeight={900} color="primary">
                        ₺{((item.product.finalPrice || item.product.salePrice || item.product.price) * item.quantity).toLocaleString('tr-TR')}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </motion.div>
            ))}
          </AnimatePresence>
        </Grid>

        {/* Order Summary */}
        <Grid item xs={12} md={4}>
          <Box sx={{ position: 'sticky', top: 100 }}>
            <Paper sx={{ p: 4, borderRadius: 6, border: '1px solid', borderColor: 'divider', bgcolor: '#f8fafc' }}>
              <Typography variant="h5" fontWeight={800} sx={{ mb: 4 }}>Sipariş Özeti</Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Ara Toplam</Typography>
                  <Typography fontWeight={700}>₺{subtotal.toLocaleString('tr-TR')}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">Kargo</Typography>
                  <Typography fontWeight={700} color={shipping === 0 ? 'success.main' : 'inherit'}>
                    {shipping === 0 ? 'Ücretsiz' : `₺${shipping.toLocaleString('tr-TR')}`}
                  </Typography>
                </Box>
                {appliedCoupons.map((coupon) => (
                  <Box key={coupon.code} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography color="success.main">{coupon.code}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography fontWeight={700} color="success.main">-₺{coupon.discountAmount.toLocaleString('tr-TR')}</Typography>
                      <IconButton size="small" onClick={() => removeCoupon(coupon.code)}>
                        <Delete fontSize="small" color="error" />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6" fontWeight={800}>Toplam</Typography>
                  <Typography variant="h6" fontWeight={900} color="primary">₺{total.toLocaleString('tr-TR')}</Typography>
                </Box>
              </Box>

              {/* Coupon Code */}
              <Box sx={{ display: 'flex', gap: 1, mb: 4 }}>
                <TextField 
                  fullWidth 
                  size="small" 
                  placeholder="Kupon Kodu" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  sx={{ bgcolor: 'white' }}
                />
                <Button variant="outlined" color="secondary" onClick={handleApplyCoupon} disabled={applying}>Ekle</Button>
              </Box>

              <Button 
                variant="contained" 
                color="secondary" 
                fullWidth 
                size="large"
                onClick={() => navigate('/checkout')}
                sx={{ borderRadius: '12px', py: 1.8, fontWeight: 800, fontSize: '1.1rem' }}
              >
                ÖDEMEYE GEÇ
              </Button>
              
              <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                <Security sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  Güvenli ödeme altyapısı ile korunuyorsunuz.
                </Typography>
              </Box>
            </Paper>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Cart;
