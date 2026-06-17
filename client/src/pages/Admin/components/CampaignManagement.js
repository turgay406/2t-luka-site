import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, Box,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Switch, Grid, CircularProgress
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { toast } from 'react-toastify';

const CampaignManagement = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = async (signal) => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/campaigns', { signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kampanyalar alınamadı');
      setCampaigns(Array.isArray(data?.campaigns) ? data.campaigns : []);
    } catch (error) {
      if (error?.name !== 'AbortError') toast.error(error?.message || 'Kampanyalar alınamadı');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);

  const handleToggle = async (camp) => {
    try {
      setBusy(true);
      const res = await fetch(`/api/admin/campaigns/${camp._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !camp.active })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Güncelleme başarısız');
      toast(`${camp.name} ${!camp.active ? 'aktifleştirildi' : 'devre dışı bırakıldı'}`);
      await load();
    } catch (error) {
      toast.error(error?.message || 'Güncelleme başarısız');
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (camp) => {
    setSelected({ ...camp });
    setEditOpen(true);
  };

  const handleSave = () => {
    const saveAsync = async () => {
      try {
        setBusy(true);
        const isNew = !selected?._id;
        const url = isNew ? '/api/admin/campaigns' : `/api/admin/campaigns/${selected._id}`;
        const method = isNew ? 'POST' : 'PUT';
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(selected)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Kaydetme başarısız');
        toast.success(isNew ? 'Kampanya eklendi' : 'Kampanya güncellendi');
        setEditOpen(false);
        await load();
      } catch (error) {
        toast.error(error?.message || 'Kaydetme başarısız');
      } finally {
        setBusy(false);
      }
    };
    saveAsync();
  };

  const handleAdd = () => {
    setSelected({ name: '', code: '', discount: '', type: 'percentage', active: true, uses: 0, maxUses: 100, validUntil: '2025-12-31' });
    setEditOpen(true);
  };

  const handleDelete = (camp) => {
    setSelected(camp);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    const del = async () => {
      try {
        setBusy(true);
        const res = await fetch(`/api/admin/campaigns/${selected._id}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Silme başarısız');
        toast.success('Kampanya silindi');
        setDeleteOpen(false);
        await load();
      } catch (error) {
        toast.error(error?.message || 'Silme başarısız');
      } finally {
        setBusy(false);
      }
    };
    del();
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Kampanya Yönetimi</Typography>
          <Typography variant="body2" color="text.secondary">{campaigns.length} kampanya kayıtlı</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleAdd} sx={{ borderRadius: 2 }}>
          Yeni Kampanya Ekle
        </Button>
      </Box>

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>Kampanya</TableCell>
              <TableCell>Kod</TableCell>
              <TableCell>İndirim</TableCell>
              <TableCell>Kullanım</TableCell>
              <TableCell>Geçerlilik</TableCell>
              <TableCell>Aktif</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : campaigns.map((camp) => (
              <TableRow key={camp._id} hover>
                <TableCell><Typography fontWeight={700}>{camp.name}</Typography></TableCell>
                <TableCell><Chip label={camp.code} size="small" sx={{ fontFamily: 'monospace', fontWeight: 700 }} /></TableCell>
                <TableCell><Chip label={camp.discount} size="small" color="error" /></TableCell>
                <TableCell>
                  <Typography variant="body2">{camp.uses} / {camp.maxUses}</Typography>
                  <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1, height: 4, mt: 0.5 }}>
                    <Box sx={{ width: `${Math.min(((camp.uses || 0) / (camp.maxUses || 1)) * 100, 100)}%`, bgcolor: camp.uses >= camp.maxUses ? 'error.main' : 'primary.main', height: '100%', borderRadius: 1 }} />
                  </Box>
                </TableCell>
                <TableCell><Typography variant="caption">{camp.validUntil}</Typography></TableCell>
                <TableCell><Switch checked={camp.active} onChange={() => handleToggle(camp)} color="success" size="small" disabled={busy} /></TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => handleEdit(camp)} disabled={busy}><Edit fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(camp)} disabled={busy}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selected?._id ? 'Kampanyayı Düzenle' : 'Yeni Kampanya'}</DialogTitle>
        <DialogContent>
          {selected && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={8}><TextField fullWidth label="Kampanya Adı" value={selected.name} onChange={(e) => setSelected({...selected, name: e.target.value})} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="Kod" value={selected.code} onChange={(e) => setSelected({...selected, code: e.target.value.toUpperCase()})} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="İndirim" value={selected.discount} onChange={(e) => setSelected({...selected, discount: e.target.value})} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="Max Kullanım" type="number" value={selected.maxUses} onChange={(e) => setSelected({...selected, maxUses: Number(e.target.value)})} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="Geçerlilik" type="date" value={selected.validUntil} onChange={(e) => setSelected({...selected, validUntil: e.target.value})} InputLabelProps={{ shrink: true }} /></Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={busy}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={busy}>{busy ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Kampanyayı Sil</DialogTitle>
        <DialogContent><Typography>"{selected?.name}" kampanyasını silmek istediğinize emin misiniz?</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={busy}>İptal</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={busy}>{busy ? 'Siliniyor...' : 'Sil'}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CampaignManagement;
