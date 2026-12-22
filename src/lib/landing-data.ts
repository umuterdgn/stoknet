export interface FaqItem {
  category: "Genel" | "Barkod & Etiket" | "Yapay Zeka & OCR" | "Excel & Google Sheets" | "Güvenlik & SaaS" | "Fiyatlandırma";
  qTr: string;
  qEn: string;
  aTr: string;
  aEn: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Genel",
    qTr: "El terminali almadan sadece cep telefonuyla stok sayımı yapabilir miyim?",
    qEn: "Can I run warehouse stock counts using only smartphones without buying handheld scanners?",
    aTr: "Evet. StokNet doğrudan telefon tarayıcısında (iOS ve Android) çalışır. Telefon kamerası hem barkod okuyucu hem de yapay zeka etiket okuyucu (OCR) olarak kullanılır; ekstra hiçbir el terminali veya donanım maliyetine gerek kalmaz.",
    aEn: "Yes. StokNet runs directly in any mobile browser (iOS & Android). Your phone camera acts as both a barcode scanner and a Vision AI label reader, eliminating dedicated handheld scanner costs.",
  },
  {
    category: "Barkod & Etiket",
    qTr: "Ürünün üzerinde barkod yoksa ne yapacağım?",
    qEn: "What if a hardware or electrical item has no barcode?",
    aTr: "1. Barkod adımında 'Barkod Yok → Üret' butonuna bastığınızda StokNet, firmanızın GS1 mağaza içi önekiyle (varsayılan 290) geçerli bir 13 haneli EAN-13 barkodu otomatik üretir. Ardından Kayıtlar sekmesinden tek tıkla taranabilir Etiket PDF çıktısı alabilirsiniz.",
    aEn: "Tap 'No Barcode → Generate' in Step 1 and StokNet creates a valid 13-digit GS1 in-store EAN-13 barcode (default prefix 290). You can then print scannable PDF barcode labels directly from the Records tab.",
  },
  {
    category: "Excel & Google Sheets",
    qTr: "Mevcut Excel listemi yükleyebilir veya Google E-Tablolar'a bağlayabilir miyim?",
    qEn: "Can I import my existing Excel file or sync live with Google Sheets?",
    aTr: "Evet. Kayıtlar veya Sistem sekmesindeki 'Excel Yükle' ile mevcut .xlsx / .csv ürün listenizi saniyeler içinde firmanızın izole veritabanına aktarabilirsiniz. Google E-Tablolar içinse tablonuzu servis e-postasıyla paylaşıp URL'sini yapıştırmanız yeterlidir — her yeni stok kaydı otomatik olarak tablonuza işlenir.",
    aEn: "Yes. Use 'Import Excel' to bulk-load existing .xlsx / .csv files into your isolated company database. For Google Sheets, share your sheet with the service email shown in System settings and paste the URL for live automatic sync.",
  },
  {
    category: "Güvenlik & SaaS",
    qTr: "Birden fazla personel aynı anda depoda sayım yapabilir mi?",
    qEn: "Can multiple staff members count inventory at the same time?",
    aTr: "Evet. Sistem sekmesinden her personele kendi adı ve 4 haneli PIN'i ile hesap açabilirsiniz. Personel ekrandaki QR kodu okutup giriş yapar; kimin hangi ürünü saat kaçta eklediği veya düzenlediği Son İşlem Kayıtları ekranında anlık izlenir.",
    aEn: "Yes. Create individual staff accounts with 4-digit PINs in the System tab. Staff scan the QR code to sign in, and every entry or edit is tracked by user and timestamp in the audit log.",
  },
  {
    category: "Güvenlik & SaaS",
    qTr: "Her firmanın verileri diğer firmalardan ayrı mı saklanıyor?",
    qEn: "Is each company's inventory data isolated from other companies?",
    aTr: "Evet. StokNet çok kiracılı (Multi-Tenant SaaS) mimariyle çalışır. Her firmanın kendi Firma Kodu, kendi kullanıcıları, kendi izole veritabanı ve kendi Google E-Tablo bağlantısı bulunur; firmalar birbirinin verisini asla göremez.",
    aEn: "Yes. StokNet uses a Multi-Tenant SaaS architecture where every company has its own Company Code, users, isolated database, and Google Sheets connection.",
  },
  {
    category: "Genel",
    qTr: "StokNet hangi sektörler için en uygundur?",
    qEn: "Which industries benefit most from StokNet?",
    aTr: "Özellikle hırdavat, elektrik-elektronik, nalburiye, yapı market, oto yedek parça, tesisat, toptan gıda, kırtasiye, medikal ve e-ticaret depoları gibi çok çeşitli ve sık barkodsuz ürün barındıran işletmeler için tasarlanmıştır.",
    aEn: "It is purpose-built for hardware stores, electrical wholesalers, building supply shops, auto parts dealers, plumbing suppliers, and e-commerce warehouses managing high SKU variety.",
  },
  {
    category: "Yapay Zeka & OCR",
    qTr: "Hibrit Tesseract + Yapay Zeka OCR nasıl çalışır?",
    qEn: "How does the hybrid Tesseract + Vision AI OCR work?",
    aTr: "StokNet önce cihazınızda %100 ücretsiz yerel Tesseract OCR motorunu çalıştırır. Etiket düz ve net okunduysa sıfır API maliyetiyle alanları doldurur; parlak, kıvrımlı veya karmaşık 3D kutularda ise otomatik olarak Vision AI devreye girerek marka, ürün adı, ölçü ve barkodu ayıklar.",
    aEn: "StokNet first runs free local Tesseract OCR on your device. If the label is cleanly parsed, zero API calls are used; for curved or glossy 3D packaging, Vision AI automatically extracts brand, product name, specs, and barcode.",
  },
  {
    category: "Yapay Zeka & OCR",
    qTr: "Aylık AI OCR kotam dolarsa uygulama durur mu?",
    qEn: "Does the app stop working if my monthly AI OCR quota runs out?",
    aTr: "Hayır. Aylık AI OCR kotanız dolduğunda StokNet otomatik olarak ücretsiz yerel Tesseract OCR motoruna geçiş yapar; ürün eklemeye, barkod okumaya ve manuel giriş yapmaya kesintisiz devam edebilirsiniz.",
    aEn: "No. When your monthly AI OCR quota is reached, StokNet automatically falls back to unlimited free local OCR so your team never stops counting.",
  },
  {
    category: "Barkod & Etiket",
    qTr: "Üretilen 290 önekli barkodlar normal barkod okuyucularda okunur mu?",
    qEn: "Are generated 290-prefix barcodes readable by standard barcode scanners?",
    aTr: "Evet. GS1 uluslararası standardı 200–299 aralığını mağaza içi kullanım için ayırmıştır. StokNet 13. kontrol basamağını (check-digit) matematiksel olarak doğru hesaplar; tüm lazer, CCD ve kamera okuyucularda sorunsuz okunur.",
    aEn: "Yes. GS1 reserves prefixes 200–299 for in-store barcodes. StokNet calculates the valid EAN-13 check digit so every laser, CCD, and phone scanner reads it cleanly.",
  },
  {
    category: "Barkod & Etiket",
    qTr: "Etiket PDF çıktısı hangi yazıcılarla uyumludur?",
    qEn: "Which printers are compatible with Label PDF exports?",
    aTr: "Etiket PDF çıktısı standart A4 ofis yazıcılarında kendinden yapışkanlı etiket kağıtlarıyla veya tarayıcı yazdırma penceresinden ölçek ayarı yapılarak termal barkod yazıcılarla kullanılabilir.",
    aEn: "Label PDFs work with standard A4 sticker sheets as well as thermal label printers directly from your browser's print dialog.",
  },
  {
    category: "Excel & Google Sheets",
    qTr: "Google E-Tablolar bağlantısı için teknik bilgi gerekiyor mu?",
    qEn: "Do I need technical knowledge to connect Google Sheets?",
    aTr: "Hayır. Sistem sekmesindeki 3 adımlı rehberi takip ederek Google E-Tablonuzu gösterilen servis e-postasıyla 'Düzenleyici' olarak paylaşıp tablo URL'sini yapıştırmanız yeterlidir.",
    aEn: "No. Simply follow the 3-step guide in the System tab: share your sheet with the service email as Editor and paste the URL.",
  },
  {
    category: "Excel & Google Sheets",
    qTr: "Ürün düzenlediğimde veya sildiğimde Google E-Tablo da güncellenir mi?",
    qEn: "Does editing or deleting a product also update my Google Sheet?",
    aTr: "Evet. Yeni kayıt eklendiğinde, mevcut bir kayıt düzenlendiğinde, silindiğinde veya Excel'den toplu içe aktarma yapıldığında bağlı Google E-Tablonuz otomatik olarak senkronize edilir.",
    aEn: "Yes. Adding, editing, deleting, or bulk-importing products automatically syncs your connected Google Sheet.",
  },
  {
    category: "Güvenlik & SaaS",
    qTr: "Personel sistem ayarlarını veya diğer kullanıcıların PIN kodlarını değiştirebilir mi?",
    qEn: "Can staff users change system settings or other users' PINs?",
    aTr: "Hayır. StokNet rol tabanlı yetkilendirme (Yönetici / Personel) kullanır. Sistem ayarları, Google E-Tablo bağlantısı ve kullanıcı ekleme/pasifleştirme yalnızca Yönetici rolündeki kullanıcılara açıktır.",
    aEn: "No. StokNet enforces role-based access control (Admin / Staff). System settings, Google Sheets config, and user management are restricted to Admin users.",
  },
  {
    category: "Fiyatlandırma",
    qTr: "Kayıt olmadan önce sistemi canlı olarak deneyebilir miyim?",
    qEn: "Can I test the app live before creating an account?",
    aTr: "Evet. Ana sayfadaki 'Hemen Başla' veya 'Canlı Demo' butonuna tıklayarak kayıt olmadan hazır demo mağaza verileriyle 6 adımlı stok girişini, barkod taramayı ve OCR'ı anında test edebilirsiniz.",
    aEn: "Yes. Click 'Try Free' or 'Live Demo' on the homepage to test the 6-step stock wizard, barcode scanning, and OCR immediately with sample store data.",
  },
  {
    category: "Fiyatlandırma",
    qTr: "Ücretsiz kayıt olduğumda kredi kartı veya SMS doğrulaması gerekiyor mu?",
    qEn: "Is a credit card or SMS verification required to sign up?",
    aTr: "Hayır. Ad Soyad, İşletme Adı ve E-posta/Telefon bilginizi girerek 10 saniyede kendi izole çalışma alanınızı ücretsiz açabilirsiniz.",
    aEn: "No. Enter your name, business name, and email/phone to launch your isolated company workspace in 10 seconds with no credit card required.",
  },
  {
    category: "Genel",
    qTr: "Uygulamayı App Store veya Google Play'den indirmem gerekiyor mu?",
    qEn: "Do I need to download an app from the App Store or Google Play?",
    aTr: "Hayır. StokNet modern bir PWA (Progressive Web App) olarak çalışır. Telefon tarayıcınızdan açıp 'Ana Ekrana Ekle' diyerek tam ekran uygulama gibi kullanabilirsiniz.",
    aEn: "No. StokNet is a Progressive Web App (PWA) that runs directly in Safari or Chrome and can be added to your home screen for a full-screen app experience.",
  },
];
