# Debug Session: blank-screen-prod

- **Status**: [OPEN]
- **Issue**: `http://127.0.0.1:5050/` bos ekran gosteriyor; HTML bootstrap calisiyor ama React uygulamasi gorunmuyor.
- **Debug Server**: http://127.0.0.1:7778/event
- **Log File**: `.dbg/trae-debug-log-blank-screen-prod.ndjson`

## Reproduction Steps

1. `docker compose up -d --build`
2. Tarayicida `http://127.0.0.1:5050/` ac
3. Bos ekran ve alttaki debug kutusunu gozlemle

## Hypotheses & Verification

| ID  | Hypothesis                                                                                            | Likelihood | Effort | Evidence |
| --- | ----------------------------------------------------------------------------------------------------- | ---------- | ------ | -------- |
| A   | `main.js` hic execute olmuyor; problem webpack bootstrap veya script parse asamasinda                 | High       | Low    | Rejected |
| B   | `index.js` execute oluyor ama `require('./App')` sirasinda fatal hata oluyor                          | High       | Low    | Rejected |
| C   | `App` import oluyor ama provider/router agacinda ilk render sirasinda hata veya sonsuz bekleme oluyor | Medium     | Medium | Rejected |
| D   | HTML tarafindaki debug/failsafe kodu ana akisi bozuyor veya script zamanlamasini etkiliyor            | Low        | Low    | Rejected |
| E   | Statik asset/chunk yukleme zinciri eksik ya da block oluyor                                           | High       | Low    | Confirmed |

## Log Evidence

- Kullanici ekraninda gorulen son loglar: `HTML dosyasi yuklendi`, `Root elementi bekleniyor...`, `Log kutusu olusturuldu`, `main.js etiketi bulundu: http://127.0.0.1:5050/static/js/main.478122f0.js`
- `index.js` veya `App` loglari gorunmuyor.
- Runtime debug server `127.0.0.1:7778` portunda calisiyor; instrumentation bu porta yonlendirildi ve log dosyasi sifirlandi.
- `app-loading-stuck` loglarinda sadece HTML bootstrap ve `main script tag detected` kayitlari geldi; `main.js load event`, `index.js loaded`, `after App require success` kayitlari gelmedi.
- Hosttan `http://127.0.0.1:5050/static/js/main.478122f0.js` indirmesi 15 saniyede sadece `6512 / 781309` byte aldi ve timeout oldu.
- Ayni dosya container icinden `http://127.0.0.1:5000/static/js/main.478122f0.js` uzerinden `781309` byte / `68 ms` ile tam indi.
- Hostta dogrudan `node server-standalone.js` ile `5051` portunda servis acildiginda ayni `main.js` dosyasi `48 ms` icinde tam indi.

## Verification Conclusion

- Bos ekranin kok nedeni React runtime degil, Docker host portu uzerinden buyuk frontend assetlerinin eksik/yarim transfer edilmesi.
- Kanita dayali calisir yol: uygulamayi hostta dogrudan `5051` portunda calistirmak; bu yolda `main.js` tam indiriliyor.
