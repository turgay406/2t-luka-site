[OPEN] react-no-mount

## Symptom
- UI "Uygulama Yükleniyor..." ekranında kalıyor; React mount gerçekleşmiyor (".App" oluşmuyor).
- Console'da sürekli `127.0.0.1:7780/event net::ERR_CONNECTION_REFUSED` görünüyor.

## Repro
- `http://localhost:5100` (prod build) ve `http://localhost:3100` (dev) aç.

## Hypotheses
- H1: Bootstrap JS (main/bundle) hiç çalışmıyor veya çok erken parse/runtime hata ile duruyor.
- H2: Bootstrap JS çalışıyor ama App import / render öncesinde bir exception oluşuyor (ReactDOM/createRoot aşaması).
- H3: React render oluyor ama hemen DOM başka bir script tarafından temizleniyor / root overwrite ediliyor.
- H4: Ağ/servis worker/cache kaynaklı yanlış asset kombinasyonu runtime'da kırılıyor.
- H5: Debug event POST'ları (connection refused) gürültü yaratıyor ama asıl hatayı maskeliyor.

## Evidence plan
- Debug Server'ı 7780 portunda açıp tarayıcıdan gelen event loglarını topla.
- `/logs` üzerinden pre-fix olay akışını çıkar (public probe + index/app debug eventleri).
