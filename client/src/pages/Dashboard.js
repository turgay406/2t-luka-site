import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Typography, Box, Paper, Chip, Table, TableBody,
  TableCell, TableHead, TableRow, Avatar, Button, IconButton
} from '@mui/material';
import {
  People, Inventory, ShoppingCart, AttachMoney, TrendingUp,
  ArrowUpward, ArrowDownward, Refresh, DateRange, Download,
  Visibility
} from '@mui/icons-material';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Area, AreaChart, Legend
} from 'recharts';

const stats = [
  { label: 'Toplam Sipariş', value: '1.240', change: '+12%', up: true, icon: <ShoppingCart />, color: '#1976d2' },
  { label: 'Toplam Kullanıcı', value: '3.200', change: '+8%', up: true, icon: <People />, color: '#4caf50' },
  { label: 'Toplam Ürün', value: '87', change: '+3', up: true, icon: <Inventory />, color: '#ff9800' },
  { label: 'Aylık Ciro', value: '₺45.000', change: '+18%', up: true, icon: <AttachMoney />, color: '#e91e63' },
  { label: 'Aktif Sepetler', value: '47', change: '-5%', up: false, icon: <ShoppingCart />, color: '#9c27b0' },
  { label: 'Dönüşüm Oranı', value: '3.4%', change: '+0.8%', up: true, icon: <TrendingUp />, color: '#00bcd4' },
];

const salesData = [
  { name: 'Oca', sales: 12000, orders: 120, visitors: 1200 },
  { name: 'Şub', sales: 15000, orders: 150, visitors: 1500 },
  { name: 'Mar', sales: 18000, orders: 180, visitors: 1800 },
  { name: 'Nis', sales: 22000, orders: 220, visitors: 2100 },
  { name: 'May', sales: 28000, orders: 280, visitors: 2400 },
  { name: 'Haz', sales: 45000, orders: 350, visitors: 3200 },
];

const categoryData = [
  { name: 'Elektronik', value: 35 },
  { name: 'Moda', value: 25 },
  { name: 'Ev & Yaşam', value: 15 },
  { name: 'Spor', value: 12 },
  { name: 'Diğer', value: 13 },
];

const COLORS = ['#1976d2', '#e91e63', '#4caf50', '#ff9800', '#9e9e9e'];

const topProducts = [
  { name: 'iPhone 15 Pro Max', sold: 234, revenue: 12900000, image: '/default-product.svg', growth: 24 },
  { name: 'Samsung Galaxy S24', sold: 189, revenue: 8100000, image: '/default-product.svg', growth: 18 },
  { name: 'MacBook Air M3', sold: 87, revenue: 4350000, image: '/default-product.svg', growth: 35 },
  { name: 'Sony WH-1000XM5', sold: 234, revenue: 2340000, image: '/default-product.svg', growth: 12 },
];

const recentOrders = [
  { id: 'ORD-A1B2C3', customer: 'Ali Veli', avatar: 'A', total: 2499, status: 'delivered', date: '10 dk önce', items: 2 },
  { id: 'ORD-D4E5F6', customer: 'Ayşe Yılmaz', avatar: 'A', total: 4999, status: 'shipped', date: '25 dk önce', items: 1 },
  { id: 'ORD-G7H8I9', customer: 'Mehmet K.', avatar: 'M', total: 999, status: 'processing', date: '1 saat önce', items: 3 },
  { id: 'ORD-J0K1L2', customer: 'Fatma D.', avatar: 'F', total: 12999, status: 'pending', date: '2 saat önce', items: 1 },
  { id: 'ORD-M3N4O5', customer: 'Can B.', avatar: 'C', total: 3499, status: 'shipped', date: '3 saat önce', items: 2 },
];

const topCustomers = [
  { name: 'Mehmet Kaya', avatar: 'M', orders: 24, spent: 24500, level: 'VIP' },
  { name: 'Ayşe Demir', avatar: 'A', orders: 18, spent: 18200, level: 'Gold' },
  { name: 'Ali Yılmaz', avatar: 'A', orders: 15, spent: 12400, level: 'Gold' },
  { name: 'Fatma Şahin', avatar: 'F', orders: 12, spent: 9800, level: 'Silver' },
];

const statusLabels = {
  delivered: { label: 'Teslim Edildi', color: 'success' },
  shipped: { label: 'Kargoda', color: 'info' },
  processing: { label: 'Hazırlanıyor', color: 'warning' },
  pending: { label: 'Beklemede', color: 'default' },
};

