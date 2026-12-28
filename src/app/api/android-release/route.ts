import { NextResponse } from "next/server";

const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO || "umuterdgn/stoknet";
const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases`;
const DIRECT_LATEST_APK_URL = `https://github.com/${GITHUB_REPO}/releases/latest/download/StokNet-Android.apk`;

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
  download_count: number;
}

interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  html_url: string;
  assets: GitHubAsset[];
}

export async function GET() {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "StokNet-Web",
        },
        next: { revalidate: 300 },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        {
          available: false,
          repo: GITHUB_REPO,
          version: null,
          tagName: null,
          publishedAt: null,
          downloadUrl: DIRECT_LATEST_APK_URL,
          releasesPageUrl: RELEASES_PAGE_URL,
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

    return NextResponse.json(
      {
        available: Boolean(apkAsset),
        repo: GITHUB_REPO,
        version,
        releaseName: release.name || `StokNet Android ${version}`,
        tagName: release.tag_name,
        publishedAt: release.published_at,
        downloadUrl: apkAsset?.browser_download_url || DIRECT_LATEST_APK_URL,
        releasesPageUrl: release.html_url || RELEASES_PAGE_URL,
        sizeBytes: apkAsset?.size ?? null,
        fileName: apkAsset?.name || "StokNet-Android.apk",
        downloadCount: apkAsset?.download_count ?? 0,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        available: false,
        repo: GITHUB_REPO,
        version: null,
        tagName: null,
        publishedAt: null,
        downloadUrl: DIRECT_LATEST_APK_URL,
        releasesPageUrl: RELEASES_PAGE_URL,
        sizeBytes: null,
        fileName: "StokNet-Android.apk",
      },
      { status: 200 }
    );
  }
}
