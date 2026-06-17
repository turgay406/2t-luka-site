# [OPEN] mongo-p0-validation

## Amaç

- P0 auth, audit ve persistence düzeltmelerini gerçek MongoDB bağlantısıyla canlı doğrulamak.
- 503 sebebini kanıtla tespit etmek.
- Doğrulama başarılıysa P1 ürün/stok/B2B/cari kalıcı veri mimarisine geçmek.

## Hipotezler

1. `MONGODB_URI` tanımlı olsa da local MongoDB servisi çalışmadığı için `mongoose.connect()` başarısız oluyor ve DB-bağımlı endpointler 503 dönüyor.
2. `server-standalone.js` içinde auth guard token doğrulamasından sonra user lookup yaptığı için Mongo yokken valid JWT olsa bile istek 503 ile kesiliyor.
3. Projede ayrı bir `config/db.js` veya reusable connection katmanı yok; `server.js` ve `server-standalone.js` farklı bağlantı davranışları yüzünden doğrulama eksik kalıyor.
4. Development admin kullanıcı seed’i olmadığı için Mongo ayağa kalksa bile admin login testi doğrudan yapılamayabilir.
5. AdminState ve AuditLog persistence akışı kodda doğru olsa da Mongo hazır değilken canlı doğrulama tamamlanamıyor.

## Plan

- Bağlantı yapılandırmasını incele.
- MongoDB runtime durumunu doğrula.
- Gerekirse development-safe seed ekle.
- P0 auth/password/audit/persistence testlerini canlı çalıştır.
- Kanıt tamamlanırsa P1 kalıcı veri mimarisine geç.

## İlk Bulgular

- `.env` içinde `JWT_SECRET` tanımlı, `MONGODB_URI` ise yorum satırında.
- `server.js` ve `server-standalone.js` fallback olarak `mongodb://localhost:27017/ecommerce-platform` kullanıyor.
- Makinede MongoDB servisi yok, `mongod` PATH'te yok, `localhost:27017` başlangıçta kapalı.
- Docker CLI kurulu ama `com.docker.service` kapalı ve ajan içinden başlatılamadı.
- İzole development Mongo çözümü için `mongodb-memory-server` eklendi; gerçek `mongod` binary indirme süreci başladı.
