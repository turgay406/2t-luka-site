# Debug Session: bootstrap-no-mount

- **Status**: [OPEN]
- **Issue**: `http://localhost:5000/` uzerinde bootstrap script indiriliyor ancak React arayuzu mount olmuyor.
- **Expected**: Storefront ve admin arayuzu normal sekilde render olmali.

## Reproduction Steps

1. Uygulamayi ac.
2. Sayfanin altindaki debug paneli izle.
3. `bootstrap script observed` ve `bootstrap fetch probe response` geldigi halde arayuzun acilmadigini dogrula.

## Hypotheses

1. `main.e50e615b.js` fetch ediliyor ancak parse/execute olmuyor.
2. Servis edilen build, kaynak `client/src/index.js` ile uyumsuz.
3. React mount basliyor ama DOM baska bir akista temizleniyor.
4. `index.html` ve `main.e50e615b.js` ayni build artefakti degil.
5. Tarayici script calistirmayi resource/policy seviyesinde blokluyor.
