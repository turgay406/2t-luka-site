# 2T Site Luka - Oto Yedek Parça E-Ticaret Platformu

## 1. Proje Tanımı

2T Site Luka, oto yedek parça odaklı bir e-ticaret platformudur.

- Ana yön: **B2C/e-ticaret**
- B2B/bayi/cari/risk/vade: ileride açılabilecek **opsiyonel modül**

## 2. Proje Durumu

Bu README, projenin gerçek teknik durumunu gösterir; çalışmayan veya plan aşamasındaki modüller “tamamlandı” gibi anlatılmaz.

- `Tamamlandı`
- `Aktif Geliştiriliyor`
- `Planlanan`

## 3. Tamamlanan Fazlar

### P0 - Admin Güvenlik ve Kalıcılık

- Backend admin auth tamamlandı.
- Admin API role guard tamamlandı.
- Token yoksa `401`.
- Invalid token `401`.
- Non-admin admin API’de `403`.
- Admin token ile admin API `200`.
- Development-only seed var.
- Production seed yok.
- Docker runtime kullanılıyor.
- Audit log altyapısı var.

### P1-A - Products / Categories / Brands Mongo Kalıcılığı

- Products Mongo-backed.
- Categories Mongo-backed.
- Brands Mongo-backed.
- Public product endpointleri Mongo’dan okuyor.
- Admin CRUD Mongo’ya yazıyor.
- Product/category/brand audit log var.
- Restart sonrası veri kalıyor.
- Category/Brand bağlı ürün varsa delete `409` ile engelleniyor.
- Production mock fallback kapalı.

### P1-B - Oto Yedek Parça Product Modeli

- `stockCode`
- `supplierCode`
- `supplierName`
- `oemCode`
- `oemCodes`
- `barcode`
- `compatibleVehicles`
- `qualityType`
- `warrantyNote`
- `partType`
- `images` object array
- `slug`
- `seoTitle`
- `seoDescription`
- `seoKeywords`
- OEM normalize ediliyor.
- Eski `image/images` uyumu korunuyor.
- XML eski uyumu korunuyor.

### P1-C - InventoryLedger / StockMovement

- Stok değişim geçmişi kalıcı olarak tutulur.
- `previousStock` / `newStock` alanları ile her mutasyon izlenebilir.
- Negatif stok engeli vardır.
- Admin manuel stok adjustment endpointi vardır.
- Bulk update ve XML import stok değişimleri ledger’a düşer.
- Stok mutasyonları audit log’a da düşer.
- Restart sonrası ledger kayıtları kalır.

## 4. Aktif Sıradaki Faz

### P1-D - B2C E-Ticaret Sipariş Çekirdeği

- Sepet
- Checkout
- Sipariş oluşturma
- Ödeme durumu
- Kargo durumu
- Sipariş yönetimi (admin)
- Sipariş sonrası stok düşme (ledger entegrasyonu ile)

## 5. Sonraki E-Ticaret Fazları

- Sepet
- Checkout
- Sipariş
- Stok düşme
- Admin sipariş yönetimi
- Ödeme durumu
- Kargo durumu
- SEO / arama geliştirme

## 6. Planlanan Modüller

Bu bölüm, vizyonda olan ama henüz tamamlandı denemeyecek modülleri listeler.

- Kampanya / kupon / hediye çeki / puan sistemi
- Sepet hatırlatma
- Canlı destek / WhatsApp / ticket
- Google Analytics
- Search Console
- Google Merchant
- Facebook Catalog
- Facebook CAPI
- Pazaryeri entegrasyonları: Trendyol, N11, Hepsiburada
- Fiyat karşılaştırma XML: Cimri, Akakçe, Epey
- E-fatura / E-arşiv
- Muhasebe entegrasyonları: Wolvox, Logo, Mikro, Nebim
- Kargo entegrasyonları: Yurtiçi, Aras, MNG, UPS, Sürat, PTT
- E-ihracat
- Ödeme entegrasyonları (plan): PayTR, Iyzico, Stripe
- Opsiyonel B2B bayi modülü: bayi fiyatı, cari, risk limiti, vade, teklif, iskonto

## 7. Teknoloji Stack

- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- Docker
- Docker Compose
- React
- Material-UI
- React Router
- Axios
- xml2js

## 8. Docker Kurulum

Ana çalışma yolu Docker runtime’dır.

```bash
docker compose up -d --build
```

- Backend: `http://localhost:5050`
- Health: `http://localhost:5050/health`
- App container: `2t-luka-app`
- Mongo container: `2t-luka-mongo`
- Network: `2t-luka-net`
- Volume: `2t-luka-mongo-data`

Not: Windows native Node runtime önerilmez (Docker ana çalışma yoludur).

