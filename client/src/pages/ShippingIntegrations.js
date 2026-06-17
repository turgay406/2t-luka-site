import React, { useState } from 'react';
import {
  Container, Grid, Typography, Box, Paper, Chip, Switch,
  FormControlLabel, Alert
} from '@mui/material';
import { LocalShipping } from '@mui/icons-material';
import { toast } from 'react-toastify';

const shippingProviders = [
  { id: 'yurtici', name: 'Yurtiçi Kargo', desc: 'Türkiye geneli teslimat', status: true, color: '#e30613', coverage: '81 il', time: '1-3 iş günü' },
  { id: 'aras', name: 'Aras Kargo', desc: 'Hızlı ve güvenilir kargo', status: false, color: '#ed1c24', coverage: '81 il', time: '1-3 iş günü' },
  { id: 'mng', name: 'MNG Kargo', desc: 'Uygun fiyatlı gönderim', status: true, color: '#f7941d', coverage: '78 il', time: '2-4 iş günü' },
  { id: 'ptt', name: 'PTT Kargo', desc: 'En geniş ağ', status: false, color: '#003399', coverage: '81 il', time: '3-5 iş günü' },
];

const ShippingIntegrations = () => {
  const [providers, setProviders] = useState(shippingProviders);

  const handleToggle = (id) => {
    setProviders(providers.map(p => p.id === id ? { ...p, status: !p.status } : p));
    const provider = providers.find(p => p.id === id);
    toast(`${provider.name} ${!provider.status ? 'aktifleştirildi' : 'devre dışı bırakıldı'}`);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Kargo Entegrasyonları</Typography>
        <Typography variant="body1" color="text.secondary">Kargo firmalarını yapılandırın ve takip sağlayın</Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Aktif kargo firmaları checkout'ta müşteriye seçenek olarak sunulur.
      </Alert>

      <Grid container spacing={3}>
        {providers.map(provider => (
          <Grid item xs={12} sm={6} md={3} key={provider.id}>
            <Paper sx={{
              p: 3, borderRadius: 3, border: '2px solid', textAlign: 'center',
              borderColor: provider.status ? 'success.main' : 'divider', transition: 'all 0.3s',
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
              <Chip label={provider.status ? 'Aktif' : 'Pasif'} color={provider.status ? 'success' : 'default'} size="small" sx={{ mb: 1, fontWeight: 700 }} />
              <Box sx={{ mb: 1.5 }}>
                <Typography variant="caption" display="block" color="text.secondary">Kapsam: {provider.coverage}</Typography>
                <Typography variant="caption" display="block" color="text.secondary">Teslimat: {provider.time}</Typography>
              </Box>
              <FormControlLabel
                control={<Switch checked={provider.status} onChange={() => handleToggle(provider.id)} color="success" />}
                label={provider.status ? 'Aktif' : 'Pasif'}
              />
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default ShippingIntegrations;