const Dashboard = () => {
  const [realTimeStats, setRealTimeStats] = useState({ onlineUsers: 247, todayOrders: 24, todayRevenue: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeStats(prev => ({
        onlineUsers: prev.onlineUsers + Math.floor(Math.random() * 5) - 2,
        todayOrders: prev.todayOrders + (Math.random() > 0.7 ? 1 : 0),
        todayRevenue: prev.todayRevenue + Math.floor(Math.random() * 200)
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>📊 Dashboard</Typography>
          <Typography variant="body2" color="text.secondary">Mağaza performansınıza genel bakış</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Chip icon={<DateRange />} label="Son 6 Ay" onClick={() => {}} clickable />
          <Button startIcon={<Refresh />} size="small" onClick={() => window.location.reload()}>Yenile</Button>
          <Button startIcon={<Download />} size="small" variant="outlined">Rapor İndir</Button>
        </Box>
      </Box>

      {/* Real-time indicator */}
      <Paper sx={{
        p: 2, mb: 3, borderRadius: 3,
        background: 'linear-gradient(90deg, rgba(76,175,80,0.1) 0%, rgba(33,150,243,0.1) 100%)',
        border: '1px solid', borderColor: 'success.light'
      }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={6} md={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'success.main', animation: 'pulse 1.5s infinite' }} />
              <Box>
                <Typography variant="caption" color="text.secondary">Çevrimiçi</Typography>
                <Typography variant="h6" fontWeight={800}>{realTimeStats.onlineUsers}</Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">Bugün Sipariş</Typography>
              <Typography variant="h6" fontWeight={800}>{realTimeStats.todayOrders}</Typography>
            </Box>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">Bugün Ciro</Typography>
              <Typography variant="h6" fontWeight={800}>₺{realTimeStats.todayRevenue.toLocaleString('tr-TR')}</Typography>
            </Box>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box>
              <Typography variant="caption" color="text.secondary">Ort. Sepet</Typography>
              <Typography variant="h6" fontWeight={800}>₺856</Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Stat Cards */}
      <Grid container spacing={2.5} mb={3}>
        {stats.map((stat, i) => (
          <Grid item xs={6} md={2} key={i}>
            <Paper sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: -10, right: -10, width: 60, height: 60, borderRadius: '50%', bgcolor: `${stat.color}08` }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                  <Typography variant="h5" fontWeight={800}>{stat.value}</Typography>
                </Box>
                <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                  {stat.icon}
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                {stat.up ? <ArrowUpward sx={{ fontSize: 12, color: 'success.main' }} /> : <ArrowDownward sx={{ fontSize: 12, color: 'error.main' }} />}
                <Typography variant="caption" fontWeight={700} color={stat.up ? 'success.main' : 'error.main'}>{stat.change}</Typography>
                <Typography variant="caption" color="text.secondary">geçen aya göre</Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Sales Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="h6" fontWeight={700}>📈 Aylık Satışlar</Typography>
                <Typography variant="caption" color="text.secondary">Son 6 ay</Typography>
              </Box>
              <Chip label="+18% büyüme" color="success" size="small" />
            </Box>
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1976d2" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1976d2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(v) => `₺${v.toLocaleString('tr-TR')}`} />
                  <Area type="monotone" dataKey="sales" stroke="#1976d2" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Category Distribution */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Kategori Dağılımı</Typography>
            <Box sx={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                    labelLine={false}>
                    {categoryData.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
              {categoryData.map((c, i) => (
                <Chip key={c.name} label={c.name} size="small" sx={{ bgcolor: `${COLORS[i]}20`, color: COLORS[i], fontWeight: 700 }} />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Visitors & Orders Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Ziyaretçi vs Sipariş</Typography>
            <Box sx={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="visitors" fill="#9c27b0" name="Ziyaretçi" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="orders" fill="#4caf50" name="Sipariş" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>🏆 En Çok Satan Ürünler</Typography>
            {topProducts.map((p, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, borderBottom: i < topProducts.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                <Chip label={`#${i + 1}`} size="small" color="primary" sx={{ fontWeight: 800, minWidth: 36 }} />
                <Box sx={{ width: 40, height: 40, bgcolor: 'grey.50', borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={p.image} alt="" style={{ maxWidth: '90%', maxHeight: '90%' }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>{p.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{p.sold} satıldı</Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2" fontWeight={700} color="primary">₺{(p.revenue / 1000).toFixed(0)}K</Typography>
                  <Chip label={`+${p.growth}%`} size="small" color="success" sx={{ height: 16, fontSize: 10 }} />
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Recent Orders */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>🛒 Son Siparişler</Typography>
              <Button size="small">Tümünü Gör</Button>
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Sipariş</TableCell>
                  <TableCell>Müşteri</TableCell>
                  <TableCell>Ürün</TableCell>
                  <TableCell>Tutar</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentOrders.map(order => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="caption" fontWeight={700} color="primary">{order.id}</Typography>
                      <Typography variant="caption" display="block" color="text.secondary">{order.date}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: 'primary.main' }}>{order.avatar}</Avatar>
                        <Typography variant="body2">{order.customer}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{order.items}</TableCell>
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

        {/* Top Customers */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>👑 VIP Müşteriler</Typography>
            {topCustomers.map((c, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, borderBottom: i < topCustomers.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                <Avatar sx={{ bgcolor: c.level === 'VIP' ? '#9c27b0' : c.level === 'Gold' ? '#FFD700' : '#c0c0c0', color: 'white', fontWeight: 800 }}>
                  {c.avatar}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" fontWeight={700}>{c.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{c.orders} sipariş</Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2" fontWeight={700} color="primary">₺{c.spent.toLocaleString('tr-TR')}</Typography>
                  <Chip label={c.level} size="small" sx={{ height: 16, fontSize: 10, fontWeight: 700 }} />
                </Box>
              </Box>
            ))}
            <Button fullWidth variant="outlined" sx={{ mt: 2, textTransform: 'none' }}>
              Tüm Müşterileri Gör
            </Button>
          </Paper>
        </Grid>
      </Grid>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </Container>
  );
};

export default Dashboard;
