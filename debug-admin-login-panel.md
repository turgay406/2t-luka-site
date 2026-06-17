# Debug Session: admin-login-panel

- **Status**: [OPEN]
- **Issue**: Admin kullanicisi admin panele girisemiyor veya login akisi beklenen sekilde tamamlanmiyor.
- **Debug Server**: http://127.0.0.1:7778/event
- **Log File**: `.dbg/trae-debug-log-admin-login-panel.ndjson`

## Reproduction Steps

1. `http://localhost:5002/login` uzerinden admin girisi dene.
2. Beklenen: login basarili olsun ve admin paneline erisilebilsin.
3. Gerceklesen: giris calismiyor veya admin paneline gecilemiyor.

## Hypotheses & Verification

| ID  | Hypothesis                                                                 | Likelihood | Effort | Evidence |
| --- | -------------------------------------------------------------------------- | ---------- | ------ | -------- |
| A   | Veritabani hazir olmadigi icin `/api/auth/login` girisi daha baslamadan reddediyor | High       | Low    | Pending  |
| B   | Seed admin kullanicisi veritabaninda hic olusmadi, bu yuzden login `401` aliyor     | High       | Low    | Pending  |
| C   | Login basarili olsa bile `role` veya token nedeniyle admin route redirect ediyor     | Medium     | Medium | Pending  |
| D   | Frontend `API_BASE_URL` veya auth state senkronu yuzunden basarili login'i saklayamiyor | Medium  | Medium | Pending  |
| E   | Demo mod ile auth akisi uyumsuz; katalog fallback var ama login fallback yok         | High       | Low    | Pending  |
