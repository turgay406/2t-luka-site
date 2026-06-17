import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Card, CardMedia, CardContent, Typography, Button, Box, Chip,
  IconButton, Rating, Dialog, DialogContent, Tooltip, alpha, useTheme
} from '@mui/material';
import { FiHeart, FiEye, FiShoppingCart, FiX } from 'react-icons/fi';
import { HiOutlineSparkles, HiOutlineFire } from 'react-icons/hi2';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const ProductCard = React.memo(({ product }) => {
  const theme = useTheme();
  const { user, toggleFavorite: toggleFav } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const { addToCart } = useCart();

  const isFavorite = user?.favorites?.some(f => (f._id || f) === product._id) || 
                   JSON.parse(localStorage.getItem('favorites') || '[]').some(f => (f._id || f) === product._id);

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercentage = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  const finalPrice = product.salePrice || product.price;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isNewProduct = new Date(product.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock) {
      const result = addToCart(product, 1);
      if (result?.success) {
        toast.success(`${product.name} sepete eklendi!`);
      } else {
        toast.error(result?.message || 'Sepete eklenemedi');
      }
    }
  };

  const handleFavoriteToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleFav(product._id);
    if (res.success) {
      toast.success(res.message);
    } else {
      toast.error(res.error);
    }
  };

  return (
    <>
      <div className="product-card-wrapper" style={{ height: '100%' }}>
        <Card
          component={Link}
          to={`/product/${product._id}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="card-shine"
          sx={{
            height: '100%', display: 'flex', flexDirection: 'column',
            position: 'relative', overflow: 'hidden', border: 'none',
            bgcolor: 'background.paper', textDecoration: 'none'
          }}
        >
          {/* Badge System */}
          <Box sx={{ position: 'absolute', top: 12, left: 12, zIndex: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {hasDiscount && (
              <Chip 
                label={`%${discountPercentage}`} 
                size="small" 
                color="error"
                sx={{ fontWeight: 900, borderRadius: '6px', height: 24 }} 
              />
            )}
            {isNewProduct && (
              <Chip 
                icon={<HiOutlineSparkles size={14} />}
                label="Yeni" 
                size="small" 
                sx={{ bgcolor: theme.palette.success.main, color: 'white', fontWeight: 900, borderRadius: '6px', height: 24 }} 
              />
            )}
            {isLowStock && (
              <Chip 
                icon={<HiOutlineFire size={14} />}
                label="Tükeniyor" 
                size="small" 
                sx={{ bgcolor: theme.palette.warning.main, color: 'white', fontWeight: 900, borderRadius: '6px', height: 24 }} 
              />
            )}
          </Box>

          {/* Action Overlay (Desktop) */}
          <Box sx={{ 
            position: 'absolute', top: 12, right: isHovered ? 12 : -50, 
            zIndex: 3, display: 'flex', flexDirection: 'column', gap: 1,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}>
            <Tooltip title={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'} placement="left">
              <IconButton
                onClick={handleFavoriteToggle}
                sx={{
                  bgcolor: 'white', color: isFavorite ? 'error.main' : 'text.primary',
                  boxShadow: theme.shadows[2],
                  '&:hover': { bgcolor: isFavorite ? alpha(theme.palette.error.main, 0.1) : 'white' }
                }}
                size="small"
              >
                {isFavorite ? <FiHeart size={18} fill="currentColor" /> : <FiHeart size={18} />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Hızlı Görünüm" placement="left">
              <IconButton
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewOpen(true); }}
                sx={{ bgcolor: 'white', color: 'text.primary', boxShadow: theme.shadows[2] }}
                size="small"
              >
                <FiEye size={18} />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Image Area */}
          <Box sx={{ position: 'relative', pt: '100%', bgcolor: '#f1f5f9' }}>
            <CardMedia
              component="img"
              image={!imageError && product.images?.[0] ? product.images[0] : '/default-product.svg'}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              sx={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                objectFit: 'contain', p: 2,
                transition: 'transform 0.5s ease',
                transform: isHovered ? 'scale(1.1)' : 'scale(1)',
              }}
            />
          </Box>

          {/* Product Info */}
          <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
              {product.brand?.name || 'GENEL'}
            </Typography>
            <Typography 
              variant="subtitle1" 
              fontWeight={700} 
              sx={{ 
                mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', 
                WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.3, height: '2.6em'
              }}
            >
              {product.name}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
              <Rating value={product.rating || 0} precision={0.5} size="small" readOnly />
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                ({product.reviewCount || 0})
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="h6" fontWeight={800} color="primary.main">
                ₺{finalPrice.toLocaleString('tr-TR')}
              </Typography>
              {hasDiscount && (
                <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through', opacity: 0.5 }}>
                  ₺{product.price.toLocaleString('tr-TR')}
                </Typography>
              )}
            </Box>
          </CardContent>

          {/* Quick Add Button */}
          <Box sx={{ p: 2, pt: 0 }}>
            <Button
              variant={isHovered ? "contained" : "outlined"}
              fullWidth
              color="secondary"
              startIcon={<FiShoppingCart size={18} />}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              sx={{ 
                borderRadius: '10px', fontWeight: 800, 
                transition: 'all 0.3s'
              }}
            >
              {isOutOfStock ? 'STOKTA YOK' : 'SEPETE EKLE'}
            </Button>
          </Box>
        </Card>
      </div>

      {/* Quick View Dialog - Simplfied for now */}
      <Dialog open={quickViewOpen} onClose={() => setQuickViewOpen(false)} maxWidth="sm" fullWidth>
        <DialogContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <IconButton 
              onClick={() => setQuickViewOpen(false)} 
              sx={{ position: 'absolute', top: 8, right: 8 }}
            >
              <FiX size={24} />
            </IconButton>
            <img 
              src={product.images?.[0] || '/default-product.svg'} 
              alt={product.name} 
              style={{ maxWidth: '100%', height: 300, objectFit: 'contain', marginBottom: 20 }} 
            />
            <Typography variant="h5" fontWeight={800} gutterBottom>{product.name}</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>{product.description}</Typography>
            <Button 
              variant="contained" color="secondary" fullWidth size="large"
              onClick={(e) => { handleAddToCart(e); setQuickViewOpen(false); }}
              disabled={isOutOfStock}
              sx={{ borderRadius: '12px' }}
            >
              SEPETE EKLE - ₺{finalPrice.toLocaleString('tr-TR')}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
});

export default ProductCard;
