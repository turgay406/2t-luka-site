import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, Box,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Switch, Grid, CircularProgress
} from '@mui/material';
import { Add, Edit, Delete, Visibility } from '@mui/icons-material';
import { toast } from 'react-toastify';

const BannerManagement = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = async (signal) => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/banners', { signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Bannerlar alınamadı');
      setBanners(Array.isArray(data?.banners) ? data.banners : []);
    } catch (error) {
      if (error?.name !== 'AbortError') toast.error(error?.message || 'Bannerlar alınamadı');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);

  const handleToggle = async (banner) => {
    try {
      setBusy(true);
      const res = await fetch(`/api/admin/banners/${banner._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !banner.active })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Güncelleme başarısız');
      toast(`"${banner.title}" ${!banner.active ? 'aktifleştirildi' : 'devre dışı bırakıldı'}`);
      await load();
    } catch (error) {
      toast.error(error?.message || 'Güncelleme başarısız');
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (banner) => {
    setSelected({ ...banner });
    setEditOpen(true);
  };

  const handleSave = () => {
    const saveAsync = async () => {
      try {
        setBusy(true);
        const isNew = !selected?._id;
        const url = isNew ? '/api/admin/banners' : `/api/admin/banners/${selected._id}`;
        const method = isNew ? 'POST' : 'PUT';
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(selected)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Kaydetme başarısız');
        toast.success(isNew ? 'Banner eklendi' : 'Banner güncellendi');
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
    setSelected({ title: '', subtitle: '', cta: '', link: '/products', gradient: 'linear-gradient(135deg, #1976d2, #0d47a1)', active: true, order: banners.length + 1 });
    setEditOpen(true);
  };

  const handleDelete = (banner) => {
    setSelected(banner);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    const del = async () => {
      try {
        setBusy(true);
        const res = await fetch(`/api/admin/banners/${selected._id}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Silme başarısız');
        toast.success('Banner silindi');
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
          <Typography variant="h5" fontWeight={700}>Banner Yönetimi</Typography>
          <Typography variant="body2" color="text.secondary">{banners.length} banner kayıtlı</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleAdd} sx={{ borderRadius: 2 }}>
          Yeni Banner Ekle
        </Button>
      </Box>

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>Sıra</TableCell>
              <TableCell>Banner</TableCell>
              <TableCell>Buton</TableCell>
              <TableCell>Link</TableCell>
              <TableCell>Aktif</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : banners.map((banner) => (
              <TableRow key={banner._id} hover>
                <TableCell><Chip label={banner.order} size="small" variant="outlined" /></TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 80, height: 40, borderRadius: 1, background: banner.gradient, flexShrink: 0 }} />
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{banner.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{banner.subtitle}</Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell><Chip label={banner.cta} size="small" color="primary" variant="outlined" /></TableCell>
                <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{banner.link}</Typography></TableCell>
                <TableCell><Switch checked={banner.active} onChange={() => handleToggle(banner)} color="success" size="small" disabled={busy} /></TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => { setSelected(banner); setPreviewOpen(true); }} disabled={busy}><Visibility fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleEdit(banner)} disabled={busy}><Edit fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(banner)} disabled={busy}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Banner Önizleme</DialogTitle>
        <DialogContent>
          {selected && (
            <Box sx={{ height: 200, borderRadius: 3, background: selected.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', textAlign: 'center', mt: 1 }}>
              <Box>
                <Typography variant="h5" fontWeight={800}>{selected.title}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>{selected.subtitle}</Typography>
                <Button variant="contained" sx={{ mt: 2, bgcolor: 'white', color: 'primary.main', fontWeight: 700 }}>{selected.cta}</Button>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setPreviewOpen(false)}>Kapat</Button></DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selected?._id ? 'Banner Düzenle' : 'Yeni Banner'}</DialogTitle>
        <DialogContent>
          {selected && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}><TextField fullWidth label="Başlık" value={selected.title} onChange={(e) => setSelected({...selected, title: e.target.value})} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Alt Başlık" value={selected.subtitle} onChange={(e) => setSelected({...selected, subtitle: e.target.value})} /></Grid>
              <Grid item xs={6}><TextField fullWidth label="Buton Yazısı" value={selected.cta} onChange={(e) => setSelected({...selected, cta: e.target.value})} /></Grid>
              <Grid item xs={6}><TextField fullWidth label="Link" value={selected.link} onChange={(e) => setSelected({...selected, link: e.target.value})} /></Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={busy}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={busy}>{busy ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Banner Sil</DialogTitle>
        <DialogContent><Typography>"{selected?.title}" bannerını silmek istediğinize emin misiniz?</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={busy}>İptal</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={busy}>{busy ? 'Siliniyor...' : 'Sil'}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BannerManagement;
