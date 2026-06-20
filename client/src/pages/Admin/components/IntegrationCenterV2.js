import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box, Button, Chip, CircularProgress, Container, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, FormControlLabel, Grid, LinearProgress,
  Paper, Stack, Switch, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Typography
} from '@mui/material';
import {
  Api, CloudDone, Feed, Hub, Insights, Link as LinkIcon,
  PrecisionManufacturing, SettingsEthernet, Storefront, SyncAlt
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const defaultMarketplaces = [
  { name: 'Trendyol', status: 'Bagli', products: 312, orders: 24, color: 'success', health: 94, lastSync: '3 dk once', commissionRate: 12, priceMarkup: 7, warehouse: 'Ana Depo', cargoTemplate: 'Standart Desi', syncStock: true, syncPrice: true, syncOrders: true, plateLookup: true, oemLookup: true, connectionMessage: 'Canli stok ve fiyat akisi aktif' },
  { name: 'n11', status: 'Hazir', products: 84, orders: 3, color: 'warning', health: 68, lastSync: '27 dk once', commissionRate: 11, priceMarkup: 9, warehouse: 'Ankara Depo', cargoTemplate: 'Desi 2+', syncStock: true, syncPrice: true, syncOrders: false, plateLookup: false, oemLookup: true, connectionMessage: 'Siparis cekme pasif, katalog hazir' },
  { name: 'Hepsiburada', status: 'Bagli', products: 201, orders: 12, color: 'success', health: 89, lastSync: '12 dk once', commissionRate: 13, priceMarkup: 8, warehouse: 'Ana Depo', cargoTemplate: 'Mikro Paket', syncStock: true, syncPrice: true, syncOrders: true, plateLookup: true, oemLookup: true, connectionMessage: 'Siparis ve stok senkronu aktif' },
  { name: 'Amazon TR', status: 'Pilot', products: 56, orders: 2, color: 'info', health: 73, lastSync: '58 dk once', commissionRate: 15, priceMarkup: 10, warehouse: 'Izmir Depo', cargoTemplate: 'Yurtdisi Hazirlik', syncStock: true, syncPrice: false, syncOrders: true, plateLookup: false, oemLookup: true, connectionMessage: 'Pilot entegrasyon test modunda' }
];

const defaultCatalogSettings = {
  plateSearch: true,
  oemSearch: true,
  vinSearch: false,
  dealerPricing: true,
  bulkPriceRules: true,
  xmlImport: true
};

const defaultFeedExports = [
  { key: 'googleMerchant', label: 'Google Merchant Feed', type: 'XML', status: 'Guncel', productCount: 312, lastRun: 'Bugun 10:40' },
  { key: 'facebookCatalog', label: 'Facebook Catalog Feed', type: 'XML', status: 'Guncel', productCount: 312, lastRun: 'Bugun 10:55' },
  { key: 'dealerCsv', label: 'Bayi Fiyat Listesi', type: 'CSV', status: 'Hazir', productCount: 128, lastRun: 'Bugun 09:20' },
  { key: 'oemXml', label: 'OEM Esleme Feed', type: 'XML', status: 'Bekliyor', productCount: 198, lastRun: 'Dun 18:10' }
];

const defaultWebhooks = [
  { name: 'Siparis Webhook', status: 'Saglikli', lastEvent: '2 dk once', successRate: 99 },
  { name: 'Stok Geri Bildirim', status: 'Saglikli', lastEvent: '6 dk once', successRate: 97 },
  { name: 'Fiyat Guncelleme', status: 'Izleniyor', lastEvent: '18 dk once', successRate: 92 }
];

const metricColor = (value) => {
  if (value >= 90) return 'success';
  if (value >= 70) return 'warning';
  return 'error';
};

const feedPreviewMap = {
  googleMerchant: '/api/integrations/google-merchant/feed.xml',
  facebookCatalog: '/api/integrations/facebook-catalog/feed.xml'
};

const IntegrationCenterV2 = () => {
  const [marketplaces, setMarketplaces] = useState(defaultMarketplaces);
  const [selectedName, setSelectedName] = useState(defaultMarketplaces[0].name);
  const [toggles, setToggles] = useState({
    analytics: true,
    searchConsole: true,
    facebookCapi: true,
    sms: true,
    apiService: true,
    xmlRobot: true,
    plateLookup: true,
    oemLookup: true,
    dealerFeed: true
  });
  const [catalogSettings, setCatalogSettings] = useState(defaultCatalogSettings);
  const [feedExports, setFeedExports] = useState(defaultFeedExports);
  const [webhooks, setWebhooks] = useState(defaultWebhooks);
  const [syncLogs, setSyncLogs] = useState([]);
  const [apiKeys, setApiKeys] = useState(null);
  const [keysOpen, setKeysOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const selectedMarketplace = useMemo(
    () => marketplaces.find((item) => item.name === selectedName) || marketplaces[0] || null,
    [marketplaces, selectedName]
  );

  const summaryCards = useMemo(() => ([
    {
      label: 'Aktif Pazaryeri',
      value: marketplaces.filter((item) => item.status === 'Bagli').length,
      helper: 'Canli veri akisi veren kanal'
    },
    {
      label: 'Entegre SKU',
      value: marketplaces.reduce((sum, item) => sum + Number(item.products || 0), 0),
      helper: 'Pazaryerlerine acik toplam urun'
    },
    {
      label: 'Ortalama Saglik',
      value: `%${Math.round(marketplaces.reduce((sum, item) => sum + Number(item.health || 0), 0) / Math.max(1, marketplaces.length))}`,
      helper: 'Baglanti ve webhook skoru'
    },
    {
      label: 'Gunluk Siparis',
      value: marketplaces.reduce((sum, item) => sum + Number(item.orders || 0), 0),
      helper: 'Marketplace kaynakli siparis'
    }
  ]), [marketplaces]);

  const load = useCallback(async (signal) => {
    try {
      setLoading(true);
      const res = await fetchWithTimeout('/api/admin/integrations/state', { signal }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Entegrasyon durumu alinamadi');
      const nextMarketplaces = Array.isArray(data?.marketplaces) ? data.marketplaces : defaultMarketplaces;
      setMarketplaces(nextMarketplaces);
      setSelectedName((prev) => nextMarketplaces.some((item) => item.name === prev) ? prev : nextMarketplaces[0]?.name || prev);
      setToggles((prev) => ({ ...prev, ...(data?.toggles || {}) }));
      setCatalogSettings((prev) => ({ ...prev, ...(data?.catalogSettings || {}) }));
      setFeedExports(Array.isArray(data?.feedExports) ? data.feedExports : defaultFeedExports);
      setWebhooks(Array.isArray(data?.webhooks) ? data.webhooks : defaultWebhooks);
      setSyncLogs(Array.isArray(data?.syncLogs) ? data.syncLogs : []);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        toast.warning(error?.message || 'Entegrasyon verisi zamaninda yuklenemedi, varsayilan panel acildi');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const patchSelectedMarketplace = (field, value) => {
    setMarketplaces((prev) => prev.map((item) => (
      item.name === selectedName ? { ...item, [field]: value } : item
    )));
  };

  const handleToggle = async (key) => {
    const nextValue = !toggles[key];
    setToggles((prev) => ({ ...prev, [key]: nextValue }));
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/integrations/toggles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: nextValue })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Genel ayar kaydedilemedi');
      if (data?.state?.toggles) {
        setToggles((prev) => ({ ...prev, ...data.state.toggles }));
      }
      toast.success('Genel entegrasyon ayari guncellendi');
    } catch (error) {
      toast.error(error?.message || 'Genel ayar kaydedilemedi');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleCatalogToggle = async (key) => {
    const nextValue = !catalogSettings[key];
    setCatalogSettings((prev) => ({ ...prev, [key]: nextValue }));
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/integrations/catalog-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: nextValue })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Katalog ayari kaydedilemedi');
      setCatalogSettings((prev) => ({ ...prev, ...(data?.state?.catalogSettings || {}) }));
      toast.success('Katalog ayari guncellendi');
    } catch (error) {
      toast.error(error?.message || 'Katalog ayari kaydedilemedi');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const saveMarketplace = async () => {
    if (!selectedMarketplace) return;
    try {
      setBusy(true);
      const payload = {
        commissionRate: Number(selectedMarketplace.commissionRate || 0),
        priceMarkup: Number(selectedMarketplace.priceMarkup || 0),
        warehouse: selectedMarketplace.warehouse || '',
        cargoTemplate: selectedMarketplace.cargoTemplate || '',
        syncStock: !!selectedMarketplace.syncStock,
        syncPrice: !!selectedMarketplace.syncPrice,
        syncOrders: !!selectedMarketplace.syncOrders,
        plateLookup: !!selectedMarketplace.plateLookup,
        oemLookup: !!selectedMarketplace.oemLookup
      };
      const res = await fetchWithTimeout(`/api/admin/integrations/marketplaces/${encodeURIComponent(selectedMarketplace.name)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kanal ayarlari kaydedilemedi');
      setMarketplaces(Array.isArray(data?.state?.marketplaces) ? data.state.marketplaces : marketplaces);
      toast.success(`${selectedMarketplace.name} ayarlari kaydedildi`);
    } catch (error) {
      toast.error(error?.message || 'Kanal ayarlari kaydedilemedi');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const runConnectionTest = async (name) => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/integrations/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Baglanti testi basarisiz');
      if (Array.isArray(data?.state?.marketplaces)) setMarketplaces(data.state.marketplaces);
      if (Array.isArray(data?.state?.syncLogs)) setSyncLogs(data.state.syncLogs);
      toast.success(`${name} baglanti testi basarili`);
    } catch (error) {
      toast.error(error?.message || 'Baglanti testi basarisiz');
    } finally {
      setBusy(false);
    }
  };

  const runSync = async (payload) => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/integrations/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Senkronizasyon basarisiz');
      if (Array.isArray(data?.state?.marketplaces)) setMarketplaces(data.state.marketplaces);
      if (Array.isArray(data?.state?.syncLogs)) setSyncLogs(data.state.syncLogs);
      if (Array.isArray(data?.state?.feedExports)) setFeedExports(data.state.feedExports);
      toast.success(payload.all ? 'Tum kanallar senkronize edildi' : `${payload.name} senkronize edildi`);
    } catch (error) {
      toast.error(error?.message || 'Senkronizasyon basarisiz');
    } finally {
      setBusy(false);
    }
  };

  const runFeed = async (key) => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout(`/api/admin/integrations/feeds/${key}/run`, { method: 'POST' }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Feed guncellenemedi');
      if (Array.isArray(data?.state?.feedExports)) setFeedExports(data.state.feedExports);
      if (Array.isArray(data?.state?.syncLogs)) setSyncLogs(data.state.syncLogs);
      toast.success(`${data?.feed?.label || 'Feed'} guncellendi`);
    } catch (error) {
      toast.error(error?.message || 'Feed guncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  const openKeys = async () => {
    try {
      setBusy(true);
      setKeysOpen(true);
      const res = await fetchWithTimeout('/api/admin/integrations/api-keys', {}, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'API anahtarlari alinamadi');
      setApiKeys(data?.keys || {});
    } catch (error) {
      toast.error(error?.message || 'API anahtarlari alinamadi');
      setApiKeys({});
    } finally {
      setBusy(false);
    }
  };

  const saveKeys = async () => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/integrations/api-keys', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiKeys || {})
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'API anahtarlari kaydedilemedi');
      setApiKeys(data?.keys || apiKeys || {});
      toast.success('API anahtarlari kaydedildi');
      setKeysOpen(false);
    } catch (error) {
      toast.error(error?.message || 'API anahtarlari kaydedilemedi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h5" fontWeight={800}>Entegrasyon Merkezi</Typography>
            <Typography variant="body2" color="text.secondary">
              Oto yedek parca operasyonu icin pazaryeri, OEM/plaka arama, bayi feed ve servis baglantilarini tek merkezden yonetin.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button variant="contained" startIcon={<SyncAlt />} onClick={() => runSync({ all: true })} disabled={busy}>
              Toplu Sync
            </Button>
            <Button variant="outlined" onClick={() => load()} disabled={busy}>
              Yenile
            </Button>
            <Button variant="outlined" startIcon={<Hub />} onClick={openKeys} disabled={busy}>
              API Anahtarlari
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.label}>
            <Paper sx={{ p: 2.5, borderRadius: 4, height: '100%' }}>
              <Typography variant="body2" color="text.secondary">{card.label}</Typography>
              <Typography variant="h4" fontWeight={900} sx={{ my: 0.5 }}>{card.value}</Typography>
              <Typography variant="caption" color="text.secondary">{card.helper}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Storefront color="primary" />
              <Typography variant="h6" fontWeight={800}>Pazaryeri Baglantilari</Typography>
            </Stack>
            <Grid container spacing={2}>
              {marketplaces.map((item) => (
                <Grid item xs={12} md={6} key={item.name}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: 3,
                      height: '100%',
                      cursor: 'pointer',
                      borderColor: selectedName === item.name ? 'primary.main' : 'divider'
                    }}
                    onClick={() => setSelectedName(item.name)}
                  >
                    <Stack spacing={1.2}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography fontWeight={800}>{item.name}</Typography>
                        <Chip label={item.status} size="small" color={item.color} />
                      </Stack>
                      <Typography variant="body2" color="text.secondary">
                        {item.products} SKU, {item.orders} siparis, {item.warehouse}
                      </Typography>
                      <LinearProgress value={item.health} variant="determinate" color={metricColor(item.health)} sx={{ height: 8, borderRadius: 999 }} />
                      <Typography variant="caption" color="text.secondary">{item.connectionMessage}</Typography>
                      <Stack direction="row" spacing={1}>
                        <Button size="small" variant="outlined" onClick={(e) => { e.stopPropagation(); runSync({ name: item.name }); }}>Sync</Button>
                        <Button size="small" variant="text" onClick={(e) => { e.stopPropagation(); runConnectionTest(item.name); }}>Test</Button>
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <SettingsEthernet color="primary" />
              <Typography variant="h6" fontWeight={800}>Kanal Ayarlari</Typography>
            </Stack>
            {!selectedMarketplace ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <Stack spacing={2}>
                <Typography fontWeight={800}>{selectedMarketplace.name}</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Komisyon (%)" type="number" value={selectedMarketplace.commissionRate || 0} onChange={(e) => patchSelectedMarketplace('commissionRate', Number(e.target.value))} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Markup (%)" type="number" value={selectedMarketplace.priceMarkup || 0} onChange={(e) => patchSelectedMarketplace('priceMarkup', Number(e.target.value))} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Depo" value={selectedMarketplace.warehouse || ''} onChange={(e) => patchSelectedMarketplace('warehouse', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Kargo Sablonu" value={selectedMarketplace.cargoTemplate || ''} onChange={(e) => patchSelectedMarketplace('cargoTemplate', e.target.value)} />
                  </Grid>
                </Grid>
                <Divider />
                <FormControlLabel control={<Switch checked={!!selectedMarketplace.syncStock} onChange={() => patchSelectedMarketplace('syncStock', !selectedMarketplace.syncStock)} />} label="Stok senkronu" />
                <FormControlLabel control={<Switch checked={!!selectedMarketplace.syncPrice} onChange={() => patchSelectedMarketplace('syncPrice', !selectedMarketplace.syncPrice)} />} label="Fiyat senkronu" />
                <FormControlLabel control={<Switch checked={!!selectedMarketplace.syncOrders} onChange={() => patchSelectedMarketplace('syncOrders', !selectedMarketplace.syncOrders)} />} label="Siparis cekme" />
                <FormControlLabel control={<Switch checked={!!selectedMarketplace.plateLookup} onChange={() => patchSelectedMarketplace('plateLookup', !selectedMarketplace.plateLookup)} />} label="Plaka esleme" />
                <FormControlLabel control={<Switch checked={!!selectedMarketplace.oemLookup} onChange={() => patchSelectedMarketplace('oemLookup', !selectedMarketplace.oemLookup)} />} label="OEM esleme" />
                <Stack direction="row" spacing={1}>
                  <Button variant="contained" onClick={saveMarketplace} disabled={busy}>Kaydet</Button>
                  <Button variant="outlined" onClick={() => runConnectionTest(selectedMarketplace.name)} disabled={busy}>Baglanti Testi</Button>
                </Stack>
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <PrecisionManufacturing color="primary" />
              <Typography variant="h6" fontWeight={800}>Katalog Ozellikleri</Typography>
            </Stack>
            <Stack spacing={1}>
              <FormControlLabel control={<Switch checked={!!catalogSettings.plateSearch} onChange={() => handleCatalogToggle('plateSearch')} disabled={busy || loading} />} label="Plakadan arama" />
              <FormControlLabel control={<Switch checked={!!catalogSettings.oemSearch} onChange={() => handleCatalogToggle('oemSearch')} disabled={busy || loading} />} label="OEM kod arama" />
              <FormControlLabel control={<Switch checked={!!catalogSettings.vinSearch} onChange={() => handleCatalogToggle('vinSearch')} disabled={busy || loading} />} label="VIN ile dogrulama" />
              <FormControlLabel control={<Switch checked={!!catalogSettings.dealerPricing} onChange={() => handleCatalogToggle('dealerPricing')} disabled={busy || loading} />} label="Bayi fiyat listesi" />
              <FormControlLabel control={<Switch checked={!!catalogSettings.bulkPriceRules} onChange={() => handleCatalogToggle('bulkPriceRules')} disabled={busy || loading} />} label="Toplu fiyat kurali" />
              <FormControlLabel control={<Switch checked={!!catalogSettings.xmlImport} onChange={() => handleCatalogToggle('xmlImport')} disabled={busy || loading} />} label="XML import robotu" />
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Insights color="primary" />
              <Typography variant="h6" fontWeight={800}>Servis Baglantilari</Typography>
            </Stack>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.analytics} onChange={() => handleToggle('analytics')} disabled={busy || loading} />} label="Google Analytics" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.searchConsole} onChange={() => handleToggle('searchConsole')} disabled={busy || loading} />} label="Search Console" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.facebookCapi} onChange={() => handleToggle('facebookCapi')} disabled={busy || loading} />} label="Facebook CAPI" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.sms} onChange={() => handleToggle('sms')} disabled={busy || loading} />} label="SMS Servisi" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.apiService} onChange={() => handleToggle('apiService')} disabled={busy || loading} />} label="REST API" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.xmlRobot} onChange={() => handleToggle('xmlRobot')} disabled={busy || loading} />} label="XML Robotu" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.plateLookup} onChange={() => handleToggle('plateLookup')} disabled={busy || loading} />} label="Plaka API" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.oemLookup} onChange={() => handleToggle('oemLookup')} disabled={busy || loading} />} label="OEM API" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel control={<Switch checked={toggles.dealerFeed} onChange={() => handleToggle('dealerFeed')} disabled={busy || loading} />} label="Bayi Feed" />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Feed color="primary" />
              <Typography variant="h6" fontWeight={800}>Feed ve Disa Aktarimlar</Typography>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Feed</TableCell>
                  <TableCell>Tur</TableCell>
                  <TableCell>Urun</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell>Son Calisma</TableCell>
                  <TableCell align="right">Islem</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {feedExports.map((feed) => (
                  <TableRow key={feed.key} hover>
                    <TableCell>{feed.label}</TableCell>
                    <TableCell><Chip label={feed.type} size="small" variant="outlined" /></TableCell>
                    <TableCell>{feed.productCount}</TableCell>
                    <TableCell><Chip label={feed.status} size="small" color={feed.status === 'Guncel' ? 'success' : 'warning'} /></TableCell>
                    <TableCell>{feed.lastRun}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button size="small" onClick={() => runFeed(feed.key)} disabled={busy}>Yenile</Button>
                        <Button
                          size="small"
                          startIcon={<Api />}
                          onClick={() => {
                            const previewUrl = feedPreviewMap[feed.key];
                            if (!previewUrl) {
                              toast.info('Bu feed icin onizleme linki bulunmuyor');
                              return;
                            }
                            window.open(previewUrl, '_blank');
                          }}
                        >
                          Ac
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <LinkIcon color="primary" />
              <Typography variant="h6" fontWeight={800}>Webhook ve Servis Sagligi</Typography>
            </Stack>
            <Stack spacing={1.5}>
              {webhooks.map((hook) => (
                <Paper key={hook.name} variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                  <Stack spacing={1}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography fontWeight={700}>{hook.name}</Typography>
                      <Chip label={hook.status} size="small" color={hook.status === 'Saglikli' ? 'success' : 'warning'} />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">Son olay: {hook.lastEvent}</Typography>
                    <LinearProgress value={hook.successRate} variant="determinate" color={metricColor(hook.successRate)} sx={{ height: 8, borderRadius: 999 }} />
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, borderRadius: 4 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <CloudDone color="primary" />
          <Typography variant="h6" fontWeight={800}>Son Senkronizasyon Hareketleri</Typography>
        </Stack>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Kanal</TableCell>
              <TableCell>Islem</TableCell>
              <TableCell>Sonuc</TableCell>
              <TableCell>Zaman</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : syncLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                  <Typography variant="body2" color="text.secondary">Kayit bulunmuyor</Typography>
                </TableCell>
              </TableRow>
            ) : syncLogs.map((log, index) => (
              <TableRow key={`${log.channel}-${index}`} hover>
                <TableCell>{log.channel}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell><Chip label={log.result} size="small" color={log.result === 'Basarili' ? 'success' : 'warning'} /></TableCell>
                <TableCell>{log.time}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={keysOpen} onClose={() => setKeysOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>API Anahtarlari</DialogTitle>
        <DialogContent dividers>
          {apiKeys == null ? (
            <Box sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : (
            <Stack spacing={2} sx={{ mt: 1 }}>
              {Object.keys(apiKeys).map((key) => (
                <TextField
                  key={key}
                  label={key}
                  value={apiKeys[key] ?? ''}
                  onChange={(e) => setApiKeys((prev) => ({ ...(prev || {}), [key]: e.target.value }))}
                  fullWidth
                />
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setKeysOpen(false)} disabled={busy}>Kapat</Button>
          <Button variant="contained" onClick={saveKeys} disabled={busy || apiKeys == null}>Kaydet</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default IntegrationCenterV2;
