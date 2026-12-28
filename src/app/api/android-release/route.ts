import { NextResponse } from "next/server";

const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO || "umuterdgn/stoknet";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

interface GitHubAsset {
  id: number;
  name: string;
  size: number;
  browser_download_url: string;
  download_count: number;
}

interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  assets: GitHubAsset[];
}

export async function GET() {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "StokNet-Web",
    };
    if (GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
    }

    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
      {
        headers,
        next: { revalidate: 300 },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        {
          available: false,
          version: null,
          publishedAt: null,
          downloadUrl: "/api/android-download",
          sizeBytes: null,
          fileName: "StokNet-Android.apk",
        },
        { status: 200 }
      );
    }

    const release = (await res.json()) as GitHubRelease;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const apkAsset =
      assets.find((a) => a.name.toLowerCase() === "stoknet-android.apk") ||
      assets.find((a) => a.name.toLowerCase().endsWith(".apk")) ||
      null;

    const versionMatch = /v(\d+\.\d+\.\d+)/i.exec(release.tag_name || release.name || "");
    const version = versionMatch ? `v${versionMatch[1]}` : release.tag_name || "v1.0.0";

    // Proxy uzerinden indir: kullanici asla GitHub repo/source-code sayfasina yonlendirilmez
    return NextResponse.json(
      {
        available: Boolean(apkAsset),
        version,
        releaseName: release.name || `StokNet Android ${version}`,
        publishedAt: release.published_at,
        downloadUrl: "/api/android-download",
        sizeBytes: apkAsset?.size ?? null,
        fileName: "StokNet-Android.apk",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        available: false,
        version: null,
        publishedAt: null,
        downloadUrl: "/api/android-download",
        sizeBytes: null,
        fileName: "StokNet-Android.apk",
      },
      { status: 200 }
    );
  }
}
