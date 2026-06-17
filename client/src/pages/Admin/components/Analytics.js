import React, { useEffect, useMemo, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Table, TableBody, TableCell, TableHead, TableRow, CircularProgress
} from '@mui/material';
import {
  TrendingUp, People, ShoppingBag, AttachMoney, Visibility,
  ArrowUpward, ArrowDownward
} from '@mui/icons-material';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const weeklyVisitors = [
  { day: 'Pzt', visitors: 280, pageViews: 890 },
  { day: 'Sal', visitors: 320, pageViews: 1020 },
  { day: 'Çar', visitors: 350, pageViews: 1150 },
  { day: 'Per', visitors: 290, pageViews: 920 },
  { day: 'Cum', visitors: 410, pageViews: 1380 },
  { day: 'Cmt', visitors: 520, pageViews: 1720 },
  { day: 'Paz', visitors: 380, pageViews: 1240 },
];

const trafficSources = [
  { name: 'Organik Arama', value: 45 },
  { name: 'Direkt', value: 25 },
  { name: 'Sosyal Medya', value: 18 },
  { name: 'Reklam', value: 12 },
];

const COLORS = ['#1976d2', '#4caf50', '#e91e63', '#ff9800'];

const deviceData = [
  { device: 'Mobil', percentage: 62 },
  { device: 'Masaüstü', percentage: 31 },
  { device: 'Tablet', percentage: 7 },
];

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      try {
        setLoading(true);
        const res = await fetchWithTimeout('/api/analytics/overview', { signal: controller.signal }, 4000);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Analitik verisi alınamadı');
        setOverview(data);
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setOverview(null);
        }
      } finally {
        setLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, []);

  const stats = useMemo(() => {
    const visitors = overview?.totalVisitors;
    const pageViews = overview?.totalPageViews;
    const bounceRate = overview?.bounceRate;
    const avgSessionDuration = overview?.avgSessionDuration;
    return [
      { label: 'Günlük Ziyaretçi', value: visitors != null ? String(visitors) : '-', change: '+12%', up: true, icon: <People /> },
      { label: 'Sayfa Görüntüleme', value: pageViews != null ? String(pageViews).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '-', change: '+8%', up: true, icon: <Visibility /> },
      { label: 'Ortalama Oturum', value: avgSessionDuration != null ? `${Math.round(Number(avgSessionDuration) / 60)} dk` : '-', change: '+4%', up: true, icon: <ShoppingBag /> },
      { label: 'Hemen Çıkma', value: bounceRate != null ? `%${Number(bounceRate).toFixed(1)}` : '-', change: '-0.3%', up: false, icon: <TrendingUp /> },
      { label: 'Ortalama Sepet', value: '₺270', change: '+5%', up: true, icon: <AttachMoney /> },
    ];
  }, [overview]);

  const topPages = useMemo(() => {
    const rows = Array.isArray(overview?.topPages) ? overview.topPages : [];
    if (rows.length) {
      return rows.map((p) => ({ page: p.path, views: p.views, bounce: '-' }));
    }
    return [
      { page: '/products', views: 2450, bounce: '%32' },
      { page: '/product/1', views: 1820, bounce: '%28' },
      { page: '/cart', views: 980, bounce: '%15' },
      { page: '/categories', views: 720, bounce: '%45' },
      { page: '/home', views: 3200, bounce: '%52' },
    ];
  }, [overview]);

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Typography variant="h5" fontWeight={700} mb={1}>Analitikler</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>Son 7 gün site performansı</Typography>

      <Grid container spacing={2.5} mb={3}>
        {stats.map((stat, i) => (
          <Grid item xs={6} sm={4} md={2.4} key={i}>
            <Paper sx={{ p: 2, borderRadius: 2, textAlign: 'center', minHeight: 108 }}>
              {loading ? (
                <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}>
                  <CircularProgress size={24} />
                </Box>
              ) : (
                <>
                  <Box sx={{ color: 'primary.main', mb: 0.5 }}>{stat.icon}</Box>
                  <Typography variant="h6" fontWeight={800}>{stat.value}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">{stat.label}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.3, mt: 0.5 }}>
                    {stat.up ? <ArrowUpward sx={{ fontSize: 12, color: 'success.main' }} /> : <ArrowDownward sx={{ fontSize: 12, color: 'error.main' }} />}
                    <Typography variant="caption" fontWeight={700} color={stat.up ? 'success.main' : 'error.main'}>{stat.change}</Typography>
                  </Box>
                </>
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Haftalık Ziyaretçi & Sayfa Görüntüleme</Typography>
            <Box sx={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyVisitors}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="pageViews" stroke="#1976d2" fill="#1976d2" fillOpacity={0.1} strokeWidth={2} name="Sayfa Görüntüleme" />
                  <Area type="monotone" dataKey="visitors" stroke="#4caf50" fill="#4caf50" fillOpacity={0.1} strokeWidth={2} name="Ziyaretçi" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Trafik Kaynakları</Typography>
            <Box sx={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={trafficSources} cx="50%" cy="50%" innerRadius={40} outerRadius={70}
                    dataKey="value" label={({ name, percent }) => `${name} %${(percent * 100).toFixed(0)}`} labelLine={false}>
                    {trafficSources.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Cihaz Dağılımı</Typography>
            {deviceData.map((d, i) => (
              <Box key={i} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">{d.device}</Typography>
                  <Typography variant="body2" fontWeight={700}>%{d.percentage}</Typography>
                </Box>
                <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1, height: 6 }}>
                  <Box sx={{ width: `${d.percentage}%`, bgcolor: COLORS[i], height: '100%', borderRadius: 1 }} />
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>En Çok Ziyaret Edilen Sayfalar</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Sayfa</TableCell>
                  <TableCell>Görüntüleme</TableCell>
                  <TableCell>Hemen Çıkma</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topPages.map((page, i) => (
                  <TableRow key={i} hover>
                    <TableCell><Typography variant="body2" fontFamily="monospace" fontWeight={700} color="primary">{page.page}</Typography></TableCell>
                    <TableCell>{Number(page.views || 0).toLocaleString('tr-TR')}</TableCell>
                    <TableCell>{page.bounce}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Analytics;
