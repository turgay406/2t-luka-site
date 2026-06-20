import React, { useCallback, useEffect, useState } from 'react';
import {
  Container, Grid, Typography, Box, Paper, Chip, Switch,
  FormControlLabel, Alert, CircularProgress
} from '@mui/material';
import { LocalShipping } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { useAuth } from '../contexts/AuthContext';

const shippingProviders = [
  { _id: '1', code: 'yurtici', name: 'Yurtici Kargo', isActive: true, desc: 'Turkiye geneli teslimat', color: '#e30613', coverage: '81 il', time: '1-3 is gunu' },
  { _id: '2', code: 'mng', name: 'MNG Kargo', isActive: true, desc: 'Uygun fiyatli gonderim', color: '#f7941d', coverage: '78 il', time: '2-4 is gunu' },
  { _id: '3', code: 'kolaygelsin', name: 'Kolay Gelsin', isActive: true, desc: 'Buyuk sehirlerde hizli dagitim', color: '#1976d2', coverage: 'Secili bolgeler', time: '1-2 is gunu' },
];

const ShippingIntegrations = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [providers, setProviders] = useState(shippingProviders);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadProviders = useCallback(async () => {
    if (!isAdmin) {
      setProviders(shippingProviders);
      return;
    }

    try {
      setLoading(true);
      const res = await fetchWithTimeout('/api/shipping/providers', {}, 4000);
      const data = await res.json().catch(() => ([]));
      if (!res.ok) throw new Error(data?.message || 'Kargo saglayicilari alinamadi');
      if (Array.isArray(data) && data.length) {
        setProviders(data.map((provider, index) => ({
          ...provider,
          desc: provider.desc || 'Kargo entegrasyonu',
          color: shippingProviders[index % shippingProviders.length]?.color || '#1976d2',
          coverage: provider.coverage || 'Operasyon panelinden yonetilir',
          time: provider.time || 'Kurallara gore hesaplanir'
        })));
      } else {
        setProviders(shippingProviders);
      }
    } catch (error) {
      toast.warning(error?.message || 'Kargo saglayicilari yuklenemedi, varsayilan gorunum acildi');
      setProviders(shippingProviders);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  const handleToggle = async (provider) => {
    if (!isAdmin) return;
    try {
      setBusy(true);
      const res = await fetchWithTimeout(`/api/shipping/providers/${provider._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !provider.isActive })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kargo saglayicisi guncellenemedi');
      await loadProviders();
      toast.success(`${provider.name} ${provider.isActive ? 'pasif' : 'aktif'} hale getirildi`);
    } catch (error) {
      toast.error(error?.message || 'Kargo saglayicisi guncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Kargo Entegrasyonlari</Typography>
        <Typography variant="body1" color="text.secondary">Kargo firmalarinin durumunu ve operasyon akisindaki kullanimini goruntuleyin.</Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Bu ekran genel gorunum sunar. Canli degisiklikler yalnizca admin hesabi ile yapilabilir.
      </Alert>

      {!isAdmin && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Admin girisi olmadigi icin kargo entegrasyonlari salt okunur gosteriliyor.
        </Alert>
      )}

      {loading ? (
        <Paper sx={{ p: 5, borderRadius: 3, textAlign: 'center' }}>
          <CircularProgress size={28} />
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {providers.map(provider => (
            <Grid item xs={12} sm={6} md={3} key={provider._id || provider.code}>
              <Paper sx={{
                p: 3, borderRadius: 3, border: '2px solid', textAlign: 'center',
                borderColor: provider.isActive ? 'success.main' : 'divider', transition: 'all 0.3s',
                '&:hover': { borderColor: provider.color }
              }}>
                <Box sx={{
                  width: 56, height: 56, borderRadius: '50%', mx: 'auto', mb: 2,
                  bgcolor: `${provider.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <LocalShipping sx={{ color: provider.color, fontSize: 28 }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>{provider.name}</Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>{provider.desc}</Typography>
                <Chip label={provider.isActive ? 'Aktif' : 'Pasif'} color={provider.isActive ? 'success' : 'default'} size="small" sx={{ mb: 1, fontWeight: 700 }} />
                <Box sx={{ mb: 1.5 }}>
                  <Typography variant="caption" display="block" color="text.secondary">Kapsam: {provider.coverage}</Typography>
                  <Typography variant="caption" display="block" color="text.secondary">Teslimat: {provider.time}</Typography>
                </Box>
                <FormControlLabel
                  control={<Switch checked={provider.isActive} onChange={() => handleToggle(provider)} color="success" disabled={!isAdmin || busy} />}
                  label={provider.isActive ? 'Aktif' : 'Pasif'}
                />
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default ShippingIntegrations;
