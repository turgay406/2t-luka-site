import React, { useState, useEffect, useRef } from "react";
import {
  Snackbar, Alert, Button, Box, IconButton, Typography, Slide, Avatar
} from '@mui/material';
import {
  Close, ShoppingCart, LocalOffer, Notifications, CheckCircle, Star,
  TrendingUp, FlashOn
} from '@mui/icons-material';

// Slide transition for snackbar
const SlideTransition = (props) => <Slide {...props} direction="left" />;

// Demo: rastgele alttan görüntülenen bildirimler (sosyal kanıt)
const socialProofs = [
  { user: 'Ahmet K.', city: 'İstanbul', product: 'iPhone 15 Pro Max', icon: <ShoppingCart />, color: '#4caf50' },
  { user: 'Zeynep A.', city: 'Ankara', product: 'Apple Watch Ultra 2', icon: <ShoppingCart />, color: '#4caf50' },
  { user: 'Mehmet T.', city: 'İzmir', product: 'Sony Kulaklık', icon: <ShoppingCart />, color: '#4caf50' },
  { user: '50 kişi', city: 'şu anda', product: 'Samsung Galaxy S24 inceliyor', icon: <TrendingUp />, color: '#1976d2' },
  { user: '%50 İndirim', city: '', product: 'Elektronik kategorisinde - YAZ50 kodu', icon: <LocalOffer />, color: '#e91e63' },
  { user: 'Stok Azalıyor!', city: '', product: 'MacBook Air için son 3 adet kaldı', icon: <FlashOn />, color: '#ff9800' },
];

// Aktif/canlı bildirim sistemi (E-ticarette popüler özellik)
const Notification = () => {
  const [currentNotif, setCurrentNotif] = useState(null);
  const [open, setOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [dismissedIndices, setDismissedIndices] = useState([]);
  const indexRef = useRef(0);

  // Sosyal kanıt bildirimlerini sırayla göster
  useEffect(() => {
    const showNext = () => {
      if (indexRef.current >= socialProofs.length) {
        indexRef.current = 0;
      }
      const next = socialProofs[indexRef.current];
      indexRef.current += 1;
      setCurrentNotif(next);
      setOpen(true);
    };

    // İlk gösterim 5 saniye sonra, daha sonra her 15 saniyede bir
    const initialTimer = setTimeout(showNext, 5000);
    const interval = setInterval(showNext, 15000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  };

  const handleManualClose = () => {
    setOpen(false);
    setDismissedIndices(prev => [...prev, indexRef.current]);
  };

  return (
    <>
      {/* Demo Trigger Button (görünmez, opsiyonel) */}
      <Box sx={{ display: 'none' }}>
        <Button variant="outlined" onClick={() => setDemoOpen(true)}>
          Demo Bildirim
        </Button>
        <Snackbar open={demoOpen} autoHideDuration={3000} onClose={() => setDemoOpen(false)}>
          <Alert severity="success">İşlem başarıyla tamamlandı!</Alert>
        </Snackbar>
      </Box>

      {/* Canlı/Sosyal Kanıt Bildirimi */}
      <Snackbar
        open={open && currentNotif !== null}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        TransitionComponent={SlideTransition}
        sx={{ mb: { xs: 2, md: 1 } }}
      >
        <Box
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            bgcolor: 'background.paper', p: 1.5, pl: 1.5, pr: 1,
            borderRadius: 3, minWidth: 280, maxWidth: 360,
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            border: '1px solid', borderColor: 'divider'
          }}
        >
          <Avatar sx={{
            bgcolor: currentNotif?.color || 'primary.main',
            width: 40, height: 40, flexShrink: 0
          }}>
            {currentNotif?.icon}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} sx={{
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
            }}>
              {currentNotif?.user} {currentNotif?.city && (
                <Typography component="span" variant="caption" color="text.secondary">
                  ({currentNotif.city})
                </Typography>
              )}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}>
              {currentNotif?.product}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
              <Box sx={{
                width: 6, height: 6, borderRadius: '50%',
                bgcolor: 'success.main', animation: 'pulse 1.5s infinite'
              }} />
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
                Az önce
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={handleManualClose} sx={{ flexShrink: 0 }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </Snackbar>

      {/* Global CSS keyframes */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}</style>
    </>
  );
};

export default Notification;
