export const FAQ_ITEMS = [
  {
    qTr: "El terminali almadan sadece cep telefonuyla stok sayımı yapabilir miyim?",
    qEn: "Can I run warehouse stock counts using only smartphones without buying handheld scanners?",
    aTr: "Evet. StokNet doğrudan telefon tarayıcısında (iOS ve Android) çalışır. Telefon kamerası hem barkod okuyucu hem de yapay zeka etiket okuyucu (OCR) olarak kullanılır; ekstra hiçbir el terminali veya donanım maliyetine gerek kalmaz.",
    aEn: "Yes. StokNet runs directly in any mobile browser (iOS & Android). Your phone camera acts as both a barcode scanner and a Vision AI label reader, eliminating dedicated handheld scanner costs.",
  },
  {
    qTr: "Ürünün üzerinde barkod yoksa ne yapacağım?",
    qEn: "What if a hardware or electrical item has no barcode?",
    aTr: "1. Barkod adımında 'Barkod Yok → Üret' butonuna bastığınızda StokNet, firmanızın GS1 mağaza içi önekiyle (varsayılan 290) geçerli bir 13 haneli EAN-13 barkodu otomatik üretir. Ardından Kayıtlar sekmesinden tek tıkla taranabilir Etiket PDF çıktısı alabilirsiniz.",
    aEn: "Tap 'No Barcode → Generate' in Step 1 and StokNet creates a valid 13-digit GS1 in-store EAN-13 barcode (default prefix 290). You can then print scannable PDF barcode labels directly from the Records tab.",
  },
  {
    qTr: "Mevcut Excel listemi yükleyebilir veya Google E-Tablolar'a bağlayabilir miyim?",
    qEn: "Can I import my existing Excel file or sync live with Google Sheets?",
    aTr: "Evet. Kayıtlar veya Sistem sekmesindeki 'Excel Yükle' ile mevcut .xlsx / .csv ürün listenizi saniyeler içinde firmanızın izole veritabanına aktarabilirsiniz. Google E-Tablolar içinse tablonuzu servis e-postasıyla paylaşıp URL'sini yapıştırmanız yeterlidir — her yeni stok kaydı otomatik olarak tablonuza işlenir.",
    aEn: "Yes. Use 'Import Excel' to bulk-load existing .xlsx / .csv files into your isolated company database. For Google Sheets, share your sheet with the service email shown in System settings and paste the URL for live automatic sync.",
  },
  {
    qTr: "Birden fazla personel aynı anda depoda sayım yapabilir mi?",
    qEn: "Can multiple staff members count inventory at the same time?",
    aTr: "Evet. Sistem sekmesinden her personele kendi adı ve 4 haneli PIN'i ile hesap açabilirsiniz. Personel ekrandaki QR kodu okutup giriş yapar; kimin hangi ürünü saat kaçta eklediği veya düzenlediği Son İşlem Kayıtları ekranında anlık izlenir.",
    aEn: "Yes. Create individual staff accounts with 4-digit PINs in the System tab. Staff scan the QR code to sign in, and every entry or edit is tracked by user and timestamp in the audit log.",
  },
  {
    qTr: "Her firmanın verileri diğer firmalardan ayrı mı saklanıyor?",
    qEn: "Is each company's inventory data isolated from other companies?",
    aTr: "Evet. StokNet çok kiracılı (Multi-Tenant SaaS) mimariyle çalışır. Her firmanın kendi Firma Kodu, kendi kullanıcıları, kendi izole veritabanı ve kendi Google E-Tablo bağlantısı bulunur; firmalar birbirinin verisini asla göremez.",
    aEn: "Yes. StokNet uses a Multi-Tenant SaaS architecture where every company has its own Company Code, users, isolated database, and Google Sheets connection.",
  },
  {
    qTr: "StokNet hangi sektörler için en uygundur?",
    qEn: "Which industries benefit most from StokNet?",
    aTr: "Özellikle hırdavat, elektrik-elektronik, nalburiye, yapı market, oto yedek parça, tesisat, toptan gıda ve e-ticaret depoları gibi çok çeşitli ve sık barkodsuz ürün barındıran işletmeler için tasarlanmıştır.",
    aEn: "It is purpose-built for hardware stores, electrical wholesalers, building supply shops, auto parts dealers, plumbing suppliers, and e-commerce warehouses managing high SKU variety.",
  },
];
