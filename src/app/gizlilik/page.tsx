import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck, ArrowLeft, Camera, Database, Lock, Mail, Megaphone } from "lucide-react";

export const metadata: Metadata = {
  title: "Gizlilik Politikası | StokNet",
  description:
    "StokNet mobil uygulaması ve web platformu gizlilik politikası, kamera izni, veri güvenliği, KVKK ve Google Play kullanıcı verileri bildirimi.",
};

export default function GizlilikPolitikasiPage() {
  return (
    <main className="min-h-dvh bg-[#eff3f7] text-slate-900 py-8 px-4">
      <div className="max-w-3xl mx-auto flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#1e4b75] shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Ana Sayfaya Dön
          </Link>
          <span className="text-xs font-semibold text-slate-500">
            Son Güncelleme: 28 Aralık 2026
          </span>
        </div>

        <article className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="bg-[#1e4b75] text-white px-6 py-7 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                StokNet Gizlilik Politikası
              </h1>
              <p className="text-xs sm:text-sm text-white/80 mt-1">
                Android Uygulaması (app.stoknet.mobile) &amp; Web Platformu Veri Güvenliği Bildirimi
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col gap-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2">
                1. Genel Bilgi ve Kapsam
              </h2>
              <p>
                Bu Gizlilik Politikası, <strong>StokNet</strong> (&ldquo;Uygulama&rdquo;, paket adı:{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs font-mono">
                  app.stoknet.mobile
                </code>
                ) mobil uygulaması ve{" "}
                <strong>stoknet-beryl.vercel.app</strong> web platformu üzerinden sunulan stok
                sayımı, barkod yönetimi, 2D/3D depo haritası ve Google E-Tablolar senkronizasyon
                hizmetlerini kullanan işletme ve kullanıcıların kişisel verilerinin nasıl işlendiğini
                açıklar.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <Database className="w-4 h-4 text-[#1e4b75]" />
                2. Toplanan Veriler ve Kullanım Amaçları
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Hesap ve İletişim Bilgileri:</strong> Kayıt sırasında sağladığınız Ad Soyad,
                  İşletme Adı, E-posta adresi veya telefon numarası ile kullanıcı adı/PIN bilgileri;
                  yalnızca işletmenize özel izole çalışma alanı oluşturmak ve oturum doğrulaması
                  yapmak amacıyla kullanılır.
                </li>
                <li>
                  <strong>Stok ve Envanter Kayıtları:</strong> Barkod, marka, ürün adı, ölçü, stok
                  adedi, fiyat ve depo raf/reyon konumları yalnızca kendi işletmenizin stok takibi ve
                  dışa aktarma (Excel / Google E-Tablolar) işlemleri için işlenir.
                </li>
                <li>
                  <strong>İşlem Kayıtları:</strong> Uygulama içi stok giriş/çıkış geçmişi, işletme içi
                  denetim ve raporlama amacıyla saklanır.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#1e4b75]" />
                3. Kamera İzni ve Görsel İşleme (OCR / Barkod)
              </h2>
              <p>
                Uygulama, yalnızca sizin açık onayınızla cihaz kamerasına (
                <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs font-mono">
                  android.permission.CAMERA
                </code>
                ) erişir. Kamera;
              </p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>Ürün barkodlarını ve QR kodlarını canlı olarak okumak,</li>
                <li>
                  Ürün etiketlerinin fotoğrafından yapay zeka (Vision AI) yardımıyla marka, ürün adı
                  ve ölçü bilgilerini otomatik ayrıştırmak,
                </li>
                <li>İsteğe bağlı olarak ürün kartına görsel eklemek</li>
              </ul>
              <p className="mt-2">
                amacıyla kullanılır. Kamera görüntüleri arka planda izinsiz kaydedilmez ve reklam
                veya üçüncü taraf pazarlama amacıyla paylaşılmaz.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#1e4b75]" />
                4. Üçüncü Taraf Hizmetler ve Reklam Politikası
              </h2>
              <p>
                StokNet, etiket metni çözümleme için <strong>Google Gemini API</strong> ve kullanıcı
                tercihine bağlı olarak tablo senkronizasyonu için <strong>Google Sheets API</strong>{" "}
                hizmetlerinden yararlanır. Ücretsiz sürümde uygulama içi reklam gösterimi (ör.{" "}
                <strong>Google AdMob</strong>) devreye alındığında, reklam sağlayıcıları ilgili
                cihazın Reklam Kimliğini (Advertising ID) ve temel etkileşim verilerini Google
                Gizlilik Politikası kapsamında işleyebilir. Kullanıcılar cihaz ayarlarından
                kişiselleştirilmiş reklamları her zaman kapatabilir.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#1e4b75]" />
                5. Veri Güvenliği ve Saklama
              </h2>
              <p>
                Tüm ağ iletişimi <strong>HTTPS / TLS</strong> protokolü ile şifrelenerek aktarılır.
                Her işletmenin stok kayıtları mantıksal olarak izole edilir. Verileriniz üçüncü
                kişilere satılmaz veya kiralanmaz.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2">
                6. Çocukların Gizliliği
              </h2>
              <p>
                StokNet, işletmeler ve profesyonel stok/depo yöneticileri için tasarlanmıştır; 13 yaş
                altındaki çocuklara yönelik değildir ve bilerek çocuklardan kişisel veri toplamaz.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#1e4b75]" />
                7. Hesap Silme, Veri Hakları (KVKK) ve İletişim
              </h2>
              <p>
                6698 sayılı KVKK ve Google Play veri silme politikaları uyarınca hesabınızın ve
                ilişkili tüm stok verilerinizin silinmesini, düzeltilmesini veya dışa aktarılmasını
                istediğiniz zaman talep edebilirsiniz. Gizlilik ve veri silme talepleri için bizimle
                iletişime geçin:
              </p>
              <div className="mt-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800">
                <div>Uygulama: StokNet (app.stoknet.mobile)</div>
                <div>Web: https://stoknet-beryl.vercel.app</div>
                <div>E-posta: destek@stoknet.app</div>
              </div>
            </section>
          </div>
        </article>
      </div>
    </main>
  );
}
