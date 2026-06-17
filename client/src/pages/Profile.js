import React, { useState } from 'react';
import {
  Container, Grid, Typography, Box, Paper, Button, TextField, Avatar,
  Chip, LinearProgress, Stack, Divider,
  useTheme, alpha
} from '@mui/material';
import {
  Person, Edit, Save,
  ShoppingBag, EmojiEvents, LocalShipping, Favorite, Verified,
  ArrowForwardIos, Settings,
  History, Wallet, WorkspacePremium
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const MotionBox = motion(Box);
const MotionPaper = motion(Paper);

const demoOrders = [
  { id: 'ORD-A1B2C3', date: '2024-06-01', total: 2499, status: 'delivered', items: 2, tracking: 'TR123456789' },
  { id: 'ORD-D4E5F6', date: '2024-05-28', total: 4999, status: 'shipped', items: 1, tracking: 'TR987654321' },
  { id: 'ORD-G7H8I9', date: '2024-05-15', total: 999, status: 'cancelled', items: 3 },
  { id: 'ORD-J0K1L2', date: '2024-05-01', total: 12999, status: 'processing', items: 1 },
];

const achievements = [
  { id: 1, icon: '🏆', title: 'İlk Sipariş', desc: 'İlk siparişinizi verdiniz', completed: true, date: '15 Mart 2024' },
  { id: 2, icon: '💎', title: 'Sadık Müşteri', desc: '10 sipariş tamamladınız', completed: true, date: '20 Mayıs 2024' },
  { id: 3, icon: '⭐', title: 'Yorum Şampiyonu', desc: '20 değerlendirme yazdınız', completed: true, date: '1 Haziran 2024' },
  { id: 4, icon: '🎁', title: 'Hediye Koleksiyoneri', desc: '5 farklı kişiye hediye gönderin', completed: false, progress: 3, total: 5 },
];

const statusMap = {
  delivered: { label: 'Teslim Edildi', color: 'success' },
  shipped: { label: 'Kargoda', color: 'info' },
  processing: { label: 'Hazırlanıyor', color: 'warning' },
  cancelled: { label: 'İptal', color: 'error' },
  pending: { label: 'Beklemede', color: 'default' },
};

const Profile = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: user?.firstName || 'Demo', 
    lastName: user?.lastName || 'Kullanıcı',
    email: user?.email || 'demo@user.com', 
    phone: '0555 000 00 00',
  });

  const loyaltyLevel = { name: 'Gold', next: 'Platinum', current: 1250, target: 2000, color: '#FFD700' };
  const loyaltyProgress = (loyaltyLevel.current / loyaltyLevel.target) * 100;

  const handleSaveProfile = () => {
    setEditing(false);
    toast.success('✅ Profil güncellendi');
  };

  const menuItems = [
    { label: 'Siparişlerim', icon: <ShoppingBag />, color: theme.palette.primary.main },
    { label: 'Profil Bilgileri', icon: <Person />, color: theme.palette.secondary.main },
    { label: 'Cüzdanım', icon: <Wallet />, color: theme.palette.success.main },
    { label: 'Favorilerim', icon: <Favorite />, color: theme.palette.error.main },
    { label: 'Başarımlar', icon: <EmojiEvents />, color: theme.palette.warning.main },
    { label: 'Ayarlar', icon: <Settings />, color: theme.palette.info.main },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Grid container spacing={4}>
        {/* Left Side - Sidebar & User Info */}
        <Grid item xs={12} md={4} lg={3}>
          <Stack spacing={3}>
            {/* User Profile Card */}
            <MotionPaper
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              sx={{ p: 4, borderRadius: 6, textAlign: 'center', position: 'relative', overflow: 'hidden' }}
            >
              <Box sx={{ 
                position: 'absolute', top: 0, left: 0, right: 0, height: 100,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                zIndex: 0
              }} />
              
              <Box sx={{ position: 'relative', zIndex: 1, mt: 4 }}>
                <Avatar 
                  sx={{ 
                    width: 100, height: 100, mx: 'auto', mb: 2,
                    border: '4px solid white', boxShadow: theme.shadows[3],
                    bgcolor: theme.palette.secondary.main, fontSize: 36, fontWeight: 800
                  }}
                >
                  {form.firstName[0]}{form.lastName[0]}
                </Avatar>
                <Typography variant="h5" fontWeight={800}>{form.firstName} {form.lastName}</Typography>
                <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 1, mb: 3 }}>
                  <Chip 
                    icon={<WorkspacePremium sx={{ fontSize: '1rem !important', color: 'inherit !important' }} />} 
                    label={loyaltyLevel.name} 
                    size="small" 
                    sx={{ bgcolor: alpha(loyaltyLevel.color, 0.1), color: loyaltyLevel.color, fontWeight: 800, border: `1px solid ${alpha(loyaltyLevel.color, 0.3)}` }} 
                  />
                  <Chip label="Doğrulanmış" size="small" variant="outlined" icon={<Verified sx={{ fontSize: '1rem !important' }} />} />
                </Stack>

                <Box sx={{ textAlign: 'left', mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">Puan Durumu</Typography>
                    <Typography variant="caption" fontWeight={800} color="primary">{loyaltyLevel.current} / {loyaltyLevel.target}</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={loyaltyProgress} 
                    sx={{ height: 8, borderRadius: 4, bgcolor: alpha(theme.palette.primary.main, 0.1), '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: loyaltyLevel.color } }} 
                  />
                  <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
                    <b>{loyaltyLevel.target - loyaltyLevel.current}</b> puan sonra <b>{loyaltyLevel.next}</b> seviyesindesin!
                  </Typography>
                </Box>
              </Box>
            </MotionPaper>

            {/* Side Menu */}
            <MotionPaper
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              sx={{ borderRadius: 6, overflow: 'hidden' }}
            >
              {menuItems.map((item, index) => (
                <Box
                  key={index}
                  onClick={() => setTabValue(index)}
                  sx={{
                    p: 2.5, display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer',
                    transition: 'all 0.2s',
                    bgcolor: tabValue === index ? alpha(item.color, 0.05) : 'transparent',
                    borderLeft: `4px solid ${tabValue === index ? item.color : 'transparent'}`,
                    '&:hover': { bgcolor: alpha(item.color, 0.05) }
                  }}
                >
                  <Box sx={{ color: tabValue === index ? item.color : 'text.disabled', display: 'flex' }}>
                    {item.icon}
                  </Box>
                  <Typography 
                    variant="body2" 
                    fontWeight={tabValue === index ? 800 : 500}
                    color={tabValue === index ? 'text.primary' : 'text.secondary'}
                    sx={{ flex: 1 }}
                  >
                    {item.label}
                  </Typography>
                  <ArrowForwardIos sx={{ fontSize: 12, color: 'text.disabled', opacity: tabValue === index ? 1 : 0 }} />
                </Box>
              ))}
            </MotionPaper>
          </Stack>
        </Grid>

        {/* Right Side - Content */}
        <Grid item xs={12} md={8} lg={9}>
          <AnimatePresence mode="wait">
            <MotionBox
              key={tabValue}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Tab 0: Orders */}
              {tabValue === 0 && (
                <Stack spacing={3}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h4" fontWeight={900}>Siparişlerim</Typography>
                    <Button variant="outlined" startIcon={<History />} sx={{ borderRadius: 3 }}>Geçmiş</Button>
                  </Box>
                  
                  <Grid container spacing={3}>
                    {demoOrders.map((order, i) => (
                      <Grid item xs={12} key={i}>
                        <Paper sx={{ 
                          p: 3, borderRadius: 5, border: '1px solid', borderColor: 'divider',
                          transition: 'all 0.3s', '&:hover': { boxShadow: theme.shadows[4], transform: 'translateY(-2px)' }
                        }}>
                          <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={4}>
                              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">SİPARİŞ NO</Typography>
                              <Typography variant="subtitle1" fontWeight={800} color="primary">{order.id}</Typography>
                              <Typography variant="caption" color="text.secondary">{order.date}</Typography>
                            </Grid>
                            <Grid item xs={6} sm={2}>
                              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">TUTAR</Typography>
                              <Typography variant="subtitle1" fontWeight={800}>₺{order.total.toLocaleString('tr-TR')}</Typography>
                            </Grid>
                            <Grid item xs={6} sm={3}>
                              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" sx={{ mb: 0.5 }}>DURUM</Typography>
                              <Chip 
                                label={statusMap[order.status].label} 
                                color={statusMap[order.status].color} 
                                size="small" 
                                sx={{ fontWeight: 800, borderRadius: 2 }} 
                              />
                            </Grid>
                            <Grid item xs={12} sm={3} sx={{ textAlign: { sm: 'right' } }}>
                              <Button variant="contained" color="inherit" sx={{ borderRadius: 3, bgcolor: 'grey.100', '&:hover': { bgcolor: 'grey.200' } }}>
                                Detaylar
                              </Button>
                            </Grid>
                          </Grid>
                          {order.tracking && (
                            <Box sx={{ mt: 2, p: 2, borderRadius: 3, bgcolor: alpha(theme.palette.info.main, 0.05), border: `1px dashed ${alpha(theme.palette.info.main, 0.3)}`, display: 'flex', alignItems: 'center', gap: 2 }}>
                              <LocalShipping color="info" />
                              <Typography variant="body2" color="info.dark" fontWeight={700}>Kargo Takip: <Box component="span" sx={{ fontWeight: 900 }}>{order.tracking}</Box></Typography>
                              <Button size="small" color="info" sx={{ ml: 'auto', fontWeight: 800 }}>Sorgula</Button>
                            </Box>
                          )}
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Stack>
              )}

              {/* Tab 1: Profile Info */}
              {tabValue === 1 && (
                <Stack spacing={4}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h4" fontWeight={900}>Profil Bilgileri</Typography>
                    <Button 
                      variant={editing ? "contained" : "outlined"} 
                      startIcon={editing ? <Save /> : <Edit />} 
                      onClick={() => editing ? handleSaveProfile() : setEditing(true)}
                      sx={{ borderRadius: 3 }}
                    >
                      {editing ? "Kaydet" : "Düzenle"}
                    </Button>
                  </Box>

                  <Paper sx={{ p: 4, borderRadius: 6 }}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <TextField fullWidth label="Ad" value={form.firstName} disabled={!editing} 
                          onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField fullWidth label="Soyad" value={form.lastName} disabled={!editing}
                          onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField fullWidth label="E-posta" value={form.email} disabled={!editing}
                          onChange={(e) => setForm({ ...form, email: e.target.value })} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField fullWidth label="Telefon" value={form.phone} disabled={!editing}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      </Grid>
                    </Grid>
                  </Paper>

                  <Typography variant="h6" fontWeight={800} sx={{ mt: 2 }}>Güvenlik</Typography>
                  <Paper sx={{ p: 4, borderRadius: 6 }}>
                    <Stack spacing={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={700}>Şifre</Typography>
                          <Typography variant="body2" color="text.secondary">Son değiştirme: 3 ay önce</Typography>
                        </Box>
                        <Button variant="outlined" color="primary" sx={{ borderRadius: 3 }}>Değiştir</Button>
                      </Box>
                      <Divider />
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={700}>İki Faktörlü Doğrulama</Typography>
                          <Typography variant="body2" color="text.secondary">Hesabınızı daha güvenli hale getirin</Typography>
                        </Box>
                        <Chip label="Pasif" color="default" sx={{ fontWeight: 700 }} />
                      </Box>
                    </Stack>
                  </Paper>
                </Stack>
              )}

              {/* Tab 4: Achievements */}
              {tabValue === 4 && (
                <Stack spacing={4}>
                  <Typography variant="h4" fontWeight={900}>Başarımlar</Typography>
                  <Grid container spacing={3}>
                    {achievements.map((achievement, i) => (
                      <Grid item xs={12} sm={6} key={i}>
                        <Paper sx={{ 
                          p: 3, borderRadius: 5, border: '1px solid', borderColor: 'divider',
                          bgcolor: achievement.completed ? alpha(theme.palette.success.main, 0.02) : 'transparent',
                          opacity: achievement.completed ? 1 : 0.7
                        }}>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Box sx={{ 
                              width: 64, height: 64, borderRadius: 4, 
                              bgcolor: achievement.completed ? alpha(theme.palette.success.main, 0.1) : 'grey.100',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32
                            }}>
                              {achievement.icon}
                            </Box>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle1" fontWeight={800}>{achievement.title}</Typography>
                              <Typography variant="body2" color="text.secondary">{achievement.desc}</Typography>
                              {achievement.completed ? (
                                <Typography variant="caption" color="success.main" fontWeight={800} sx={{ mt: 1, display: 'block' }}>
                                  ✓ Kazanıldı: {achievement.date}
                                </Typography>
                              ) : (
                                <Box sx={{ mt: 1.5 }}>
                                  <LinearProgress variant="determinate" value={achievement.progress ? (achievement.progress / achievement.total) * 100 : 0} 
                                    sx={{ height: 6, borderRadius: 3 }} />
                                  <Typography variant="caption" sx={{ mt: 0.5, display: 'block' }}>
                                    {achievement.progress || 0} / {achievement.total || 1} tamamlandı
                                  </Typography>
                                </Box>
                              )}
                            </Box>
                          </Stack>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Stack>
              )}
            </MotionBox>
          </AnimatePresence>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;
