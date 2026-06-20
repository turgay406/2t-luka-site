import React, { useEffect, useState } from 'react';
import {
  Container, Typography, TextField, Button, Box, Paper, Grid, Switch,
  FormControlLabel, Divider, Select, MenuItem, FormControl, InputLabel, Alert
} from '@mui/material';
import { Save, Store, Email, Phone, Palette, ViewCompact } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const defaultFooterSettings = {
  aboutTitle: '2T LUKA',
  aboutText: 'Modern yaşamın ihtiyaçlarına uygun, kaliteli ve şık ürünleri en uygun fiyatlarla sunuyoruz. Müşteri memnuniyeti odaklı hizmet anlayışımızla Türkiye\'nin dört bir yanına ulaşıyoruz.',
  officeLabel: 'Merkez Ofis',
  addressLine1: 'Atatürk Mah. Teknoloji Cad. No:1',
  addressLine2: 'Ümraniye / İstanbul',
  phone: '0850 000 00 00',
  email: 'destek@2tluka.com',
  sections: [
    {
      key: 'kurumsal',
      title: 'Kurumsal',
      links: [
        { label: 'Hakkımızda', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Kariyer', href: '/careers' },
        { label: 'Kampanyalar', href: '/campaigns' },
        { label: 'Mağazalarımız', href: '/stores' }
      ]
    },
    {
      key: 'destek',
      title: 'Müşteri Hizmetleri',
      links: [
        { label: 'Yardım Merkezi', href: '/help-center' },
        { label: 'Sıkça Sorulan Sorular', href: '/faq' },
        { label: 'Sipariş Takibi', href: '/order-tracking' },
        { label: 'İade & Değişim', href: '/returns' },
        { label: 'Kullanım Kılavuzları', href: '/guides' }
      ]
    }
  ],
  socials: [
    { key: 'facebook', label: 'Facebook', href: 'https://facebook.com', enabled: true },
    { key: 'instagram', label: 'Instagram', href: 'https://instagram.com', enabled: true },
    { key: 'twitter', label: 'Twitter', href: 'https://x.com', enabled: true },
    { key: 'youtube', label: 'YouTube', href: 'https://youtube.com', enabled: true }
  ],
  copyrightText: '© 2026 2T LUKA E-Ticaret A.Ş. Tüm hakları saklıdır.'
};

const serializeLinks = (links = []) => links.map((item) => `${item.label}|${item.href}`).join('\n');
const parseLinks = (value = '') => value
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line) => {
    const [label, href] = line.split('|').map((item) => String(item || '').trim());
    return { label, href };
  })
  .filter((item) => item.label && item.href);

const serializeSocials = (items = []) => items.map((item) => `${item.label}|${item.href}|${item.enabled ? '1' : '0'}`).join('\n');
const parseSocials = (value = '') => value
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line, index) => {
    const [label, href, enabled] = line.split('|').map((item) => String(item || '').trim());
    return {
      key: label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : `social-${index + 1}`,
      label,
      href,
      enabled: enabled !== '0'
    };
  })
  .filter((item) => item.label && item.href);

