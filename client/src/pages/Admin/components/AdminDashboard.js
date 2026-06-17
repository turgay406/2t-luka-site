import React, { useState, useEffect } from 'react';
import {
  Grid, Card, CardContent, Typography, Box, Chip, Table, TableBody,
  TableCell, TableHead, TableRow, Paper, Avatar, IconButton, LinearProgress,
  Button, Stack
} from '@mui/material';
import {
  People, Inventory, ShoppingCart, AttachMoney, ArrowUpward, ArrowDownward,
  Warning, Schedule, Visibility, Bolt,
  FiberManualRecord, Notifications, AutoAwesome, Campaign, LocalShipping,
  SupportAgent, Insights, TaskAlt, TrendingUp, RocketLaunch
} from '@mui/icons-material';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, BarChart, Bar } from 'recharts';
import { useNavigate } from 'react-router-dom';

const stats = [
  { label: 'Toplam Sipariş', value: 1240, change: '+12%', up: true, icon: <ShoppingCart />, color: '#1976d2', target: '/admin/orders' },
  { label: 'Aktif Kullanıcı', value: 320, change: '+8%', up: true, icon: <People />, color: '#4caf50', target: '/admin/users' },
  { label: 'Toplam Ürün', value: 87, change: '+3', up: true, icon: <Inventory />, color: '#ff9800', target: '/admin/products' },
  { label: 'Aylık Ciro', value: '₺45.000', change: '+18%', up: true, icon: <AttachMoney />, color: '#e91e63', target: '/admin/analytics' },
  { label: 'Bekleyen Sipariş', value: 12, change: '-2', up: false, icon: <Schedule />, color: '#9c27b0', target: '/admin/orders' },
  { label: 'Düşük Stok', value: 5, change: 'Acil', up: false, icon: <Warning />, color: '#f44336', target: '/admin/products' },
];

const salesData = [
  { name: 'Pzt', sales: 4000 }, { name: 'Sal', sales: 3000 }, { name: 'Çar', sales: 5000 },
  { name: 'Per', sales: 4500 }, { name: 'Cum', sales: 6000 }, { name: 'Cmt', sales: 8000 }, { name: 'Paz', sales: 7500 }
];

const orderData = [
  { name: 'Pzt', orders: 24 }, { name: 'Sal', orders: 18 }, { name: 'Çar', orders: 32 },
  { name: 'Per', orders: 28 }, { name: 'Cum', orders: 42 }, { name: 'Cmt', orders: 56 }, { name: 'Paz', orders: 48 }
];

const recentOrders = [
  { id: 'ORD-A1B2C3', customer: 'Ali Veli', avatar: 'A', total: 2499, status: 'delivered', date: '5 dk önce' },
  { id: 'ORD-D4E5F6', customer: 'Ayşe Yılmaz', avatar: 'A', total: 4999, status: 'shipped', date: '15 dk önce' },
  { id: 'ORD-G7H8I9', customer: 'Mehmet K.', avatar: 'M', total: 999, status: 'processing', date: '32 dk önce' },
  { id: 'ORD-J0K1L2', customer: 'Fatma D.', avatar: 'F', total: 12999, status: 'pending', date: '1 saat önce' },
  { id: 'ORD-M3N4O5', customer: 'Can B.', avatar: 'C', total: 3499, status: 'shipped', date: '1 saat önce' },
];

const topProducts = [
  { name: 'iPhone 15 Pro Max', sales: 145, revenue: 7900000, growth: 24, image: '/default-product.svg' },
  { name: 'Samsung Galaxy S24', sales: 98, revenue: 4200000, growth: 18, image: '/default-product.svg' },
  { name: 'MacBook Air M3', sales: 67, revenue: 3300000, growth: 35, image: '/default-product.svg' },
  { name: 'Sony WH-1000XM5', sales: 54, revenue: 540000, growth: 12, image: '/default-product.svg' },
];

const lowStockProducts = [
  { name: 'iPhone 15 Pro', stock: 3, min: 10 },
  { name: 'AirPods Pro', stock: 5, min: 20 },
  { name: 'Apple Watch', stock: 2, min: 15 },
  { name: 'MacBook Pro', stock: 1, min: 5 },
];

