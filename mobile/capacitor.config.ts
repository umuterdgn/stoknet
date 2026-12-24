import type { CapacitorConfig } from "@capacitor/cli";

const LIVE_URL = process.env.STOKNET_APP_URL || "https://stoknet-beryl.vercel.app/app";

const config: CapacitorConfig = {
  appId: "app.stoknet.mobile",
  appName: "StokNet",
  webDir: "www",
  server: {
    url: LIVE_URL,
    cleartext: false,
    androidScheme: "https",
    errorPath: "index.html",
  },
  android: {
    backgroundColor: "#1e4b75",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: "#1e4b75",
      androidScaleType: "CENTER_INSIDE",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#1e4b75",
      overlaysWebView: false,
    },
  },
};

export default config;
