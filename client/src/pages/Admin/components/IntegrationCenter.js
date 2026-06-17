import React, { useEffect, useMemo, useState } from 'react';
import {
    Container, Typography, Grid, Paper, Box, Stack, Chip, Button, Switch,
    FormControlLabel, Table, TableBody, TableCell, TableHead, TableRow, LinearProgress,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, CircularProgress
} from '@mui/material';
import {
    SyncAlt, Storefront, Insights, Feed, CloudDone, Sms, Api, FileDownload, CheckCircle, Schedule, Hub
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

// #region debug-point B:integration-load-helper
const reportIntegrationDebug = () => {};
// #endregion

const marketplaceTemplate = [
    { name: 'Trendyol', status: 'Bagli', products: 128, orders: 14, color: 'success', health: 92, lastSync: '3 dk once' },
    { name: 'n11', status: 'Hazir', products: 0, orders: 0, color: 'warning', health: 54, lastSync: 'Baglanti bekliyor' },
    { name: 'Hepsiburada', status: 'Bagli', products: 84, orders: 9, color: 'success', health: 88, lastSync: '12 dk once' },
    { name: 'Amazon', status: 'Pilot', products: 42, orders: 4, color: 'info', health: 67, lastSync: '27 dk once' },
];

const feedEndpoints = [
    { label: 'Google Merchant Feed', path: '/api/integrations/google-merchant/feed.xml', type: 'XML' },
    { label: 'Facebook Catalog Feed', path: '/api/integrations/facebook-catalog/feed.xml', type: 'XML' },
    { label: 'Cimri / Akakce Feed', path: '/api/integrations/price-comparison/xml/cimri', type: 'XML' },
    { label: 'Urun Export (XML)', path: '/api/exports/products.xml', type: 'XML' },
];

const accountingSystems = [
    'Parasut',
    'Mikro',
    'Logo',
    'Nebim',
];

const IntegrationCenter = () => {
    const [marketplaceIntegrations, setMarketplaceIntegrations] = useState(marketplaceTemplate);
    const [toggles, setToggles] = useState({
        analytics: true,
        searchConsole: true,
        facebookCapi: true,
        sms: false,
        apiService: true,
        xmlRobot: true,
    });
    const [syncLogs, setSyncLogs] = useState([
        { channel: 'Trendyol', action: 'Stok senkronize edildi', result: 'Basarili', time: 'Az once' },
        { channel: 'Google Merchant Feed', action: 'XML feed uretildi', result: 'Basarili', time: '8 dk once' },
        { channel: 'n11', action: 'API anahtari kontrol edildi', result: 'Bekliyor', time: '18 dk once' },
    ]);
    const [selectedFilter, setSelectedFilter] = useState('Tumu');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [keysOpen, setKeysOpen] = useState(false);
    const [apiKeys, setApiKeys] = useState(null);

    const load = async (signal) => {
        try {
            setLoading(true);
            // #region debug-point B:integration-load-start
            reportIntegrationDebug('integration load start', { loading: true });
            // #endregion
            const res = await fetchWithTimeout('/api/admin/integrations/state', { signal }, 4000);
            // #region debug-point B:integration-load-response
            reportIntegrationDebug('integration load response', { ok: res.ok, status: res.status });
            // #endregion
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Entegrasyon durumu alinamadi');
            // #region debug-point B:integration-load-success
            reportIntegrationDebug('integration load success', {
                marketplaces: Array.isArray(data?.marketplaces) ? data.marketplaces.length : -1,
                logs: Array.isArray(data?.syncLogs) ? data.syncLogs.length : -1
            });
            // #endregion
            if (Array.isArray(data?.marketplaces)) setMarketplaceIntegrations(data.marketplaces);
            if (data?.toggles) setToggles((prev) => ({ ...prev, ...data.toggles }));
            if (Array.isArray(data?.syncLogs)) setSyncLogs(data.syncLogs);
        } catch (error) {
            // #region debug-point B:integration-load-error
            reportIntegrationDebug('integration load error', { message: error?.message || 'unknown-error', aborted: error?.name === 'AbortError' });
            // #endregion
            if (error?.name !== 'AbortError') toast.warning(error?.message || 'Entegrasyon verisi zamaninda yuklenemedi, varsayilan durum kullaniliyor');
        } finally {
            // #region debug-point B:integration-load-finally
            reportIntegrationDebug('integration load finally', { loading: false });
            // #endregion
            setLoading(false);
        }
    };

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, []);

    const handleToggle = async (key) => {
        try {
            const nextValue = !toggles[key];
            setToggles((prev) => ({ ...prev, [key]: nextValue }));
            setBusy(true);
            const res = await fetchWithTimeout('/api/admin/integrations/toggles', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ [key]: nextValue })
            }, 4000);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Guncelleme basarisiz');
            toast.success('Entegrasyon ayari guncellendi');
        } catch (error) {
            toast.error(error?.message || 'Guncelleme basarisiz');
            await load();
        } finally {
            setBusy(false);
        }
    };

    const filteredIntegrations = useMemo(() => {
        if (selectedFilter === 'Tumu') {
            return marketplaceIntegrations;
        }

        return marketplaceIntegrations.filter((item) => item.status === selectedFilter);
    }, [marketplaceIntegrations, selectedFilter]);

    const summaryCards = useMemo(() => ([
        {
            label: 'Aktif baglanti',
            value: marketplaceIntegrations.filter((item) => item.status === 'Bagli').length,
            helper: 'Pazaryeri entegrasyonu calisiyor',
            color: 'success'
        },
        {
            label: 'Ortalama saglik',
            value: `%${Math.round(marketplaceIntegrations.reduce((sum, item) => sum + item.health, 0) / marketplaceIntegrations.length)}`,
            helper: 'Senkronizasyon kararlilik puani',
            color: 'primary'
        },
        {
            label: 'Bugunku sync',
            value: 27,
            helper: 'Basarili veri akisi',
            color: 'secondary'
        },
        {
            label: 'Acil takip',
            value: marketplaceIntegrations.filter((item) => item.health < 70).length,
            helper: 'Optimizasyon bekleyen kanal',
            color: 'warning'
        }
    ]), [marketplaceIntegrations]);

    const handleSyncChannel = async (name) => {
        try {
            setBusy(true);
            const res = await fetchWithTimeout('/api/admin/integrations/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            }, 4000);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Sync basarisiz');
            const state = data?.state;
            if (state?.marketplaces) setMarketplaceIntegrations(state.marketplaces);
            if (state?.syncLogs) setSyncLogs(state.syncLogs);
            toast.success(`${name} senkronizasyonu tamamlandi`);
        } catch (error) {
            toast.error(error?.message || 'Sync basarisiz');
        } finally {
            setBusy(false);
        }
    };

    const handleBulkSync = async () => {
        try {
            setBusy(true);
            const res = await fetchWithTimeout('/api/admin/integrations/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ all: true })
            }, 4000);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Toplu sync basarisiz');
            const state = data?.state;
            if (state?.marketplaces) setMarketplaceIntegrations(state.marketplaces);
            if (state?.syncLogs) setSyncLogs(state.syncLogs);
            toast.success('Tum baglantilar icin toplu sync baslatildi');
        } catch (error) {
            toast.error(error?.message || 'Toplu sync basarisiz');
        } finally {
            setBusy(false);
        }
    };

    const openKeys = async () => {
        try {
            setKeysOpen(true);
            setBusy(true);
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
            if (!res.ok) throw new Error(data?.message || 'Kaydetme basarisiz');
            setApiKeys(data?.keys || apiKeys || {});
            toast.success('API anahtarlari kaydedildi');
            setKeysOpen(false);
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
                        <Typography variant="h5" fontWeight={800}>Entegrasyon Merkezi</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Pazaryeri, analitik, XML feed, muhasebe ve API servislerini tek panelden yonetin.
                        </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <Button variant="contained" startIcon={<SyncAlt />} onClick={handleBulkSync} sx={{ textTransform: 'none', fontWeight: 800 }}>
                            Toplu Sync
                        </Button>
                        <Button variant="outlined" startIcon={<Hub />} sx={{ textTransform: 'none', fontWeight: 800 }} onClick={openKeys}>
                            API Anahtarlarini Yonet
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
                            <LinearProgress value={typeof card.value === 'number' ? Math.min(card.value * 25, 100) : parseInt(String(card.value).replace('%', ''), 10)} variant="determinate" color={card.color} sx={{ mt: 1.5, height: 8, borderRadius: 999 }} />
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                    <Paper sx={{ p: 2, borderRadius: 4 }}>
                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }}>
                            <Typography variant="body2" fontWeight={800}>Pazaryeri durumu filtreleri</Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {['Tumu', 'Bagli', 'Hazir', 'Pilot'].map((filter) => (
                                    <Chip
                                        key={filter}
                                        label={filter}
                                        color={selectedFilter === filter ? 'secondary' : 'default'}
                                        variant={selectedFilter === filter ? 'filled' : 'outlined'}
                                        onClick={() => setSelectedFilter(filter)}
                                        sx={{ fontWeight: 700 }}
                                    />
                                ))}
                            </Stack>
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                <Grid item xs={12} md={7}>
                    <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Storefront color="primary" />
                            <Typography variant="h6" fontWeight={800}>Pazaryeri baglantilari</Typography>
                        </Box>
                        <Grid container spacing={2}>
                            {filteredIntegrations.map((item) => (
                                <Grid item xs={12} md={6} key={item.name}>
                                    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                                        <Stack spacing={1.4}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Typography fontWeight={800}>{item.name}</Typography>
                                                <Chip label={item.status} color={item.color} size="small" />
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">
                                                {item.products} urun, {item.orders} siparis senkronize edildi.
                                            </Typography>
                                            <Box>
                                                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                                                    <Typography variant="caption" color="text.secondary">Baglanti sagligi</Typography>
                                                    <Typography variant="caption" fontWeight={700}>%{item.health}</Typography>
                                                </Stack>
                                                <LinearProgress value={item.health} variant="determinate" color={item.health >= 80 ? 'success' : item.health >= 65 ? 'warning' : 'error'} sx={{ height: 8, borderRadius: 999 }} />
                                            </Box>
                                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                <Chip icon={<Schedule />} label={item.lastSync} size="small" variant="outlined" />
                                                <Button size="small" variant="outlined" startIcon={<SyncAlt />} onClick={() => handleSyncChannel(item.name)}>
                                                    Senkronize Et
                                                </Button>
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
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Insights color="primary" />
                            <Typography variant="h6" fontWeight={800}>Olcumleme ve API servisi</Typography>
                        </Box>
                        <Stack spacing={1}>
                            <FormControlLabel control={<Switch checked={toggles.analytics} onChange={() => handleToggle('analytics')} disabled={busy || loading} />} label="Google Analytics baglantisi" />
                            <FormControlLabel control={<Switch checked={toggles.searchConsole} onChange={() => handleToggle('searchConsole')} disabled={busy || loading} />} label="Google Search Console baglantisi" />
                            <FormControlLabel control={<Switch checked={toggles.facebookCapi} onChange={() => handleToggle('facebookCapi')} disabled={busy || loading} />} label="Facebook CAPI olay aktarimi" />
                            <FormControlLabel control={<Switch checked={toggles.apiService} onChange={() => handleToggle('apiService')} disabled={busy || loading} />} label="Musteri API servisi erisimi" />
                            <FormControlLabel control={<Switch checked={toggles.sms} onChange={() => handleToggle('sms')} disabled={busy || loading} />} label="SMS servis entegrasyonu" />
                        </Stack>

                        <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 3 }}>
                            <Typography fontWeight={800} gutterBottom>Canli durum ozeti</Typography>
                            <Stack spacing={1.2}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <CheckCircle color="success" fontSize="small" />
                                        <Typography variant="body2">Webhook teslimati</Typography>
                                    </Stack>
                                    <Chip label="Saglikli" color="success" size="small" />
                                </Stack>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Feed color="primary" fontSize="small" />
                                        <Typography variant="body2">Merchant XML feed</Typography>
                                    </Stack>
                                    <Chip label="Guncel" color="primary" size="small" />
                                </Stack>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Api color="warning" fontSize="small" />
                                        <Typography variant="body2">API kota kullanimi</Typography>
                                    </Stack>
                                    <Chip label="%63" color="warning" size="small" />
                                </Stack>
                            </Stack>
                        </Paper>
                    </Paper>
                </Grid>
            </Grid>

            <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Feed color="primary" />
                            <Typography variant="h6" fontWeight={800}>Feed ve disa aktarimlar</Typography>
                        </Box>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Kaynak</TableCell>
                                    <TableCell>Tur</TableCell>
                                    <TableCell>Endpoint</TableCell>
                                    <TableCell align="right">Islem</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {feedEndpoints.map((feed) => (
                                    <TableRow key={feed.label} hover>
                                        <TableCell>{feed.label}</TableCell>
                                        <TableCell><Chip label={feed.type} size="small" variant="outlined" /></TableCell>
                                        <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{feed.path}</TableCell>
                                        <TableCell align="right">
                                            <Button size="small" startIcon={<FileDownload />} onClick={() => window.open(feed.path, '_blank')}>
                                                Olustur
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <CloudDone color="primary" />
                            <Typography variant="h6" fontWeight={800}>Muhasebe ve operasyon partnerleri</Typography>
                        </Box>
                        <Stack spacing={1.5}>
                            {accountingSystems.map((item) => (
                                <Paper key={item} variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box>
                                            <Typography fontWeight={700}>{item}</Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Siparis, e-fatura ve stok akisina hazir baglanti.
                                            </Typography>
                                        </Box>
                                        <Chip label="Hazir" color="success" size="small" />
                                    </Box>
                                </Paper>
                            ))}

                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', pt: 1 }}>
                                <Chip icon={<Sms />} label="SMS" />
                                <Chip icon={<Api />} label="REST API" />
                                <Chip icon={<Feed />} label="XML Robotu" />
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12}>
                    <Paper sx={{ p: 3, borderRadius: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <SyncAlt color="primary" />
                            <Typography variant="h6" fontWeight={800}>Son senkronizasyon hareketleri</Typography>
                        </Box>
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
                                {syncLogs.map((log, index) => (
                                    <TableRow key={`${log.channel}-${index}`} hover>
                                        <TableCell>{log.channel}</TableCell>
                                        <TableCell>{log.action}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={log.result}
                                                size="small"
                                                color={log.result === 'Basarili' ? 'success' : 'warning'}
                                            />
                                        </TableCell>
                                        <TableCell>{log.time}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Paper>
                </Grid>
            </Grid>

            <Dialog open={keysOpen} onClose={() => setKeysOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>API Anahtarları</DialogTitle>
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

export default IntegrationCenter;
