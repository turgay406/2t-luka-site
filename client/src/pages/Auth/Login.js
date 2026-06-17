import React, { useEffect, useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container, Typography, TextField, Button, Box, Alert,
  InputAdornment, IconButton, Divider, Checkbox, FormControlLabel, Link,
  Dialog, DialogTitle, DialogContent, DialogActions, Grid, Stack,
  useTheme, alpha
} from '@mui/material';
import {
  Visibility, VisibilityOff, Email, Lock, LocalShipping, SupportAgent,
  StarRate, Google, Apple, Bolt, Shield,
  ArrowForward, Storefront
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const benefits = [
  { icon: <LocalShipping />, title: 'Hızlı Teslimat', text: 'Tüm siparişlerde jet hızında kargo' },
  { icon: <Shield />, title: 'Güvenli Ödeme', text: '256-bit SSL ile %100 koruma' },
  { icon: <SupportAgent />, title: 'Canlı Destek', text: '7/24 uzman ekipten anında çözüm' },
  { icon: <StarRate />, title: 'Premium Üyelik', text: 'Size özel indirimler ve puanlar' }
];

const MotionBox = motion(Box);
const MotionGrid = motion(Grid);

// #region debug-point A:login-helper
const __loginDbg = () => Promise.resolve();
// #endregion

const Login = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    // #region debug-point B:login-state
    __loginDbg('B', 'Login state changed', {
      loading,
      hasError: !!error,
      error,
      email: form.email,
      hasPassword: !!form.password
    });
    // #endregion
  }, [loading, error, form.email, form.password]);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'E-posta zorunludur';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Geçerli bir e-posta girin';
    if (!form.password) e.password = 'Şifre zorunludur';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // #region debug-point A:submit-start
    __loginDbg('A', 'handleSubmit start', { email: form.email, hasPassword: !!form.password });
    // #endregion
    if (!validate()) {
      // #region debug-point A:submit-validation-failed
      __loginDbg('A', 'handleSubmit validation failed');
      // #endregion
      return;
    }
    setLoading(true);
    setError('');
    try {
      // #region debug-point A:submit-before-login
      __loginDbg('A', 'before await login', { email: form.email });
      // #endregion
      const result = await login(form.email, form.password);
      // #region debug-point A:submit-after-login
      __loginDbg('A', 'after await login', {
        success: !!result?.success,
        role: result?.data?.user?.role || null,
        hasError: !!result?.error
      });
      // #endregion
      if (result?.success) {
        toast.success('🎉 Hoş geldiniz! Giriş başarılı.');
        const nextPath = result?.data?.user?.role === 'admin' ? '/admin' : '/';
        // #region debug-point C:submit-before-navigate
        __loginDbg('C', 'before navigate', { nextPath, role: result?.data?.user?.role || null });
        // #endregion
        setTimeout(() => navigate(nextPath), 500);
      } else {
        setError(result?.error || 'Giriş başarısız. Bilgilerinizi kontrol edin.');
      }
    } catch (err) {
      // #region debug-point A:submit-catch
      __loginDbg('A', 'handleSubmit catch', { message: err?.message || String(err) });
      // #endregion
      setError('Sunucu hatası. Lütfen tekrar deneyin.');
    }
    // #region debug-point B:submit-finally
    __loginDbg('B', 'handleSubmit finished, clearing loading');
    // #endregion
    setLoading(false);
  };

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: '' });
  };

  const quickLogin = (email, password) => {
    setForm({ email, password, remember: false });
    setTimeout(() => {
      const formElement = document.getElementById('login-form');
      if (formElement) formElement.requestSubmit();
    }, 100);
  };

  const openDirectAdminLogin = () => {
    window.location.assign('/dev-login/admin');
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: theme.palette.mode === 'dark'
        ? 'radial-gradient(circle at top left, #1e293b 0%, #0f172a 100%)'
        : 'radial-gradient(circle at top left, #f8fafc 0%, #e2e8f0 100%)',
      position: 'relative',
      overflow: 'hidden',
      py: 4
    }}>
      {/* Background Decorative Elements */}
      <MotionBox
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        sx={{
          position: 'absolute', top: '-10%', right: '-5%',
          width: 500, height: 500, borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
          filter: 'blur(80px)', zIndex: 0
        }}
      />
      <MotionBox
        animate={{
          scale: [1, 1.3, 1],
          rotate: [0, -90, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        sx={{
          position: 'absolute', bottom: '-10%', left: '-5%',
          width: 600, height: 600, borderRadius: '60% 40% 30% 70% / 50% 40% 30% 60%',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(59, 130, 246, 0.05) 100%)',
          filter: 'blur(100px)', zIndex: 0
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <MotionGrid
          container
          spacing={0}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          sx={{
            borderRadius: 6,
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
            bgcolor: 'background.paper',
            minHeight: { md: 650 }
          }}
        >
          {/* Left Side - Visual & Info */}
          <Grid item xs={12} md={6} sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            p: 8,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            color: 'white',
            position: 'relative'
          }}>
            <MotionBox
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 4 }}>
                <Box sx={{
                  p: 1, borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Storefront sx={{ fontSize: 32, color: theme.palette.secondary.light }} />
                </Box>
                <Typography variant="h4" fontWeight={900} letterSpacing="-0.02em">
                  LUKA<Box component="span" sx={{ color: theme.palette.secondary.light }}>STORE</Box>
                </Typography>
              </Stack>

              <Typography variant="h2" fontWeight={800} gutterBottom sx={{ fontSize: '3rem' }}>
                Tekrar <br />
                <Box component="span" sx={{ color: theme.palette.secondary.light }}>Hoş Geldiniz!</Box>
              </Typography>

              <Typography variant="body1" sx={{ opacity: 0.7, mb: 6, fontSize: '1.1rem', maxWidth: 400 }}>
                En yeni trendler ve size özel fırsatlarla dolu dünyamıza giriş yapın. Alışverişin keyfini çıkarın.
              </Typography>

              <Stack spacing={4}>
                {benefits.map((benefit, index) => (
                  <MotionBox
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}
                  >
                    <Box sx={{
                      p: 1.5, borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.08)',
                      color: theme.palette.secondary.light
                    }}>
                      {benefit.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>{benefit.title}</Typography>
                      <Typography variant="body2" sx={{ opacity: 0.6 }}>{benefit.text}</Typography>
                    </Box>
                  </MotionBox>
                ))}
              </Stack>
            </MotionBox>
          </Grid>

          {/* Right Side - Form */}
          <Grid item xs={12} md={6} sx={{ p: { xs: 4, md: 8 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <MotionBox
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Box sx={{ mb: 6 }}>
                <Typography variant="h4" fontWeight={800} gutterBottom>Giriş Yap</Typography>
                <Typography variant="body1" color="text.secondary">
                  Henüz hesabınız yok mu? {' '}
                  <Link component={RouterLink} to="/register" sx={{ color: 'secondary.main', fontWeight: 700, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                    Hemen üye olun
                  </Link>
                </Typography>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>
              )}

              <form id="login-form" onSubmit={handleSubmit}>
                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    label="E-posta Adresi"
                    autoComplete="username"
                    variant="outlined"
                    value={form.email}
                    onChange={handleChange('email')}
                    error={!!errors.email}
                    helperText={errors.email}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email sx={{ color: 'text.disabled' }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Box>
                    <TextField
                      fullWidth
                      label="Şifre"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      variant="outlined"
                      value={form.password}
                      onChange={handleChange('password')}
                      error={!!errors.password}
                      helperText={errors.password}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock sx={{ color: 'text.disabled' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                      <Link
                        component="button"
                        type="button"
                        variant="body2"
                        onClick={() => setForgotOpen(true)}
                        sx={{ color: 'text.secondary', fontWeight: 600, textDecoration: 'none' }}
                      >
                        Şifremi Unuttum
                      </Link>
                    </Box>
                  </Box>

                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={form.remember}
                        onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                        color="secondary"
                      />
                    }
                    label={<Typography variant="body2" color="text.secondary">Beni hatırla</Typography>}
                  />

                  <Button
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    endIcon={loading ? null : <ArrowForward />}
                    sx={{
                      py: 2,
                      fontSize: '1rem',
                      background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                      boxShadow: `0 8px 20px -6px ${alpha(theme.palette.secondary.main, 0.5)}`,
                      '&:hover': {
                        boxShadow: `0 12px 25px -8px ${alpha(theme.palette.secondary.main, 0.6)}`,
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                  </Button>
                </Stack>
              </form>

              <Divider sx={{ my: 4 }}>
                <Typography variant="body2" color="text.disabled">veya şununla devam et</Typography>
              </Divider>

              <Stack direction="row" spacing={2}>
                <Button fullWidth variant="outlined" sx={{ py: 1.5, borderColor: 'divider', color: 'text.primary' }}>
                  <Google sx={{ mr: 1, color: '#EA4335' }} /> Google
                </Button>
                <Button fullWidth variant="outlined" sx={{ py: 1.5, borderColor: 'divider', color: 'text.primary' }}>
                  <Apple sx={{ mr: 1, color: 'text.primary' }} /> Apple
                </Button>
              </Stack>

              {/* Demo Section */}
              <Box sx={{ mt: 6, p: 3, borderRadius: 4, bgcolor: alpha(theme.palette.secondary.main, 0.04), border: `1px dashed ${alpha(theme.palette.secondary.main, 0.2)}` }}>
                <Typography variant="subtitle2" fontWeight={800} color="secondary.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Bolt sx={{ fontSize: 18 }} /> Hızlı Demo Girişi
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    size="small"
                    fullWidth
                    onClick={openDirectAdminLogin}
                    sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main', fontWeight: 700, '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) } }}
                  >
                    Admin
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    fullWidth
                    onClick={() => quickLogin('dev.user.be2f65938b@local.test', 'U!9eec20aa26c74f0e89b172a55c97a3d28y')}
                    sx={{ bgcolor: alpha(theme.palette.secondary.main, 0.1), color: 'secondary.main', fontWeight: 700, '&:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.2) } }}
                  >
                    Kullanıcı
                  </Button>
                </Stack>
              </Box>
            </MotionBox>
          </Grid>
        </MotionGrid>
      </Container>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} PaperProps={{ sx: { borderRadius: 4, p: 2, maxWidth: 400 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Şifre Sıfırlama</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            E-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim.
          </Typography>
          <TextField
            fullWidth
            label="E-posta"
            variant="outlined"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setForgotOpen(false)} color="inherit">İptal</Button>
          <Button
            variant="contained"
            onClick={() => {
              toast.success('Şifre sıfırlama bağlantısı gönderildi!');
              setForgotOpen(false);
            }}
            sx={{ borderRadius: 2 }}
          >
            Gönder
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Login;
