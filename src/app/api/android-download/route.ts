import { NextResponse } from "next/server";

const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO || "umuterdgn/stoknet";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

interface GitHubAsset {
  id: number;
  name: string;
  url: string;
  browser_download_url: string;
}

interface GitHubRelease {
  assets: GitHubAsset[];
}

export async function GET() {
  try {
    const apiHeaders: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "StokNet-Web",
    };
    if (GITHUB_TOKEN) {
      apiHeaders.Authorization = `Bearer ${GITHUB_TOKEN}`;
    }

    const relRes = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
      { headers: apiHeaders, cache: "no-store" }
    );

    if (!relRes.ok) {
      return NextResponse.json(
        { error: "Android APK henüz yayınlanmadı." },
        { status: 404 }
      );
    }

    const release = (await relRes.json()) as GitHubRelease;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const apk =
      assets.find((a) => a.name.toLowerCase() === "stoknet-android.apk") ||
      assets.find((a) => a.name.toLowerCase().endsWith(".apk"));

    if (!apk) {
      return NextResponse.json(
        { error: "APK dosyası bulunamadı." },
        { status: 404 }
      );
    }

    // Private repo destekli dogrudan binary stream (source code/repo linki asla disari sizmaz)
    const downloadHeaders: Record<string, string> = {
      Accept: "application/octet-stream",
      "User-Agent": "StokNet-Web",
    };
    if (GITHUB_TOKEN) {
      downloadHeaders.Authorization = `Bearer ${GITHUB_TOKEN}`;
    }

    const assetUrl = GITHUB_TOKEN ? apk.url : apk.browser_download_url;
    const fileRes = await fetch(assetUrl, {
      headers: downloadHeaders,
      redirect: "follow",
    });

    if (!fileRes.ok || !fileRes.body) {
      return NextResponse.json(
        { error: "APK indirilemedi." },
        { status: 502 }
      );
    }

    const contentLength = fileRes.headers.get("content-length");
    const responseHeaders = new Headers({
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition": 'attachment; filename="StokNet-Android.apk"',
      "Cache-Control": "public, max-age=300",
    });
    if (contentLength) {
      responseHeaders.set("Content-Length", contentLength);
    }

    return new NextResponse(fileRes.body, {
      status: 200,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { error: "APK indirme servisi geçici olarak kullanılamıyor." },
      { status: 500 }
    );
  }
}
