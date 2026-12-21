import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StokNet - Donanım Envanter Takip",
    short_name: "StokNet",
    description: "Hırdavat ve donanım mağazası için mobil öncelikli hızlı stok ve envanter takip PWA'sı",
    start_url: "/app",
    display: "standalone",
    orientation: "portrait",
    background_color: "#eff3f7",
    theme_color: "#1e4b75",
    icons: [
      {
        src: "/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

