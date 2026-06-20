import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Container, Grid, Typography, Box, Paper, Button, Chip, Switch,
  FormControlLabel, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert, CircularProgress
} from '@mui/material';
import {
  CreditCard, AccountBalance, Payment, Settings
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { useAuth } from '../contexts/AuthContext';

const providerMeta = {
  credit_card: {
    providerId: 'iyzico',
    icon: <CreditCard />,
    color: '#1a73e8',
    fallbackName: 'Kredi Karti',
    fallbackDescription: "Turkiye'nin lider odeme altyapisi",
    fallbackFeatures: ['Kredi/Banka Karti', 'Taksit', '3D Secure']
  },
  bank_transfer: {
    providerId: 'paytr',
    icon: <AccountBalance />,
    color: '#2e7d32',
    fallbackName: 'Havale/EFT',
    fallbackDescription: 'Banka havalesi ve manuel onay akisi',
    fallbackFeatures: ['Havale/EFT', 'Siparis Sonrasi Onay']
  },
  cash_on_delivery: {
    providerId: 'manual',
    icon: <Payment />,
    color: '#ff6600',
    fallbackName: 'Kapida Odeme',
    fallbackDescription: 'Teslimatta odeme secenegi',
    fallbackFeatures: ['Kapida Odeme', 'Siparis Sonrasi Tahsilat']
  }
};

const fallbackMethods = [
  { code: 'credit_card', isActive: false },
  { code: 'bank_transfer', isActive: true },
  { code: 'cash_on_delivery', isActive: true }
];

const normalizeProvider = (method) => {
  const meta = providerMeta[method?.code] || {};
  return {
    _id: method?._id || method?.code || meta.providerId,
    id: meta.providerId || method?.id || method?.code,
    code: method?.code || '',
    name: method?.name || meta.fallbackName || method?.code || 'Odeme Yontemi',
    desc: method?.description || meta.fallbackDescription || 'Odeme yontemi ayari',
    status: Boolean(method?.isActive),
    icon: meta.icon || <Payment />,
    color: meta.color || '#635bff',
    features: Array.isArray(method?.features) && method.features.length ? method.features : (meta.fallbackFeatures || []),
    config: {
      apiKey: method?.config?.apiKey || '',
      secretKey: method?.config?.secretKey || '',
      webhookUrl: method?.config?.webhookUrl || ''
    }
  };
};

const PaymentIntegrations = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [providers, setProviders] = useState(fallbackMethods.map(normalizeProvider));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [configOpen, setConfigOpen] = useState(null);
  const [configForm, setConfigForm] = useState({ apiKey: '', secretKey: '', webhookUrl: '' });

  const selectedProvider = useMemo(
    () => providers.find((provider) => provider.code === configOpen) || null,
    [configOpen, providers]
  );

  const loadProviders = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = isAdmin ? '/api/admin/payments/methods' : '/api/payments/methods';
      const res = await fetchWithTimeout(endpoint, {}, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Odeme yontemleri alinamadi');
      const methods = Array.isArray(data?.methods) ? data.methods : (Array.isArray(data) ? data : []);
      setProviders((methods.length ? methods : fallbackMethods).map(normalizeProvider));
    } catch (error) {
      toast.warning(error?.message || 'Odeme yontemleri yuklenemedi, varsayilan liste gosterildi');
      setProviders(fallbackMethods.map(normalizeProvider));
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
      const res = await fetchWithTimeout(`/api/admin/payments/methods/${provider.code}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !provider.status })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Odeme yontemi guncellenemedi');
      const methods = Array.isArray(data?.methods) ? data.methods : [];
      setProviders((methods.length ? methods : fallbackMethods).map(normalizeProvider));
      toast.success(`${provider.name} ${provider.status ? 'pasif' : 'aktif'} hale getirildi`);
    } catch (error) {
      toast.error(error?.message || 'Odeme yontemi guncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  const openConfigDialog = (provider) => {
    setConfigOpen(provider.code);
    setConfigForm({
      apiKey: provider.config?.apiKey || '',
      secretKey: provider.config?.secretKey || '',
      webhookUrl: provider.config?.webhookUrl || ''
    });
  };

  const saveConfig = async () => {
    if (!selectedProvider || !isAdmin) return;
    try {
      setBusy(true);
      const res = await fetchWithTimeout(`/api/admin/payments/methods/${selectedProvider.code}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: configForm })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Yapilandirma kaydedilemedi');
      const methods = Array.isArray(data?.methods) ? data.methods : [];
      setProviders((methods.length ? methods : fallbackMethods).map(normalizeProvider));
      setConfigOpen(null);
      toast.success('Yapilandirma kaydedildi');
    } catch (error) {
      toast.error(error?.message || 'Yapilandirma kaydedilemedi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Odeme Entegrasyonlari</Typography>
        <Typography variant="body1" color="text.secondary">
          Magazaniz icin odeme yontemlerini durum ve baglanti ayarlariyla yonetin.
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        En az bir odeme yontemi aktif olmalidir. Checkout yalnizca aktif yontemleri secilebilir olarak gosterir.
      </Alert>

      {!isAdmin && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Bu ekran herkese acik bir gorunum sunuyor. Degisiklik yapmak icin admin hesabi ile giris yapmalisiniz.
        </Alert>
      )}

      <Grid container spacing={3}>
        {loading ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 5, borderRadius: 3, textAlign: 'center' }}>
              <CircularProgress size={28} />
            </Paper>
          </Grid>
        ) : providers.map(provider => (
          <Grid item xs={12} sm={4} key={provider.id}>
            <Paper sx={{
              p: 3, borderRadius: 3, border: '2px solid', textAlign: 'center',
              borderColor: provider.status ? 'success.main' : 'divider',
              transition: 'all 0.3s',
              '&:hover': { borderColor: provider.color, boxShadow: `0 4px 16px ${provider.color}20` }
            }}>
              <Box sx={{
                width: 56, height: 56, borderRadius: 2, mx: 'auto', mb: 2,
                bgcolor: `${provider.color}15`, display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: provider.color, fontSize: 32
              }}>
                {provider.icon}
              </Box>
              <Typography variant="h6" fontWeight={700}>{provider.name}</Typography>
              <Typography variant="body2" color="text.secondary" mb={1.5}>{provider.desc}</Typography>

              <Chip
                label={provider.status ? 'Aktif' : 'Pasif'}
                color={provider.status ? 'success' : 'default'}
                size="small" sx={{ mb: 2, fontWeight: 700 }}
              />

              <Box sx={{ mb: 2 }}>
                {provider.features.map(f => (
                  <Chip key={f} label={f} size="small" variant="outlined" sx={{ m: 0.25, fontSize: 11 }} />
                ))}
              </Box>

              <FormControlLabel
                control={<Switch checked={provider.status} onChange={() => handleToggle(provider)} color="success" disabled={!isAdmin || busy} />}
                label={provider.status ? 'Aktif' : 'Pasif'}
              />

              <Button variant="outlined" size="small" fullWidth startIcon={<Settings />}
                onClick={() => openConfigDialog(provider)} sx={{ mt: 1 }} disabled={!isAdmin || busy}>
                Yapilandir
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Dialog open={!!configOpen} onClose={() => setConfigOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedProvider?.name} Yapilandirmasi
        </DialogTitle>
        <DialogContent>
          <TextField
            label="API Key"
            fullWidth
            margin="normal"
            placeholder="sk_..."
            type="password"
            value={configForm.apiKey}
            onChange={(e) => setConfigForm((prev) => ({ ...prev, apiKey: e.target.value }))}
          />
          <TextField
            label="Secret Key"
            fullWidth
            margin="normal"
            placeholder="sk_..."
            type="password"
            value={configForm.secretKey}
            onChange={(e) => setConfigForm((prev) => ({ ...prev, secretKey: e.target.value }))}
          />
          <TextField
            label="Webhook URL"
            fullWidth
            margin="normal"
            placeholder="https://..."
            value={configForm.webhookUrl}
            onChange={(e) => setConfigForm((prev) => ({ ...prev, webhookUrl: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigOpen(null)} disabled={busy}>Iptal</Button>
          <Button variant="contained" onClick={saveConfig} disabled={busy}>
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PaymentIntegrations;
