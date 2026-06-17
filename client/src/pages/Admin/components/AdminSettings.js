import React, { useEffect, useState } from 'react';
import {
  Container, Typography, TextField, Button, Box, Paper, Grid, Switch,
  FormControlLabel, Divider, Select, MenuItem, FormControl, InputLabel, Alert
} from '@mui/material';
import { Save, Store, Email, Phone, Palette } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    siteName: 'Luka Oto Yedek Parca',
    supportEmail: 'destek@lukaoto.com',
    phone: '+90 850 305 85 35',
    address: 'Ikitelli Oto Sanayi Sitesi 7. Blok No:12 Basaksehir/Istanbul',
    currency: 'TRY',
    language: 'tr',
    maintenance: false,
    registration: true,
    guestCheckout: true,
    freeShippingThreshold: 2500,
    taxRate: 18,
    returnDays: 30,
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      try {
        setLoading(true);
        const res = await fetchWithTimeout('/api/admin/settings', { signal: controller.signal }, 4000);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Ayarlar alınamadı');
        if (data?.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      } catch (error) {
        if (error?.name !== 'AbortError') {
          toast.warning(error?.message || 'Ayarlar zamaninda yuklenemedi, varsayilan degerler kullaniliyor');
        }
      } finally {
        setLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, []);

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
  };

  const handleSave = async () => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kaydetme başarısız');
      if (data?.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      toast.success('Ayarlar başarıyla kaydedildi!');
    } catch (error) {
      toast.error(error?.message || 'Kaydetme başarısız');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Site Ayarları</Typography>
          <Typography variant="body2" color="text.secondary">Genel site yapılandırmasını yönetin</Typography>
        </Box>
        <Button variant="contained" startIcon={<Save />} onClick={handleSave} sx={{ borderRadius: 2 }} disabled={busy || loading}>
          {busy ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        Değişiklikler kaydedildikten sonra tüm kullanıcılara yansıyacaktır.
      </Alert>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Store color="primary" />
          <Typography variant="h6" fontWeight={700}>Genel Bilgiler</Typography>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Site Adı" value={settings.siteName} onChange={(e) => handleChange('siteName', e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Destek E-posta" value={settings.supportEmail} onChange={(e) => handleChange('supportEmail', e.target.value)}
              InputProps={{ startAdornment: <Email sx={{ color: 'action.active', mr: 1, fontSize: 20 }} /> }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Telefon" value={settings.phone} onChange={(e) => handleChange('phone', e.target.value)}
              InputProps={{ startAdornment: <Phone sx={{ color: 'action.active', mr: 1, fontSize: 20 }} /> }} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Adres" value={settings.address} onChange={(e) => handleChange('address', e.target.value)} multiline rows={2} />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Palette color="primary" />
          <Typography variant="h6" fontWeight={700}>Mağaza Ayarları</Typography>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Para Birimi</InputLabel>
              <Select value={settings.currency} label="Para Birimi" onChange={(e) => handleChange('currency', e.target.value)}>
                <MenuItem value="TRY">TRY (₺)</MenuItem>
                <MenuItem value="USD">USD ($)</MenuItem>
                <MenuItem value="EUR">EUR (€)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Ücretsiz Kargo Eşiği (₺)" type="number" value={settings.freeShippingThreshold} onChange={(e) => handleChange('freeShippingThreshold', Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="KDV Oranı (%)" type="number" value={settings.taxRate} onChange={(e) => handleChange('taxRate', Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="İade Süresi (gün)" type="number" value={settings.returnDays} onChange={(e) => handleChange('returnDays', Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Dil</InputLabel>
              <Select value={settings.language} label="Dil" onChange={(e) => handleChange('language', e.target.value)}>
                <MenuItem value="tr">Türkçe</MenuItem>
                <MenuItem value="en">English</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>Özellik Kontrolleri</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <FormControlLabel
            control={<Switch checked={settings.maintenance} onChange={(e) => handleChange('maintenance', e.target.checked)} color="warning" />}
            label="Bakım Modu (Site ziyaretçilere kapalı olur)"
          />
          <Divider />
          <FormControlLabel
            control={<Switch checked={settings.registration} onChange={(e) => handleChange('registration', e.target.checked)} color="success" />}
            label="Yeni Kullanıcı Kaydına İzin Ver"
          />
          <Divider />
          <FormControlLabel
            control={<Switch checked={settings.guestCheckout} onChange={(e) => handleChange('guestCheckout', e.target.checked)} color="success" />}
            label="Misafir Ödemeye İzin Ver (Üye olmadan alışveriş)"
          />
        </Box>
      </Paper>
    </Container>
  );
};

export default AdminSettings;