const statusLabels = {
  delivered: { label: 'Teslim Edildi', color: 'success' },
  shipped: { label: 'Kargoda', color: 'info' },
  processing: { label: 'Hazırlanıyor', color: 'warning' },
  pending: { label: 'Beklemede', color: 'default' },
  cancelled: { label: 'İptal', color: 'error' },
};

const activityLog = [
  { type: 'order', user: 'Ali Veli', action: 'yeni sipariş verdi', time: '5 dk önce', icon: <ShoppingCart color="primary" /> },
  { type: 'user', user: 'Ayşe Y.', action: 'kayıt oldu', time: '15 dk önce', icon: <People color="success" /> },
  { type: 'product', user: 'Admin', action: 'yeni ürün ekledi', time: '32 dk önce', icon: <Inventory color="warning" /> },
  { type: 'payment', user: 'Mehmet K.', action: 'ödeme yaptı', time: '1 saat önce', icon: <AttachMoney color="info" /> },
];

const commandCenterActions = [
  { label: 'Urun ekle', description: 'Yeni koleksiyon ya da stok girisi', icon: <Inventory />, target: '/admin/products', color: '#f59e0b' },
  { label: 'Siparisleri isle', description: 'Bekleyen siparisleri hazirla', icon: <LocalShipping />, target: '/admin/orders', color: '#4f46e5' },
  { label: 'Kampanya baslat', description: 'Banner ve kupon akisini yonet', icon: <Campaign />, target: '/admin/campaigns', color: '#ec4899' },
  { label: 'Destegi yonet', description: 'WhatsApp ve canli destek akisi', icon: <SupportAgent />, target: '/admin/support', color: '#10b981' },
];

const dailyPlan = [
  { title: 'Kritik stoklari yenile', owner: 'Operasyon', progress: 72, tone: 'error' },
  { title: 'Terk edilen sepet kampanyasini ac', owner: 'Pazarlama', progress: 58, tone: 'warning' },
  { title: 'VIP musteri taleplerini cevapla', owner: 'Destek', progress: 88, tone: 'success' },
];

const aiInsights = [
  { title: 'iPhone kategorisinde reklam butcesi artir', detail: 'ROAS son 48 saatte %19 yukselmis durumda.' },
  { title: 'MacBook aksesuar paket teklifi hazirla', detail: 'Birlikte satin alma orani %27 seviyesinde.' },
  { title: 'WhatsApp siparis akisini hafta sonu icin genislet', detail: 'Cumartesi donusum orani hafta ici ortalamasinin uzerinde.' },
];

