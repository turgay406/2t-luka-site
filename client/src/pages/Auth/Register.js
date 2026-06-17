import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container, Typography, TextField, Button, Box, Alert,
  InputAdornment, IconButton, Checkbox, FormControlLabel, Link,
  LinearProgress, Grid, Stack, useTheme, alpha
} from '@mui/material';
import {
  Visibility, VisibilityOff, Email, Lock, Person, StarRate, Shield, LocalShipping,
  ArrowForward, Storefront, CardGiftcard
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 25;
  if (/[A-Z]/.test(password)) score += 25;
  if (/[0-9]/.test(password)) score += 25;
  if (/[^A-Za-z0-9]/.test(password)) score += 25;
  return score;
};

const getStrengthLabel = (score) => {
  if (score <= 25) return { text: 'Zayıf', color: 'error' };
  if (score <= 50) return { text: 'Orta', color: 'warning' };
  if (score <= 75) return { text: 'Güçlü', color: 'info' };
  return { text: 'Çok Güçlü', color: 'success' };
};

const benefits = [
  { icon: <CardGiftcard />, title: 'Hoş Geldin Hediyesi', text: 'İlk alışverişinizde 50 TL indirim kazanın' },
  { icon: <StarRate />, title: 'Puan Sistemi', text: 'Her alışverişten %2 para puan kazanın' },
  { icon: <Shield />, title: 'Güvenli Alışveriş', text: 'Verileriniz bizimle %100 güvende' },
  { icon: <LocalShipping />, title: 'Hızlı Kargo', text: 'Üyelere özel öncelikli gönderim' }
];

const MotionBox = motion(Box);
const MotionGrid = motion(Grid);

