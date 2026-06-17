import React, { useState } from 'react';
import {
  Box, Container, Grid, Typography, Link, IconButton, TextField, Button,
  alpha, useTheme
} from '@mui/material';
import {
  Facebook, Instagram, Twitter, YouTube
} from '@mui/icons-material';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const footerLinks = {
  kurumsal: [
    { label: 'Hakkımızda', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Kariyer', href: '/careers' },
    { label: 'Kampanyalar', href: '/campaigns' },
    { label: 'Mağazalarımız', href: '/stores' },
  ],
  destek: [
    { label: 'Yardım Merkezi', href: '/contact' },
    { label: 'Sıkça Sorulan Sorular', href: '/faq' },
    { label: 'Sipariş Takibi', href: '/order-tracking' },
    { label: 'İade & Değişim', href: '/returns' },
    { label: 'Kullanım Kılavuzları', href: '/guides' },
  ],
  alisveris: [
    { label: 'Tüm Ürünler', href: '/products' },
    { label: 'Kategoriler', href: '/categories' },
    { label: 'Markalar', href: '/brands' },
    { label: 'Yeni Gelenler', href: '/products?sort=newest' },
    { label: 'Flaş İndirimler', href: '/campaigns' },
  ],
  yasal: [
    { label: 'Gizlilik Politikası', href: '/privacy' },
    { label: 'Kullanım Koşulları', href: '/terms' },
    { label: 'Çerez Politikası', href: '/cookies' },
    { label: 'KVKK Aydınlatma Metni', href: '/kvkk' },
    { label: 'Mesafeli Satış Sözleşmesi', href: '/distance-sales' },
  ],
};

const Footer = () => {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() && /\S+@\S+\.\S+/.test(email)) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <Box component="footer" sx={{ bgcolor: theme.palette.primary.main, color: 'white', mt: 10 }}>
      {/* Newsletter Section */}
      <Box sx={{ borderBottom: `1px solid ${alpha('#ffffff', 0.1)}`, py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h3" fontWeight={800} gutterBottom>
                Yenilikleri Kaçırmayın
              </Typography>
              <Typography variant="body1" sx={{ color: alpha('#ffffff', 0.7) }}>
                En yeni ürünler ve özel kampanyalardan ilk siz haberdar olun.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box component="form" onSubmit={handleSubscribe} sx={{ display: 'flex', gap: 1.5 }}>
                <TextField
                  fullWidth
                  placeholder="E-posta adresinizi yazın"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: alpha('#ffffff', 0.05),
                      color: 'white',
                      borderRadius: '12px',
                      '& fieldset': { borderColor: alpha('#ffffff', 0.2) },
                      '&:hover fieldset': { borderColor: alpha('#ffffff', 0.3) },
                      '&.Mui-focused fieldset': { borderColor: theme.palette.secondary.main },
                    }
                  }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  sx={{ px: 4, borderRadius: '12px', fontWeight: 800 }}
                >
                  KAYIT OL
                </Button>
              </Box>
              {subscribed && (
                <Typography variant="caption" sx={{ color: theme.palette.success.light, mt: 1, display: 'block', fontWeight: 600 }}>
                  Aramıza hoş geldiniz! İlk indirim kodunuz e-posta adresinize gönderildi.
                </Typography>
              )}
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Main Footer Links */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Grid container spacing={6}>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <Box sx={{
                width: 44, height: 44, borderRadius: '12px',
                bgcolor: theme.palette.secondary.main,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 900, color: 'white', fontSize: 22
              }}>
                2T
              </Box>
              <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: 1 }}>
                LUKA
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6), mb: 4, lineHeight: 1.8 }}>
              Modern yaşamın ihtiyaçlarına uygun, kaliteli ve şık ürünleri en uygun fiyatlarla sunuyoruz.
              Müşteri memnuniyeti odaklı hizmet anlayışımızla Türkiye'nin dört bir yanına ulaşıyoruz.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {[Facebook, Instagram, Twitter, YouTube].map((Icon, i) => (
                <IconButton
                  key={i}
                  sx={{
                    bgcolor: alpha('#ffffff', 0.05),
                    color: 'white',
                    '&:hover': { bgcolor: theme.palette.secondary.main, transform: 'translateY(-3px)' },
                    transition: 'all 0.2s'
                  }}
                >
                  <Icon fontSize="small" />
                </IconButton>
              ))}
            </Box>
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <Typography variant="subtitle1" fontWeight={800} gutterBottom>Kurumsal</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
              {footerLinks.kurumsal.map((link) => (
                <Link key={link.label} href={link.href} underline="none" sx={{ color: alpha('#ffffff', 0.6), fontSize: '0.9rem', '&:hover': { color: 'white' } }}>
                  {link.label}
                </Link>
              ))}
            </Box>
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <Typography variant="subtitle1" fontWeight={800} gutterBottom>Müşteri Hizmetleri</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
              {footerLinks.destek.map((link) => (
                <Link key={link.label} href={link.href} underline="none" sx={{ color: alpha('#ffffff', 0.6), fontSize: '0.9rem', '&:hover': { color: 'white' } }}>
                  {link.label}
                </Link>
              ))}
            </Box>
          </Grid>

          <Grid item xs={12} sm={4} md={4}>
            <Typography variant="subtitle1" fontWeight={800} gutterBottom>İletişim Bilgileri</Typography>
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FiMapPin size={20} style={{ color: theme.palette.secondary.main, flexShrink: 0, marginTop: 2 }} />
                <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6) }}>
                  Merkez Ofis: Atatürk Mah. Teknoloji Cad. No:1<br />
                  Ümraniye / İstanbul
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FiPhone size={20} style={{ color: theme.palette.secondary.main, flexShrink: 0, marginTop: 2 }} />
                <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6) }}>
                  0850 000 00 00
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FiMail size={20} style={{ color: theme.palette.secondary.main, flexShrink: 0, marginTop: 2 }} />
                <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6) }}>
                  destek@2tluka.com
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Bottom Footer */}
      <Box sx={{ bgcolor: alpha('#000000', 0.2), py: 4 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.4) }}>
              © 2026 2T LUKA E-Ticaret A.Ş. Tüm hakları saklıdır.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <FiMail size={20} style={{ color: alpha('#ffffff', 0.4) }} />
              <FiPhone size={20} style={{ color: alpha('#ffffff', 0.4) }} />
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Footer;
