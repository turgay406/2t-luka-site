import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, Typography, Box, Button, IconButton, Chip, TextField } from '@mui/material';
import { Close, LocalOffer, Send, ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const ExitIntentModal = () => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  const handleMouseLeave = useCallback((e) => {
    if (e.clientY <= 0 && !dismissed && !sessionStorage.getItem('exitIntentShown')) {
      setOpen(true);
      sessionStorage.setItem('exitIntentShown', 'true');
    }
  }, [dismissed]);

  useEffect(() => {
    const timer = setTimeout(() => {
      document.addEventListener('mouseleave', handleMouseLeave);
    }, 5000);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseLeave]);

  const handleClose = () => {
    setOpen(false);
    setDismissed(true);
  };

  const handleClaim = () => {
    if (email.trim() && email.includes('@')) {
      toast.success('İndirim kodunuz e-posta adresinize gönderildi!');
      setEmail('');
      handleClose();
    } else {
      toast.error('Lütfen geçerli bir e-posta adresi girin.');
    }
  };

  const handleSkip = () => {
    handleClose();
    navigate('/products');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth
      PaperProps={{ sx: { borderRadius: 3, overflow: 'visible' } }}
    >
      <DialogContent sx={{ p: 0, position: 'relative' }}>
        <IconButton onClick={handleClose}
          sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2, bgcolor: 'rgba(255,255,255,0.8)', '&:hover': { bgcolor: 'white' } }}
          size="small"
        >
          <Close />
        </IconButton>

        <Box sx={{
          background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
          color: 'white', p: 4, textAlign: 'center'
        }}>
          <LocalOffer sx={{ fontSize: 48, mb: 1 }} />
          <Typography variant="h5" fontWeight={800} gutterBottom>
            Gitmeden Önce %15 İndirim!
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, maxWidth: 340, mx: 'auto' }}>
            E-posta adresinizi bırakın, bir sonraki alışverişinizde kullanabileceğiniz %15 indirim kodunu hemen alın.
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField
              fullWidth size="small" placeholder="E-posta adresiniz"
              value={email} onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleClaim()}
              InputProps={{ sx: { borderRadius: 2 } }}
            />
            <Button variant="contained" onClick={handleClaim} startIcon={<Send />}
              sx={{ minWidth: 110, borderRadius: 2, whiteSpace: 'nowrap' }}>
              Kodu Al
            </Button>
          </Box>

          <Chip label="Kod: CIKMAZ15" sx={{ fontWeight: 700, mb: 1, fontSize: 13 }} color="error" />

          <Button fullWidth variant="text" onClick={handleSkip} endIcon={<ArrowForward />}
            sx={{ color: 'text.secondary', textTransform: 'none', fontSize: 13 }}>
            Hayır teşekkürler, alışverişe devam etmek istiyorum
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ExitIntentModal;
