import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Stack, Chip, LinearProgress,
  FormControlLabel, Switch, Table, TableBody, TableCell, TableHead, TableRow, Button, CircularProgress
} from '@mui/material';
import {
  TravelExplore, AutoAwesome, Instagram, Facebook, Search, Article
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

// #region debug-point E:seo-load-helper
const reportSeoDebug = () => {};
// #endregion

const defaultSeoScores = [
  { label: 'Teknik SEO', value: 92, color: 'success' },
  { label: 'Icerik Skoru', value: 84, color: 'primary' },
  { label: 'Mobil Uyumluluk', value: 96, color: 'success' },
  { label: 'Sosyal Meta', value: 78, color: 'warning' },
];

const defaultCompetitorRows = [
  { domain: 'rakip-magaza.com', visibility: 78, keywords: 1240, gap: '18 ana kelime' },
  { domain: 'premiumstore.com', visibility: 71, keywords: 980, gap: '12 ana kelime' },
  { domain: 'luxmarket.com', visibility: 64, keywords: 810, gap: '9 ana kelime' },
];

const SeoSocialCenter = () => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [seoScores, setSeoScores] = useState(defaultSeoScores);
  const [competitorRows, setCompetitorRows] = useState(defaultCompetitorRows);
  const [settings, setSettings] = useState({
    autoSeo: true,
    schema: true,
    instagram: true,
    facebook: true,
    whatsappOrder: true,
    searchVolume: false,
  });

  const load = async (signal) => {
    try {
      setLoading(true);
      // #region debug-point E:seo-load-start
      reportSeoDebug('seo load start', { loading: true });
      // #endregion
      const res = await fetchWithTimeout('/api/admin/seo-social', { signal }, 4000);
      // #region debug-point E:seo-load-response
      reportSeoDebug('seo load response', { ok: res.ok, status: res.status });
      // #endregion
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'SEO verisi alınamadı');
      // #region debug-point E:seo-load-success
      reportSeoDebug('seo load success', {
        scores: Array.isArray(data?.scores) ? data.scores.length : -1,
        competitors: Array.isArray(data?.competitors) ? data.competitors.length : -1
      });
      // #endregion
      if (Array.isArray(data?.scores)) setSeoScores(data.scores);
      if (Array.isArray(data?.competitors)) setCompetitorRows(data.competitors);
      if (data?.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
    } catch (error) {
      // #region debug-point E:seo-load-error
      reportSeoDebug('seo load error', { message: error?.message || 'unknown-error', aborted: error?.name === 'AbortError' });
      // #endregion
      if (error?.name !== 'AbortError') toast.warning(error?.message || 'SEO verisi zamaninda yuklenemedi, varsayilan panel acildi');
    } finally {
      // #region debug-point E:seo-load-finally
      reportSeoDebug('seo load finally', { loading: false });
      // #endregion
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);

  const toggle = async (key) => {
    try {
      const nextValue = !settings[key];
      setSettings((prev) => ({ ...prev, [key]: nextValue }));
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/seo-social/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: nextValue })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Güncelleme başarısız');
      toast.success('SEO / sosyal ayari guncellendi');
    } catch (error) {
      toast.error(error?.message || 'Güncelleme başarısız');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const refreshCompetitors = async () => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/seo-social/competitors/refresh', { method: 'POST' }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Analiz yenilenemedi');
      if (data?.state?.competitors) setCompetitorRows(data.state.competitors);
      if (data?.state?.scores) setSeoScores(data.state.scores);
      toast.success('Analiz yenilendi');
    } catch (error) {
      toast.error(error?.message || 'Analiz yenilenemedi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>SEO ve Sosyal Medya Merkezi</Typography>
        <Typography variant="body2" color="text.secondary">
          README'deki SEO analiz, otomatik icerik, sosyal medya ve WhatsApp siparis akisini yonetin.
        </Typography>
      </Box>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {seoScores.map((score) => (
          <Grid item xs={12} sm={6} md={3} key={score.label}>
            <Paper sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="body2" color="text.secondary">{score.label}</Typography>
              <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>{score.value}</Typography>
              <LinearProgress
                variant="determinate"
                value={score.value}
                color={score.color}
                sx={{ mt: 1.5, height: 8, borderRadius: 4 }}
              />
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <TravelExplore color="primary" />
              <Typography variant="h6" fontWeight={700}>SEO Otomasyonlari</Typography>
            </Box>
            <Stack spacing={1}>
              <FormControlLabel control={<Switch checked={settings.autoSeo} onChange={() => toggle('autoSeo')} disabled={busy || loading} />} label="Otomatik SEO icerik olusturma" />
              <FormControlLabel control={<Switch checked={settings.schema} onChange={() => toggle('schema')} disabled={busy || loading} />} label="Schema.org ve sosyal meta senkronizasyonu" />
              <FormControlLabel control={<Switch checked={settings.searchVolume} onChange={() => toggle('searchVolume')} disabled={busy || loading} />} label="Google arama hacmi veri baglantisi" />
              <FormControlLabel control={<Switch checked={settings.whatsappOrder} onChange={() => toggle('whatsappOrder')} disabled={busy || loading} />} label="WhatsApp siparis butonu ve olay takibi" />
            </Stack>

            <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 2.5 }}>
              <Typography fontWeight={700} gutterBottom>Onerilen Aksiyonlar</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip icon={<Article />} label="Kategori meta alanlari" />
                <Chip icon={<Search />} label="Rakip anahtar kelime takibi" />
                <Chip icon={<AutoAwesome />} label="Blog icerik planlama" />
              </Stack>
            </Paper>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Search color="primary" />
                <Typography variant="h6" fontWeight={700}>Rakip SEO Analizi</Typography>
              </Box>
              <Button size="small" variant="outlined" onClick={refreshCompetitors} disabled={busy || loading}>
                {busy ? <CircularProgress size={16} /> : 'Analiz Yenile'}
              </Button>
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Domain</TableCell>
                  <TableCell>Gorunurluk</TableCell>
                  <TableCell>Anahtar Kelime</TableCell>
                  <TableCell>Firsat Boslugu</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {competitorRows.map((row) => (
                  <TableRow key={row.domain} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{row.domain}</TableCell>
                    <TableCell>
                      <Chip size="small" label={`%${row.visibility}`} color={row.visibility > 70 ? 'success' : 'warning'} />
                    </TableCell>
                    <TableCell>{row.keywords.toLocaleString('tr-TR')}</TableCell>
                    <TableCell>{row.gap}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Instagram color="primary" />
              <Typography variant="h6" fontWeight={700}>Sosyal Kanal Baglantilari</Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                  <Stack spacing={1}>
                    <Typography fontWeight={700}>Instagram Shopping</Typography>
                    <Typography variant="body2" color="text.secondary">Urun etiketi, kampanya ve katalog yayini hazir.</Typography>
                    <FormControlLabel control={<Switch checked={settings.instagram} onChange={() => toggle('instagram')} disabled={busy || loading} />} label="Aktif baglanti" />
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                  <Stack spacing={1}>
                    <Typography fontWeight={700}>Facebook Commerce</Typography>
                    <Typography variant="body2" color="text.secondary">Catalog feed, CAPI ve kampanya izleme etkin.</Typography>
                    <FormControlLabel control={<Switch checked={settings.facebook} onChange={() => toggle('facebook')} disabled={busy || loading} />} label="Aktif baglanti" />
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                  <Stack spacing={1}>
                    <Typography fontWeight={700}>WhatsApp Siparis</Typography>
                    <Typography variant="body2" color="text.secondary">Mesaj sablonlari ve tiklama takibi panelden yonetilir.</Typography>
                    <Chip icon={<Facebook />} label="Event tracking hazir" size="small" />
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default SeoSocialCenter;
