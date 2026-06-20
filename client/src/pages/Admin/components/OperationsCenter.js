import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Stack, Chip, Button,
  FormControlLabel, Switch, Table, TableBody, TableCell, TableHead, TableRow, CircularProgress
} from '@mui/material';
import {
  LocalShipping, ReceiptLong, PriceCheck, DesignServices, Inventory2, CloudUpload
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

// #region debug-point D:operations-load-helper
const reportOperationsDebug = () => {};
// #endregion

const fallbackShippingPartners = [
  { name: 'Yurtici', eta: '1-2 gun', status: 'Aktif' },
  { name: 'MNG', eta: '1-3 gun', status: 'Aktif' },
  { name: 'UPS', eta: '2-4 gun', status: 'Hazir' },
  { name: 'Aras', eta: '1-3 gun', status: 'Aktif' },
  { name: 'Jetizz', eta: 'Ayni gun', status: 'Pilot' },
];

const dealerTiers = [
  { tier: 'Bronz Bayi', discount: '%8', minOrder: '₺15.000', access: 'Liste fiyat - 1 kademe' },
  { tier: 'Silver Bayi', discount: '%14', minOrder: '₺40.000', access: 'Liste fiyat - 2 kademe' },
  { tier: 'Gold Bayi', discount: '%20', minOrder: '₺90.000', access: 'Ozel bayi fiyat listesi' },
];

const OperationsCenter = () => {
  const [modules, setModules] = useState({
    eInvoice: true,
    eArchive: true,
    dealerPricing: true,
    xmlRobot: true,
    designEditor: true,
    paymentLinks: true,
  });
  const [shippingPartners, setShippingPartners] = useState(fallbackShippingPartners);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (signal) => {
    try {
      setLoading(true);
      // #region debug-point D:operations-load-start
      reportOperationsDebug('operations load start', { loading: true });
      // #endregion
      const [modulesRes, shippingRes] = await Promise.all([
        fetchWithTimeout('/api/admin/operations/modules', { signal }, 4000),
        fetchWithTimeout('/api/shipping/providers', { signal }, 4000)
      ]);
      // #region debug-point D:operations-load-response
      reportOperationsDebug('operations load response', { modulesOk: modulesRes.ok, shippingOk: shippingRes.ok });
      // #endregion
      const modulesData = await modulesRes.json().catch(() => ({}));
      const shippingData = await shippingRes.json().catch(() => ([]));
      if (!modulesRes.ok) throw new Error(modulesData?.message || 'Operasyon ayarlari alinamadi');
      // #region debug-point D:operations-load-success
      reportOperationsDebug('operations load success', {
        keys: Object.keys(modulesData?.modules || {}).length,
        shippingProviders: Array.isArray(shippingData) ? shippingData.length : -1
      });
      // #endregion
      if (modulesData?.modules) setModules((prev) => ({ ...prev, ...modulesData.modules }));
      if (Array.isArray(shippingData) && shippingData.length) {
        setShippingPartners(shippingData.map((provider) => ({
          name: provider?.name || provider?.code || 'Saglayici',
          eta: provider?.time || 'Kurallara gore',
          status: provider?.isActive ? 'Aktif' : 'Pasif'
        })));
      } else {
        setShippingPartners(fallbackShippingPartners);
      }
    } catch (error) {
      // #region debug-point D:operations-load-error
      reportOperationsDebug('operations load error', { message: error?.message || 'unknown-error', aborted: error?.name === 'AbortError' });
      // #endregion
      if (error?.name !== 'AbortError') toast.warning(error?.message || 'Operasyon modulleri zamaninda yuklenemedi, varsayilan durum kullaniliyor');
      setShippingPartners(fallbackShippingPartners);
    } finally {
      // #region debug-point D:operations-load-finally
      reportOperationsDebug('operations load finally', { loading: false });
      // #endregion
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const shippingSummary = useMemo(() => {
    const activeCount = shippingPartners.filter((partner) => partner.status === 'Aktif').length;
    return `${activeCount}/${shippingPartners.length} aktif`;
  }, [shippingPartners]);

  const toggle = async (key) => {
    try {
      const nextValue = !modules[key];
      setModules((prev) => ({ ...prev, [key]: nextValue }));
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/operations/modules', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: nextValue })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Güncelleme başarısız');
      if (data?.modules) {
        setModules((prev) => ({ ...prev, ...data.modules }));
      }
      toast.success('Operasyon modulu guncellendi');
    } catch (error) {
      toast.error(error?.message || 'Güncelleme başarısız');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const startBulkSync = async () => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/operations/bulk-products-sync', { method: 'POST' }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Sync başlatılamadı');
      await load();
      toast.success(`Toplu aktarım başlatıldı (dokunan ürün: ${data?.touched ?? '-'})`);
    } catch (error) {
      toast.error(error?.message || 'Sync başlatılamadı');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Operasyon ve Tasarim Merkezi</Typography>
        <Typography variant="body2" color="text.secondary">
          Kargo, e-fatura, bayi fiyatlari, XML urun robotu ve tasarim araclarini yonetin.
        </Typography>
      </Box>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LocalShipping color="primary" />
              <Typography variant="h6" fontWeight={700}>Kargo Entegrasyonlari</Typography>
              <Chip size="small" label={shippingSummary} color="success" variant="outlined" />
            </Box>
            <Grid container spacing={1.5}>
              {shippingPartners.map((partner) => (
                <Grid item xs={12} sm={6} md={4} key={partner.name}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5, height: '100%' }}>
                    <Typography fontWeight={700}>{partner.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{partner.eta}</Typography>
                    <Chip label={partner.status} size="small" color={partner.status === 'Aktif' ? 'success' : partner.status === 'Pilot' ? 'warning' : 'default'} sx={{ mt: 1 }} />
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <ReceiptLong color="primary" />
              <Typography variant="h6" fontWeight={700}>Finans ve Evrak</Typography>
            </Box>
            <Stack spacing={1}>
              <FormControlLabel control={<Switch checked={modules.eInvoice} onChange={() => toggle('eInvoice')} disabled={busy || loading} />} label="E-fatura" />
              <FormControlLabel control={<Switch checked={modules.eArchive} onChange={() => toggle('eArchive')} disabled={busy || loading} />} label="E-arsiv" />
              <FormControlLabel control={<Switch checked={modules.paymentLinks} onChange={() => toggle('paymentLinks')} disabled={busy || loading} />} label="Alisverissiz tahsilat / odeme linki" />
            </Stack>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
              <Chip label="Kapida odeme" />
              <Chip label="Havale / EFT" />
              <Chip label="Tahsilat linki" color="secondary" />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <PriceCheck color="primary" />
              <Typography variant="h6" fontWeight={700}>Bayi Fiyatlandirma Katmanlari</Typography>
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Segment</TableCell>
                  <TableCell>Iskonto</TableCell>
                  <TableCell>Min Siparis</TableCell>
                  <TableCell>Erisim</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dealerTiers.map((tier) => (
                  <TableRow key={tier.tier} hover>
                    <TableCell>{tier.tier}</TableCell>
                    <TableCell><Chip label={tier.discount} size="small" color="success" /></TableCell>
                    <TableCell>{tier.minOrder}</TableCell>
                    <TableCell>{tier.access}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <FormControlLabel control={<Switch checked={modules.dealerPricing} onChange={() => toggle('dealerPricing')} disabled={busy || loading} />} label="Bayi fiyat modulu aktif" sx={{ mt: 1 }} />
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Inventory2 color="primary" />
              <Typography variant="h6" fontWeight={700}>Tasarim ve Veri Araclari</Typography>
            </Box>
            <Stack spacing={1.5}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography fontWeight={700}>Tasarim Editoru</Typography>
                    <Typography variant="body2" color="text.secondary">HTML, CSS ve JS tabanli tema duzenleme.</Typography>
                  </Box>
                  <DesignServices color="primary" />
                </Box>
                <FormControlLabel control={<Switch checked={modules.designEditor} onChange={() => toggle('designEditor')} disabled={busy || loading} />} label="Aktif" />
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography fontWeight={700}>XML Urun Aktarim Robotu</Typography>
                    <Typography variant="body2" color="text.secondary">Toplu urun alma, stok guncelleme ve feed isleme.</Typography>
                  </Box>
                  <CloudUpload color="secondary" />
                </Box>
                <FormControlLabel control={<Switch checked={modules.xmlRobot} onChange={() => toggle('xmlRobot')} disabled={busy || loading} />} label="Aktif" />
              </Paper>
            </Stack>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
              <Chip label="Google Ads" />
              <Chip label="Merchant Center" />
              <Chip label="Reklam yonetimi" color="warning" />
            </Box>

            <Button fullWidth variant="contained" sx={{ mt: 2 }} onClick={startBulkSync} disabled={busy || loading}>
              {busy ? <CircularProgress size={18} sx={{ color: 'white' }} /> : 'Toplu Urun Aktarimini Baslat'}
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default OperationsCenter;
