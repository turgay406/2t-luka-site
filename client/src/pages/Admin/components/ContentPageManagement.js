import React, { useEffect, useMemo, useState } from 'react';
import {
    Box, Button, Container, Grid, MenuItem, Paper, Select, Stack, TextField, Typography, Alert, FormControl, InputLabel
} from '@mui/material';
import { Article, Save } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../../../utils/fetchWithTimeout';

const pageLabels = {
    about: 'Hakkımızda',
    careers: 'Kariyer',
    stores: 'Mağazalarımız',
    'help-center': 'Yardım Merkezi',
    returns: 'İade & Değişim'
};

const parseSections = (value = '') => value
    .split('\n\n')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
        const [titleLine, ...bodyLines] = chunk.split('\n');
        return {
            title: String(titleLine || '').trim(),
            body: bodyLines.join('\n').trim()
        };
    })
    .filter((section) => section.title || section.body);

const serializeSections = (sections = []) => sections
    .map((section) => [section.title || '', section.body || ''].filter(Boolean).join('\n'))
    .join('\n\n');

const ContentPageManagement = () => {
    const [pages, setPages] = useState({});
    const [selectedSlug, setSelectedSlug] = useState('about');
    const [form, setForm] = useState({
        title: '',
        subtitle: '',
        introTitle: '',
        introText: '',
        sectionsText: '',
        ctaTitle: '',
        ctaText: '',
        ctaLabel: '',
        ctaHref: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const selectedPage = useMemo(() => pages[selectedSlug] || null, [pages, selectedSlug]);

    useEffect(() => {
        const controller = new AbortController();
        const loadPages = async () => {
            try {
                setLoading(true);
                const res = await fetchWithTimeout('/api/admin/content-pages', { signal: controller.signal }, 5000);
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data?.message || 'Icerik sayfalari alinamadi');
                const nextPages = data?.pages || {};
                setPages(nextPages);
                const initialSlug = nextPages.about ? 'about' : Object.keys(nextPages)[0];
                if (initialSlug) {
                    setSelectedSlug(initialSlug);
                }
            } catch (error) {
                if (error?.name !== 'AbortError') {
                    toast.error(error?.message || 'Icerik sayfalari yuklenemedi');
                }
            } finally {
                setLoading(false);
            }
        };
        loadPages();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (!selectedPage) return;
        setForm({
            title: selectedPage.title || '',
            subtitle: selectedPage.subtitle || '',
            introTitle: selectedPage.introTitle || '',
            introText: selectedPage.introText || '',
            sectionsText: serializeSections(selectedPage.sections || []),
            ctaTitle: selectedPage.ctaTitle || '',
            ctaText: selectedPage.ctaText || '',
            ctaLabel: selectedPage.ctaLabel || '',
            ctaHref: selectedPage.ctaHref || ''
        });
    }, [selectedPage]);

    const handleSave = async () => {
        try {
            setSaving(true);
            const payload = {
                slug: selectedSlug,
                title: form.title,
                subtitle: form.subtitle,
                introTitle: form.introTitle,
                introText: form.introText,
                sections: parseSections(form.sectionsText),
                ctaTitle: form.ctaTitle,
                ctaText: form.ctaText,
                ctaLabel: form.ctaLabel,
                ctaHref: form.ctaHref
            };
            const res = await fetchWithTimeout(`/api/admin/content-pages/${selectedSlug}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }, 5000);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Sayfa kaydedilemedi');
            setPages((prev) => ({ ...prev, [selectedSlug]: data.page }));
            toast.success('Sayfa icerigi guncellendi');
        } catch (error) {
            toast.error(error?.message || 'Sayfa kaydedilemedi');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Container maxWidth="xl">
            <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
                    <Box>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                            <Article color="primary" />
                            <Typography variant="h5" fontWeight={800}>İçerik Sayfaları</Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                            Footer linklerinden açılan kurumsal ve destek sayfalarını bu alandan yönetebilirsin.
                        </Typography>
                    </Box>
                    <Button variant="contained" startIcon={<Save />} onClick={handleSave} disabled={loading || saving}>
                        {saving ? 'Kaydediliyor...' : 'Kaydet'}
                    </Button>
                </Stack>

                <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                    `İçerik Blokları` alanında her blok için ilk satıra başlık, alt satırlara açıklama yaz. Blokları birbirinden boş satır ile ayır.
                </Alert>

                <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel id="page-select-label">Sayfa</InputLabel>
                            <Select
                                labelId="page-select-label"
                                label="Sayfa"
                                value={selectedSlug}
                                onChange={(e) => setSelectedSlug(e.target.value)}
                                disabled={loading}
                            >
                                {Object.keys(pageLabels).map((slug) => (
                                    <MenuItem key={slug} value={slug}>{pageLabels[slug]}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={8}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default' }}>
                            <Typography variant="subtitle2" color="text.secondary">Aktif Sayfa</Typography>
                            <Typography variant="h6" fontWeight={700}>
                                {pageLabels[selectedSlug] || selectedSlug}
                            </Typography>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="Sayfa Başlığı" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="Özet / Alt Başlık" value={form.subtitle} onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="Giriş Başlığı" value={form.introTitle} onChange={(e) => setForm((prev) => ({ ...prev, introTitle: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="CTA Başlığı" value={form.ctaTitle} onChange={(e) => setForm((prev) => ({ ...prev, ctaTitle: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField fullWidth multiline rows={4} label="Giriş Metni" value={form.introText} onChange={(e) => setForm((prev) => ({ ...prev, introText: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField fullWidth multiline rows={10} label="İçerik Blokları" value={form.sectionsText} onChange={(e) => setForm((prev) => ({ ...prev, sectionsText: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField fullWidth multiline rows={3} label="CTA Metni" value={form.ctaText} onChange={(e) => setForm((prev) => ({ ...prev, ctaText: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="CTA Buton Metni" value={form.ctaLabel} onChange={(e) => setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="CTA Linki" value={form.ctaHref} onChange={(e) => setForm((prev) => ({ ...prev, ctaHref: e.target.value }))} />
                    </Grid>
                </Grid>
            </Paper>
        </Container>
    );
};

export default ContentPageManagement;
