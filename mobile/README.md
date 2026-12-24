# StokNet Android Uygulaması (Google Play Store & GitHub Actions)

Bu klasör, canlı StokNet web uygulamasına (`https://stoknet-beryl.vercel.app/app`) bağlı **Native Android (Capacitor 7)** projesini içerir.

## Özellikler
- **Birebir Tasarım & İşlevsellik:** Tüm 6 adımlı stok girişi, 2D/3D Depo & Reyon Haritası, canlı barkod tarama, Tesseract + Gemini Vision OCR, Excel & Google E-Tablolar senkronizasyonu doğrudan Vercel backend'i üzerinden çalışır.
- **Anlık Güncelleme:** Web sitesine yaptığınız güncellemeler Play Store onayını beklemeden Android uygulamasına anında yansır.
- **Native Android İzinleri:** Kamera, Fener, Titreşim, İnternet izinleri ve stoknet uygulama ikonları (`mipmap-*`) hazırdır.

---

## GitHub Actions ile APK & Play Store (.aab) Çıktısı Alma

1. Projeyi GitHub reponuza push edin.
2. GitHub'da **Actions → Build StokNet Android (APK & Play Store AAB) → Run workflow** butonuna basın.
3. İşlem (~2–3 dk) bitince **Artifacts** bölümünden:
   - **`StokNet-Debug-APK`**: Doğrudan Android telefonunuza kurup test etmek için `.apk`
   - **`StokNet-PlayStore-AAB`**: Google Play Console'a yüklemek için `.aab`
   dosyalarını indirin.

---

## Google Play Store İçin İmzalı Sürüm (Keystore) Ayarı

Play Console'a yüklemeden önce 1 kez keystore oluşturup GitHub Secrets'a ekleyin:

```bash
keytool -genkey -v -keystore stoknet-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias stoknet
base64 -w 0 stoknet-release.jks
```

GitHub Repo → **Settings → Secrets and variables → Actions** altına şu 4 sırrı ekleyin:
- `ANDROID_KEYSTORE_BASE64`: Yukarıdaki base64 çıktısı
- `ANDROID_KEYSTORE_PASSWORD`: Keystore şifreniz
- `ANDROID_KEY_ALIAS`: `stoknet`
- `ANDROID_KEY_PASSWORD`: Anahtar şifreniz

Bu 4 sır eklendikten sonra GitHub Actions otomatik olarak **Play Store imzalı `.aab` ve `.apk`** üretir.