const createFooterEditorState = (footer = defaultFooterSettings) => ({
  sectionOneLinks: serializeLinks(footer.sections?.[0]?.links || defaultFooterSettings.sections[0].links),
  sectionTwoLinks: serializeLinks(footer.sections?.[1]?.links || defaultFooterSettings.sections[1].links),
  socials: serializeSocials(footer.socials || defaultFooterSettings.socials)
});

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    siteName: 'Luka Oto Yedek Parca',
    supportEmail: 'destek@lukaoto.com',
    phone: '+90 850 305 85 35',
    address: 'Ikitelli Oto Sanayi Sitesi 7. Blok No:12 Basaksehir/Istanbul',
    currency: 'TRY',
    language: 'tr',
    maintenance: false,
    registration: true,
    guestCheckout: true,
    freeShippingThreshold: 2500,
    taxRate: 18,
    returnDays: 30,
    footer: defaultFooterSettings
  });
  const [footerEditor, setFooterEditor] = useState(createFooterEditorState(defaultFooterSettings));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      try {
        setLoading(true);
        const res = await fetchWithTimeout('/api/admin/settings', { signal: controller.signal }, 4000);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Ayarlar alınamadı');
        if (data?.settings) {
          setSettings((prev) => {
            const merged = {
              ...prev,
              ...data.settings,
              footer: {
                ...defaultFooterSettings,
                ...(data.settings.footer || {}),
                sections: data.settings.footer?.sections || defaultFooterSettings.sections,
                socials: data.settings.footer?.socials || defaultFooterSettings.socials
              }
            };
            setFooterEditor(createFooterEditorState(merged.footer));
            return merged;
          });
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          toast.warning(error?.message || 'Ayarlar zamaninda yuklenemedi, varsayilan degerler kullaniliyor');
        }
      } finally {
        setLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, []);

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
  };

  const handleFooterFieldChange = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    try {
      setBusy(true);
      const payload = {
        ...settings,
        footer: {
          ...settings.footer,
          sections: [
            {
              key: settings.footer?.sections?.[0]?.key || 'kurumsal',
              title: settings.footer?.sections?.[0]?.title || 'Kurumsal',
              links: parseLinks(footerEditor.sectionOneLinks)
            },
            {
              key: settings.footer?.sections?.[1]?.key || 'destek',
              title: settings.footer?.sections?.[1]?.title || 'Müşteri Hizmetleri',
              links: parseLinks(footerEditor.sectionTwoLinks)
            }
          ],
          socials: parseSocials(footerEditor.socials)
        }
      };
      const res = await fetchWithTimeout('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 4000);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Kaydetme başarısız');
      if (data?.settings) {
        const merged = {
          ...settings,
          ...data.settings,
          footer: {
            ...defaultFooterSettings,
            ...(data.settings.footer || {}),
            sections: data.settings.footer?.sections || defaultFooterSettings.sections,
            socials: data.settings.footer?.socials || defaultFooterSettings.socials
          }
        };
        setSettings(merged);
        setFooterEditor(createFooterEditorState(merged.footer));
      }
      toast.success('Ayarlar başarıyla kaydedildi!');
    } catch (error) {
      toast.error(error?.message || 'Kaydetme başarısız');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Site Ayarları</Typography>
          <Typography variant="body2" color="text.secondary">Genel site yapılandırmasını yönetin</Typography>
        </Box>
        <Button variant="contained" startIcon={<Save />} onClick={handleSave} sx={{ borderRadius: 2 }} disabled={busy || loading}>
          {busy ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        Değişiklikler kaydedildikten sonra tüm kullanıcılara yansıyacaktır.
      </Alert>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Store color="primary" />
          <Typography variant="h6" fontWeight={700}>Genel Bilgiler</Typography>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Site Adı" value={settings.siteName} onChange={(e) => handleChange('siteName', e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Destek E-posta" value={settings.supportEmail} onChange={(e) => handleChange('supportEmail', e.target.value)}
              InputProps={{ startAdornment: <Email sx={{ color: 'action.active', mr: 1, fontSize: 20 }} /> }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Telefon" value={settings.phone} onChange={(e) => handleChange('phone', e.target.value)}
              InputProps={{ startAdornment: <Phone sx={{ color: 'action.active', mr: 1, fontSize: 20 }} /> }} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Adres" value={settings.address} onChange={(e) => handleChange('address', e.target.value)} multiline rows={2} />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Palette color="primary" />
          <Typography variant="h6" fontWeight={700}>Mağaza Ayarları</Typography>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Para Birimi</InputLabel>
              <Select value={settings.currency} label="Para Birimi" onChange={(e) => handleChange('currency', e.target.value)}>
                <MenuItem value="TRY">TRY (₺)</MenuItem>
                <MenuItem value="USD">USD ($)</MenuItem>
                <MenuItem value="EUR">EUR (€)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Ücretsiz Kargo Eşiği (₺)" type="number" value={settings.freeShippingThreshold} onChange={(e) => handleChange('freeShippingThreshold', Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="KDV Oranı (%)" type="number" value={settings.taxRate} onChange={(e) => handleChange('taxRate', Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="İade Süresi (gün)" type="number" value={settings.returnDays} onChange={(e) => handleChange('returnDays', Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Dil</InputLabel>
              <Select value={settings.language} label="Dil" onChange={(e) => handleChange('language', e.target.value)}>
                <MenuItem value="tr">Türkçe</MenuItem>
                <MenuItem value="en">English</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>Özellik Kontrolleri</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <FormControlLabel
            control={<Switch checked={settings.maintenance} onChange={(e) => handleChange('maintenance', e.target.checked)} color="warning" />}
            label="Bakım Modu (Site ziyaretçilere kapalı olur)"
          />
          <Divider />
          <FormControlLabel
            control={<Switch checked={settings.registration} onChange={(e) => handleChange('registration', e.target.checked)} color="success" />}
            label="Yeni Kullanıcı Kaydına İzin Ver"
          />
          <Divider />
          <FormControlLabel
            control={<Switch checked={settings.guestCheckout} onChange={(e) => handleChange('guestCheckout', e.target.checked)} color="success" />}
            label="Misafir Ödemeye İzin Ver (Üye olmadan alışveriş)"
          />
        </Box>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3, mt: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <ViewCompact color="primary" />
          <Typography variant="h6" fontWeight={700}>Footer Yönetimi</Typography>
        </Box>
        <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
          Link alanlari icin her satira `Baslik|/url` formatini yazin. Sosyal linkler icin `Platform|https://...|1` kullanin. Son deger `1` aktif, `0` pasif anlamina gelir.
        </Alert>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Footer Marka Basligi"
              value={settings.footer?.aboutTitle || ''}
              onChange={(e) => handleFooterFieldChange('aboutTitle', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Footer Aciklama Metni"
              value={settings.footer?.aboutText || ''}
              onChange={(e) => handleFooterFieldChange('aboutText', e.target.value)}
              multiline
              rows={3}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Iletisim Basligi"
              value={settings.footer?.officeLabel || ''}
              onChange={(e) => handleFooterFieldChange('officeLabel', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Footer Telefon"
              value={settings.footer?.phone || ''}
              onChange={(e) => handleFooterFieldChange('phone', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Adres Satiri 1"
              value={settings.footer?.addressLine1 || ''}
              onChange={(e) => handleFooterFieldChange('addressLine1', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Adres Satiri 2"
              value={settings.footer?.addressLine2 || ''}
              onChange={(e) => handleFooterFieldChange('addressLine2', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Footer E-posta"
              value={settings.footer?.email || ''}
              onChange={(e) => handleFooterFieldChange('email', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Kolon 1 Basligi"
              value={settings.footer?.sections?.[0]?.title || ''}
              onChange={(e) => {
                const nextSections = [...(settings.footer?.sections || defaultFooterSettings.sections)];
                nextSections[0] = { ...(nextSections[0] || defaultFooterSettings.sections[0]), title: e.target.value };
                handleFooterFieldChange('sections', nextSections);
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Kolon 2 Basligi"
              value={settings.footer?.sections?.[1]?.title || ''}
              onChange={(e) => {
                const nextSections = [...(settings.footer?.sections || defaultFooterSettings.sections)];
                nextSections[1] = { ...(nextSections[1] || defaultFooterSettings.sections[1]), title: e.target.value };
                handleFooterFieldChange('sections', nextSections);
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Kolon 1 Linkleri"
              value={footerEditor.sectionOneLinks}
              onChange={(e) => setFooterEditor((prev) => ({ ...prev, sectionOneLinks: e.target.value }))}
              multiline
              rows={7}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Kolon 2 Linkleri"
              value={footerEditor.sectionTwoLinks}
              onChange={(e) => setFooterEditor((prev) => ({ ...prev, sectionTwoLinks: e.target.value }))}
              multiline
              rows={7}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Sosyal Linkler"
              value={footerEditor.socials}
              onChange={(e) => setFooterEditor((prev) => ({ ...prev, socials: e.target.value }))}
              multiline
              rows={5}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Alt Telif Metni"
              value={settings.footer?.copyrightText || ''}
              onChange={(e) => handleFooterFieldChange('copyrightText', e.target.value)}
            />
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default AdminSettings;
