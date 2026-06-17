import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Box, Paper, Button, TextField, Stepper, Step, StepLabel,
  Radio, RadioGroup, Divider, Checkbox, FormControlLabel as FL,
  Avatar, useTheme, alpha, CircularProgress
} from '@mui/material';
import {
  ArrowBack, ArrowForward, CheckCircle, Check,
  Add, Security, CreditCard,
  AccountBalance, PhoneAndroid, LocalAtm
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const steps = ['Adres', 'Ödeme', 'Onay'];

const PAYMENT_METHOD_MAP = {
  'credit-card': 'credit_card',
  'bank-transfer': 'bank_transfer',
  'mobile': 'mobile',
  'cod': 'cash_on_delivery'
};

const PAYMENT_LABELS = {
  'credit-card': 'Kredi Kartı',
  'bank-transfer': 'Havale/EFT',
  'mobile': 'Mobil Ödeme',
  'cod': 'Kapıda Ödeme'
};

const Checkout = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const addresses = useMemo(() => user?.addresses?.length ? user.addresses : [
    { _id: 'default-1', title: 'Ev Adresim (Varsayılan)', firstName: 'Misafir', lastName: 'Kullanıcı', address: 'Atatürk Mah. Teknoloji Cad. No:1', district: 'Ümraniye', city: 'İstanbul', postalCode: '34700', phone: '0555 555 55 55' },
    { _id: 'default-2', title: 'İş Adresim', firstName: 'Misafir', lastName: 'Kullanıcı', address: 'Levent Plaza Kat:12', district: 'Beşiktaş', city: 'İstanbul', postalCode: '34330', phone: '0555 555 55 55' }
  ], [user?.addresses]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      setSelectedAddress(addresses[0]._id);
    }
  }, [addresses, selectedAddress]);

  const getSelectedAddress = () => addresses.find(a => a._id === selectedAddress) || addresses[0];

  const buildOrderPayload = () => {
    const address = getSelectedAddress();
    return {
      items: items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        variant: item.variant
      })),
      shippingAddress: {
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
        firstName: address.firstName,
        lastName: address.lastName,
        address: address.address,
        district: address.district,
        city: address.city,
        postalCode: address.postalCode,
        country: address.country || 'TR',
        phone: address.phone
      },
      paymentMethod: PAYMENT_METHOD_MAP[paymentMethod],
      shippingMethod: 'standart',
      notes: ''
    };
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast.error('Sipariş vermek için giriş yapmalısınız');
      navigate('/login');
      return;
    }

    if (items.length === 0) {
      toast.error('Sepetiniz boş');
      return;
    }

    setPlacingOrder(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_URL || '';
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(buildOrderPayload())
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || 'Sipariş oluşturulamadı');
      }

      setOrderNumber(data.order?.orderNumber || '');
      setOrderPlaced(true);
      clearCart();
      toast.success('Siparişiniz alındı!');
    } catch (err) {
      toast.error(err.message || 'Sipariş oluşturulurken bir hata oluştu');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleNext = () => {
    if (activeStep === 0 && !selectedAddress) {
      toast.error('Lütfen bir adres seçin');
      return;
    }
    if (activeStep === 1 && !paymentMethod) {
      toast.error('Lütfen bir ödeme yöntemi seçin');
      return;
    }
    if (activeStep === 1 && !agreeTerms) {
      toast.error('Kullanım koşullarını kabul etmelisiniz');
      return;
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
          <Typography variant="h3" fontWeight={900} gutterBottom>Siparişiniz Alındı!</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Sipariş numaranız: <strong>{orderNumber}</strong>. Detaylar e-posta adresinize gönderildi.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button 
              variant="contained" color="secondary" 
              onClick={() => navigate('/orders')}
              sx={{ borderRadius: '12px', px: 4, py: 1.5 }}
            >
              Siparişlerim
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
          <Typography variant="h4" fontWeight={800} sx={{ mb: 4 }}>Ödeme Adımları</Typography>
          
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
                <Paper sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                  <RadioGroup value={selectedAddress} onChange={(e) => setSelectedAddress(e.target.value)}>
                    {addresses.map((addr, idx) => (
                      <React.Fragment key={addr._id}>
                        {idx > 0 && <Divider sx={{ my: 2 }} />}
                        <FL 
                          value={addr._id} 
                          control={<Radio color="secondary" />} 
                          label={
                            <Box sx={{ ml: 1 }}>
                              <Typography variant="subtitle2" fontWeight={800}>{addr.title || `${addr.firstName} ${addr.lastName}`}</Typography>
                              <Typography variant="body2" color="text.secondary">{addr.address}, {addr.district} / {addr.city}</Typography>
                            </Box>
                          }
                          sx={{ mb: 2, alignItems: 'flex-start' }}
                        />
                      </React.Fragment>
                    ))}
                  </RadioGroup>
                </Paper>
                <Button variant="outlined" startIcon={<Add />} sx={{ borderRadius: '10px' }}>Yeni Adres Ekle</Button>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Ödeme Yöntemi</Typography>
                <Grid container spacing={2} sx={{ mb: 4 }}>
                  {[
                    { id: 'credit-card', label: 'Kredi Kartı', icon: <CreditCard /> },
                    { id: 'bank-transfer', label: 'Havale/EFT', icon: <AccountBalance /> },
                    { id: 'mobile', label: 'Mobil Ödeme', icon: <PhoneAndroid /> },
                    { id: 'cod', label: 'Kapıda Ödeme', icon: <LocalAtm /> }
                  ].map((method) => (
                    <Grid item xs={6} key={method.id}>
                      <Paper 
                        onClick={() => setPaymentMethod(method.id)}
                        sx={{ 
                          p: 3, cursor: 'pointer', textAlign: 'center',
                          border: '2px solid',
                          borderColor: paymentMethod === method.id ? theme.palette.secondary.main : 'divider',
                          bgcolor: paymentMethod === method.id ? alpha(theme.palette.secondary.main, 0.03) : 'white',
                          transition: 'all 0.2s',
                          borderRadius: 4
                        }}
                      >
                        <Box sx={{ color: paymentMethod === method.id ? theme.palette.secondary.main : 'text.secondary', mb: 1 }}>
                          {method.icon}
                        </Box>
                        <Typography variant="subtitle2" fontWeight={800}>{method.label}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>

                {paymentMethod === 'credit-card' && (
                  <Paper sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField fullWidth label="Kart Üzerindeki İsim" size="small" />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField fullWidth label="Kart Numarası" size="small" />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField fullWidth label="AA/YY" size="small" />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField fullWidth label="CVV" size="small" />
                      </Grid>
                    </Grid>
                  </Paper>
                )}

                <FL 
                  control={<Checkbox color="secondary" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />} 
                  label={<Typography variant="body2">Mesafeli satış sözleşmesini ve kullanım koşullarını kabul ediyorum.</Typography>} 
                />
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Sipariş Onayı</Typography>
                <Paper sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom>Siparişiniz neredeyse hazır!</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Lütfen tüm bilgilerin doğruluğunu kontrol edin. "Siparişi Tamamla" butonuna bastığınızda ödeme işleminiz gerçekleşecektir.
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Teslimat Adresi:</Typography>
                    <Typography variant="body2" fontWeight={700}>{getSelectedAddress().title || `${getSelectedAddress().firstName} ${getSelectedAddress().lastName}`}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Ödeme Yöntemi:</Typography>
                    <Typography variant="body2" fontWeight={700}>{PAYMENT_LABELS[paymentMethod]}</Typography>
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
              {activeStep === steps.length - 1 ? 'SİPARİŞİ TAMAMLA' : 'DEVAM ET'}
            </Button>
          </Box>
        </Grid>

        {/* Sidebar Summary */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, borderRadius: 6, border: '1px solid', borderColor: 'divider', bgcolor: '#f8fafc', position: 'sticky', top: 100 }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Özet</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              {items.map((item) => (
                <Box key={`${item.product._id}-${item.variant || 'default'}`} sx={{ display: 'flex', gap: 2 }}>
                  <Box component="img" src={item.product.images?.[0]} sx={{ width: 50, height: 50, borderRadius: 2, objectFit: 'contain', bgcolor: 'white', p: 0.5 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="caption" fontWeight={800} sx={{ display: 'block' }}>{item.product.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.quantity} Adet</Typography>
                  </Box>
                  <Typography variant="caption" fontWeight={800}>₺{((item.product.finalPrice || item.product.salePrice || item.product.price) * item.quantity).toLocaleString('tr-TR')}</Typography>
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
                {shipping === 0 ? 'Ücretsiz' : `₺${shipping.toLocaleString('tr-TR')}`}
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
                Ödemeniz 256-bit SSL sertifikası ile korunmaktadır.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Checkout;
