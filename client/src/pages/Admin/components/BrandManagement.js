import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Box, Paper, Stack, Button, TextField,
  Table, TableBody, TableCell, TableHead, TableRow, Chip, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Switch, FormControlLabel, CircularProgress
} from '@mui/material';
import { Add, Delete, Edit, Loyalty } from '@mui/icons-material';
import { toast } from 'react-toastify';

// #region debug-point A:brand-load-helper
const reportBrandDebug = () => { };
// #endregion

const BrandManagement = () => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      // #region debug-point A:brand-load-start
      reportBrandDebug('brand load start', { loading: true });
      // #endregion
      const res = await fetch('/api/admin/brands');
      // #region debug-point A:brand-load-response
      reportBrandDebug('brand load response', { ok: res.ok, status: res.status });
      // #endregion
      if (!res.ok) throw new Error('Marka listesi alinamadi');
      const data = await res.json();
      // #region debug-point A:brand-load-success
      reportBrandDebug('brand load success', { count: Array.isArray(data?.brands) ? data.brands.length : -1 });
      // #endregion
      setRows(Array.isArray(data?.brands) ? data.brands : []);
    } catch (error) {
      // #region debug-point A:brand-load-error
      reportBrandDebug('brand load error', { message: error?.message || 'unknown-error' });
      // #endregion
      toast.error(error?.message || 'Marka listesi alinamadi');
    } finally {
      // #region debug-point A:brand-load-finally
      reportBrandDebug('brand load finally', { loading: false });
      // #endregion
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => String(r?.name || '').toLowerCase().includes(q));
  }, [rows, search]);

  const openNew = () => {
    setSelected({ name: '', isActive: true });
    setEditOpen(true);
  };

  const openEdit = (row) => {
    setSelected({ ...row });
    setEditOpen(true);
  };

  const save = async () => {
    if (!selected?.name?.trim()) {
      toast.error('Marka adi zorunlu');
      return;
    }
    try {
      setBusy(true);
      const isNew = !selected._id;
      const url = isNew ? '/api/admin/brands' : `/api/admin/brands/${selected._id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selected.name, isActive: selected.isActive })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kayit basarisiz');
      toast.success(isNew ? 'Marka eklendi' : 'Marka guncellendi');
      setEditOpen(false);
      await load();
    } catch (error) {
      toast.error(error?.message || 'Kayit basarisiz');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row) => {
    try {
      setBusy(true);
      const res = await fetch(`/api/admin/brands/${row._id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Silme basarisiz');
      toast.success('Marka silindi');
      await load();
    } catch (error) {
      toast.error(error?.message || 'Silme basarisiz');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Marka Yonetimi</Typography>
          <Typography variant="body2" color="text.secondary">{rows.length} marka</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openNew}>Yeni Marka</Button>
      </Box>

      <Paper sx={{ p: 2, borderRadius: 4, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
          <TextField value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Marka ara..." fullWidth />
          <Chip icon={<Loyalty />} label={`${filtered.length} sonuc`} variant="outlined" />
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Ad</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell align="right">Islemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary">Kayit bulunamadi</Typography>
                </TableCell>
              </TableRow>
            ) : filtered.map((row) => (
              <TableRow key={row._id} hover>
                <TableCell>
                  <Typography fontWeight={800}>{row.name}</Typography>
                </TableCell>
                <TableCell>
                  <Chip size="small" label={row.isActive ? 'Aktif' : 'Pasif'} color={row.isActive ? 'success' : 'default'} />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => openEdit(row)} disabled={busy}><Edit fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => remove(row)} disabled={busy}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selected?._id ? 'Marka Guncelle' : 'Yeni Marka'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Marka adi"
              value={selected?.name || ''}
              onChange={(e) => setSelected((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
            />
            <FormControlLabel
              control={<Switch checked={!!selected?.isActive} onChange={(e) => setSelected((prev) => ({ ...prev, isActive: e.target.checked }))} />}
              label={selected?.isActive ? 'Aktif' : 'Pasif'}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={busy}>Iptal</Button>
          <Button variant="contained" onClick={save} disabled={busy}>{busy ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BrandManagement;
