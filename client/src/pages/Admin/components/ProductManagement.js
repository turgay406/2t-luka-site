import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Button, Box,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Grid, Select, MenuItem, FormControl, InputLabel, InputAdornment, Avatar,
  TablePagination, CircularProgress
} from '@mui/material';
import { Add, Edit, Delete, Search, Inventory, FileDownload, UploadFile } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { downloadWithAuth } from '../../../utils/downloadWithAuth';

const defaultCategories = ['Fren Sistemleri', 'Filtreler', 'Motor Yağları', 'Aydınlatma', 'Süspansiyon', 'Elektrik', 'Sensörler', 'Kaporta ve Koruma'];

const emptyProduct = {
  name: '',
  brand: '',
  category: '',
  sku: '',
  barcode: '',
  stockCode: '',
  oemCodesInput: '',
  description: '',
  imageUrl: '',
  price: 0,
  salePrice: 0,
  stock: 0,
  isActive: true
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

const asId = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value._id || '';
};

const toOption = (item) => ({
  _id: asId(item) || getText(item),
  name: getText(item)
});

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [metaLoading, setMetaLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tumu');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [xmlImportOpen, setXmlImportOpen] = useState(false);
  const [xmlText, setXmlText] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadProducts = async () => {
    const res = await fetch('/api/admin/products');
    if (!res.ok) throw new Error('Urun listesi alinamadi');
    const data = await res.json();
    const list = Array.isArray(data?.products) ? data.products : [];
    setProducts(list);
    return list;
  };

  const loadMeta = async () => {
    setMetaLoading(true);
    try {
      const [brandsRes, categoriesRes] = await Promise.all([
        fetch('/api/admin/brands'),
        fetch('/api/admin/categories')
      ]);
      const brandsData = brandsRes.ok ? await brandsRes.json().catch(() => ({})) : {};
      const categoriesData = categoriesRes.ok ? await categoriesRes.json().catch(() => ({})) : {};

      setBrands(Array.isArray(brandsData?.brands) ? brandsData.brands : []);
      setCategories(Array.isArray(categoriesData?.categories) ? categoriesData.categories : []);
    } catch (error) {
      toast.warning('Marka veya kategori listesi alinamadi, liste verisinden devam ediliyor');
    } finally {
      setMetaLoading(false);
    }
  };

  useEffect(() => {
    const boot = async () => {
      try {
        setLoading(true);
        await Promise.all([loadProducts(), loadMeta()]);
      } catch (error) {
        toast.error(error?.message || 'Urunler yuklenemedi');
      } finally {
        setLoading(false);
      }
    };
    boot();
  }, []);

  const brandOptions = useMemo(() => {
    const fallback = products
      .map((product) => product.brand)
      .map(toOption)
      .filter((item) => item._id && item.name);
    return Array.from(new Map([...brands.map(toOption), ...fallback].map((item) => [item._id, item])).values());
  }, [brands, products]);

  const categoryOptions = useMemo(() => {
    const fallback = products
      .map((product) => product.category)
      .map(toOption)
      .filter((item) => item._id && item.name);
    const defaults = defaultCategories.map((name) => ({ _id: name, name }));
    return Array.from(new Map([...categories.map(toOption), ...fallback, ...defaults].map((item) => [item._id, item])).values());
  }, [categories, products]);

  const categoryFilterOptions = useMemo(() => [
    'Tumu',
    ...Array.from(new Set(categoryOptions.map((item) => item.name).filter(Boolean)))
  ], [categoryOptions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const hay = [
        p.name,
        getText(p.brand),
        p.sku,
        p.stockCode,
        p.oemCode,
        ...(Array.isArray(p.oemCodes) ? p.oemCodes : []),
        p.barcode
      ].filter(Boolean).join(' ').toLowerCase();
      const categoryName = getText(p.category);
      const matchSearch = !q || hay.includes(q);
      const matchCategory = categoryFilter === 'Tumu' || categoryName === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [categoryFilter, products, search]);

  const mapProductToForm = (product) => ({
    ...emptyProduct,
    ...product,
    brand: asId(product?.brand) || getText(product?.brand),
    category: asId(product?.category) || getText(product?.category),
    barcode: product?.barcode || '',
    stockCode: product?.stockCode || '',
    oemCodesInput: Array.isArray(product?.oemCodes) && product.oemCodes.length
      ? product.oemCodes.join(', ')
      : (product?.oemCode || ''),
    imageUrl: (Array.isArray(product?.images) && product.images[0]) || product?.image || '',
    price: Number(product?.price || 0),
    salePrice: Number(product?.salePrice || 0),
    stock: Number(product?.stock || 0),
    isActive: product?.isActive !== undefined ? Boolean(product.isActive) : product?.status !== 'inactive'
  });

  const handleEdit = (product) => {
    setSelectedProduct(mapProductToForm(product));
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedProduct) return;

    const name = String(selectedProduct.name || '').trim();
    const brand = String(selectedProduct.brand || '').trim();
    const category = String(selectedProduct.category || '').trim();
    const oemCodes = String(selectedProduct.oemCodesInput || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const imageUrl = String(selectedProduct.imageUrl || '').trim();

    if (!name) {
      toast.error('Urun adi zorunlu');
      return;
    }
    if (!brand) {
      toast.error('Marka secimi zorunlu');
      return;
    }
    if (!category) {
      toast.error('Kategori secimi zorunlu');
      return;
    }

    try {
      setBusy(true);
      const isNew = !selectedProduct._id;
      const url = isNew ? '/api/admin/products' : `/api/admin/products/${selectedProduct._id}`;
      const method = isNew ? 'POST' : 'PUT';
      const payload = {
        name,
        brand,
        category,
        sku: String(selectedProduct.sku || '').trim(),
        barcode: String(selectedProduct.barcode || '').trim(),
        stockCode: String(selectedProduct.stockCode || '').trim(),
        oemCode: oemCodes[0] || '',
        oemCodes,
        description: String(selectedProduct.description || '').trim(),
        image: imageUrl,
        images: imageUrl ? [imageUrl] : [],
        price: Number(selectedProduct.price || 0),
        salePrice: Number(selectedProduct.salePrice || 0),
        stock: Number(selectedProduct.stock || 0),
        isActive: Boolean(selectedProduct.isActive)
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || (isNew ? 'Urun eklenemedi' : 'Urun guncellenemedi'));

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
    setSelectedProduct({
      ...emptyProduct,
      brand: brandOptions[0]?._id || '',
      category: categoryOptions[0]?._id || ''
    });
    setEditDialogOpen(true);
  };

  const getStockChip = (stock) => {
    if (stock === 0) return <Chip label="Stokta Yok" color="error" size="small" />;
    if (stock <= 5) return <Chip label={`Dusuk (${stock})`} color="warning" size="small" />;
    return <Chip label={`Yeterli (${stock})`} color="success" size="small" />;
  };

  const handleExportXml = () => {
    downloadWithAuth('/api/exports/products.xml', 'products.xml')
      .catch((error) => {
        toast.error(error?.message || "XML disa aktarim basarisiz");
      });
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

  const imagePreview = String(selectedProduct?.imageUrl || '').trim() || '/default-product.svg';

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Urun Yonetimi</Typography>
          <Typography variant="body2" color="text.secondary">{products.length} oto yedek parca kayitli</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button variant="outlined" startIcon={<UploadFile />} onClick={() => setXmlImportOpen(true)} sx={{ borderRadius: 2 }}>
            XML ile Ice Aktar
          </Button>
          <Button variant="outlined" startIcon={<FileDownload />} onClick={handleExportXml} sx={{ borderRadius: 2 }}>
            XML'e Aktar
          </Button>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleAddNew} sx={{ borderRadius: 2 }}>
          Yeni Urun Ekle
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Parca, marka, barkod, OEM veya stok kodu ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 170 }}>
          <InputLabel>Kategori</InputLabel>
          <Select value={categoryFilter} label="Kategori" onChange={(e) => setCategoryFilter(e.target.value)}>
            {categoryFilterOptions.map((item) => <MenuItem key={item} value={item}>{item === 'Tumu' ? 'Tumu' : item}</MenuItem>)}
          </Select>
        </FormControl>
      </Paper>

      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>Urun</TableCell>
              <TableCell>Stok Kodu</TableCell>
              <TableCell>OEM</TableCell>
              <TableCell>Barkod</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Fiyat</TableCell>
              <TableCell>Indirimli</TableCell>
              <TableCell>Stok</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell align="right">Islemler</TableCell>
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
                    <Avatar src={product.image} sx={{ width: 40, height: 40, bgcolor: 'grey.200' }}>
                      <Inventory sx={{ fontSize: 20, color: 'grey.500' }} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{product.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{getText(product.brand) || '-'}</Typography>
                      {product.sku && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          SKU: {product.sku}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{product.stockCode || '-'}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{product.oemCode || '-'}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{product.barcode || '-'}</TableCell>
                <TableCell><Chip label={getText(product.category) || '-'} size="small" variant="outlined" /></TableCell>
                <TableCell>₺{Number(product.price || 0).toLocaleString('tr-TR')}</TableCell>
                <TableCell>{product.salePrice ? `₺${Number(product.salePrice || 0).toLocaleString('tr-TR')}` : '-'}</TableCell>
                <TableCell>{getStockChip(Number(product.stock || 0))}</TableCell>
                <TableCell>
                  <Chip
                    label={product.status === 'active' || product.isActive ? 'Aktif' : 'Pasif'}
                    color={product.status === 'active' || product.isActive ? 'success' : 'default'}
                    size="small"
                  />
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
          component="div"
          count={filtered.length}
          page={page}
          onPageChange={(e, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          labelRowsPerPage="Sayfa basina"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Paper>

      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedProduct?._id ? 'Urunu Duzenle' : 'Yeni Urun Ekle'}</DialogTitle>
        <DialogContent>
          {selectedProduct && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Urun Adi"
                  value={selectedProduct.name}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth disabled={metaLoading || busy}>
                  <InputLabel>Marka</InputLabel>
                  <Select
                    value={selectedProduct.brand}
                    label="Marka"
                    onChange={(e) => setSelectedProduct({ ...selectedProduct, brand: e.target.value })}
                  >
                    {brandOptions.map((item) => <MenuItem key={item._id} value={item._id}>{item.name}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth disabled={metaLoading || busy}>
                  <InputLabel>Kategori</InputLabel>
                  <Select
                    value={selectedProduct.category}
                    label="Kategori"
                    onChange={(e) => setSelectedProduct({ ...selectedProduct, category: e.target.value })}
                  >
                    {categoryOptions.map((item) => <MenuItem key={item._id} value={item._id}>{item.name}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Barkod"
                  value={selectedProduct.barcode || ''}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, barcode: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Stok Kodu"
                  value={selectedProduct.stockCode || ''}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, stockCode: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="SKU"
                  value={selectedProduct.sku || ''}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, sku: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="OEM Kodlari"
                  value={selectedProduct.oemCodesInput || ''}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, oemCodesInput: e.target.value })}
                  placeholder="OEM-001, OEM-002"
                  helperText="Birden fazla OEM kodunu virgul ile ayirin."
                />
              </Grid>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label="Gorsel URL"
                  value={selectedProduct.imageUrl || ''}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, imageUrl: e.target.value })}
                  placeholder="https://ornek.com/urun.jpg"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper
                  variant="outlined"
                  sx={{ p: 1.5, height: '100%', minHeight: 86, display: 'flex', alignItems: 'center', gap: 1.5 }}
                >
                  <Avatar
                    src={imagePreview}
                    variant="rounded"
                    sx={{ width: 64, height: 64, bgcolor: 'grey.100' }}
                  >
                    <Inventory />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight={700}>Ana Gorsel</Typography>
                    <Typography variant="caption" color="text.secondary">
                      URL doluysa public kart ve detayda bu gorsel kullanilir.
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Fiyat (TL)"
                  type="number"
                  value={selectedProduct.price}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, price: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Indirimli Fiyat (TL)"
                  type="number"
                  value={selectedProduct.salePrice}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, salePrice: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Stok"
                  type="number"
                  value={selectedProduct.stock}
                  onChange={(e) => setSelectedProduct({ ...selectedProduct, stock: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Durum</InputLabel>
                  <Select
                    value={selectedProduct.isActive ? 'active' : 'inactive'}
                    label="Durum"
                    onChange={(e) => setSelectedProduct({ ...selectedProduct, isActive: e.target.value === 'active' })}
                  >
                    <MenuItem value="active">Aktif</MenuItem>
                    <MenuItem value="inactive">Pasif</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Aciklama"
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
          <Button onClick={() => setEditDialogOpen(false)} disabled={busy}>Iptal</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={busy || metaLoading}>
            {busy ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Urunu Sil</DialogTitle>
        <DialogContent>
          <Typography>"{selectedProduct?.name}" urununu silmek istediginize emin misiniz?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={busy}>Iptal</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={busy}>{busy ? 'Siliniyor...' : 'Sil'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={xmlImportOpen} onClose={() => setXmlImportOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>XML ile Urun Ice Aktar</DialogTitle>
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
          <Button onClick={() => setXmlImportOpen(false)} disabled={busy}>Iptal</Button>
          <Button variant="contained" onClick={handleImportXml} disabled={busy}>{busy ? 'Ice Aktariliyor...' : 'Ice Aktar'}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProductManagement;
