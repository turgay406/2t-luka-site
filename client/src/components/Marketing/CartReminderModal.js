import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, Typography, Box, Button, IconButton, Chip } from '@mui/material';
import { Close, ShoppingCart, ArrowForward, LocalShipping, Security } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';

const CartReminderModal = () => {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();
  const { items } = useCart();

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const price = item.product?.salePrice || item.product?.price || 0;
    return sum + (price * item.quantity);
  }, 0);

  useEffect(() => {
    if (itemCount === 0 || dismissed) return;

    // Show reminder after 3 minutes of inactivity with items in cart
    let timer;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!sessionStorage.getItem('cartReminderShown') && itemCount > 0) {
          setOpen(true);
          sessionStorage.setItem('cartReminderShown', 'true');
        }
      }, 3 * 60 * 1000);
    };

    resetTimer();
    const events = ['mousemove', 'keydown', 'scroll', 'click'];
    events.forEach(evt => window.addEventListener(evt, resetTimer));

    return () => {
      clearTimeout(timer);
      events.forEach(evt => window.removeEventListener(evt, resetTimer));
    };
  }, [itemCount, dismissed]);

  const handleClose = () => {
    setOpen(false);
    setDismissed(true);
  };

  const goToCart = () => {
    handleClose();
    navigate('/cart');
  };

  const goToCheckout = () => {
    handleClose();
    navigate('/checkout');
  };

  if (itemCount === 0) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogContent sx={{ p: 0, position: 'relative' }}>
        <IconButton onClick={handleClose}
          sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}
          size="small"
        >
          <Close />
        </IconButton>

        <Box sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          color: 'white', p: 3, textAlign: 'center'
        }}>
          <ShoppingCart sx={{ fontSize: 40, mb: 1 }} />
          <Typography variant="h6" fontWeight={800}>
            Sepetinizde {itemCount} ürün var!
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            Unutmayın, sepetinizdeki ürünler tükenmeden alın.
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Sepet Toplamı</Typography>
            <Typography variant="h6" fontWeight={800} color="primary">
              ₺{subtotal.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            {subtotal >= 250 && (
              <Chip icon={<LocalShipping sx={{ fontSize: 16 }} />} label="Ücretsiz Kargo" size="small" color="success" variant="outlined" />
            )}
            <Chip icon={<Security sx={{ fontSize: 16 }} />} label="Güvenli Ödeme" size="small" variant="outlined" />
          </Box>

          <Button variant="contained" fullWidth onClick={goToCheckout}
            sx={{ fontWeight: 700, borderRadius: 2, py: 1.5, mb: 1 }}>
            Ödemeye Geç
          </Button>
          <Button variant="outlined" fullWidth onClick={goToCart} endIcon={<ArrowForward />}
            sx={{ borderRadius: 2, textTransform: 'none' }}>
            Sepete Git
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default CartReminderModal;
