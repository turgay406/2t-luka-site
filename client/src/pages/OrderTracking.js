import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Container, Typography, Box, Paper, TextField, Button, Stepper, Step, StepLabel,
  Chip, Alert, Divider
} from '@mui/material';
import {
  LocalShipping, CheckCircle, Inventory, Search, Receipt
} from '@mui/icons-material';

const demoOrders = {
  'ORD-782341': {
    orderNo: 'ORD-782341',
    date: '05 Haziran 2025',
    total: 54999,
    status: 'shipped',
    items: [{ name: 'iPhone 15 Pro Max', qty: 1, price: 54999 }],
    address: 'Atatürk Mah. Cumhuriyet Cad. No:42 D:3 Kadıköy/İstanbul',
    tracking: [
      { label: 'Sipariş Alındı', date: '05 Haz 2025 14:30', done: true },
      { label: 'Hazırlanıyor', date: '05 Haz 2025 16:45', done: true },
      { label: 'Kargoya Verildi', date: '06 Haz 2025 09:20', done: true },
      { label: 'Teslim Edildi', date: '-', done: false },
    ],
    cargoNo: 'YT8451236789',
    cargoCompany: 'Yurtiçi Kargo',
  },
  'ORD-451892': {
    orderNo: 'ORD-451892',
    date: '01 Haziran 2025',
    total: 4999,
    status: 'delivered',
    items: [{ name: 'Nike Air Max 270', qty: 1, price: 3499 }, { name: 'H&M Gömlek', qty: 2, price: 699 }],
    address: 'Yıldız Mah. Barış Sok. No:8 Beşiktaş/İstanbul',
    tracking: [
      { label: 'Sipariş Alındı', date: '01 Haz 2025 10:15', done: true },
      { label: 'Hazırlanıyor', date: '01 Haz 2025 12:00', done: true },
      { label: 'Kargoya Verildi', date: '02 Haz 2025 08:30', done: true },
      { label: 'Teslim Edildi', date: '03 Haz 2025 15:10', done: true },
    ],
    cargoNo: 'AR9234561234',
    cargoCompany: 'Aras Kargo',
  }
};

const statusConfig = {
  pending: { label: 'Beklemede', color: 'default', icon: <Receipt /> },
  processing: { label: 'Hazırlanıyor', color: 'warning', icon: <Inventory /> },
  shipped: { label: 'Kargoda', color: 'info', icon: <LocalShipping /> },
  delivered: { label: 'Teslim Edildi', color: 'success', icon: <CheckCircle /> },
};

const OrderTracking = () => {
  const [searchParams] = useSearchParams();
  const [orderNo, setOrderNo] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    setError('');
    setSearched(true);
    const found = demoOrders[orderNo.trim().toUpperCase()];
    if (found) {
      setOrder(found);
    } else {
      setOrder(null);
      setError('Sipariş bulunamadı. Lütfen sipariş numaranızı kontrol edin.');
    }
  };

  const activeStep = order?.tracking?.findIndex(t => !t.done) ?? 0;

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>Sipariş Takibi</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Sipariş numaranızı girerek kargonuzun durumunu takip edebilirsiniz.
      </Typography>

      <Paper component="form" onSubmit={handleSearch} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
          <TextField
            fullWidth size="medium"
            label="Sipariş Numarası"
            placeholder="Örn: ORD-782341"
            value={orderNo}
            onChange={(e) => setOrderNo(e.target.value)}
            InputProps={{ startAdornment: <Receipt sx={{ color: 'action.active', mr: 1 }} /> }}
          />
          <Button variant="contained" type="submit" startIcon={<Search />} size="large" sx={{ minWidth: 140, py: 1.5, borderRadius: 2, whiteSpace: 'nowrap' }}>
            Sorgula
          </Button>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          Demo: <Chip label="ORD-782341" size="small" clickable onClick={() => { setOrderNo('ORD-782341'); }} sx={{ mr: 0.5, fontSize: 11 }} />
          veya <Chip label="ORD-451892" size="small" clickable onClick={() => { setOrderNo('ORD-451892'); }} sx={{ fontSize: 11 }} /> deneyin
        </Typography>
      </Paper>

      {error && searched && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>
      )}

      {order && (
        <Paper sx={{ p: { xs: 2, md: 4 }, borderRadius: 3 }}>
          {/* Order Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="h6" fontWeight={800}>Sipariş: {order.orderNo}</Typography>
              <Typography variant="body2" color="text.secondary">Sipariş Tarihi: {order.date}</Typography>
            </Box>
            <Chip
              label={statusConfig[order.status]?.label || order.status}
              color={statusConfig[order.status]?.color || 'default'}
              icon={statusConfig[order.status]?.icon}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Tracking Steps */}
          <Typography variant="subtitle1" fontWeight={700} gutterBottom sx={{ mb: 2 }}>Kargo Durumu</Typography>
          <Stepper activeStep={activeStep === -1 ? order.tracking.length : activeStep} orientation="vertical" sx={{ mb: 3 }}>
            {order.tracking.map((step, i) => (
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

          {/* Cargo Info */}
          {order.cargoNo && (
            <Alert severity="info" icon={<LocalShipping />} sx={{ mb: 3, borderRadius: 2 }}>
              <Typography variant="body2">
                <strong>{order.cargoCompany}</strong> — Takip No: <strong>{order.cargoNo}</strong>
              </Typography>
            </Alert>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Order Items */}
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>Sipariş Detayları</Typography>
          <Box sx={{ mb: 2 }}>
            {order.items.map((item, i) => (
              <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: i < order.items.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                <Typography variant="body2">{item.name} x{item.qty}</Typography>
                <Typography variant="body2" fontWeight={700}>₺{item.price.toLocaleString('tr-TR')}</Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
            <Typography variant="subtitle2" fontWeight={700}>Toplam</Typography>
            <Typography variant="h6" fontWeight={800} color="primary">₺{order.total.toLocaleString('tr-TR')}</Typography>
          </Box>

          {/* Delivery Address */}
          <Divider sx={{ my: 2 }} />
          <Box>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>Teslimat Adresi</Typography>
            <Typography variant="body2" color="text.secondary">{order.address}</Typography>
          </Box>
        </Paper>
      )}
    </Container>
  );
};

export default OrderTracking;
