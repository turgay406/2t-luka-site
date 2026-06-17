import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, Box,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Grid, Select, MenuItem, FormControl, InputLabel, InputAdornment, Avatar,
  TablePagination, Tooltip, CircularProgress
} from '@mui/material';
import { Add, Edit, Delete, Search, Inventory, FileDownload, UploadFile } from '@mui/icons-material';
import { toast } from 'react-toastify';

const defaultCategories = ['Fren Sistemleri', 'Filtreler', 'Motor Yağları', 'Aydınlatma', 'Süspansiyon', 'Elektrik', 'Sensörler', 'Kaporta ve Koruma'];

const emptyProduct = {
  name: '',
  brand: '',
  sku: '',
  stockCode: '',
  oemCode: '',
  description: '',
  price: 0,
  salePrice: 0,
  stock: 0,
  category: 'Fren Sistemleri',
  status: 'active',
  image: '/default-product.svg'
};

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tümü');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [xmlImportOpen, setXmlImportOpen] = useState(false);
  const [xmlText, setXmlText] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const categories = useMemo(() => [
    'Tümü',
    ...Array.from(new Set([
      ...defaultCategories,
      ...products.map((product) => {
        if (typeof product.category === 'string') return product.category;
        return product.category?.name || '';
      }).filter(Boolean)
    ]))
  ], [products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/products');
      if (!res.ok) throw new Error('Urun listesi alinamadi');
      const data = await res.json();
      const list = Array.isArray(data?.products) ? data.products : [];
      setProducts(list);
    } catch (error) {
      toast.error(error?.message || 'Urunler yuklenemedi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const hay = `${p.name || ''} ${p.brand || ''} ${p.sku || ''} ${p.stockCode || ''} ${p.oemCode || ''}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      const matchCategory = categoryFilter === 'Tümü' || p.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [categoryFilter, products, search]);

  const handleEdit = (product) => {
    setSelectedProduct({ ...product });
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedProduct) return;
    try {
      setBusy(true);
      const isNew = !selectedProduct._id;
      const url = isNew ? '/api/admin/products' : `/api/admin/products/${selectedProduct._id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedProduct)
      });
      if (!res.ok) throw new Error(isNew ? 'Urun eklenemedi' : 'Urun guncellenemedi');
      await loadProducts();
      setEditDialogOpen(false);
      toast.success(isNew ? 'Urun eklendi' : 'Urun guncellendi');
    } catch (error) {
      toast.error(error?.message || 'Islem basarisiz');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (product) => {
    setSelectedProduct(product);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedProduct?._id) return;
    try {
      setBusy(true);
      const res = await fetch(`/api/admin/products/${selectedProduct._id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Urun silinemedi');
      await loadProducts();
      setDeleteDialogOpen(false);
      toast.success('Urun silindi');
    } catch (error) {
      toast.error(error?.message || 'Silme basarisiz');
    } finally {
      setBusy(false);
    }
  };

  const handleAddNew = () => {
    setSelectedProduct({ ...emptyProduct });
    setEditDialogOpen(true);
  };

  const getStockChip = (stock) => {
    if (stock === 0) return <Chip label="Stokta Yok" color="error" size="small" />;
    if (stock <= 5) return <Chip label={`Düşük (${stock})`} color="warning" size="small" />;
    return <Chip label={`Yeterli (${stock})`} color="success" size="small" />;
  };

  const getText = (value) => {
    if (value == null) return '';
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    if (typeof value === 'object') {
      if (typeof value.name === 'string') return value.name;
      if (typeof value.label === 'string') return value.label;
    }
    return '';
  };

  const handleExportXml = () => {
    window.open('/api/exports/products.xml', '_blank', 'noopener,noreferrer');
  };

  const handleImportXml = async () => {
    try {
      const xml = xmlText.trim();
      if (!xml) {
        toast.error('XML bos olamaz');
        return;
      }
      setBusy(true);
      const res = await fetch('/api/import/products.xml', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ xml })
      });
      if (!res.ok) throw new Error('XML ice aktarim basarisiz');
      await loadProducts();
      setXmlImportOpen(false);
      setXmlText('');
      toast.success('XML ice aktarim tamamlandi');
    } catch (error) {
      toast.error(error?.message || 'XML ice aktarim basarisiz');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Urun Yonetimi</Typography>
          <Typography variant="body2" color="text.secondary">{products.length} oto yedek parca kayitli</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button variant="outlined" startIcon={<UploadFile />} onClick={() => setXmlImportOpen(true)} sx={{ borderRadius: 2 }}>
            XML ile İçe Aktar
          </Button>
          <Button variant="outlined" startIcon={<FileDownload />} onClick={handleExportXml} sx={{ borderRadius: 2 }}>
            XML'e Aktar
          </Button>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleAddNew} sx={{ borderRadius: 2 }}>
          Yeni Ürün Ekle
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField size="small" placeholder="Parca, marka, OEM veya stok kodu ara..." value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Kategori</InputLabel>
          <Select value={categoryFilter} label="Kategori" onChange={(e) => setCategoryFilter(e.target.value)}>
            {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </Select>
        </FormControl>
      </Paper>

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>Ürün</TableCell>
              <TableCell>Stok Kodu</TableCell>
              <TableCell>OEM Kodu</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Fiyat</TableCell>
              <TableCell>İndirimli</TableCell>
              <TableCell>Stok</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary">Sonuc bulunamadi</Typography>
                </TableCell>
              </TableRow>
            ) : filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((product) => (
              <TableRow key={product._id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar src={product.image} sx={{ width: 40, height: 40, bgcolor: 'grey.200' }}><Inventory sx={{ fontSize: 20, color: 'grey.500' }} /></Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{product.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{getText(product.brand) || '-'}</Typography>
                      {product.description && (
                        <Tooltip title={product.description} placement="top-start">
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', maxWidth: 340 }} noWrap>
                            {product.description}
                          </Typography>
                        </Tooltip>
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{product.stockCode || '-'}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{product.oemCode || '-'}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{product.sku || '-'}</TableCell>
                <TableCell><Chip label={getText(product.category) || '-'} size="small" variant="outlined" /></TableCell>
                <TableCell>₺{product.price.toLocaleString('tr-TR')}</TableCell>
                <TableCell>{product.salePrice ? `₺${Number(product.salePrice || 0).toLocaleString('tr-TR')}` : '-'}</TableCell>
                <TableCell>{getStockChip(Number(product.stock || 0))}</TableCell>
                <TableCell>
                  <Chip label={product.status === 'active' ? 'Aktif' : 'Pasif'}
                    color={product.status === 'active' ? 'success' : 'default'} size="small" />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => handleEdit(product)} disabled={busy}><Edit fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(product)} disabled={busy}><Delete fontSize="small" /></IconButton>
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

      {/* Edit/Add Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedProduct?.name ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</DialogTitle>
        <DialogContent>
          {selectedProduct && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}><TextField fullWidth label="Ürün Adı" value={selectedProduct.name} onChange={(e) => setSelectedProduct({ ...selectedProduct, name: e.target.value })} /></Grid>
              <Grid item xs={6}><TextField fullWidth label="Marka" value={selectedProduct.brand} onChange={(e) => setSelectedProduct({ ...selectedProduct, brand: e.target.value })} /></Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Kategori</InputLabel>
                  <Select value={selectedProduct.category} label="Kategori" onChange={(e) => setSelectedProduct({ ...selectedProduct, category: e.target.value })}>
                    {categories.filter(c => c !== 'Tümü').map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}><TextField fullWidth label="Stok Kodu" value={selectedProduct.stockCode || ''} onChange={(e) => setSelectedProduct({ ...selectedProduct, stockCode: e.target.value })} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="OEM Kodu" value={selectedProduct.oemCode || ''} onChange={(e) => setSelectedProduct({ ...selectedProduct, oemCode: e.target.value })} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="SKU" value={selectedProduct.sku || ''} onChange={(e) => setSelectedProduct({ ...selectedProduct, sku: e.target.value })} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="Fiyat (₺)" type="number" value={selectedProduct.price} onChange={(e) => setSelectedProduct({ ...selectedProduct, price: Number(e.target.value) })} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="İndirimli Fiyat (₺)" type="number" value={selectedProduct.salePrice} onChange={(e) => setSelectedProduct({ ...selectedProduct, salePrice: Number(e.target.value) })} /></Grid>
              <Grid item xs={4}><TextField fullWidth label="Stok" type="number" value={selectedProduct.stock} onChange={(e) => setSelectedProduct({ ...selectedProduct, stock: Number(e.target.value) })} /></Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Açıklama"
                  value={selectedProduct.description || ''}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, description: e.target.value })}
                  multiline
                  minRows={3}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)} disabled={busy}>İptal</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={busy}>{busy ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Ürünü Sil</DialogTitle>
        <DialogContent>
          <Typography>"{selectedProduct?.name}" ürününü silmek istediğinize emin misiniz?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={busy}>İptal</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={busy}>{busy ? 'Siliniyor...' : 'Sil'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={xmlImportOpen} onClose={() => setXmlImportOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>XML ile Ürün İçe Aktar</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            &lt;products&gt;&lt;product&gt;...&lt;/product&gt;&lt;/products&gt; formatinda XML yapistirin.
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={10}
            value={xmlText}
            onChange={(e) => setXmlText(e.target.value)}
            placeholder="<products>\n  <product>\n    <name>Ornek</name>\n    <price>199.99</price>\n    <stock>10</stock>\n  </product>\n</products>"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setXmlImportOpen(false)} disabled={busy}>İptal</Button>
          <Button variant="contained" onClick={handleImportXml} disabled={busy}>{busy ? 'İçe Aktarılıyor...' : 'İçe Aktar'}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProductManagement;
