import React from 'react';
import {
  Container, Grid, Typography, Box, Paper, Table, TableBody, TableCell, TableHead, TableRow, Chip
} from '@mui/material';
import {
  TrendingUp, ShoppingBag, People, AttachMoney, ArrowUpward, ArrowDownward, FileDownload
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';
import { Button } from '@mui/material';

const monthlyData = [
  { month: 'Oca', revenue: 32000, orders: 120 }, { month: 'Şub', revenue: 28000, orders: 98 },
  { month: 'Mar', revenue: 42000, orders: 156 }, { month: 'Nis', revenue: 38000, orders: 142 },
  { month: 'May', revenue: 51000, orders: 189 }, { month: 'Haz', revenue: 45000, orders: 167 },
];

const topProducts = [
  { name: 'iPhone 15 Pro Max', sales: 145, revenue: 7974555, trend: 'up' },
  { name: 'Samsung Galaxy S24', sales: 98, revenue: 4213804, trend: 'up' },
  { name: 'MacBook Air M3', sales: 67, revenue: 3349933, trend: 'down' },
  { name: 'Nike Air Max 270', sales: 234, revenue: 818766, trend: 'up' },
];

const stats = [
  { label: 'Toplam Gelir', value: '₺236.000', change: '+15%', up: true, icon: <AttachMoney /> },
  { label: 'Toplam Sipariş', value: '872', change: '+22%', up: true, icon: <ShoppingBag /> },
  { label: 'Ortalama Sepet', value: '₺270', change: '-3%', up: false, icon: <People /> },
  { label: 'Dönüşüm Oranı', value: '%3.8', change: '+0.5%', up: true, icon: <TrendingUp /> },
];

const Reports = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Raporlar</Typography>
          <Typography variant="body2" color="text.secondary">Son 6 ay performans özeti</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button 
            variant="outlined" 
            startIcon={<FileDownload />} 
            sx={{ borderRadius: 2 }}
            onClick={() => window.location.href = '/api/exports/orders/excel'}
          >
            Siparişler (Excel)
          </Button>
          <Button 
            variant="outlined" 
            startIcon={<FileDownload />} 
            sx={{ borderRadius: 2 }}
            onClick={() => window.location.href = '/api/exports/products/excel'}
          >
            Ürünler (Excel)
          </Button>
        </Box>
      </Box>

      {/* Stats */}
      <Grid container spacing={2.5} mb={3}>
        {stats.map((stat, i) => (
          <Grid item xs={6} md={3} key={i}>
            <Paper sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
              <Typography variant="h5" fontWeight={800}>{stat.value}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                {stat.up ? <ArrowUpward sx={{ fontSize: 14, color: 'success.main' }} /> : <ArrowDownward sx={{ fontSize: 14, color: 'error.main' }} />}
                <Typography variant="caption" fontWeight={700} color={stat.up ? 'success.main' : 'error.main'}>
                  {stat.change}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Revenue Chart */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Aylık Gelir</Typography>
            <Box sx={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => `₺${v.toLocaleString('tr-TR')}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Orders Chart */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Aylık Siparişler</Typography>
            <Box sx={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#4caf50" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Top Products Table */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>En Çok Satan Ürünler</Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ürün</TableCell>
                  <TableCell>Satış</TableCell>
                  <TableCell>Gelir</TableCell>
                  <TableCell>Trend</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topProducts.map((product, i) => (
                  <TableRow key={i} hover>
                    <TableCell><Typography fontWeight={700}>{product.name}</Typography></TableCell>
                    <TableCell>{product.sales}</TableCell>
                    <TableCell>₺{product.revenue.toLocaleString('tr-TR')}</TableCell>
                    <TableCell>
                      <Chip
                        icon={product.trend === 'up' ? <ArrowUpward sx={{ fontSize: 14 }} /> : <ArrowDownward sx={{ fontSize: 14 }} />}
                        label={product.trend === 'up' ? 'Yükselişte' : 'Düşüşte'}
                        color={product.trend === 'up' ? 'success' : 'error'}
                        size="small" variant="outlined"
                      />
                    </TableCell>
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

export default Reports;
