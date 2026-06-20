import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import { NavigateNext, ReceiptLong, LocalShipping, Verified } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { useAuth } from '../contexts/AuthContext';

const statusMap = {
  pending: { label: 'Beklemede', color: 'warning' },
  confirmed: { label: 'Onaylandi', color: 'info' },
  preparing: { label: 'Hazirlaniyor', color: 'info' },
  processing: { label: 'Isleniyor', color: 'info' },
  shipped: { label: 'Kargoda', color: 'primary' },
  delivered: { label: 'Teslim Edildi', color: 'success' },
  cancelled: { label: 'Iptal Edildi', color: 'error' },
  returned: { label: 'Iade Edildi', color: 'secondary' }
};

const paymentStatusMap = {
  pending: { label: 'Odeme Bekliyor', color: 'warning' },
  paid: { label: 'Odendi', color: 'success' },
  failed: { label: 'Basarisiz', color: 'error' },
  refunded: { label: 'Iade Edildi', color: 'secondary' }
};

const Orders = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setLoading(false);
      setError('Siparislerinizi goruntulemek icin giris yapmalisiniz');
      return;
    }
    const controller = new AbortController();

    const loadOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetchWithTimeout('/api/orders', { signal: controller.signal }, 5000);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Siparisler alinamadi');
        setOrders(Array.isArray(data?.orders) ? data.orders : []);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setError(err?.message || 'Siparisler alinamadi');
        }
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
    return () => controller.abort();
  }, [authLoading, isAuthenticated]);

  const summary = useMemo(() => {
    return orders.reduce((acc, order) => {
      acc.total += Number(order?.grandTotal || order?.total || 0);
      acc.count += 1;
      if ((order?.orderStatus || order?.status) === 'shipped') acc.shipped += 1;
      if ((order?.orderStatus || order?.status) === 'delivered') acc.delivered += 1;
      return acc;
    }, { total: 0, count: 0, shipped: 0, delivered: 0 });
  }, [orders]);

  const handleCancel = async (orderId) => {
    try {
      const res = await fetchWithTimeout(`/api/orders/${orderId}/cancel`, { method: 'POST' }, 5000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Siparis iptal edilemedi');
      setOrders((prev) => prev.map((item) => (item._id === orderId ? data.order : item)));
      toast.success(data?.message || 'Siparis iptal edildi');
    } catch (err) {
      toast.error(err?.message || 'Siparis iptal edilemedi');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Box sx={{ mb: 4 }}>
        <Button onClick={() => navigate('/')} sx={{ px: 0, mb: 1 }}>
          Ana Sayfa
        </Button>
        <Typography variant="h3" fontWeight={900}>Siparislerim</Typography>
        <Typography color="text.secondary">
          Oto yedek parca siparislerinizin durumunu, kargo surecini ve urun detaylarini buradan takip edin.
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography color="text.secondary" variant="body2">Toplam Siparis</Typography>
            <Typography variant="h4" fontWeight={900}>{summary.count}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography color="text.secondary" variant="body2">Kargoda / Teslim</Typography>
            <Typography variant="h4" fontWeight={900}>{summary.shipped + summary.delivered}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography color="text.secondary" variant="body2">Toplam Tutar</Typography>
            <Typography variant="h4" fontWeight={900}>₺{summary.total.toLocaleString('tr-TR')}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {loading && <LinearProgress color="secondary" sx={{ height: 4, borderRadius: 4 }} />}
      {!loading && error && (
        <Paper sx={{ p: 3, borderRadius: 4, mb: 3 }}>
          <Alert severity="error">{error}</Alert>
          {!isAuthenticated && (
            <Box sx={{ display: 'flex', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
              <Button variant="contained" onClick={() => navigate('/login')}>Giris Yap</Button>
              <Button variant="outlined" onClick={() => navigate('/products')}>Kataloga Git</Button>
            </Box>
          )}
        </Paper>
      )}

      {!loading && !error && orders.length === 0 && (
        <Paper sx={{ p: 6, borderRadius: 4, textAlign: 'center' }}>
          <ReceiptLong sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h5" fontWeight={800} gutterBottom>Henuz siparisiniz yok</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Fren, filtre, yag ve aydinlatma urunlerini inceleyerek ilk siparisinizi olusturabilirsiniz.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/products')}>Kataloga Git</Button>
        </Paper>
      )}

      <Stack spacing={3}>
        {orders.map((order) => {
          const orderStatus = statusMap[order?.orderStatus || order?.status] || statusMap.pending;
          const paymentStatus = paymentStatusMap[order?.paymentStatus] || paymentStatusMap.pending;
          const canCancel = ['pending', 'confirmed', 'preparing', 'processing'].includes(order?.orderStatus || order?.status);

          return (
            <Paper key={order._id} sx={{ p: 3, borderRadius: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    {order.orderNumber || order._id}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {order.createdAt ? new Date(order.createdAt).toLocaleString('tr-TR') : '-'}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip color={orderStatus.color} label={orderStatus.label} />
                  <Chip color={paymentStatus.color} variant="outlined" label={paymentStatus.label} />
                </Stack>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Stack spacing={2}>
                    {(order.items || []).map((item, index) => (
                      <Box key={`${order._id}_${index}`} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Box
                          component="img"
                          src={item.image || '/default-product.svg'}
                          sx={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 2, bgcolor: '#f8fafc', p: 1 }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography fontWeight={800}>{item.name || 'Urun'}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            SKU: {item.sku || '-'} {item.oemCode ? `• OEM: ${item.oemCode}` : ''}
                          </Typography>
                        </Box>
                        <Typography fontWeight={700}>
                          {item.quantity} x ₺{Number(item.unitPrice || item.price || 0).toLocaleString('tr-TR')}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                    <Stack spacing={1.5}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography color="text.secondary">Toplam</Typography>
                        <Typography fontWeight={800}>₺{Number(order.grandTotal || order.total || 0).toLocaleString('tr-TR')}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography color="text.secondary">Odeme</Typography>
                        <Typography fontWeight={700}>{order.paymentMethod || '-'}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocalShipping fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          {order.cargoCompany || 'Kargo bilgisi hazirlaniyor'}
                          {order.trackingNumber ? ` • ${order.trackingNumber}` : ''}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Verified fontSize="small" color="success" />
                        <Typography variant="body2" color="text.secondary">
                          {order.shippingAddress?.city || order.shippingAddress?.address || 'Teslimat bilgisi kayitli'}
                        </Typography>
                      </Box>
                      <Divider />
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {canCancel && (
                          <Button color="error" variant="outlined" onClick={() => handleCancel(order._id)}>
                            Siparisi Iptal Et
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          onClick={() => navigate(`/order-tracking?order=${encodeURIComponent(order.orderNumber || '')}`)}
                        >
                          Takip Et
                        </Button>
                        <Button variant="text" endIcon={<NavigateNext />} onClick={() => navigate('/products')}>
                          Yeniden Siparis Ver
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </Paper>
          );
        })}
      </Stack>
    </Container>
  );
};

export default Orders;
