import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, Box,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel, InputAdornment,
  TablePagination, Divider, Grid, Alert, CircularProgress
} from '@mui/material';
import { Search, Visibility, LocalShipping, Schedule, CheckCircle, Pending, LocalOffer } from '@mui/icons-material';
import { toast } from 'react-toastify';

const statusMap = {
  pending: { label: 'Beklemede', color: 'default' },
  processing: { label: 'Hazırlanıyor', color: 'warning' },
  shipped: { label: 'Kargoda', color: 'info' },
  delivered: { label: 'Teslim Edildi', color: 'success' },
  cancelled: { label: 'İptal', color: 'error' },
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tümü');
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const load = async (signal) => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/orders', { signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Sipariş listesi alınamadı');
      setOrders(Array.isArray(data?.orders) ? data.orders : []);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        toast.error(error?.message || 'Sipariş listesi alınamadı');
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
    return orders.filter((o) => {
      const orderNo = String(o?.orderNumber || o?.orderNo || '').toLowerCase();
      const user = String(o?.customerName || o?.user || '').toLowerCase();
      const matchSearch = !q || orderNo.includes(q) || user.includes(q);
      const matchStatus = statusFilter === 'Tümü' || o?.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setBusyId(orderId);
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Durum güncellenemedi');
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      toast.success(`Sipariş durumu "${statusMap[newStatus]?.label}" olarak güncellendi`);
    } catch (error) {
      toast.error(error?.message || 'Durum güncellenemedi');
    } finally {
      setBusyId('');
    }
  };

  const viewDetail = (order) => {
    setSelectedOrder(order);
    setDetailOpen(true);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Sipariş Yönetimi</Typography>
        <Typography variant="body2" color="text.secondary">{orders.length} sipariş kayıtlı</Typography>
      </Box>

      {/* Quick stats */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6} md={2.4}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'warning.main' }}>
            <Schedule sx={{ color: 'warning.main', mb: 0.5 }} />
            <Typography variant="caption" color="text.secondary" display="block">Bekleyen</Typography>
            <Typography variant="h5" fontWeight={800}>{orders.filter(o => o.status === 'pending').length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'info.main' }}>
            <Pending sx={{ color: 'info.main', mb: 0.5 }} />
            <Typography variant="caption" color="text.secondary" display="block">Hazırlanan</Typography>
            <Typography variant="h5" fontWeight={800}>{orders.filter(o => o.status === 'processing').length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'primary.main' }}>
            <LocalShipping sx={{ color: 'primary.main', mb: 0.5 }} />
            <Typography variant="caption" color="text.secondary" display="block">Kargoda</Typography>
            <Typography variant="h5" fontWeight={800}>{orders.filter(o => o.status === 'shipped').length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'success.main' }}>
            <CheckCircle sx={{ color: 'success.main', mb: 0.5 }} />
            <Typography variant="caption" color="text.secondary" display="block">Teslim</Typography>
            <Typography variant="h5" fontWeight={800}>{orders.filter(o => o.status === 'delivered').length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Paper sx={{ p: 2, borderRadius: 2, borderLeft: '4px solid', borderColor: 'secondary.main' }}>
            <LocalOffer sx={{ color: 'secondary.main', mb: 0.5 }} />
            <Typography variant="caption" color="text.secondary" display="block">Toplam Ciro</Typography>
            <Typography variant="h6" fontWeight={800}>₺{(orders.reduce((s, o) => s + o.total, 0) / 1000).toFixed(1)}K</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField size="small" placeholder="Sipariş no veya müşteri ara..." value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Durum</InputLabel>
          <Select value={statusFilter} label="Durum" onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="Tümü">Tümü</MenuItem>
            {Object.entries(statusMap).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
          </Select>
        </FormControl>
      </Paper>

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>Sipariş No</TableCell>
              <TableCell>Müşteri</TableCell>
              <TableCell>Tarih</TableCell>
              <TableCell>Tutar</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Durum Güncelle</TableCell>
              <TableCell align="right">Detay</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((order) => {
              const orderNo = order?.orderNumber || order?.orderNo || '-';
              const user = order?.customerName || order?.user || '-';
              const created = order?.createdAt ? new Date(order.createdAt) : null;
              const dateLabel = created && !Number.isNaN(created.getTime())
                ? created.toISOString().slice(0, 10)
                : (order?.date || '-');
              return (
                <TableRow key={order._id} hover>
                  <TableCell><Typography variant="body2" fontWeight={700} color="primary">{orderNo}</Typography></TableCell>
                  <TableCell>
                    <Typography variant="body2">{user}</Typography>
                    <Typography variant="caption" color="text.secondary">{order?.email || '-'}</Typography>
                  </TableCell>
                  <TableCell>{dateLabel}</TableCell>
                  <TableCell><Typography fontWeight={700}>₺{Number(order?.total || 0).toLocaleString('tr-TR')}</Typography></TableCell>
                  <TableCell><Chip label={statusMap[order.status]?.label || order.status} color={statusMap[order.status]?.color} size="small" /></TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                      <Select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        size="small"
                        variant="outlined"
                        disabled={busyId === order._id}
                      >
                        {Object.entries(statusMap).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => viewDetail(order)}><Visibility fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <TablePagination
          component="div" count={filtered.length} page={page}
          onPageChange={(e, p) => setPage(p)} rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage="Sayfa başına" labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Paper>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Sipariş Detayı — {selectedOrder?.orderNumber || selectedOrder?.orderNo}</DialogTitle>
        <DialogContent dividers>
          {selectedOrder && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Müşteri</Typography><Typography fontWeight={700}>{selectedOrder.customerName || selectedOrder.user}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Tarih</Typography><Typography>{selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toISOString().slice(0, 10) : selectedOrder.date}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Durum</Typography><Chip label={statusMap[selectedOrder.status]?.label} color={statusMap[selectedOrder.status]?.color} size="small" /></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Adres</Typography><Typography>{selectedOrder.shippingAddress || selectedOrder.address || '-'}</Typography></Grid>
                {selectedOrder.cargoNo && <Grid item xs={12}><Alert severity="info" icon={<LocalShipping />}>Takip No: <strong>{selectedOrder.cargoNo}</strong></Alert></Grid>}
              </Grid>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Ürünler</Typography>
              {(selectedOrder.items || []).map((item, i) => (
                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2">{item.name} x{item.quantity ?? item.qty ?? 0}</Typography>
                  <Typography variant="body2" fontWeight={700}>₺{Number(item.price || 0).toLocaleString('tr-TR')}</Typography>
                </Box>
              ))}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Typography variant="h6" fontWeight={800} color="primary">Toplam: ₺{Number(selectedOrder.total || 0).toLocaleString('tr-TR')}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OrderManagement;
