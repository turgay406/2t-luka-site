import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, Box,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel, InputAdornment, Avatar, CircularProgress,
  TablePagination, Grid
} from '@mui/material';
import { Search, Edit, Block, CheckCircle, People, AdminPanelSettings, Storefront, PersonAdd, FileDownload } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { downloadWithAuth } from '../../../utils/downloadWithAuth';

const roleLabels = { user: 'Kullanıcı', admin: 'Admin', dealer: 'Bayi' };
const roleColors = { user: 'default', admin: 'error', dealer: 'warning' };

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('Tümü');
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const load = async (signal) => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/users', { signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kullanıcı listesi alınamadı');
      setUsers(Array.isArray(data?.users) ? data.users : []);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        toast.error(error?.message || 'Kullanıcı listesi alınamadı');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const name = String(u?.name || '').toLowerCase();
      const email = String(u?.email || '').toLowerCase();
      const matchSearch = !q || name.includes(q) || email.includes(q);
      const matchRole = roleFilter === 'Tümü' || u?.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [roleFilter, search, users]);

  const handleToggleBlock = async (user) => {
    try {
      setBusy(true);
      const nextStatus = user?.status === 'blocked' ? 'active' : 'blocked';
      const res = await fetch(`/api/admin/users/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Durum güncellenemedi');
      toast(`${user.name} ${nextStatus === 'blocked' ? 'engellendi' : 'aktifleştirildi'}`);
      await load();
    } catch (error) {
      toast.error(error?.message || 'Durum güncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser({ ...user });
    setEditOpen(true);
  };

  const handleNew = () => {
    setSelectedUser({ name: '', email: '', role: 'user', status: 'active', joinDate: '', orders: 0 });
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedUser?.name?.trim()) {
      toast.error('Ad soyad zorunlu');
      return;
    }
    if (!selectedUser?.email?.trim()) {
      toast.error('E-posta zorunlu');
      return;
    }
    try {
      setBusy(true);
      const isNew = !selectedUser?._id;
      const url = isNew ? '/api/admin/users' : `/api/admin/users/${selectedUser._id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: selectedUser.name,
          email: selectedUser.email,
          role: selectedUser.role,
          status: selectedUser.status
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kaydetme başarısız');
      toast.success(isNew ? 'Kullanıcı eklendi' : 'Kullanıcı güncellendi');
      setEditOpen(false);
      await load();
    } catch (error) {
      toast.error(error?.message || 'Kaydetme başarısız');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Kullanıcı Yönetimi</Typography>
          <Typography variant="body2" color="text.secondary">{users.length} kullanıcı kayıtlı</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<FileDownload />}
            onClick={() => {
              downloadWithAuth('/api/exports/users.csv', 'users.csv')
                .catch((error) => {
                  toast.error(error?.message || 'Kullanici export basarisiz');
                });
            }}
          >
            Excel
          </Button>
          <Button variant="contained" startIcon={<PersonAdd />} onClick={handleNew}>Yeni Kullanıcı</Button>
        </Box>
      </Box>

      {/* User stats */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6} md={3}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'primary.main' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Toplam Kullanıcı</Typography>
                <Typography variant="h5" fontWeight={800}>{users.length}</Typography>
              </Box>
              <People color="primary" />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'success.main' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Aktif</Typography>
                <Typography variant="h5" fontWeight={800}>{users.filter(u => u.status === 'active').length}</Typography>
              </Box>
              <CheckCircle color="success" />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'warning.main' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Bayiler</Typography>
                <Typography variant="h5" fontWeight={800}>{users.filter(u => u.role === 'dealer').length}</Typography>
              </Box>
              <Storefront color="warning" />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'error.main' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Adminler</Typography>
                <Typography variant="h5" fontWeight={800}>{users.filter(u => u.role === 'admin').length}</Typography>
              </Box>
              <AdminPanelSettings color="error" />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField size="small" placeholder="Ad veya e-posta ara..." value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Rol</InputLabel>
          <Select value={roleFilter} label="Rol" onChange={(e) => setRoleFilter(e.target.value)}>
            <MenuItem value="Tümü">Tümü</MenuItem>
            <MenuItem value="user">Kullanıcı</MenuItem>
            <MenuItem value="dealer">Bayi</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>Kullanıcı</TableCell>
              <TableCell>E-posta</TableCell>
              <TableCell>Rol</TableCell>
              <TableCell>Kayıt Tarihi</TableCell>
              <TableCell>Sipariş</TableCell>
              <TableCell>Durum</TableCell>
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
            ) : filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((user) => (
              <TableRow key={user._id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>{String(user?.name || 'U')[0]}</Avatar>
                    <Typography variant="body2" fontWeight={700}>{user.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell><Chip label={roleLabels[user.role] || user.role} color={roleColors[user.role]} size="small" /></TableCell>
                <TableCell>{user.joinDate || '-'}</TableCell>
                <TableCell>{user.orders ?? 0}</TableCell>
                <TableCell>
                  <Chip label={user.status === 'active' ? 'Aktif' : 'Engelli'}
                    color={user.status === 'active' ? 'success' : 'error'} size="small"
                    icon={user.status === 'active' ? <CheckCircle sx={{ fontSize: 16 }} /> : <Block sx={{ fontSize: 16 }} />}
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => handleEdit(user)} disabled={busy}><Edit fontSize="small" /></IconButton>
                  <IconButton size="small" color={user.status === 'active' ? 'error' : 'success'}
                    onClick={() => handleToggleBlock(user)} disabled={busy}>
                    {user.status === 'active' ? <Block fontSize="small" /> : <CheckCircle fontSize="small" />}
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div" count={filtered.length} page={page}
          onPageChange={(e, p) => setPage(p)} rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage="Sayfa başına" labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Paper>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedUser?._id ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}</DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField fullWidth label="Ad Soyad" value={selectedUser.name} onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})} />
              <TextField fullWidth label="E-posta" value={selectedUser.email} onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})} />
              <FormControl fullWidth>
                <InputLabel>Rol</InputLabel>
                <Select value={selectedUser.role} label="Rol" onChange={(e) => setSelectedUser({...selectedUser, role: e.target.value})}>
                  <MenuItem value="user">Kullanıcı</MenuItem>
                  <MenuItem value="dealer">Bayi</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={busy}>İptal</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={busy}>{busy ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserManagement;
