# Debug Session: loading-stuck

Status: OPEN

## Symptom
- Uygulama "Uygulama Yukleniyor..." ekraninda kaliyor.
- `net::ERR_ABORTED` loglari goruluyor.

## Hypotheses
1. Ana bundle calisirken runtime hata olusuyor.
2. Kritik ag istegi veya harici kaynak ilk renderi blokluyor.
3. Eski/yanlis build referansi yukleniyor.
4. Provider/context seviyesinde sonsuz bekleme var.
5. Loader kaldirma mantigi takiliyor.

## Plan
1. Debug server baslat.
2. Uygulamaya minimal log enstrumantasyonu ekle.
3. Sorunu yeniden uret ve loglari incele.
4. Kanita dayali minimal duzeltme yap.
5. Duzeltmeyi dogrula.