const goalMetrics = [
  { label: 'Aylik ciro hedefi', current: 78, value: '₺351.000 / ₺450.000' },
  { label: 'Siparis tamamlama hizi', current: 91, value: '%91' },
  { label: 'Musteri memnuniyeti', current: 87, value: '4.7 / 5.0' },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [liveOrders, setLiveOrders] = useState(0);
  const [apiStats, setApiStats] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveOrders(prev => prev + (Math.random() > 0.6 ? 1 : 0));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      try {
        const res = await fetch('/api/admin/dashboard', { signal: controller.signal });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.stats) setApiStats(data.stats);
      } catch (error) {
        if (error?.name !== 'AbortError') setApiStats(null);
      }
    };
    run();
    return () => controller.abort();
  }, []);

  const statsCards = stats.map((item) => {
    if (!apiStats) return item;
    if (item.label === 'Toplam Sipariş') return { ...item, value: apiStats.totalOrders ?? item.value };
    if (item.label === 'Aktif Kullanıcı') return { ...item, value: apiStats.totalUsers ?? item.value };
    if (item.label === 'Toplam Ürün') return { ...item, value: apiStats.totalProducts ?? item.value };
    if (item.label === 'Aylık Ciro') return { ...item, value: apiStats.totalSales != null ? `₺${Number(apiStats.totalSales).toLocaleString('tr-TR')}` : item.value };
    if (item.label === 'Düşük Stok') return { ...item, value: apiStats.lowStockProducts ?? item.value };
    return item;
  });

  return (
    <Box>
      {/* Welcome Banner */}
      <Paper sx={{
        p: 3.5, mb: 3, borderRadius: 4, color: 'white', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #ec4899 100%)',
        boxShadow: '0 30px 60px -35px rgba(79,70,229,0.7)'
      }}>
        <Box sx={{ position: 'absolute', top: -50, right: -50, width: 250, height: 250, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
        <Box sx={{ position: 'absolute', bottom: -100, right: 200, width: 300, height: 300, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.08)' }} />
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Bolt sx={{ color: '#fbbf24' }} />
            <Typography variant="body2" fontWeight={700}>CANLI DASHBOARD</Typography>
          </Box>
          <Typography variant="h4" fontWeight={900} gutterBottom>Isletmeniz bugun harika gidiyor!</Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, mb: 2 }}>
            Bugün <strong>₺{liveOrders * 350}</strong> ciro elde ettiniz. Geçen güne göre <strong style={{ color: '#4ade80' }}>+24% artış</strong>.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip icon={<FiberManualRecord sx={{ color: '#4ade80 !important' }} />} label={`${247} kullanıcı çevrimiçi`} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 700 }} />
            <Chip icon={<Notifications sx={{ color: '#fbbf24 !important' }} />} label="8 yeni bildirim" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 700 }} />
            <Chip icon={<TaskAlt sx={{ color: '#22c55e !important' }} />} label="12 kritik gorev tamamlandi" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 700 }} />
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              variant="contained"
              startIcon={<RocketLaunch />}
              onClick={() => navigate('/admin/campaigns')}
              sx={{ bgcolor: 'white', color: '#4f46e5', textTransform: 'none', fontWeight: 800, '&:hover': { bgcolor: 'grey.100' } }}
            >
              Kampanya Merkezi
            </Button>
            <Button
              variant="outlined"
              startIcon={<AutoAwesome />}
              onClick={() => navigate('/admin/analytics')}
              sx={{ borderColor: 'rgba(255,255,255,0.35)', color: 'white', textTransform: 'none', fontWeight: 800 }}
            >
              Performans Onerileri
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* Stats */}
      <Grid container spacing={2.5} mb={3}>
        {statsCards.map((stat, i) => (
          <Grid item xs={6} md={2} key={i}>
            <Card sx={{ borderRadius: 3, cursor: 'pointer', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 } }}
              onClick={() => navigate(stat.target)}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                    <Typography variant="h5" fontWeight={800}>
                      {typeof stat.value === 'number' ? stat.value.toLocaleString('tr-TR') : stat.value}
                    </Typography>
                  </Box>
                  <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                    {stat.icon}
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                  {stat.up ? <ArrowUpward sx={{ fontSize: 12, color: 'success.main' }} /> : <ArrowDownward sx={{ fontSize: 12, color: 'error.main' }} />}
                  <Typography variant="caption" fontWeight={700} color={stat.up ? 'success.main' : 'error.main'}>
                    {stat.change}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} mb={0.5}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="h6" fontWeight={800}>Hizli Operasyon Merkezi</Typography>
                <Typography variant="body2" color="text.secondary">
                  En sik kullanilan yonetim aksiyonlarini tek tikla baslatin.
                </Typography>
              </Box>
              <Chip label="Kisayollar" color="secondary" size="small" />
            </Box>

            <Grid container spacing={1.5}>
              {commandCenterActions.map((action) => (
                <Grid item xs={12} sm={6} key={action.label}>
                  <Card
                    onClick={() => navigate(action.target)}
                    sx={{
                      borderRadius: 3,
                      cursor: 'pointer',
                      border: '1px solid',
                      borderColor: 'divider',
                      boxShadow: 'none',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: 4
                      }
                    }}
                  >
                    <CardContent>
                      <Box sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2.5,
                        bgcolor: `${action.color}15`,
                        color: action.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 1.5
                      }}>
                        {action.icon}
                      </Box>
                      <Typography fontWeight={800}>{action.label}</Typography>
                      <Typography variant="body2" color="text.secondary">{action.description}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3.5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <TrendingUp color="primary" />
              <Typography variant="h6" fontWeight={800}>Gunluk Plan</Typography>
            </Box>
            <Stack spacing={2}>
              {dailyPlan.map((item) => (
                <Box key={item.title}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{item.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{item.owner}</Typography>
                    </Box>
                    <Chip label={`%${item.progress}`} color={item.tone} size="small" />
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={item.progress}
                    color={item.tone}
                    sx={{ height: 8, borderRadius: 999 }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3.5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Insights color="secondary" />
              <Typography variant="h6" fontWeight={800}>AI Yonetim Notlari</Typography>
            </Box>
            <Stack spacing={1.5}>
              {aiInsights.map((item) => (
                <Paper key={item.title} variant="outlined" sx={{ p: 1.5, borderRadius: 3 }}>
                  <Typography variant="body2" fontWeight={700}>{item.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{item.detail}</Typography>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Sales Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="h6" fontWeight={700}>Haftalik satislar</Typography>
                <Typography variant="caption" color="text.secondary">Son 7 gün performansı</Typography>
              </Box>
              <Chip label="₺38.000" color="primary" />
            </Box>
            <Box sx={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorSales2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#667eea" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(v) => `₺${v.toLocaleString('tr-TR')}`} />
                  <Area type="monotone" dataKey="sales" stroke="#667eea" strokeWidth={3} fill="url(#colorSales2)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Low Stock Alerts */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4, borderLeft: '4px solid', borderColor: 'error.main' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Warning color="error" />
              <Typography variant="h6" fontWeight={700}>Dusuk stok uyarisi</Typography>
            </Box>
            {lowStockProducts.map((p, i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" fontWeight={600}>{p.name}</Typography>
                  <Typography variant="body2" fontWeight={700} color="error">
                    {p.stock} / {p.min}
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={(p.stock / p.min) * 100}
                  color={p.stock < p.min / 2 ? 'error' : 'warning'} sx={{ height: 6, borderRadius: 3 }} />
              </Box>
            ))}
            <Button fullWidth variant="outlined" color="error" size="small" sx={{ mt: 1, textTransform: 'none' }}>
              Stok Yönet →
            </Button>
          </Paper>
        </Grid>

        {/* Orders Chart */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Siparis hacmi</Typography>
            <Box sx={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#4caf50" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Orders */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>Son siparisler</Typography>
              <Button size="small" onClick={() => navigate('/admin/orders')}>Tümünü Gör</Button>
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Sipariş</TableCell>
                  <TableCell>Müşteri</TableCell>
                  <TableCell>Tutar</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentOrders.map(order => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700} color="primary">{order.id}</Typography>
                      <Typography variant="caption" color="text.secondary">{order.date}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: 'primary.main' }}>{order.avatar}</Avatar>
                        <Typography variant="body2">{order.customer}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2" fontWeight={700}>₺{order.total.toLocaleString('tr-TR')}</Typography></TableCell>
                    <TableCell>
                      <Chip label={statusLabels[order.status]?.label} color={statusLabels[order.status]?.color} size="small" />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small"><Visibility fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>En cok satan urunler</Typography>
              <Button size="small" onClick={() => navigate('/admin/products')}>Tüm Ürünler</Button>
            </Box>
            {topProducts.map((p, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, borderBottom: i < topProducts.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                <Chip label={`#${i + 1}`} size="small" color="primary" sx={{ fontWeight: 800, minWidth: 36 }} />
                <Box sx={{ width: 40, height: 40, bgcolor: 'grey.50', borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={p.image} alt="" style={{ maxWidth: '90%', maxHeight: '90%' }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>{p.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{p.sales} satış</Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2" fontWeight={700} color="primary">₺{(p.revenue / 1000).toFixed(0)}K</Typography>
                  <Chip label={`+${p.growth}%`} size="small" color="success" sx={{ height: 16, fontSize: 10 }} />
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Aktivite ve hedef ozeti</Typography>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="body2" fontWeight={800} sx={{ mb: 1.5 }}>Aylik hedefler</Typography>
                <Stack spacing={1.5}>
                  {goalMetrics.map((metric) => (
                    <Box key={metric.label}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={700}>{metric.label}</Typography>
                        <Typography variant="caption" color="text.secondary">{metric.value}</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={metric.current} sx={{ height: 8, borderRadius: 999 }} />
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box>
                <Typography variant="body2" fontWeight={800} sx={{ mb: 1 }}>Son aktiviteler</Typography>
                {activityLog.map((log, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.1, borderBottom: i < activityLog.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                    <Box sx={{
                      width: 36, height: 36, borderRadius: 2, bgcolor: 'action.hover',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                      {log.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2">
                        <strong>{log.user}</strong> {log.action}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{log.time}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
