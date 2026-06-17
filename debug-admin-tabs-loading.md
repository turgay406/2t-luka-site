# Debug Session: admin-tabs-loading

Status: [OPEN]

Symptoms:
- Admin panelde bircok sekme acildiginda spinner gorunuyor ama veri yuklenmiyor.
- Sorun tek bir sekmeyle sinirli degil; birden fazla API tabanli admin modulu etkileniyor olabilir.

Environment:
- OS: Windows
- Project root: c:\Users\Turgay Taskiran\Desktop\2t site luka
- Backend: server-standalone.js

Hypotheses:
1. Bazi admin endpoint'leri yanit veriyor ama cok gec donuyor; UI timeout/spinner durumundan cikamiyor.
2. Belirli endpoint'ler eski surec veya cache nedeniyle 404/yanlis payload donduruyor; bilesen loading state'ini kapatamiyor.
3. Frontend tarafinda fetch tamamlanmadan once hata yutuluyor; toast ciksa bile loading state veya rows state dogru guncellenmiyor.
4. Bazi sekmeler ayni anda acildiginda backend tarafinda bloklayan senkron islem veya buyuk payload olusuyor.
5. Integration/SEO/Support gibi yeni baglanan modullerde response sekli UI'nin bekledigi yapiyla birebir uyusmuyor.

Plan:
- Debug server baslat
- UI tarafinda yalnizca enstrumantasyon ekle
- Sorunu tekrar uret
- Loglardan hangi endpoint veya state'in takildigini bul
- Kanita gore minimal fix uygula
