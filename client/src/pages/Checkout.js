import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, Button, TextField, Stepper, Step, StepLabel,
  Radio, RadioGroup, Divider, Checkbox, FormControlLabel as FL, Alert,
  Avatar, useTheme, alpha, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  Chip
} from '@mui/material';
import {
  ArrowBack, ArrowForward, CheckCircle, Check,
  Add, Security, CreditCard, AccountBalance, LocalAtm
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';

const steps = ['Adres', 'Odeme', 'Onay'];

const PAYMENT_LABELS = {
  credit_card: 'Kredi Karti',
  bank_transfer: 'Havale/EFT',
  cash_on_delivery: 'Kapida Odeme',
  manual: 'Manuel Odeme'
};

const EMPTY_ADDRESS = {
  title: '',
  firstName: '',
  lastName: '',
  phone: '',
  city: '',
  district: '',
  address: '',
  postalCode: '',
  country: 'TR'
};

const PAYMENT_UI_META = {
  bank_transfer: { icon: <AccountBalance />, description: 'Siparisiniz olustuktan sonra banka bilgileri iletilir.' },
  cash_on_delivery: { icon: <LocalAtm />, description: 'Siparisiniz kapida odeme ile onaya dusurulur.' },
  credit_card: { icon: <CreditCard />, description: 'Kart ile odeme entegrasyonu aktif ise siparis kayda alinir.' }
};

const defaultPaymentOptions = [
  { code: 'bank_transfer', name: 'Havale/EFT', isActive: true, description: 'Siparisiniz olustuktan sonra banka bilgileri iletilir.' },
  { code: 'cash_on_delivery', name: 'Kapida Odeme', isActive: true, description: 'Siparisiniz kapida odeme ile onaya dusurulur.' },
  { code: 'credit_card', name: 'Kredi Karti', isActive: false, description: 'Yakin zamanda aktif olacak.' }
].map((method) => ({
  id: method.code,
  label: method.name,
  icon: PAYMENT_UI_META[method.code]?.icon || <CreditCard />,
  description: method.description,
  disabled: !method.isActive,
  isActive: Boolean(method.isActive),
  badge: method.isActive ? null : 'Pasif'
}));

const Checkout = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { user, isAuthenticated, addAddress } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [paymentOptions, setPaymentOptions] = useState(defaultPaymentOptions);
  const [paymentOptionsLoading, setPaymentOptionsLoading] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [addressErrors, setAddressErrors] = useState({});

  const addresses = useMemo(() => (
    Array.isArray(user?.addresses) ? user.addresses : []
  ), [user?.addresses]);

  useEffect(() => {
    if (addresses.length === 0) {
      setSelectedAddress('');
      return;
    }

    if (!selectedAddress || !addresses.some((item) => String(item._id) === String(selectedAddress))) {
      const defaultAddress = addresses.find((item) => item.isDefault) || addresses[0];
      setSelectedAddress(String(defaultAddress._id));
    }
  }, [addresses, selectedAddress]);

  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        setPaymentOptionsLoading(true);
        const res = await fetchWithTimeout('/api/payments/methods', {}, 4000);
        const data = await res.json().catch(() => ([]));
        if (!res.ok) throw new Error(data?.message || 'Odeme yontemleri alinamadi');
        const methods = Array.isArray(data) ? data : [];
        const nextOptions = (methods.length ? methods : defaultPaymentOptions).map((method) => {
          if (method.id && method.label) return method;
          const code = String(method?.code || '').trim();
          const meta = PAYMENT_UI_META[code] || {};
          const isActive = Boolean(method?.isActive);
          return {
            id: code,
            label: method?.name || PAYMENT_LABELS[code] || code,
            icon: meta.icon || <CreditCard />,
            description: method?.description || meta.description || 'Odeme yontemi',
            disabled: !isActive,
            isActive,
            badge: isActive ? null : 'Pasif'
          };
        });
        setPaymentOptions(nextOptions);
        setPaymentMethod((current) => {
          const currentActive = nextOptions.find((option) => option.id === current && option.isActive);
          if (currentActive) return current;
          return nextOptions.find((option) => option.isActive)?.id || nextOptions[0]?.id || 'bank_transfer';
        });
      } catch (error) {
        toast.warning(error?.message || 'Odeme yontemleri yuklenemedi, varsayilan secenekler gosterildi');
        setPaymentOptions(defaultPaymentOptions);
      } finally {
        setPaymentOptionsLoading(false);
      }
    };

    loadPaymentMethods();
  }, []);

  const getSelectedAddress = () => addresses.find((item) => String(item._id) === String(selectedAddress)) || null;
  const selectedPaymentOption = useMemo(
    () => paymentOptions.find((option) => option.id === paymentMethod) || null,
    [paymentMethod, paymentOptions]
  );

  const validateAddressForm = () => {
    const nextErrors = {};
    const requiredFields = {
      firstName: 'Ad zorunlu',
      lastName: 'Soyad zorunlu',
      phone: 'Telefon zorunlu',
      city: 'Il zorunlu',
      district: 'Ilce zorunlu',
      address: 'Adres zorunlu',
      postalCode: 'Posta kodu zorunlu'
    };

    Object.entries(requiredFields).forEach(([key, message]) => {
      if (!String(addressForm[key] || '').trim()) {
        nextErrors[key] = message;
      }
    });

    setAddressErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildOrderPayload = () => {
    const address = getSelectedAddress();
    if (!address) return null;

    return {
      items: items.map((item) => ({
        productId: item.product._id,
        product: item.product._id,
        quantity: item.quantity,
        variant: item.variant
      })),
      shippingAddress: {
        title: address.title || '',
        firstName: address.firstName,
        lastName: address.lastName,
        address: address.address,
        district: address.district,
        city: address.city,
        postalCode: address.postalCode,
        country: address.country || 'TR',
        phone: address.phone
      },
      billingAddress: {
        title: address.title || '',
        firstName: address.firstName,
        lastName: address.lastName,
        address: address.address,
        district: address.district,
        city: address.city,
        postalCode: address.postalCode,
        country: address.country || 'TR',
        phone: address.phone
      },
      paymentMethod,
      shippingMethod: 'standart',
      notes: ''
    };
  };

  const handleSaveAddress = async () => {
    if (!isAuthenticated) {
      toast.error('Adres eklemek icin giris yapmalisiniz');
      navigate('/login');
      return;
    }
    if (!validateAddressForm()) return;

    try {
      setSavingAddress(true);
      const payload = {
        ...addressForm,
        title: String(addressForm.title || '').trim() || `${addressForm.firstName} ${addressForm.lastName}`,
        isDefault: addresses.length === 0
      };
      const result = await addAddress(payload);
      if (!result.success) {
        throw new Error(result.error || 'Adres kaydedilemedi');
      }

      const newAddress = result.data?.address;
      const nextId = newAddress?._id || newAddress?.id;
      if (nextId) {
        setSelectedAddress(String(nextId));
      }
      setAddressDialogOpen(false);
      setAddressForm(EMPTY_ADDRESS);
      setAddressErrors({});
      toast.success(result.data?.message || 'Adres eklendi');
    } catch (error) {
      toast.error(error.message || 'Adres eklenemedi');
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast.error('Siparis vermek icin giris yapmalisiniz');
      navigate('/login');
      return;
    }
    if (items.length === 0) {
      toast.error('Sepetiniz bos');
      return;
    }
    if (!getSelectedAddress()) {
      toast.error('Siparis icin once bir adres secin');
      setActiveStep(0);
      return;
    }
    if (!paymentMethod) {
      toast.error('Lutfen bir odeme yontemi secin');
      setActiveStep(1);
      return;
    }

    setPlacingOrder(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_URL || '';
      const payload = buildOrderPayload();
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Siparis olusturulamadi');
      }

      setOrderNumber(data.order?.orderNumber || '');
      setOrderPlaced(true);
      clearCart();
      toast.success('Siparisiniz alindi');
    } catch (err) {
      toast.error(err.message || 'Siparis olusturulurken bir hata olustu');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleNext = () => {
    if (activeStep === 0) {
      if (!isAuthenticated) {
        toast.error('Siparis icin once giris yapmalisiniz');
        navigate('/login');
        return;
      }
      if (!selectedAddress) {
        toast.error('Lutfen bir adres secin veya yeni adres ekleyin');
        return;
      }
    }

    if (activeStep === 1) {
      if (!paymentMethod) {
        toast.error('Lutfen bir odeme yontemi secin');
        return;
      }
      if (!selectedPaymentOption?.isActive) {
        toast.error('Secilen odeme yontemi su anda aktif degil');
        return;
      }
      if (!agreeTerms) {
        toast.error('Kullanim kosullarini kabul etmelisiniz');
        return;
      }
    }

    if (activeStep === steps.length - 1) {
      handlePlaceOrder();
    } else {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };

  if (orderPlaced) {
    return (
      <Container maxWidth="sm" sx={{ py: 12 }}>
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 8, border: '1px solid', borderColor: 'divider' }}>
          <Avatar sx={{ width: 100, height: 100, bgcolor: theme.palette.success.main, mx: 'auto', mb: 4 }}>
            <CheckCircle sx={{ fontSize: 60 }} />
          </Avatar>
          <Typography variant="h3" fontWeight={900} gutterBottom>Siparisiniz Alindi</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Siparis numaraniz: <strong>{orderNumber}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Odeme yontemi: <strong>{PAYMENT_LABELS[paymentMethod] || selectedPaymentOption?.label || paymentMethod}</strong>. Kaydiniz olusturuldu ve Siparislerim ekraninda gorulebilir.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => navigate('/orders')}
              sx={{ borderRadius: '12px', px: 4, py: 1.5 }}
            >
              Siparislerim
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/')}
              sx={{ borderRadius: '12px', px: 4, py: 1.5 }}
            >
              Ana Sayfa
            </Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Typography variant="h4" fontWeight={800} sx={{ mb: 4 }}>Odeme Adimlari</Typography>

          <Stepper activeStep={activeStep} sx={{ mb: 6 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel sx={{ '& .MuiStepLabel-label': { fontWeight: 700 } }}>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Teslimat Adresi</Typography>
                {!isAuthenticated && (
                  <Alert severity="warning" sx={{ mb: 3 }}>
                    Siparis verebilmek ve adres kaydedebilmek icin once giris yapmalisiniz.
                  </Alert>
                )}
                <Paper sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                  {addresses.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="subtitle1" fontWeight={800} gutterBottom>Kayitli adres bulunmuyor</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Yeni Adres Ekle butonu ile siparis adresinizi olusturun.
                      </Typography>
                    </Box>
                  ) : (
                    <RadioGroup value={selectedAddress} onChange={(e) => setSelectedAddress(e.target.value)}>
                      {addresses.map((addr, idx) => (
                        <React.Fragment key={String(addr._id)}>
                          {idx > 0 && <Divider sx={{ my: 2 }} />}
                          <FL
                            value={String(addr._id)}
                            control={<Radio color="secondary" />}
                            label={(
                              <Box sx={{ ml: 1 }}>
                                <Typography variant="subtitle2" fontWeight={800}>
                                  {addr.title || `${addr.firstName} ${addr.lastName}`}
                                  {addr.isDefault && <Chip label="Varsayilan" size="small" color="secondary" sx={{ ml: 1 }} />}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {addr.address}, {addr.district} / {addr.city}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {addr.phone} {addr.postalCode ? `• ${addr.postalCode}` : ''}
                                </Typography>
                              </Box>
                            )}
                            sx={{ mb: 2, alignItems: 'flex-start' }}
                          />
                        </React.Fragment>
                      ))}
                    </RadioGroup>
                  )}
                </Paper>
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  sx={{ borderRadius: '10px' }}
                  onClick={() => setAddressDialogOpen(true)}
                >
                  Yeni Adres Ekle
                </Button>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Odeme Yontemi</Typography>
                <Grid container spacing={2} sx={{ mb: 4 }}>
                  {paymentOptions.map((method) => (
                    <Grid item xs={12} sm={6} key={method.id}>
                      <Paper
                        onClick={() => !method.disabled && setPaymentMethod(method.id)}
                        sx={{
                          p: 3,
                          textAlign: 'center',
                          border: '2px solid',
                          borderColor: paymentMethod === method.id ? theme.palette.secondary.main : 'divider',
                          bgcolor: paymentMethod === method.id ? alpha(theme.palette.secondary.main, 0.03) : 'white',
                          transition: 'all 0.2s',
                          borderRadius: 4,
                          cursor: method.disabled ? 'not-allowed' : 'pointer',
                          opacity: method.disabled ? 0.6 : 1
                        }}
                      >
                        <Box sx={{ color: paymentMethod === method.id ? theme.palette.secondary.main : 'text.secondary', mb: 1 }}>
                          {method.icon}
                        </Box>
                        <Typography variant="subtitle2" fontWeight={800}>
                          {method.label}
                          {method.badge && <Chip size="small" label={method.badge} sx={{ ml: 1 }} />}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {method.description}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>

                <Alert severity="info" sx={{ mb: 3 }}>
                  {paymentOptionsLoading
                    ? 'Odeme yontemleri yukleniyor.'
                    : 'Yalnizca aktif odeme yontemleri secilebilir. Pasif yontemler bilgilendirme amaclidir.'}
                </Alert>

                <Paper sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                    {paymentMethod === 'bank_transfer'
                      ? 'Havale/EFT Bilgilendirmesi'
                      : paymentMethod === 'cash_on_delivery'
                        ? 'Kapida Odeme Bilgilendirmesi'
                        : 'Kredi Karti Bilgilendirmesi'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {paymentMethod === 'bank_transfer'
                      ? 'Siparisiniz olustuktan sonra odeme bilgileri iletilir. Odeme onayi sonrasinda siparisiniz isleme alinir.'
                      : paymentMethod === 'cash_on_delivery'
                        ? 'Kapida odeme seceneginde siparisiniz kayda alinir ve teslimat asamasinda tahsilat yapilir.'
                        : 'Kart odemesi aktif ise siparisiniz odeme dogrulamasi ile birlikte isleme alinir.'}
                  </Typography>
                </Paper>

                <FL
                  control={<Checkbox color="secondary" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />}
                  label={<Typography variant="body2">Mesafeli satis sozlesmesini ve kullanim kosullarini kabul ediyorum.</Typography>}
                />
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Siparis Onayi</Typography>
                <Paper sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom>Siparisiniz hazir</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Lutfen secilen adres ve odeme yontemini kontrol edin. Siparisi tamamladiginizda kaydiniz olusturulur.
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, gap: 2 }}>
                    <Typography variant="body2">Teslimat Adresi:</Typography>
                    <Typography variant="body2" fontWeight={700} textAlign="right">
                      {getSelectedAddress()?.title || `${getSelectedAddress()?.firstName || ''} ${getSelectedAddress()?.lastName || ''}`.trim()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, gap: 2 }}>
                    <Typography variant="body2">Adres Detayi:</Typography>
                    <Typography variant="body2" fontWeight={700} textAlign="right">
                      {getSelectedAddress() ? `${getSelectedAddress().address}, ${getSelectedAddress().district} / ${getSelectedAddress().city}` : '-'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Typography variant="body2">Odeme Yontemi:</Typography>
                    <Typography variant="body2" fontWeight={700}>{PAYMENT_LABELS[paymentMethod] || selectedPaymentOption?.label || '-'}</Typography>
                  </Box>
                </Paper>
              </motion.div>
            )}
          </AnimatePresence>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              startIcon={<ArrowBack />}
              sx={{ fontWeight: 700 }}
            >
              Geri
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleNext}
              disabled={placingOrder}
              endIcon={activeStep === steps.length - 1 ? (placingOrder ? <CircularProgress size={20} color="inherit" /> : <Check />) : <ArrowForward />}
              sx={{ borderRadius: '12px', px: 4, py: 1.5, fontWeight: 800 }}
            >
              {activeStep === steps.length - 1 ? 'SIPARISI TAMAMLA' : 'DEVAM ET'}
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, borderRadius: 6, border: '1px solid', borderColor: 'divider', bgcolor: '#f8fafc', position: 'sticky', top: 100 }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Ozet</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              {items.map((item) => (
                <Box key={`${item.product._id}-${item.variant || 'default'}`} sx={{ display: 'flex', gap: 2 }}>
                  <Box
                    component="img"
                    src={item.product.images?.[0] || item.product.image || '/default-product.svg'}
                    sx={{ width: 50, height: 50, borderRadius: 2, objectFit: 'contain', bgcolor: 'white', p: 0.5 }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="caption" fontWeight={800} sx={{ display: 'block' }}>{item.product.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.quantity} Adet</Typography>
                  </Box>
                  <Typography variant="caption" fontWeight={800}>
                    ₺{((item.product.finalPrice || item.product.salePrice || item.product.price) * item.quantity).toLocaleString('tr-TR')}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Ara Toplam</Typography>
              <Typography variant="body2" fontWeight={700}>₺{subtotal.toLocaleString('tr-TR')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="body2" color="text.secondary">Kargo</Typography>
              <Typography variant="body2" fontWeight={700} color={shipping === 0 ? 'success.main' : 'inherit'}>
                {shipping === 0 ? 'Ucretsiz' : `₺${shipping.toLocaleString('tr-TR')}`}
              </Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6" fontWeight={800}>Toplam</Typography>
              <Typography variant="h6" fontWeight={900} color="primary">₺{total.toLocaleString('tr-TR')}</Typography>
            </Box>

            <Box sx={{ mt: 4, p: 2, borderRadius: 3, bgcolor: alpha(theme.palette.success.main, 0.05), display: 'flex', gap: 1.5 }}>
              <Security color="success" sx={{ fontSize: 20 }} />
              <Typography variant="caption" color="success.dark" fontWeight={600}>
                Siparis bilgileriniz korunur. Kredi karti tahsilati bu fazda aktif degildir.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={addressDialogOpen} onClose={() => setAddressDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Yeni Adres Ekle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Adres Basligi"
                value={addressForm.title}
                onChange={(e) => setAddressForm({ ...addressForm, title: e.target.value })}
                placeholder="Ev, Is, Depo"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Ad"
                value={addressForm.firstName}
                onChange={(e) => setAddressForm({ ...addressForm, firstName: e.target.value })}
                error={!!addressErrors.firstName}
                helperText={addressErrors.firstName}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Soyad"
                value={addressForm.lastName}
                onChange={(e) => setAddressForm({ ...addressForm, lastName: e.target.value })}
                error={!!addressErrors.lastName}
                helperText={addressErrors.lastName}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Telefon"
                value={addressForm.phone}
                onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                error={!!addressErrors.phone}
                helperText={addressErrors.phone}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Il"
                value={addressForm.city}
                onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                error={!!addressErrors.city}
                helperText={addressErrors.city}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Ilce"
                value={addressForm.district}
                onChange={(e) => setAddressForm({ ...addressForm, district: e.target.value })}
                error={!!addressErrors.district}
                helperText={addressErrors.district}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Adres"
                value={addressForm.address}
                onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                error={!!addressErrors.address}
                helperText={addressErrors.address}
                multiline
                minRows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Posta Kodu"
                value={addressForm.postalCode}
                onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                error={!!addressErrors.postalCode}
                helperText={addressErrors.postalCode}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddressDialogOpen(false)} disabled={savingAddress}>Iptal</Button>
          <Button variant="contained" onClick={handleSaveAddress} disabled={savingAddress}>
            {savingAddress ? 'Kaydediliyor...' : 'Adresi Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Checkout;
