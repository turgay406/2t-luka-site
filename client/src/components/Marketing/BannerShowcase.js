import React, { useState, useEffect } from "react";
import { Box, Typography, Paper, Button, IconButton, Chip, alpha } from '@mui/material';
import {
  LocalOffer, Close, ChevronLeft, ChevronRight, Bolt, AccessTime,
  LocalShipping, Verified
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

// Gelişmiş banner showcase - dönen kayan banner sistemi
const demoBanners = [
  {
    _id: 1, title: '🔥 Büyük Yaz İndirimi!',
    subtitle: 'Tüm ürünlerde %50\'ye varan indirimler. Sınırlı sürede!',
    cta: 'Şimdi Keşfet', link: '/products',
    gradient: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
    badge: '%50 İNDİRİM', icon: <LocalOffer />
  },
  {
    _id: 2, title: '🚚 Ücretsiz Kargo',
    subtitle: '250₺ üzeri tüm alışverişlerinizde ücretsiz kargo fırsatı',
    cta: 'Alışverişe Başla', link: '/products',
    gradient: 'linear-gradient(135deg, #4caf50 0%, #1b5e20 100%)',
    badge: 'BEDAVA', icon: <LocalShipping />
  },
  {
    _id: 3, title: '⚡ Flash Sale - 24 Saat',
    subtitle: 'Seçili elektronik ürünlerde anında %30 ekstra indirim',
    cta: 'Hemen Yakala', link: '/products?category=Elektronik',
    gradient: 'linear-gradient(135deg, #e91e63 0%, #880e4f 100%)',
    badge: 'SINIRLI', icon: <Bolt />
  },
];

const BannerShowcase = ({ autoRotate = true, dismissible = true }) => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!autoRotate || closed) return;
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % demoBanners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRotate, closed]);

  if (closed) return null;

  const banner = demoBanners[current];

  const goNext = () => setCurrent(prev => (prev + 1) % demoBanners.length);
  const goPrev = () => setCurrent(prev => (prev - 1 + demoBanners.length) % demoBanners.length);

  return (
    <Box sx={{ mb: 3, position: 'relative' }}>
      <Paper
        elevation={0}
        sx={{
          background: banner.gradient,
          color: 'white',
          p: { xs: 2, md: 3 },
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          minHeight: { xs: 120, md: 140 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: { xs: 'wrap', md: 'nowrap' },
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
        }}
      >
        {/* Background decoration */}
        <Box sx={{
          position: 'absolute', top: -50, right: -50,
          width: 200, height: 200, borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.08)'
        }} />
        <Box sx={{
          position: 'absolute', bottom: -30, left: '50%',
          width: 150, height: 150, borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.05)'
        }} />

        {/* Content */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, zIndex: 1, minWidth: 0 }}>
          {/* Icon Circle */}
          <Box sx={{
            width: { xs: 48, md: 64 }, height: { xs: 48, md: 64 },
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255,255,255,0.3)'
          }}>
            {React.cloneElement(banner.icon, { sx: { fontSize: { xs: 24, md: 32 } } })}
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
              <Chip
                label={banner.badge} size="small"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.25)', color: 'white',
                  fontWeight: 800, fontSize: 11, height: 20,
                  border: '1px solid rgba(255,255,255,0.3)'
                }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                <AccessTime sx={{ fontSize: 12 }} />
                <Typography variant="caption" sx={{ fontSize: 10, opacity: 0.9 }}>
                  Sınırlı Süre
                </Typography>
              </Box>
            </Box>
            <Typography variant="h6" fontWeight={800} sx={{ fontSize: { xs: 16, md: 20 }, lineHeight: 1.2 }}>
              {banner.title}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.95, fontSize: { xs: 12, md: 14 }, mt: 0.3 }}>
              {banner.subtitle}
            </Typography>
          </Box>
        </Box>

        {/* CTA Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, zIndex: 1, flexShrink: 0 }}>
          <Button
            variant="contained"
            onClick={() => navigate(banner.link)}
            sx={{
              bgcolor: 'white', color: 'text.primary',
              fontWeight: 800, borderRadius: 2, px: 2.5, py: 1,
              whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              '&:hover': { bgcolor: 'grey.100', transform: 'translateY(-1px)' }
            }}
          >
            {banner.cta}
          </Button>
        </Box>

        {/* Carousel Navigation */}
        {demoBanners.length > 1 && (
          <>
            <IconButton size="small" onClick={goPrev}
              sx={{
                position: 'absolute', left: 4, top: '50%',
                transform: 'translateY(-50%)', color: 'white',
                bgcolor: 'rgba(0,0,0,0.2)', '&:hover': { bgcolor: 'rgba(0,0,0,0.4)' },
                display: { xs: 'none', sm: 'flex' }
              }}>
              <ChevronLeft fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={goNext}
              sx={{
                position: 'absolute', right: 36, top: '50%',
                transform: 'translateY(-50%)', color: 'white',
                bgcolor: 'rgba(0,0,0,0.2)', '&:hover': { bgcolor: 'rgba(0,0,0,0.4)' },
                display: { xs: 'none', sm: 'flex' }
              }}>
              <ChevronRight fontSize="small" />
            </IconButton>
          </>
        )}

        {/* Close Button */}
        {dismissible && (
          <IconButton
            size="small"
            onClick={() => setClosed(true)}
            sx={{
              position: 'absolute', top: 6, right: 6,
              color: 'white', bgcolor: 'rgba(0,0,0,0.15)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.3)' },
              width: 24, height: 24
            }}>
            <Close sx={{ fontSize: 14 }} />
          </IconButton>
        )}
      </Paper>

      {/* Dots Indicator */}
      {demoBanners.length > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, mt: 1 }}>
          {demoBanners.map((_, i) => (
            <Box
              key={i}
              onClick={() => setCurrent(i)}
              sx={{
                width: i === current ? 24 : 8, height: 8, borderRadius: 4,
                bgcolor: i === current ? 'primary.main' : 'grey.300',
                cursor: 'pointer', transition: 'all 0.3s'
              }}
            />
          ))}
        </Box>
      )}

      {/* Trust badges below banner */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 1.5, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Verified sx={{ fontSize: 14, color: 'success.main' }} />
          <Typography variant="caption" color="text.secondary">Güvenli Alışveriş</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <LocalShipping sx={{ fontSize: 14, color: 'primary.main' }} />
          <Typography variant="caption" color="text.secondary">Hızlı Teslimat</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Bolt sx={{ fontSize: 14, color: 'warning.main' }} />
          <Typography variant="caption" color="text.secondary">Anında Onay</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default BannerShowcase;
