import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography, Box, Paper, Grid, TextField, Button, Accordion, AccordionSummary,
  AccordionDetails, Avatar, Chip, Skeleton
} from '@mui/material';
import {
  Email, Phone, LocationOn, AccessTime, ExpandMore, Send, Facebook, Instagram,
  Twitter, YouTube, People, EmojiEvents, Store, Favorite, QuestionMark, Search, Build,
  LocalShipping, Verified
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';

const fallbackCampaigns = [
  { _id: 'camp_fallback_1', name: 'Periyodik Bakım Paketi', code: 'BAKIM15', discount: '%15', validUntil: '31 Aralık 2026', active: true },
  { _id: 'camp_fallback_2', name: 'İlk Sipariş Fren Kampanyası', code: 'FREN500', discount: '500 TL', validUntil: '31 Aralık 2026', active: true },
  { _id: 'camp_fallback_3', name: 'Ağır Parçada Kargo Bizden', code: 'KARGO2500', discount: 'Kargo', validUntil: '30 Eylül 2026', active: true },
];

const managedPageFallbacks = {
  about: {
    title: 'Hakkımızda',
    subtitle: '2T LUKA; güvenilir tedarik, net iletişim ve servis odaklı deneyimle büyüyen modern bir e-ticaret markasıdır.',
    introTitle: 'Marka Hikayemiz',
    introText: 'Müşteri memnuniyetini, operasyon hızını ve sürdürülebilir kaliteyi merkeze alan bir yapı kuruyoruz. Hem bireysel kullanıcılar hem de kurumsal müşteriler için güven veren bir alışveriş deneyimi tasarlıyoruz.',
    sections: [
      { title: 'Misyonumuz', body: 'Doğru ürünü, doğru müşteriye, doğru zamanda ulaştırmak ve satış sonrasında da erişilebilir destek sunmak.' },
      { title: 'Vizyonumuz', body: 'Türkiye genelinde güvenilir dijital mağaza deneyimiyle öne çıkan, içerik ve hizmet kalitesiyle tavsiye edilen bir marka olmak.' }
    ],
    ctaTitle: 'Bizimle büyüyün',
    ctaText: 'İş birlikleri, tedarik veya kurumsal teklif talepleriniz için ekibimizle iletişime geçebilirsiniz.',
    ctaLabel: 'İletişime Geç',
    ctaHref: '/contact'
  },
  careers: {
    title: 'Kariyer',
    subtitle: 'Yüksek sorumluluk alan, çözüm odaklı ve müşteri deneyimini önemseyen ekip arkadaşları arıyoruz.',
    introTitle: 'Neden 2T LUKA?',
    introText: 'Hızlı karar alan, gelişime açık ve birlikte üretmeyi seven bir ekibiz. Operasyon, tasarım, pazarlama ve müşteri deneyimi tarafında büyüyen bir yapıya katılabilirsiniz.',
    sections: [
      { title: 'Çalışma Kültürü', body: 'Açık iletişim, sahiplenme ve veriye dayalı karar alma kültürüyle ilerliyoruz.' },
      { title: 'Gelişim Fırsatları', body: 'Rolünüze göre mentorluk, süreç geliştirme sorumluluğu ve çapraz ekip çalışma imkanı sunuyoruz.' }
    ],
    ctaTitle: 'Başvurunu paylaş',
    ctaText: 'CV ve kısa ön yazını destek ekibimize ilet, uygun pozisyon oluştuğunda seninle iletişime geçelim.',
    ctaLabel: 'Kariyer İçin Yaz',
    ctaHref: 'mailto:ik@2tluka.com'
  },
  stores: {
    title: 'Mağazalarımız',
    subtitle: 'Merkez ofisimiz ve operasyon noktalarımız üzerinden müşterilerimize hızlı hizmet veriyoruz.',
    introTitle: 'Ziyaret ve Teslim Noktaları',
    introText: 'Operasyon noktalarımızda önceden randevu oluşturarak kurumsal görüşme, teslimat ve destek süreçlerini planlayabilirsiniz.',
    sections: [
      { title: 'İstanbul Merkez', body: 'Atatürk Mah. Teknoloji Cad. No:1\nÜmraniye / İstanbul\nHafta içi 09:00 - 18:30' },
      { title: 'Ankara Operasyon', body: 'Ostim OSB 1208. Sok. No:14\nYenimahalle / Ankara\nHafta içi 09:00 - 18:00' }
    ],
    ctaTitle: 'Ziyaret planla',
    ctaText: 'Mağaza ziyareti, ürün teslimi veya kurumsal görüşme için önce bizimle iletişime geçebilirsin.',
    ctaLabel: 'Randevu Talep Et',
    ctaHref: '/contact'
  },
  'help-center': {
    title: 'Yardım Merkezi',
    subtitle: 'Sipariş, teslimat, ödeme ve üyelik süreçlerine dair temel yardımı tek sayfada topladık.',
    introTitle: 'Sana nasıl yardımcı olabiliriz?',
    introText: 'En sık ihtiyaç duyulan başlıkları bu merkezden yönetebilir, müşterilerin yönleneceği temel destek bilgisini güncel tutabilirsin.',
    sections: [
      { title: 'Sipariş Desteği', body: 'Sipariş takibi, ödeme onayı, teslimat planı ve fatura süreçleri için destek ekibimiz yönlendirme yapar.' },
      { title: 'Hesap ve Üyelik', body: 'Şifre yenileme, adres güncelleme, üyelik erişimi ve bildirim tercihleri için hesap ayarlarını kullanabilirsin.' }
    ],
    ctaTitle: 'Canlı destek gerekirse',
    ctaText: 'Çözüm bulamadığın durumlarda destek ekibimize e-posta gönder veya iletişim formunu kullan.',
    ctaLabel: 'Destek Formuna Git',
    ctaHref: '/contact'
  },
  returns: {
    title: 'İade & Değişim',
    subtitle: 'Ürün iadesi, değişim ve süreç koşullarını açık ve şeffaf şekilde yönetebilmen için bu alanı kullanabilirsin.',
    introTitle: 'İade Politikamız',
    introText: 'Kullanılmamış, tekrar satılabilir durumda ve orijinal ambalajı bozulmamış ürünlerde iade veya değişim süreci başlatılabilir.',
    sections: [
      { title: 'İade Süresi', body: 'Sipariş tesliminden itibaren 14 gün içinde başvuru oluşturulabilir. Kurumsal işlemlerde farklı süreçler ayrıca belirtilebilir.' },
      { title: 'İnceleme ve Onay', body: 'Ürün depoya ulaştıktan sonra kalite kontrol ekibi inceleme yapar ve uygun durumlarda iade veya değişim onayı verir.' }
    ],
    ctaTitle: 'Talep oluştur',
    ctaText: 'İade veya değişim talebi için sipariş numaran ve kısa açıklaman ile destek ekibine yazabilirsin.',
    ctaLabel: 'Destek Ekibine Yaz',
    ctaHref: '/contact'
  }
};

// ─── Contact Page ───
export const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Lütfen zorunlu alanları doldurun.');
      return;
    }
    toast.success('Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>İletişim</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        OEM kodu, araç uyumluluğu, servis teklifi ve sipariş desteği için bizimle iletişime geçebilirsiniz.
      </Typography>
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, mb: 2 }}>
            {[
              { icon: <Email color="primary" />, label: 'E-posta', value: 'destek@lukaoto.com' },
              { icon: <Phone color="primary" />, label: 'Telefon', value: '+90 850 305 85 35' },
              { icon: <LocationOn color="primary" />, label: 'Adres', value: 'İkitelli Oto Sanayi Sitesi 7. Blok No:12\nBaşakşehir/İstanbul' },
              { icon: <AccessTime color="primary" />, label: 'Çalışma Saatleri', value: 'Pzt-Cts: 08:30 - 19:00' },
            ].map((item, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: i < 3 ? 2.5 : 0 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>{item.icon}</Avatar>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>{item.label}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>{item.value}</Typography>
                </Box>
              </Box>
            ))}
          </Paper>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>Sosyal Medya</Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {[Facebook, Instagram, Twitter, YouTube].map((Icon, i) => (
                <Button key={i} sx={{ minWidth: 36, p: 1 }} variant="outlined" size="small">
                  <Icon fontSize="small" />
                </Button>
              ))}
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={8}>
          <Paper component="form" onSubmit={handleSubmit} sx={{ p: { xs: 2, md: 4 }, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Bize Yazın</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Ad Soyad *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="E-posta *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Konu" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Mesajınız *" multiline rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" type="submit" startIcon={<Send />} size="large" sx={{ borderRadius: 2 }}>
                  Gönder
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

// ─── About Page ───
export const About = () => (
  <Container maxWidth="lg" sx={{ py: 5 }}>
    <Box sx={{ textAlign: 'center', mb: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>Hakkımızda</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
        Luka Oto Yedek Parça; servisler, filolar ve bireysel arac sahipleri icin OEM odakli hizli tedarik altyapisi sunar.
        Amacimiz dogru parcayi en kisa surede dogru araca ulastirmaktir.
      </Typography>
    </Box>
    <Grid container spacing={3} mb={5}>
      {[
        { icon: <Store sx={{ fontSize: 40 }} />, value: '8.500+', label: 'Aktif Servis ve Musteri' },
        { icon: <Favorite sx={{ fontSize: 40 }} />, value: '42.000+', label: 'Tamamlanan Siparis' },
        { icon: <EmojiEvents sx={{ fontSize: 40 }} />, value: '12', label: 'Yillik Sektor Tecrubesi' },
        { icon: <People sx={{ fontSize: 40 }} />, value: '40+', label: 'Teknik Satis Uzmani' },
      ].map((s, i) => (
        <Grid item xs={6} md={3} key={i}>
          <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ color: 'primary.main', mb: 1 }}>{s.icon}</Box>
            <Typography variant="h4" fontWeight={800}>{s.value}</Typography>
            <Typography variant="body2" color="text.secondary">{s.label}</Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
    <Grid container spacing={4}>
      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 4, borderRadius: 3, height: '100%' }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>Misyonumuz</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
            OEM kodu, stok kodu ve arac uyumlulugu bazli dogru parcayi hizla eslestirerek servislerin
            operasyonunu aksatmadan, musterilerimize guvenilir ve izlenebilir tedarik sunmak.
          </Typography>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 4, borderRadius: 3, height: '100%' }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>Vizyonumuz</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
            Turkiye genelinde oto servisleri ve yedek parca ihtiyaci olan kullanicilar icin
            plaka, OEM ve VIN destekli dijital tedarik merkezine donusmek.
          </Typography>
        </Paper>
      </Grid>
    </Grid>
  </Container>
);

// ─── FAQ Page ───
const faqData = [
  { q: 'Siparisim ne zaman kargoya verilir?', a: 'Stoktaki yedek parcalar ayni gun, agir parca ve ozel siparis urunler ise planli sevk takvimine gore cikis yapar.' },
  { q: 'OEM veya stok kodu ile dogru parcayi nasil bulurum?', a: 'Urunler sayfasinda OEM kodu, stok kodu veya marka/model bilgisi ile arama yapabilirsiniz. Emin olamazsaniz teknik destek ekibimiz eslestirme yapar.' },
  { q: 'Kargo ucreti ne kadar?', a: '2500 TL uzeri siparislerde standart kargo ucretsizdir. Desi veya agirlik farki olan agir parcalarda teklif sirasinda ayrica bilgi verilir.' },
  { q: 'Iade nasil yapilir?', a: 'Montaj gormemis ve orijinal ambalajini koruyan urunleri 30 gun icinde iade edebilirsiniz. Elektrik-elektronik ve ozel siparis kalemlerde teknik inceleme uygulanir.' },
  { q: 'Hangi odeme yontemlerini kabul ediyorsunuz?', a: 'Kredi karti, banka havalesi/EFT, mobil odeme ve belirli siparis tiplerinde kapida odeme secenekleri sunuyoruz.' },
  { q: 'Servislere toplu alim destegi var mi?', a: 'Evet. Servis, filo ve bayi musterilerine ozel fiyat listesi, teklif yonetimi ve operasyon destegi sagliyoruz.' },
  { q: 'Fatura nasil alabilirim?', a: 'Siparis tamamlandiginda e-fatura kayitli e-posta adresinize iletilir. Kurumsal siparislerde vergi bilgileri checkout sirasinda alinabilir.' },
  { q: 'Siparisimi iptal edebilir miyim?', a: 'Siparisiniz hazirlaniyor veya kargoya verilmeden once profilinizdeki siparisler alanindan ya da destek hattimiz uzerinden iptal talebi olusturabilirsiniz.' },
];

export const FAQ = () => {
  const [search, setSearch] = useState('');
  const filtered = faqData.filter(f =>
    f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ textAlign: 'center' }}>
        Sıkça Sorulan Sorular
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
        Aradiginiz parcayi veya siparis surecini bulamadiysaniz teknik destek ekibimiz yardimci olur.
      </Typography>
      <Paper sx={{ p: 2, mb: 3, display: 'flex', alignItems: 'center' }}>
        <Search sx={{ color: 'action.active', mr: 1 }} />
        <TextField
          fullWidth variant="standard" placeholder="OEM, iade, kargo veya servis teklifi ara..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          InputProps={{ disableUnderline: true }}
        />
      </Paper>
      {filtered.map((faq, i) => (
        <Accordion key={i} sx={{ mb: 1, borderRadius: 2, '&:before': { display: 'none' }, border: '1px solid', borderColor: 'divider' }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="subtitle1" fontWeight={700}>{faq.q}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>{faq.a}</Typography>
          </AccordionDetails>
        </Accordion>
      ))}
      {filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <QuestionMark sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
          <Typography color="text.secondary">Aradığınız soru bulunamadı.</Typography>
        </Box>
      )}
    </Container>
  );
};

// ─── Privacy Policy ───
export const Privacy = () => (
  <Container maxWidth="md" sx={{ py: 5 }}>
    <Typography variant="h4" fontWeight={800} gutterBottom>Gizlilik Politikası</Typography>
    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>Son güncelleme: 01 Ocak 2025</Typography>
    {[
      { title: '1. Topladığımız Bilgiler', text: 'Hesap, siparis ve teklif sureclerinde ad, soyad, e-posta, telefon, adres, arac bilgisi ve gerekirse vergi bilgilerinizi toplariz.' },
      { title: '2. Bilgilerin Kullanimi', text: 'Bu bilgiler siparisin dogru urunle eslestirilmesi, kargo planlamasi, teknik destek, iade yonetimi ve servis teklif surecleri icin kullanilir.' },
      { title: '3. Bilgi Paylasimi', text: 'Verileriniz sadece odeme kurulusu, kargo firmasi, e-fatura sistemleri ve yasal zorunluluklar kapsaminda ilgili hizmet saglayicilarla paylasilir.' },
      { title: '4. Cerez Kullanimi', text: 'Site deneyimini iyilestirmek, oturum yonetmek ve katalog tercihlerinizi hatirlamak icin cerez kullaniriz.' },
      { title: '5. Veri Guvenligi', text: 'Talepleriniz, siparisleriniz ve odeme adimlariniz SSL ile korunur. Kart verileri sunucularimizda saklanmaz.' },
      { title: '6. Haklariniz', text: 'KVKK kapsamindaki erisim, duzeltme, silme ve itiraz taleplerinizi destek@lukaoto.com adresinden iletebilirsiniz.' },
    ].map((s, i) => (
      <Box key={i} sx={{ mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>{s.title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>{s.text}</Typography>
      </Box>
    ))}
  </Container>
);

// ─── Terms ───
export const Terms = () => (
  <Container maxWidth="md" sx={{ py: 5 }}>
    <Typography variant="h4" fontWeight={800} gutterBottom>Kullanım Koşulları</Typography>
    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>Son güncelleme: 01 Ocak 2025</Typography>
    {[
      { title: '1. Genel', text: 'Siteyi kullanarak Luka Oto Yedek Parca satis, teklif ve teknik destek sureclerine iliskin asagidaki kosullari kabul etmis olursunuz.' },
      { title: '2. Hesap Sorumlulugu', text: 'Hesap bilgilerinizin dogrulugu ve guvenligi sizin sorumlulugunuzdadir. Teknik eslestirme icin girdiginiz OEM/plaka verisinin dogrulugundan da kullanici sorumludur.' },
      { title: '3. Urun ve Fiyatlar', text: 'Stok, fiyat ve termin bilgileri anlik operasyon verisine gore degisebilir. OEM uyum bilgisi yardimci niteliktedir; nihai dogrulama siparis oncesi teknik ekip tarafindan yapilabilir.' },
      { title: '4. Siparis ve Iade', text: 'Siparis onaylandiginda satis sureci baslar. Montaj gormemis, ambalaji bozulmamis urunler iade kosullarina tabidir. Elektrik-elektronik urunlerde teknik inceleme uygulanabilir.' },
      { title: '5. Fikri Mulkiyet', text: 'Site icerigi, katalog duzeni, metinler ve marka unsurlari Luka Oto Yedek Parca\'ya aittir. Izinsiz kopyalama ve ticari kullanim yasaktir.' },
      { title: '6. Sorumluluk Siniri', text: 'Uretici degisiklikleri, tedarik gecikmeleri, lojistik aksakliklar ve ucuncu taraf hizmet kesintileri kaynakli gecikmelerde makul operasyon surecleri uygulanir.' },
    ].map((s, i) => (
      <Box key={i} sx={{ mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>{s.title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>{s.text}</Typography>
      </Box>
    ))}
  </Container>
);

// ─── Cookies ───
export const Cookies = () => (
  <Container maxWidth="md" sx={{ py: 5 }}>
    <Typography variant="h4" fontWeight={800} gutterBottom>Çerez Politikası</Typography>
    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>Son güncelleme: 01 Ocak 2025</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>
      Sitemiz, katalog tercihlerinizi, oturum bilgilerinizi ve sepet surecinizi korumak icin cerez teknolojisini kullanir.
      Cerezler teknik destek ve teklif akisini daha hizli yonetmemize yardimci olur.
    </Typography>
    {[
      { title: 'Zorunlu Çerezler', desc: 'Sitenin düzgün çalışması için gereklidir. Oturum yönetimi ve güvenlik amacıyla kullanılır.' },
      { title: 'Performans Çerezleri', desc: 'Site kullanım istatistiklerini toplamak için kullanılır. Google Analytics gibi araçlar bu kapsama girer.' },
      { title: 'İşlevsellik Çerezleri', desc: 'Tercihlerinizi hatırlamak için kullanılır (dil, bölge, tema vb.).' },
      { title: 'Hedefleme Çerezleri', desc: 'Size ilgi alanlarınıza uygun reklamlar göstermek için kullanılabilir. Bu çerezleri devre dışı bırakabilirsiniz.' },
    ].map((c, i) => (
      <Paper key={i} sx={{ p: 2.5, mb: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle2" fontWeight={700} gutterBottom>{c.title}</Typography>
        <Typography variant="body2" color="text.secondary">{c.desc}</Typography>
      </Paper>
    ))}
  </Container>
);

// ─── KVKK ───
export const KVKK = () => (
  <Container maxWidth="md" sx={{ py: 5 }}>
    <Typography variant="h4" fontWeight={800} gutterBottom>KVKK Aydınlatma Metni</Typography>
    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>Son güncelleme: 01 Ocak 2025</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>
      6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca, kişisel verilerinizin işlenmesi
      hakkında sizi bilgilendirmek isteriz.
    </Typography>
    {[
      { title: 'Veri Sorumlusu', text: 'Luka Oto Yedek Parça, İkitelli Oto Sanayi Sitesi 7. Blok No:12 Başakşehir/İstanbul' },
      { title: 'İşlenen Kişisel Veriler', text: 'Kimlik, iletisim, adres, siparis, teklif, arac ve odeme surecine iliskin gerekli veriler islenebilir.' },
      { title: 'İşleme Amaçları', text: 'Siparisin ifasi, teklif hazirlama, urun uyumlulugu destegi, lojistik planlama, iade sureci ve yasal yukumluluklerin yerine getirilmesi amaciyla veri islenir.' },
      { title: 'Veri Saklama Süresi', text: 'Kisisel veriler, mevzuat ve ticari kayit zorunluluklari kapsaminda gerekli sure boyunca saklanir; sure sonunda silinir, yok edilir veya anonimlestirilir.' },
      { title: 'Haklarınız (KVKK Md.11)', text: 'Veri işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işleme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmiş olması halinde düzeltilmesini isteme, silinmesini isteme, düzeltme veya silme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme, işlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme, kanuna aykırı işlenmesi sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme.' },
    ].map((s, i) => (
      <Box key={i} sx={{ mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>{s.title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>{s.text}</Typography>
      </Box>
    ))}
  </Container>
);

const ManagedStaticPage = ({ slug }) => {
  const [page, setPage] = useState(managedPageFallbacks[slug] || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const loadPage = async () => {
      try {
        const res = await fetchWithTimeout(`/api/pages/${slug}`, { signal: controller.signal }, 4000);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Sayfa icerigi alinamadi');
        if (data?.page) {
          setPage({ ...(managedPageFallbacks[slug] || {}), ...data.page });
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setPage(managedPageFallbacks[slug] || null);
        }
      } finally {
        setLoading(false);
      }
    };
    loadPage();
    return () => controller.abort();
  }, [slug]);

  if (loading && !page) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Skeleton variant="text" width={240} height={56} />
        <Skeleton variant="text" width="70%" height={32} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={180} sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}><Skeleton variant="rounded" height={220} /></Grid>
          <Grid item xs={12} md={6}><Skeleton variant="rounded" height={220} /></Grid>
        </Grid>
      </Container>
    );
  }

  if (!page) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>{page.title}</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760, mx: 'auto' }}>
          {page.subtitle}
        </Typography>
      </Box>

      <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>{page.introTitle}</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.9, whiteSpace: 'pre-line' }}>
          {page.introText}
        </Typography>
      </Paper>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {(page.sections || []).map((section, index) => (
          <Grid item xs={12} md={6} key={`${slug}-${index}`}>
            <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>{section.title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.9, whiteSpace: 'pre-line' }}>
                {section.body}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {(page.ctaTitle || page.ctaText) && (
        <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, textAlign: 'center', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
          <Typography variant="h5" fontWeight={800} gutterBottom>{page.ctaTitle}</Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 720, mx: 'auto', mb: 3 }}>
            {page.ctaText}
          </Typography>
          {page.ctaLabel && page.ctaHref && (
            <Button variant="contained" color="secondary" href={page.ctaHref} sx={{ borderRadius: 999 }}>
              {page.ctaLabel}
            </Button>
          )}
        </Paper>
      )}
    </Container>
  );
};

export const ManagedAbout = () => <ManagedStaticPage slug="about" />;
export const Careers = () => <ManagedStaticPage slug="careers" />;
export const StoresPage = () => <ManagedStaticPage slug="stores" />;
export const HelpCenterPage = () => <ManagedStaticPage slug="help-center" />;
export const ReturnsPage = () => <ManagedStaticPage slug="returns" />;

// ─── Campaigns Page ───
export const Campaigns = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState(fallbackCampaigns);
  const [loading, setLoading] = useState(true);
  const showCampaignSkeleton = loading && campaigns.length === 0;

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const res = await fetchWithTimeout('/api/marketing/campaigns', { signal: controller.signal }, 4000);
        const data = await res.json().catch(() => []);
        if (!res.ok) throw new Error('Kampanya listesi alinamadi');
        setCampaigns(Array.isArray(data) && data.length ? data : fallbackCampaigns);
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setCampaigns(fallbackCampaigns);
          toast.warning(error?.message || 'Demo kampanyalar acildi');
        }
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>Kampanyalar</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Admin panelde yonetilen guncel oto yedek parca kampanyalari ve servis firsatlari
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
        <Chip icon={<Build />} label="OEM uyumlu urunlerde secili firsatlar" color="primary" variant="outlined" />
        <Chip icon={<LocalShipping />} label="Agir parca ve toplu alima ozel lojistik" color="secondary" variant="outlined" />
        <Chip icon={<Verified />} label="Servis ve filo destekli teklif akisi" variant="outlined" />
      </Box>
      <Grid container spacing={3}>
        {showCampaignSkeleton ? Array.from({ length: 4 }).map((_, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <Skeleton variant="rounded" height={240} />
          </Grid>
        )) : campaigns.map((c, index) => {
          const color = ['#1976d2', '#e91e63', '#4caf50', '#ff9800'][index % 4];
          return (
            <Grid item xs={12} sm={6} key={c.id}>
              <Paper sx={{
                p: 3, borderRadius: 3, border: '2px solid', borderColor: c.active ? 'success.main' : 'divider',
                transition: 'all 0.3s', position: 'relative', overflow: 'hidden',
                '&:hover': { boxShadow: `0 8px 24px ${color}20`, borderColor: color }
              }}>
                <Box sx={{
                  position: 'absolute', top: 0, right: 0, bgcolor: color, color: 'white',
                  px: 2, py: 0.5, fontWeight: 800, fontSize: 14, borderRadius: '0 0 0 12px'
                }}>
                  {c.discount || 'FIRSAT'}
                </Box>
                <Typography variant="h6" fontWeight={800} gutterBottom sx={{ color }}>
                  {c.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Servis, bireysel ve filo alicilari icin kampanya kodunu sepette kullanabilir veya teklif surecinde belirtebilirsiniz.
                </Typography>
                <Paper sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 2, mb: 2, display: 'inline-block' }}>
                  <Typography variant="caption" color="text.secondary">Kupon Kodu</Typography>
                  <Typography variant="subtitle1" fontWeight={800} sx={{ fontFamily: 'monospace', letterSpacing: 2 }}>{c.code}</Typography>
                </Paper>
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 2 }}>
                  Geçerlilik: {c.validUntil}
                </Typography>
                <Button variant="contained" fullWidth onClick={() => navigate('/products')} sx={{ bgcolor: color, fontWeight: 700, borderRadius: 2 }}>
                  Kampanyali Urunleri Gor
                </Button>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
};
