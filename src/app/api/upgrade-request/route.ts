import { NextResponse } from "next/server";

const TARGET_EMAIL = "ergnumut21@gmail.com";

interface UpgradeRequestBody {
  tenantName?: string;
  tenantSlug?: string;
  userName?: string;
  currentPlan?: string;
  requestedPlan?: string;
  contact?: string;
  note?: string;
  recordCount?: number;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as UpgradeRequestBody;
    const tenantName = String(body.tenantName || "").trim();
    const tenantSlug = String(body.tenantSlug || "").trim();
    const userName = String(body.userName || "").trim();
    const currentPlan = String(body.currentPlan || "Başlangıç").trim();
    const requestedPlan = String(body.requestedPlan || "Profesyonel").trim();
    const contact = String(body.contact || "").trim();
    const note = String(body.note || "").trim();
    const recordCount = Number(body.recordCount || 0);

    if (!contact) {
      return NextResponse.json(
        { ok: false, error: "Lütfen size ulaşabileceğimiz telefon veya e-posta bilgisini girin." },
        { status: 400 }
      );
    }

    const subject = `StokNet Hesap Yükseltme Talebi — ${tenantName || tenantSlug || "Müşteri"} (${requestedPlan})`;
    const nowTr = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });

    const textLines = [
      `Yeni StokNet Hesap Yükseltme Talebi`,
      `----------------------------------------`,
      `Tarih: ${nowTr}`,
      `İşletme Adı: ${tenantName || "-"}`,
      `Firma Kodu: ${tenantSlug || "-"}`,
      `Kullanıcı: ${userName || "-"}`,
      `İletişim (Tel / E-posta): ${contact}`,
      `Mevcut Plan: ${currentPlan}`,
      `Talep Edilen Plan: ${requestedPlan}`,
      `Mevcut Kayıtlı Ürün Sayısı: ${recordCount}`,
      `Not: ${note || "-"}`,
    ].join("\n");

    // 1) Resend API (RESEND_API_KEY tanimliysa aninda direkt gonderim)
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "StokNet <onboarding@resend.dev>",
          to: [TARGET_EMAIL],
          subject,
          text: textLines,
        }),
      });
      if (resendRes.ok) {
        return NextResponse.json({ ok: true, provider: "resend" });
      }
    }

    // 2) FormSubmit AJAX (ekstra API anahtari gerektirmeden ergnumut21@gmail.com adresine direkt mail)
    const originHeader = req.headers.get("origin") || "https://stoknet-beryl.vercel.app";
    const fsRes = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: originHeader,
        Referer: `${originHeader}/app`,
      },
      body: JSON.stringify({
        _subject: subject,
        _template: "table",
        _captcha: "false",
        "İşletme Adı": tenantName || "-",
        "Firma Kodu": tenantSlug || "-",
        "Kullanıcı": userName || "-",
        "İletişim": contact,
        "Mevcut Plan": currentPlan,
        "Talep Edilen Plan": requestedPlan,
        "Ürün Sayısı": String(recordCount),
        "Not": note || "-",
        "Tarih": nowTr,
      }),
    });

    if (fsRes.ok) {
      return NextResponse.json({ ok: true, provider: "formsubmit" });
    }

    return NextResponse.json(
      {
        ok: false,
        fallbackMailto: `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(textLines)}`,
        error: "Sunucu üzerinden mail gönderilemedi; mail uygulamanızdan gönderebilirsiniz.",
      },
      { status: 502 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Talep işlenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
