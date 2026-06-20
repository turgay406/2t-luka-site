# E-Commerce Platform Kurulum Rehberi

Bu rehber, kapsamlı e-ticaret platformunun kurulumu ve deployment'ını açıklar.

## 📋 Gereksinimler

### Sistem Gereksinimleri
- **Node.js**: v16 veya üstü
- **MongoDB**: v5.0 veya üstü
- **Redis**: v6.0 veya üstü (isteğe bağlı - önbellekleme için)
- **Git**: Version control için

### Geliştirme Araçları
- **Visual Studio Code** (önerilen)
- **MongoDB Compass** (veritabanı yönetimi için)
- **Postman** (API testi için)

## 🚀 Hızlı Başlangıç

### 1. Projeyi İndirin
```bash
git clone <repository-url>
cd 2t-site-luka
```

### 2. Backend Kurulumu
```bash
# Ana klasörde
npm install

# Client klasöründe
cd client
npm install
cd ..
```

### 3. Çevre Değişkenleri
```bash
# .env.example dosyasini kopyalayin
copy .env.example .env

# Gercek local secret ve gerekiyorsa demo kullanici bilgilerini .env.local icinde tanimlayin
```

### 4. MongoDB Başlatın
```bash
# Local MongoDB
mongod

# Veya MongoDB Atlas kullanın
```

### 5. Uygulamayı Başlatın
```bash
# Backend (Port 5000)
npm start

# Yeni terminal - Frontend (Port 3000)
cd client
npm start
```

## ⚙️ Detaylı Konfigürasyon

### Çevre Değişkenleri (.env)

#### Temel Ayarlar
```env
NODE_ENV=development
PORT=5000
SITE_URL=http://localhost:3000
SITE_NAME=Mağaza Adı
```

#### Veritabanı
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
DB_NAME=ecommerce
```

#### Güvenlik
```env
JWT_SECRET=replace_with_strong_random_secret_min_32_chars
JWT_EXPIRE=7d
```

Not:
- Local development icin gercek `JWT_SECRET` degerini `.env.local` icine yazin.
- `.env.local` Git'e girmez.
- Production'da guclu ve benzersiz `JWT_SECRET` zorunludur.

#### Email Servisi
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### MongoDB Konfigürasyonu

#### Local MongoDB
```bash
# MongoDB'yi başlatın
sudo systemctl start mongod

# MongoDB shell'e bağlanın
mongosh

# Veritabanı oluşturun
use ecommerce

# Admin kullanıcısı oluşturun
db.users.insertOne({
  firstName: "Admin",
  lastName: "User",
  email: "admin@site.com",
  password: "$2a$10$...", // Hashlenmiş şifre
  role: "admin",
  isActive: true,
  createdAt: new Date()
})
```

#### MongoDB Atlas (Cloud)
1. [MongoDB Atlas](https://cloud.mongodb.com) hesabı oluşturun
2. Cluster oluşturun
3. Network Access'te IP whitelist ekleyin
4. Database User oluşturun
5. Connection string'i alın

## 🛒 E-ticaret Özellikleri

### Ürün Yönetimi
- ✅ Kategori ve marka yönetimi
- ✅ Çoklu görsel upload
- ✅ Varyant yönetimi (renk, beden, vb.)
- ✅ Stok takibi
- ✅ SEO optimizasyonu

### Sipariş Yönetimi
- ✅ Sepet işlemleri
- ✅ Sipariş takibi
- ✅ Kargo entegrasyonu
- ✅ Fatura oluşturma

### Kullanıcı Yönetimi
- ✅ Müşteri kayıt/giriş
- ✅ Dealer sistemi
- ✅ Adres yönetimi
- ✅ Favori ürünler

### Ödeme Sistemleri
- ✅ Stripe entegrasyonu
- ✅ Iyzico (Türkiye)
- ✅ PayTR (Türkiye)
- ✅ Kapıda ödeme
- ✅ Havale/EFT

## 🎯 Marketing Özellikleri

### Kampanya Yönetimi
- ✅ İndirim kuponları
- ✅ Toplu email gönderimi
- ✅ Sepet terketme emaili
- ✅ Puan sistemi

### SEO & Analitik
- ✅ Otomatik sitemap
- ✅ Google Analytics
- ✅ Facebook Pixel
- ✅ Meta etiketleri

### Sosyal Medya
- ✅ WhatsApp sipariş
- ✅ Facebook entegrasyonu
- ✅ Instagram entegrasyonu

## 🚛 Kargo Entegrasyonları

### Desteklenen Kargo Firmaları
- ✅ Yurtiçi Kargo
- ✅ MNG Kargo
- ✅ UPS
- ✅ Aras Kargo
- ✅ Jetizz

### Kargo Özellikleri
- ✅ Otomatik fiyat hesaplama
- ✅ Takip numarası oluşturma
- ✅ Kargo durumu takibi
- ✅ Email bildirimleri

## 🏪 Pazaryeri Entegrasyonları

### Desteklenen Pazaryerleri
- ✅ Trendyol
- ✅ N11
- ✅ Hepsiburada

### Entegrasyon Özellikleri
- ✅ Ürün senkronizasyonu
- ✅ Stok güncelleme
- ✅ Sipariş alma
- ✅ Fiyat karşılaştırma XML'i

## 📊 Admin Panel

### Dashboard Özellikleri
- ✅ Satış istatistikleri
- ✅ Grafik ve raporlar
- ✅ Gerçek zamanlı veriler
- ✅ Performans metrikleri

### Yönetim Modülleri
- ✅ Ürün yönetimi
- ✅ Sipariş yönetimi
- ✅ Kullanıcı yönetimi
- ✅ Kampanya yönetimi
- ✅ İçerik yönetimi

## 🔧 Production Deployment

### Server Gereksinimleri
- **RAM**: En az 2GB (4GB önerilen)
- **CPU**: 2 core (4 core önerilen)
- **Disk**: En az 20GB SSD
- **Bandwidth**: Sınırsız

### Deployment Adımları

#### 1. Sunucu Hazırlığı
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm mongodb-server nginx

# CentOS/RHEL
sudo yum install nodejs npm mongodb-server nginx
```

