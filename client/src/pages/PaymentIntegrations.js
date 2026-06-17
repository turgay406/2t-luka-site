import React, { useState } from 'react';
import {
  Container, Grid, Typography, Box, Paper, Button, Chip, Switch,
  FormControlLabel, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert
} from '@mui/material';
import {
  CreditCard, AccountBalance, Payment, Settings
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const paymentProviders = [
  {
    id: 'iyzico', name: 'iyzico', desc: 'Türkiye\'nin lider ödeme altyapısı',
    status: true, icon: <CreditCard />, color: '#1a73e8',
    features: ['Kredi/Banka Kartı', 'Taksit', '3D Secure']
  },
  {
    id: 'paytr', name: 'PayTR', desc: 'Hızlı ve güvenli ödeme sistemi',
    status: false, icon: <Payment />, color: '#ff6600',
    features: ['Kredi Kartı', 'Havale/EFT', 'Kapıda Ödeme']
  },
  {
    id: 'stripe', name: 'Stripe', desc: 'Global ödeme altyapısı',
    status: false, icon: <AccountBalance />, color: '#635bff',
    features: ['Kredi Kartı', 'Apple Pay', 'Google Pay']
  },
];

const PaymentIntegrations = () => {
  const [providers, setProviders] = useState(paymentProviders);
  const [configOpen, setConfigOpen] = useState(null);

  const handleToggle = (id) => {
    setProviders(providers.map(p =>
      p.id === id ? { ...p, status: !p.status } : p
    ));
    const provider = providers.find(p => p.id === id);
    toast(`${provider.name} ${!provider.status ? 'aktifleştirildi' : 'devre dışı bırakıldı'}`);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Ödeme Entegrasyonları</Typography>
        <Typography variant="body1" color="text.secondary">
          Mağazanız için ödeme yöntemlerini yapılandırın
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        En az bir ödeme yöntemi aktif olmalıdır. Aktif olmayan yöntemler checkout'ta görünmez.
      </Alert>

      <Grid container spacing={3}>
        {providers.map(provider => (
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
                control={<Switch checked={provider.status} onChange={() => handleToggle(provider.id)} color="success" />}
                label={provider.status ? 'Aktif' : 'Pasif'}
              />

              <Button variant="outlined" size="small" fullWidth startIcon={<Settings />}
                onClick={() => setConfigOpen(provider.id)} sx={{ mt: 1 }}>
                Yapılandır
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Config Dialog */}
      <Dialog open={!!configOpen} onClose={() => setConfigOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {providers.find(p => p.id === configOpen)?.name} Yapılandırması
        </DialogTitle>
        <DialogContent>
          <TextField label="API Key" fullWidth margin="normal" placeholder="sk_..." type="password" />
          <TextField label="Secret Key" fullWidth margin="normal" placeholder="sk_..." type="password" />
          <TextField label="Webhook URL" fullWidth margin="normal" placeholder="https://..." />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigOpen(null)}>İptal</Button>
          <Button variant="contained" onClick={() => { setConfigOpen(null); toast.success('Yapılandırma kaydedildi'); }}>
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PaymentIntegrations;
