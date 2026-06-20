import React, { useCallback, useEffect, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Stack, Chip, Switch,
  FormControlLabel, Table, TableBody, TableCell, TableHead, TableRow, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material';
import {
  SupportAgent, WhatsApp, Email, LocalOffer, ShoppingCart, MailOutline, Campaign
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

// #region debug-point C:support-load-helper
const reportSupportDebug = () => {};
// #endregion

const SupportAutomationCenter = () => {
  const [flows, setFlows] = useState({
    liveSupport: true,
    whatsapp: true,
    bulkMail: true,
    cartReminder: true,
    exitOffer: true,
    points: true,
    recommendation: true,
  });
  const [queueRows, setQueueRows] = useState([]);
  const [agents, setAgents] = useState([]);
  const [agentsOpen, setAgentsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (signal) => {
    try {
      setLoading(true);
      // #region debug-point C:support-load-start
      reportSupportDebug('support load start', { loading: true });
      // #endregion
      const res = await fetchWithTimeout('/api/admin/support/settings', { signal }, 4000);
      // #region debug-point C:support-load-response
      reportSupportDebug('support load response', { ok: res.ok, status: res.status });
      // #endregion
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Destek ayarları alınamadı');
      // #region debug-point C:support-load-success
      reportSupportDebug('support load success', {
        queue: Array.isArray(data?.queue) ? data.queue.length : -1,
        agents: Array.isArray(data?.agents) ? data.agents.length : -1
      });
      // #endregion
      if (data?.settings) setFlows((prev) => ({ ...prev, ...data.settings }));
      setQueueRows(Array.isArray(data?.queue) ? data.queue : []);
      setAgents(Array.isArray(data?.agents) ? data.agents : []);
    } catch (error) {
      // #region debug-point C:support-load-error
      reportSupportDebug('support load error', { message: error?.message || 'unknown-error', aborted: error?.name === 'AbortError' });
      // #endregion
      if (error?.name !== 'AbortError') toast.warning(error?.message || 'Destek ayarlari zamaninda yuklenemedi, varsayilan durum kullaniliyor');
    } finally {
      // #region debug-point C:support-load-finally
      reportSupportDebug('support load finally', { loading: false });
      // #endregion
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const updateFlows = async (patch) => {
    const changedKeys = Object.keys(patch || {});
    if (!changedKeys.length) return;

    const previousValues = Object.fromEntries(changedKeys.map((key) => [key, flows[key]]));
    try {
      setFlows((prev) => ({ ...prev, ...patch }));
      setBusy(true);
      const res = await fetchWithTimeout('/api/admin/support/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Güncelleme başarısız');
      if (data?.settings) {
        setFlows((prev) => ({ ...prev, ...data.settings }));
      }
      toast.success('Destek / otomasyon ayari guncellendi');
    } catch (error) {
      setFlows((prev) => ({ ...prev, ...previousValues }));
      toast.error(error?.message || 'Güncelleme başarısız');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (key) => {
    await updateFlows({ [key]: !flows[key] });
  };

  const togglePointsAndRecommendation = async () => {
    const nextValue = !(flows.points && flows.recommendation);
    await updateFlows({ points: nextValue, recommendation: nextValue });
  };

  const toggleAgent = async (agent) => {
    try {
      setBusy(true);
      const res = await fetchWithTimeout(`/api/admin/support/agents/${agent._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !agent.isActive })
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Ajan güncellenemedi');
      setAgents((prev) => prev.map((a) => (a._id === agent._id ? data.agent : a)));
      toast.success('Ajan durumu güncellendi');
    } catch (error) {
      toast.error(error?.message || 'Ajan güncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Destek ve Otomasyon Merkezi</Typography>
        <Typography variant="body2" color="text.secondary">
          Canli destek, toplu mail, sepet hatirlatma, cikis teklifi ve sadakat akislari tek ekranda.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <SupportAgent color="primary" />
              <Typography variant="h6" fontWeight={700}>Destek Kanallari</Typography>
            </Box>
            <Stack spacing={1}>
              <FormControlLabel control={<Switch checked={flows.liveSupport} onChange={() => toggle('liveSupport')} disabled={busy} />} label="Canli destek widget" />
              <FormControlLabel control={<Switch checked={flows.whatsapp} onChange={() => toggle('whatsapp')} disabled={busy} />} label="WhatsApp siparis ve destek hatti" />
              <FormControlLabel control={<Switch checked={flows.bulkMail} onChange={() => toggle('bulkMail')} disabled={busy} />} label="Toplu mail ve segment kampanyalari" />
            </Stack>

            <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 2.5 }}>
              <Typography fontWeight={700} gutterBottom>VIP Danisman Paketi</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label="Panel Egitimi" />
                <Chip label="Ozel Destek Hatti" />
                <Chip label="Sozlesme Danismanligi" />
              </Stack>
            </Paper>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>Operasyon Kuyrugu</Typography>
              <Button size="small" variant="outlined" onClick={() => setAgentsOpen(true)}>Ajanlari Yonet</Button>
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kanal</TableCell>
                  <TableCell>Bekleyen</TableCell>
                  <TableCell>SLA</TableCell>
                  <TableCell>Sorumlu</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : queueRows.map((row) => (
                  <TableRow key={row.channel} hover>
                    <TableCell>{row.channel}</TableCell>
                    <TableCell><Chip size="small" color={row.waiting > 5 ? 'warning' : 'success'} label={row.waiting} /></TableCell>
                    <TableCell>{row.sla}</TableCell>
                    <TableCell>{row.owner}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Campaign color="primary" />
              <Typography variant="h6" fontWeight={700}>Gelir Artirici Otomasyonlar</Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                  <Stack spacing={1}>
                    <ShoppingCart color="primary" />
                    <Typography fontWeight={700}>Sepet Hatirlatma</Typography>
                    <Typography variant="body2" color="text.secondary">Terk edilen sepetler icin otomatik e-posta ve bildirim.</Typography>
                    <FormControlLabel control={<Switch checked={flows.cartReminder} onChange={() => toggle('cartReminder')} disabled={busy} />} label="Aktif" />
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={12} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                  <Stack spacing={1}>
                    <LocalOffer color="secondary" />
                    <Typography fontWeight={700}>Cikis Teklifi</Typography>
                    <Typography variant="body2" color="text.secondary">Sayfadan ayrilan kullaniciya kupon ve teklif gosteri.</Typography>
                    <FormControlLabel control={<Switch checked={flows.exitOffer} onChange={() => toggle('exitOffer')} disabled={busy} />} label="Aktif" />
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={12} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                  <Stack spacing={1}>
                    <MailOutline color="success" />
                    <Typography fontWeight={700}>Toplu Mail Yonetimi</Typography>
                    <Typography variant="body2" color="text.secondary">Segment bazli kampanya ve yeniden hedefleme listeleri.</Typography>
                    <FormControlLabel control={<Switch checked={flows.bulkMail} onChange={() => toggle('bulkMail')} disabled={busy} />} label="Aktif" />
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={12} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
                  <Stack spacing={1}>
                    <Email color="warning" />
                    <Typography fontWeight={700}>Puan ve Oneri Motoru</Typography>
                    <Typography variant="body2" color="text.secondary">Puan kazanma, puan harcama ve urun oneri senaryolari.</Typography>
                    <FormControlLabel control={<Switch checked={flows.points && flows.recommendation} onChange={togglePointsAndRecommendation} disabled={busy} />} label="Aktif" />
                  </Stack>
                </Paper>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
              <Chip icon={<WhatsApp />} label="WhatsApp siparis" color="success" />
              <Chip label="40+ kampanya senaryosu" color="primary" />
              <Chip label="Hediye ceki ve puan sistemi" color="secondary" />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={agentsOpen} onClose={() => setAgentsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Ajanlar</DialogTitle>
        <DialogContent dividers>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ajan</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell align="right">Aktif</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {agents.map((agent) => (
                <TableRow key={agent._id} hover>
                  <TableCell>{agent.name}</TableCell>
                  <TableCell>
                    <Chip size="small" color={agent.isActive ? 'success' : 'default'} label={agent.isActive ? 'Aktif' : 'Pasif'} />
                  </TableCell>
                  <TableCell align="right">
                    <Switch checked={!!agent.isActive} onChange={() => toggleAgent(agent)} disabled={busy} />
                  </TableCell>
                </TableRow>
              ))}
              {agents.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                    <Typography variant="body2" color="text.secondary">Ajan bulunamadı</Typography>
                  </TableCell>
                </TableRow>
              )}
              {loading && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAgentsOpen(false)} disabled={busy}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SupportAutomationCenter;