const Register = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', gender: '',
    password: '', confirmPassword: '', acceptTerms: false
  });
  const [errors, setErrors] = useState({});

  const passwordStrength = getPasswordStrength(form.password);
  const strengthLabel = getStrengthLabel(passwordStrength);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Ad zorunludur';
    if (!form.lastName.trim()) e.lastName = 'Soyad zorunludur';
    if (!form.email.trim()) e.email = 'E-posta zorunludur';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Geçerli bir e-posta girin';
    if (!form.password) e.password = 'Şifre zorunludur';
    else if (form.password.length < 8) e.password = 'Şifre en az 8 karakter olmalı';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Şifreler eşleşmiyor';
    if (!form.acceptTerms) e.acceptTerms = 'Kullanım koşullarını kabul etmelisiniz';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setError('');
    try {
      const result = await register({
        firstName: form.firstName, lastName: form.lastName,
        email: form.email, password: form.password
      });
      if (result?.success) {
        toast.success('🎉 Kayıt başarılı! Aramıza hoş geldiniz.');
        setTimeout(() => navigate('/login'), 800);
      } else {
        setError(result?.message || 'Kayıt başarısız.');
      }
    } catch (err) {
      setError('Sunucu hatası. Lütfen tekrar deneyin.');
    }
    setLoading(false);
  };

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: val });
    if (errors[field]) setErrors({ ...errors, [field]: '' });
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: theme.palette.mode === 'dark' 
        ? 'radial-gradient(circle at bottom right, #1e293b 0%, #0f172a 100%)'
        : 'radial-gradient(circle at bottom right, #f8fafc 0%, #e2e8f0 100%)',
      position: 'relative',
      overflow: 'hidden',
      py: 4
    }}>
      {/* Decorative Blobs */}
      <MotionBox
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 30, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        sx={{
          position: 'absolute', top: '10%', left: '5%',
          width: 400, height: 400, borderRadius: '50%',
          background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`,
          filter: 'blur(80px)', zIndex: 0
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <MotionGrid 
          container 
          spacing={0}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          sx={{ 
            borderRadius: 6, 
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
            bgcolor: 'background.paper',
            flexDirection: { xs: 'column-reverse', md: 'row' }
          }}
        >
          {/* Left Side - Form */}
          <Grid item xs={12} md={7} sx={{ p: { xs: 4, md: 8 } }}>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" fontWeight={800} gutterBottom>Hesap Oluştur</Typography>
              <Typography variant="body1" color="text.secondary">
                Zaten üye misiniz? {' '}
                <Link component={RouterLink} to="/login" sx={{ color: 'secondary.main', fontWeight: 700, textDecoration: 'none' }}>
                  Giriş Yapın
                </Link>
              </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Ad" value={form.firstName}
                    onChange={handleChange('firstName')} error={!!errors.firstName} helperText={errors.firstName}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: 'text.disabled' }} /></InputAdornment> }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Soyad" value={form.lastName}
                    onChange={handleChange('lastName')} error={!!errors.lastName} helperText={errors.lastName}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth label="E-posta" value={form.email}
                    onChange={handleChange('email')} error={!!errors.email} helperText={errors.email}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: 'text.disabled' }} /></InputAdornment> }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Şifre" type={showPassword ? 'text' : 'password'}
                    value={form.password} onChange={handleChange('password')}
                    error={!!errors.password} helperText={errors.password}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'text.disabled' }} /></InputAdornment>,
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Şifre Tekrar" type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword} onChange={handleChange('confirmPassword')}
                    error={!!errors.confirmPassword} helperText={errors.confirmPassword}
                  />
                </Grid>

                {form.password && (
                  <Grid item xs={12}>
                    <Box sx={{ mb: 2 }}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Typography variant="caption" fontWeight={700}>Şifre Gücü</Typography>
                        <Typography variant="caption" fontWeight={700} color={`${strengthLabel.color}.main`}>{strengthLabel.text}</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={passwordStrength} color={strengthLabel.color} sx={{ height: 6, borderRadius: 3 }} />
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <FormControlLabel
                    control={<Checkbox checked={form.acceptTerms} onChange={handleChange('acceptTerms')} color="secondary" />}
                    label={
                      <Typography variant="body2" color="text.secondary">
                        <Link sx={{ color: 'secondary.main', fontWeight: 600 }}>Kullanım Koşullarını</Link> ve <Link sx={{ color: 'secondary.main', fontWeight: 600 }}>Gizlilik Politikasını</Link> okudum, kabul ediyorum.
                      </Typography>
                    }
                  />
                  {errors.acceptTerms && <Typography variant="caption" color="error" sx={{ display: 'block', ml: 4 }}>{errors.acceptTerms}</Typography>}
                </Grid>

                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Button
                    fullWidth size="large" type="submit" variant="contained" disabled={loading}
                    endIcon={loading ? null : <ArrowForward />}
                    sx={{ 
                      py: 2, 
                      background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                      boxShadow: `0 8px 20px -6px ${alpha(theme.palette.secondary.main, 0.5)}`,
                    }}
                  >
                    {loading ? 'Hesap Oluşturuluyor...' : 'Hesap Oluştur'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Grid>

          {/* Right Side - Branding & Benefits */}
          <Grid item xs={12} md={5} sx={{ 
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
            p: 6, bgcolor: alpha(theme.palette.secondary.main, 0.05),
            borderLeft: { md: `1px solid ${theme.palette.divider}` }
          }}>
            <Stack spacing={4}>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: theme.palette.secondary.main, color: 'white' }}>
                    <Storefront />
                  </Box>
                  <Typography variant="h5" fontWeight={900}>LUKA<Box component="span" sx={{ color: 'secondary.main' }}>STORE</Box></Typography>
                </Stack>
                <Typography variant="h3" fontWeight={800} gutterBottom>Kazanmaya Başlayın!</Typography>
                <Typography variant="body1" color="text.secondary">
                  LukaStore ailesine katılarak size özel avantajlardan ve indirimlerden anında yararlanın.
                </Typography>
              </Box>

              <Stack spacing={3}>
                {benefits.map((benefit, i) => (
                  <MotionBox
                    key={i}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                  >
                    <Box sx={{ 
                      p: 1.5, borderRadius: '50%', 
                      bgcolor: 'white', color: 'secondary.main',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                    }}>
                      {benefit.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={800}>{benefit.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{benefit.text}</Typography>
                    </Box>
                  </MotionBox>
                ))}
              </Stack>

              <Box sx={{ 
                p: 3, borderRadius: 4, 
                bgcolor: theme.palette.primary.main, color: 'white',
                boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
              }}>
                <Typography variant="body2" sx={{ mb: 2, fontStyle: 'italic', opacity: 0.9 }}>
                  "Üye olduğum andan itibaren aldığım hizmet ve kazandığım puanlar gerçekten harika. Herkese tavsiye ederim!"
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: 'secondary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>MK</Box>
                  <Box>
                    <Typography variant="caption" fontWeight={700} display="block">Mert Kaya</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.6 }}>Premium Üye</Typography>
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </Grid>
        </MotionGrid>
      </Container>
    </Box>
  );
};

export default Register;
