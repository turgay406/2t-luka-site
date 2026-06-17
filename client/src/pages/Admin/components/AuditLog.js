import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Box, Stack, Paper, Chip, TextField,
  Table, TableBody, TableCell, TableHead, TableRow, MenuItem, Select, FormControl, InputLabel,
  Button
} from '@mui/material';
import { Refresh, Shield } from '@mui/icons-material';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const fmt = (ts) => new Date(ts).toLocaleString('tr-TR');

const severityColor = (s) => {
  if (s === 'critical') return 'error';
  if (s === 'warning') return 'warning';
  return 'info';
};

const AuditLog = () => {
  const [q, setQ] = useState('');
  const [sev, setSev] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [events, setEvents] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const params = new URLSearchParams();
        params.set('page', '1');
        params.set('limit', '200');
        if (q.trim()) params.set('q', q.trim());
        if (sev !== 'all') params.set('severity', sev);

        const res = await fetchWithTimeout(`/api/admin/audit-logs?${params.toString()}`, { signal: controller.signal }, 4000);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Audit log alinamadi');

        const list = Array.isArray(data?.logs) ? data.logs : [];
        setEvents(list.map((l) => ({
          id: l._id,
          ts: l.createdAt,
          actor: l.userEmail || l.userId || 'unknown',
          action: l.action || 'UNKNOWN',
          target: `${l.entityType || 'Entity'}:${l.entityId || '-'}`,
          severity: l.severity || 'info'
        })));
      } catch (e) {
        if (e?.name === 'AbortError') return;
        setError(e?.message || 'Audit log alinamadi');
        setEvents((prev) => prev.length ? prev : []);
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [q, sev, reloadKey]);

  const rows = useMemo(() => (
    (events || []).sort((a, b) => b.ts - a.ts)
  ), [events]);

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} alignItems={{ xs: 'flex-start', md: 'center' }}>
          <Box>
            <Typography variant="h5" fontWeight={800}>Denetim Kayitlari</Typography>
            <Typography variant="body2" color="text.secondary">
              Kritik islem gecmisi, yonetici aktiviteleri ve degisiklik kayitlari.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Chip icon={<Shield />} label="Audit log" variant="outlined" />
            <Button variant="outlined" size="small" startIcon={<Refresh />} onClick={() => setReloadKey((prev) => prev + 1)}>
              Yenile
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Paper sx={{ p: 2, borderRadius: 4, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Id, kullanici, islem veya hedef ara..."
            fullWidth
          />
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Seviye</InputLabel>
            <Select label="Seviye" value={sev} onChange={(e) => setSev(e.target.value)}>
              <MenuItem value="all">Hepsi</MenuItem>
              <MenuItem value="info">Info</MenuItem>
              <MenuItem value="warning">Warning</MenuItem>
              <MenuItem value="critical">Critical</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Zaman</TableCell>
              <TableCell>Seviye</TableCell>
              <TableCell>Aktör</TableCell>
              <TableCell>Islem</TableCell>
              <TableCell>Hedef</TableCell>
              <TableCell>Id</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary">Yukleniyor...</Typography>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="error">{error}</Typography>
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary">Kayit bulunamadi</Typography>
                </TableCell>
              </TableRow>
            ) : rows.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{fmt(row.ts)}</TableCell>
                <TableCell>
                  <Chip size="small" label={row.severity} color={severityColor(row.severity)} />
                </TableCell>
                <TableCell>{row.actor}</TableCell>
                <TableCell>{row.action}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{row.target}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{row.id}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
};

export default AuditLog;
