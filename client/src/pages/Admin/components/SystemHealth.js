import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Stack, Chip, Button, CircularProgress,
  Table, TableBody, TableCell, TableHead, TableRow
} from '@mui/material';
import { HealthAndSafety, Refresh } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const formatUptime = (seconds) => {
  const s = Math.max(0, Math.floor(Number(seconds || 0)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h}sa ${m}dk ${r}sn`;
};

const SystemHealth = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await fetchWithTimeout('/health', {}, 4000);
      if (!res.ok) throw new Error('Health verisi alinamadi');
      const json = await res.json();
      setData(json);
    } catch (error) {
      toast.error(error?.message || 'Health verisi alinamadi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const memoryRows = useMemo(() => {
    const mem = data?.memory || {};
    const toMb = (v) => `${Math.round(Number(v || 0) / 1024 / 1024).toLocaleString('tr-TR')} MB`;
    return [
      { key: 'rss', label: 'RSS', value: toMb(mem.rss) },
      { key: 'heapTotal', label: 'Heap Total', value: toMb(mem.heapTotal) },
      { key: 'heapUsed', label: 'Heap Used', value: toMb(mem.heapUsed) },
      { key: 'external', label: 'External', value: toMb(mem.external) },
    ];
  }, [data]);

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Sistem Sagligi</Typography>
          <Typography variant="body2" color="text.secondary">
            Sunucu durumu, uptime, bellek kullanimi ve ortam bilgileri.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={load} disabled={loading}>
          Yenile
        </Button>
      </Stack>

      {loading ? (
        <Paper sx={{ p: 6, borderRadius: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={28} />
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <HealthAndSafety color="success" />
                <Typography variant="h6" fontWeight={800}>Durum</Typography>
              </Stack>
              <Stack spacing={1.2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">Status</Typography>
                  <Chip label={String(data?.status || 'OK')} color="success" size="small" />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">Uptime</Typography>
                  <Chip label={formatUptime(data?.uptime)} size="small" variant="outlined" />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">Ortam</Typography>
                  <Chip label={String(data?.environment || 'development')} size="small" color="primary" variant="outlined" />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">Demo Mod</Typography>
                  <Chip label={data?.demoMode ? 'Aktif' : 'Kapali'} size="small" color={data?.demoMode ? 'info' : 'default'} variant="outlined" />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">DB Durumu</Typography>
                  <Chip label={data?.dbReady ? 'Hazir' : 'Mock'} size="small" color={data?.dbReady ? 'success' : 'warning'} variant="outlined" />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">Calisma Tipi</Typography>
                  <Chip label={data?.mockOnly ? 'No-Data Demo' : 'Kalici Veri'} size="small" color={data?.mockOnly ? 'secondary' : 'success'} />
                </Stack>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, borderRadius: 4 }}>
              <Typography variant="h6" fontWeight={800} gutterBottom>Bellek Kullanimi</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Alan</TableCell>
                    <TableCell>Deger</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {memoryRows.map((row) => (
                    <TableRow key={row.key} hover>
                      <TableCell>{row.label}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{row.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Container>
  );
};

export default SystemHealth;
