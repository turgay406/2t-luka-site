import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Container, Typography, Box, Paper, TextField, Button, Stepper, Step, StepLabel,
  Chip, Alert, Divider, CircularProgress
} from '@mui/material';
import {
  LocalShipping, CheckCircle, Inventory, Search, Receipt
} from '@mui/icons-material';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { useAuth } from '../contexts/AuthContext';

const statusConfig = {
  pending: { label: 'Beklemede', color: 'default', icon: <Receipt /> },
  confirmed: { label: 'Onaylandi', color: 'info', icon: <Receipt /> },
  processing: { label: 'Hazırlanıyor', color: 'warning', icon: <Inventory /> },
  preparing: { label: 'Hazırlanıyor', color: 'warning', icon: <Inventory /> },
  shipped: { label: 'Kargoda', color: 'info', icon: <LocalShipping /> },
  delivered: { label: 'Teslim Edildi', color: 'success', icon: <CheckCircle /> },
  cancelled: { label: 'Iptal Edildi', color: 'error', icon: <Receipt /> },
};

const OrderTracking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orderNo, setOrderNo] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const findOrderByNumber = useCallback(async (rawOrderNo) => {
    const normalizedOrderNo = String(rawOrderNo || '').trim().toUpperCase();
    if (!normalizedOrderNo) {
      setOrder(null);
      setSearched(false);
      setError('');
      return;
    }

    if (!isAuthenticated) {
      setOrder(null);
      setSearched(true);
      setError('Siparis takibi icin once giris yapmalisiniz.');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await fetchWithTimeout('/api/orders?limit=100', {}, 5000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || 'Siparisler alinamadi');
      }

      const orders = Array.isArray(data?.orders) ? data.orders : [];
      const found = orders.find((item) => String(item?.orderNumber || '').trim().toUpperCase() === normalizedOrderNo);
      if (!found) {
        setOrder(null);
        setError('Siparis bulunamadi. Lutfen siparis numaranizi kontrol edin.');
        return;
      }

      setOrder(found);
    } catch (err) {
      setOrder(null);
      setError(err?.message || 'Siparis bilgisi alinamadi');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authLoading) return;
    const initialOrderNo = searchParams.get('order');
    if (initialOrderNo) {
      findOrderByNumber(initialOrderNo);
    }
  }, [authLoading, findOrderByNumber, searchParams]);

  const handleSearch = async (e) => {
    e.preventDefault();
    await findOrderByNumber(orderNo);
  };

  const trackingSteps = useMemo(() => {
    if (!order) return [];

    const orderStatus = String(order?.orderStatus || order?.status || 'pending').toLowerCase();
    const shippingStatus = String(order?.shippingStatus || '').toLowerCase();
    const createdAt = order?.createdAt ? new Date(order.createdAt).toLocaleString('tr-TR') : '-';
    const updatedAt = order?.updatedAt ? new Date(order.updatedAt).toLocaleString('tr-TR') : createdAt;
    const shippedDone = ['shipped', 'delivered'].includes(orderStatus) || ['shipped', 'delivered'].includes(shippingStatus);
    const deliveredDone = orderStatus === 'delivered' || shippingStatus === 'delivered';
    const preparingDone = ['confirmed', 'preparing', 'processing', 'shipped', 'delivered'].includes(orderStatus)
      || ['preparing', 'shipped', 'delivered'].includes(shippingStatus);

    return [
      { label: 'Siparis Alindi', date: createdAt, done: true },
      { label: 'Hazirlaniyor', date: preparingDone ? updatedAt : '-', done: preparingDone },
      { label: 'Kargoya Verildi', date: shippedDone ? updatedAt : '-', done: shippedDone },
      { label: 'Teslim Edildi', date: deliveredDone ? updatedAt : '-', done: deliveredDone }
    ];
  }, [order]);

  const activeStep = trackingSteps.findIndex((step) => !step.done);
  const formattedAddress = useMemo(() => {
    if (!order?.shippingAddress) return '-';
    const address = order.shippingAddress;
    return [
      address.address,
      [address.district, address.city].filter(Boolean).join(' / '),
      address.postalCode
    ].filter(Boolean).join(', ');
  }, [order]);

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>Siparis Takibi</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Siparis numaranizi girerek kendi hesabinizdaki siparislerin durumunu takip edebilirsiniz.
      </Typography>

      <Paper component="form" onSubmit={handleSearch} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
          <TextField
            fullWidth size="medium"
            label="Siparis Numarasi"
            placeholder="Örn: ORD-782341"
            value={orderNo}
            onChange={(e) => setOrderNo(e.target.value)}
            InputProps={{ startAdornment: <Receipt sx={{ color: 'action.active', mr: 1 }} /> }}
          />
          <Button
            variant="contained"
            type="submit"
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Search />}
            size="large"
            disabled={loading || authLoading}
            sx={{ minWidth: 140, py: 1.5, borderRadius: 2, whiteSpace: 'nowrap' }}
          >
            Sorgula
          </Button>
        </Box>
      </Paper>

      {!authLoading && !isAuthenticated && (
        <Alert
          severity="info"
          sx={{ mb: 3, borderRadius: 2 }}
          action={<Button color="inherit" size="small" onClick={() => navigate('/login')}>Giris Yap</Button>}
        >
          Bu sayfa yalnizca kendi siparislerinizi gosterdigi icin giris yapmaniz gerekir.
        </Alert>
      )}

      {error && searched && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>
      )}

      {order && (
        <Paper sx={{ p: { xs: 2, md: 4 }, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="h6" fontWeight={800}>Siparis: {order.orderNumber || order._id}</Typography>
              <Typography variant="body2" color="text.secondary">
                Siparis Tarihi: {order.createdAt ? new Date(order.createdAt).toLocaleString('tr-TR') : '-'}
              </Typography>
            </Box>
            <Chip
              label={statusConfig[order.orderStatus || order.status]?.label || order.orderStatus || order.status}
              color={statusConfig[order.orderStatus || order.status]?.color || 'default'}
              icon={statusConfig[order.orderStatus || order.status]?.icon}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" fontWeight={700} gutterBottom sx={{ mb: 2 }}>Kargo Durumu</Typography>
          <Stepper activeStep={activeStep === -1 ? trackingSteps.length : activeStep} orientation="vertical" sx={{ mb: 3 }}>
            {trackingSteps.map((step) => (
              <Step key={step.label} completed={step.done}>
                <StepLabel
                  StepProps={{ completed: step.done }}
                  sx={{ '& .MuiStepIcon-root.Mui-completed': { color: 'success.main' } }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <Typography variant="body1" fontWeight={step.done ? 700 : 400}>{step.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{step.date}</Typography>
                  </Box>
                </StepLabel>
              </Step>
            ))}
          </Stepper>

          {(order.trackingNumber || order.cargoCompany) && (
            <Alert severity="info" icon={<LocalShipping />} sx={{ mb: 3, borderRadius: 2 }}>
              <Typography variant="body2">
                <strong>{order.cargoCompany || 'Kargo bilgisi hazirlaniyor'}</strong>
                {order.trackingNumber ? <> {' '}• Takip No: <strong>{order.trackingNumber}</strong></> : null}
              </Typography>
            </Alert>
          )}

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" fontWeight={700} gutterBottom>Siparis Detaylari</Typography>
          <Box sx={{ mb: 2 }}>
            {(order.items || []).map((item, i) => (
              <Box key={`${item.productId || item.name}_${i}`} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: i < order.items.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                <Typography variant="body2">{item.name} x{item.quantity}</Typography>
                <Typography variant="body2" fontWeight={700}>₺{Number(item.totalPrice || item.price || 0).toLocaleString('tr-TR')}</Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
            <Typography variant="subtitle2" fontWeight={700}>Toplam</Typography>
            <Typography variant="h6" fontWeight={800} color="primary">₺{Number(order.grandTotal || order.total || 0).toLocaleString('tr-TR')}</Typography>
          </Box>

          <Divider sx={{ my: 2 }} />
          <Box>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>Teslimat Adresi</Typography>
            <Typography variant="body2" color="text.secondary">{formattedAddress}</Typography>
          </Box>
        </Paper>
      )}
    </Container>
  );
};

export default OrderTracking;