## 9. Environment

`.env.example` örneği:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/2t-luka-dev
JWT_SECRET=replace_with_strong_random_secret_min_32_chars
DEV_ADMIN_EMAIL=admin@example.local
DEV_ADMIN_PASSWORD=change_me_local_only
DEV_USER_EMAIL=user@example.local
DEV_USER_PASSWORD=change_me_local_only
DEMO_MODE=false
```

Not:

- `.env` ve `.env.local` Git'e commit edilmemelidir.
- Local development icin gercek `JWT_SECRET` degerini `.env.local` icinde tanimlayin.
- Local makinede gerekirse `.env.local` ile `.env` degerleri override edilebilir.
- Windows host Node runtime ile `docker compose up -d mongo` kullaniyorsaniz `MONGODB_URI` degerini `mongodb://127.0.0.1:27018/ecommerce-platform` olarak ayarlayin.
- Production'da `DEMO_MODE=false` olmali ve `JWT_SECRET` guclu olmalidir.

## 9.1 Temiz Baslangic

Tek komutla gürültü temizliği ve sabit çalışma akışı:

```bash
npm run ports:stop
npm run archive:noise
```

Tam temiz başlangıç:

```bash
npm run start:clean
```

Local demo modu (`3000` frontend + `5000` backend):

```bash
# once .env.local icinde JWT_SECRET ve gerekirse demo kullanici bilgilerini tanimlayin
npm run dev:local-demo
```

Sadece `5000` üzerinden local demo çalışma:

```bash
# once .env.local icinde JWT_SECRET ve gerekirse demo kullanici bilgilerini tanimlayin
npm run build
npm run start:dev-demo:5000
```

Sadece `5000` için tam temiz başlangıç:

```bash
npm run start:clean-dev-demo:5000
```

## 10. Güvenlik Notları

- `.env` Git’e girmemeli.
- `.env.local` sadece local override icin kullanilmali ve Git'e girmemeli.
- `JWT_SECRET` zorunlu olmalı.
- Development/demo modda da `JWT_SECRET` zorunludur; fallback secret kullanilmaz.
- Production’da seed çalışmamalı.
- Production’da `DEMO_MODE` kapalı olmalı.
- Production’da DB yoksa katalog endpointleri mock fallback yerine `503` döner.
- Admin API frontend guard’a değil backend role guard’a bağlı.
- `server:dev-demo` sadece local demo içindir; production'da `npm start` kullanilmalidir.

## 11. API Durumu

### Tamamlandı

- `GET /health`
- `POST /api/auth/login`
- `GET /api/auth/verify`
- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/products/categories/all`
- `GET /api/products/brands/all`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `PUT /api/admin/products/:id`
- `DELETE /api/admin/products/:id`
- `GET /api/admin/categories`
- `POST /api/admin/categories`
- `PUT /api/admin/categories/:id`
- `DELETE /api/admin/categories/:id`
- `GET /api/admin/brands`
- `POST /api/admin/brands`
- `PUT /api/admin/brands/:id`
- `DELETE /api/admin/brands/:id`
- `GET /api/admin/audit-logs`
- `GET /api/admin/audit-logs/:id`
- `GET /api/admin/products/:id/stock-movements`
- `POST /api/admin/products/:id/stock-adjustment`

### Kısmi

- XML import/export
- Analytics
- Settings
- Support
- Shipping settings
- Campaigns
- Banners
- Integrations

### Planlanan

- Cart
- Checkout
- Orders
- Payments
- Real shipping integration
- Marketplace integrations
- E-fatura/E-arşiv
- Advanced campaign engine
- Optional B2B dealer module

## 12. Bilinen Riskler

- JWT fallback kaldırılmadı.
- Checkout/order/payment/shipping çekirdeği henüz tamamlanmadı.
- `compatibleVehicles` XML mapping henüz tamamlanmadı.
- Pazaryeri/e-fatura/muhasebe plan aşamasında.
- B2B ana hedef değil, sonraki opsiyonel faz.
- Mongo standalone ortamında transaction yoksa stock + ledger atomikliği garanti edilemez (kompanzasyon uygulanır, yine de risk kalır).

## 13. Geliştirme Yol Haritası

Tamamlandı:

- P0
- P1-A
- P1-B
- P1-C

Aktif:

- P1-D (Sepet/Checkout/Sipariş)

Sonraki:

- Sepet
- Checkout
- Sipariş
- Stok düşme
- Admin sipariş
- Ödeme durumu
- Kargo durumu
- SEO/arama
- Kampanya
- Pazaryeri
- Muhasebe/e-fatura
- Opsiyonel B2B

Durum: Aktif geliştirme.
