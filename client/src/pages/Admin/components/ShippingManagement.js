import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Stack, Chip, Switch, FormControlLabel,
  TextField, Button, Divider, CircularProgress
} from '@mui/material';
import { LocalShipping, Save } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const fallbackProviders = [
  { _id: 'ship_1', name: 'Yurtici Kargo', code: 'YRT', isActive: true, rates: { base: 79 } },
  { _id: 'ship_2', name: 'MNG Kargo', code: 'MNG', isActive: true, rates: { base: 69 } },
  { _id: 'ship_3', name: 'UPS', code: 'UPS', isActive: false, rates: { base: 99 } }
];

const fallbackRates = { freeShippingThreshold: 750, baseRate: 79, expressRate: 129 };

const ShippingManagement = () => {
  const [providers, setProviders] = useState(fallbackProviders);
  const [rates, setRates] = useState(fallbackRates);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const [pRes, rRes] = await Promise.all([
        fetchWithTimeout('/api/shipping/providers', {}, 4000),
        fetchWithTimeout('/api/shipping/rates', {}, 4000)
      ]);
      if (!pRes.ok) throw new Error('Kargo saglayicilari alinamadi');
      if (!rRes.ok) throw new Error('Kargo ucretleri alinamadi');
      const pData = await pRes.json();
      const rData = await rRes.json();
      setProviders(Array.isArray(pData) ? pData : []);
      setRates({
        freeShippingThreshold: Number(rData?.freeShippingThreshold || 0),
        baseRate: Number(rData?.baseRate || 0),
        expressRate: Number(rData?.expressRate || 0)
      });
    } catch (error) {
      toast.warning(error?.message || 'Kargo verileri zamaninda yuklenemedi, varsayilan panel acildi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeCount = useMemo(() => providers.filter((p) => p.isActive).length, [providers]);

  const updateProvider = async (id, patch) => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout(`/api/shipping/providers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      }, 4000);
      if (!res.ok) throw new Error('Saglayici guncellenemedi');
      await load();
      toast.success('Kargo entegrasyonu guncellendi');
    } catch (error) {
      toast.error(error?.message || 'Guncelleme basarisiz');
    } finally {
      setBusy(false);
    }
  };

  const saveRates = async () => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/shipping/rates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rates)
      }, 4000);
      if (!res.ok) throw new Error('Kargo ucretleri kaydedilemedi');
      toast.success('Kargo ucretleri kaydedildi');
      await load();
    } catch (error) {
      toast.error(error?.message || 'Kaydetme basarisiz');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h5" fontWeight={800}>Kargo Entegrasyonlari</Typography>
            <Typography variant="body2" color="text.secondary">
              Saglayici baglantilari, aktif/pasif durumu ve ucret kurallarini yonetin.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip icon={<LocalShipping />} label={`${activeCount} aktif`} color="success" variant="outlined" />
            <Button variant="contained" startIcon={<Save />} onClick={saveRates} disabled={busy}>
              {busy ? 'Kaydediliyor...' : 'Ucretleri Kaydet'}
            </Button>
          </Stack>
        </Stack>
      </Box>

      {loading ? (
        <Paper sx={{ p: 6, borderRadius: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={28} />
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 3, borderRadius: 4 }}>
              <Typography variant="h6" fontWeight={800} gutterBottom>Saglayicilar</Typography>
              <Grid container spacing={2}>
                {providers.map((p) => (
                  <Grid item xs={12} md={6} key={p._id}>
                    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                      <Stack spacing={1.2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography fontWeight={800}>{p.name}</Typography>
                          <Chip size="small" label={p.code} variant="outlined" />
                        </Stack>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={!!p.isActive}
                              onChange={(e) => updateProvider(p._id, { isActive: e.target.checked })}
                              disabled={busy}
                            />
                          }
                          label={p.isActive ? 'Aktif' : 'Pasif'}
                        />
                        <TextField
                          size="small"
                          label="Taban ucret (₺)"
                          type="number"
                          value={Number(p?.rates?.base || 0)}
                          onChange={(e) => updateProvider(p._id, { rates: { ...p.rates, base: Number(e.target.value) } })}
                          disabled={busy}
                        />
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 3, borderRadius: 4 }}>
              <Typography variant="h6" fontWeight={800} gutterBottom>Ucret Kurallari</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Sepet tutarina gore ucretsiz kargo ve hizli teslimat gibi kurallari belirleyin.
              </Typography>
              <Stack spacing={2}>
                <TextField
                  label="Ucretsiz kargo esigi (₺)"
                  type="number"
                  value={rates.freeShippingThreshold}
                  onChange={(e) => setRates((prev) => ({ ...prev, freeShippingThreshold: Number(e.target.value) }))}
                />
                <TextField
                  label="Standart kargo ucreti (₺)"
                  type="number"
                  value={rates.baseRate}
                  onChange={(e) => setRates((prev) => ({ ...prev, baseRate: Number(e.target.value) }))}
                />
                <TextField
                  label="Hizli teslimat ucreti (₺)"
                  type="number"
                  value={rates.expressRate}
                  onChange={(e) => setRates((prev) => ({ ...prev, expressRate: Number(e.target.value) }))}
                />
                <Divider />
                <Typography variant="body2" fontWeight={700}>Ozet</Typography>
                <Typography variant="caption" color="text.secondary">
                  Ucretsiz kargo: ₺{rates.freeShippingThreshold.toLocaleString('tr-TR')} uzeri
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Standart: ₺{rates.baseRate.toLocaleString('tr-TR')} | Hizli: ₺{rates.expressRate.toLocaleString('tr-TR')}
                </Typography>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Container>
  );
};

export default ShippingManagement;