#### 2. PM2 ile Process Management
```bash
# PM2 kurulumu
npm install -g pm2

# Uygulamayı başlatma
pm2 start server.js --name "ecommerce-backend"

# Auto-restart için
pm2 startup
pm2 save
```

#### 3. Nginx Konfigürasyonu
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 4. SSL Sertifikası (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

#### 5. Güvenlik Duvarı
```bash
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### Environment Variables (Production)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce_prod
JWT_SECRET=very-strong-production-secret
SITE_URL=https://yourdomain.com
```

## 🔐 Güvenlik

### Güvenlik Önlemleri
- ✅ JWT Authentication
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting
- ✅ Helmet.js security headers
- ✅ CORS konfigürasyonu
- ✅ Input validation
- ✅ XSS koruması

### Güvenlik Kontrol Listesi
- [ ] Strong JWT secret kullanın
- [ ] HTTPS aktif edin
- [ ] MongoDB authentication aktif edin
- [ ] Regular security updates yapın
- [ ] Backup stratejisi oluşturun
- [ ] Monitoring sistemi kurun

## 💾 Backup ve Monitoring

### MongoDB Backup
```bash
# Backup alma
mongodump --db ecommerce --out /backup/$(date +%Y%m%d)

# Restore etme
mongorestore --db ecommerce /backup/20231201/ecommerce/
```

### Log Monitoring
```bash
# PM2 logs
pm2 logs

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 🆘 Sorun Giderme

### Yaygın Problemler

#### 1. MongoDB Bağlantı Hatası
```bash
# MongoDB çalışıyor mu kontrol edin
sudo systemctl status mongod

# MongoDB'yi başlatın
sudo systemctl start mongod
```

#### 2. Port Çakışması
```bash
# Hangi process port kullanıyor
sudo netstat -tlnp | grep :5000

# Process'i sonlandırın
sudo kill -9 PID
```

#### 3. NPM Package Hatası
```bash
# Node modules temizleme
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

#### 4. Permission Hatası
```bash
# NPM permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

## 📞 Destek

### Dökümantasyon
- API dökümantasyonu: `/api/docs`
- Postman collection: `docs/api-collection.json`

### Debug Modu
```bash
# Debug mode ile başlatma
DEBUG=* npm start

# Sadece app logları
DEBUG=app:* npm start
```

### Performans Optimizasyonu
- CDN kullanın (Cloudflare önerilen)
- Redis cache aktif edin
- Database indexleri oluşturun
- Image optimization yapın
- Gzip compression aktif edin

## 🎉 Sonuç

Bu platform IdeaSoft tüm özelliklerini içeren kapsamlı bir e-ticaret çözümüdür. Kurulum tamamlandıkında:

- ✅ Tam özellikli e-ticaret sitesi
- ✅ Güçlü admin paneli
- ✅ Pazaryeri entegrasyonları
- ✅ Ödeme sistemleri
- ✅ Kargo entegrasyonları
- ✅ Marketing araçları
- ✅ SEO optimizasyonu

**İyi satışlar! 🚀** 
