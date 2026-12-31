"use client";

import React from "react";
import {
  HelpCircle,
  X,
  ScanBarcode,
  Camera,
  Plus,
  FileSpreadsheet,
  ShieldCheck,
} from "lucide-react";

interface QuickGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const GUIDE_STEPS = [
  {
    num: "1",
    icon: ScanBarcode,
    color: "bg-[#eef5fc] text-[#1e4b75]",
    title: "Barkodu Kameraya Gösterin",
    desc: "Giriş ekranında telefonu ürünün barkoduna tutun, kendisi anında okur. Üründe barkod yoksa alttaki 'Barkod Yok → Üret' tuşuna basın, sistem otomatik barkod verir.",
  },
  {
    num: "2",
    icon: Camera,
    color: "bg-amber-50 text-amber-700",
    title: "Etiketi Çekin, İsim Kendi Dolsun",
    desc: "2. adımda ürün kutusunu sarı çerçeveye alıp fotoğraf çekin. Yapay zeka marka, ürün adı ve ölçüyü otomatik yazar. İsterseniz elle de yazabilirsiniz.",
  },
  {
    num: "3",
    icon: Plus,
    color: "bg-emerald-50 text-emerald-700",
    title: "Stok Adedini Seçip Kaydedin",
    desc: "3. adımda büyük + / - tuşlarıyla stok adedini girin. Son adımda bilgilerinizi görüp yeşil 'Kaydet' tuşuna bastığınızda ürün listeye eklenir.",
  },
  {
    num: "4",
    icon: ShieldCheck,
    color: "bg-blue-50 text-blue-700",
    title: "Yanlışlıkla Düzenlemeye Basarsanız",
    desc: "Eski bir üründe yanlışlıkla 'Düzenle'ye basarsanız hiç korkmayın: Ekranın üstündeki sarı çubuktan 'Değiştirmeden Çık' tuşuna basın, eski kaydınız aynen korunur.",
  },
  {
    num: "5",
    icon: FileSpreadsheet,
    color: "bg-emerald-50 text-emerald-800",
    title: "Excel İndirince Nasıl Bulurum?",
    desc: "Kayıtlar sekmesinden 'Excel İndir'e bastığınızda karşınıza büyük bir pencere açılır. Oradan tek tuşla WhatsApp'tan paylaşabilir veya 'İncele' deyip ekranda görebilirsiniz.",
  },
];

export function QuickGuideModal({ open, onClose }: QuickGuideModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden ios-modal-enter max-h-[90dvh] flex flex-col">
        <div className="bg-[#1e4b75] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-emerald-300 shrink-0" />
            <div>
              <h2 className="font-extrabold text-base leading-tight">
                Nasıl Kullanılır? (Kolay Rehber)
              </h2>
              <p className="text-xs text-white/80">5 kolay adımda StokNet</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3 overflow-y-auto">
          {GUIDE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-extrabold ${item.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="text-sm font-extrabold text-slate-900">
                    {item.num}. {item.title}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-2xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-extrabold text-sm cursor-pointer mt-1"
          >
            Anladım, Devam Et
          </button>
        </div>
      </div>
    </div>
  );
}
