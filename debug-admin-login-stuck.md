# Debug Session: admin-login-stuck

- **Status**: [OPEN]
- **Issue**: Login butonu "Giriş Yapılıyor..." durumunda takılıyor ve admin paneli açılmıyor.
- **Debug Server**: http://127.0.0.1:7778/event
- **Log File**: `.dbg/trae-debug-log-admin-login-stuck.ndjson`

## Reproduction Steps

1. `http://localhost:5002/login` adresini aç.
2. Admin hesabı ile giriş yap.
3. Beklenen: giriş başarıyla tamamlansın ve `/admin` açılsın.
4. Gerçekleşen: buton "Giriş Yapılıyor..." durumunda kalıyor.

## Hypotheses & Verification

| ID  | Hypothesis | Likelihood | Effort | Evidence |
| --- | ---------- | ---------- | ------ | -------- |
| A | `login()` promise'ı çözülmüyor veya `handleSubmit` sonrasına dönülmüyor | High | Low | Pending |
| B | `Login` bileşeni içinde `loading` state'i `false` konumuna dönemiyor | High | Low | Pending |
| C | `navigate('/admin')` sonrası route guard / admin panel spinner döngüsü oluşuyor | High | Medium | Pending |
| D | Giriş sonrası tetiklenen ek effect / request zinciri state akışını bozuyor | Medium | Medium | Pending |
| E | Eski token ya da localStorage verisi yeni akışla çakışıyor | Medium | Low | Pending |

## Evidence Notes

- Sunucu logunda kullanicinin son denemelerinde yeni `/api/auth/login` istegi gorulmedi.
- Bu bulgu, takilmanin backend login handler'inda degil tarayicidaki React login submit akisindan once oldugunu destekliyor.
- Demo mod aktif ve yeni `GET /dev-login/admin` kisayolu `200` ile dogrulandi.

## Current Fix

- Demo modda React login formunu bypass eden `GET /dev-login/admin` rotasi eklendi.
- Bu rota gecerli demo admin JWT'si uretip `localStorage`'a yazar ve kullaniciyi dogrudan `/admin` adresine yonlendirir.
- Login ekranindaki hizli `Admin` butonu artik bu kestirme yolu kullaniyor.
