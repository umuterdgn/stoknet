"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useSyncExternalStore } from "react";
import {
  TRANSLATIONS,
  type LanguagePref,
  type ResolvedLang,
  type TranslationKey,
} from "@/lib/i18n";

export type ThemePref = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const THEME_STORAGE_KEY = "stoknet_theme_pref_v1";
const LANG_STORAGE_KEY = "stoknet_lang_pref_v1";

interface AppPreferencesContextValue {
  themePref: ThemePref;
  resolvedTheme: ResolvedTheme;
  setThemePref: (pref: ThemePref) => void;
  langPref: LanguagePref;
  resolvedLang: ResolvedLang;
  setLangPref: (pref: LanguagePref) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function detectBrowserLang(): ResolvedLang {
  if (typeof navigator === "undefined") return "tr";
  const navLang = (navigator.language || "tr").toLowerCase();
  return navLang.startsWith("tr") ? "tr" : "en";
}

function subscribeSystemTheme(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSystemThemeSnapshot(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(): ThemePref {
  if (typeof window === "undefined") return "system";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "system" || saved === "light" || saved === "dark") return saved;
  } catch {}
  return "system";
}

function readStoredLang(): LanguagePref {
  if (typeof window === "undefined") return "auto";
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "auto" || saved === "tr" || saved === "en") return saved;
  } catch {}
  return "auto";
}

export function AppPreferencesProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useIsHydrated();
  const [themePrefState, setThemePrefState] = useState<ThemePref>(() => readStoredTheme());
  const [langPrefState, setLangPrefState] = useState<LanguagePref>(() => readStoredLang());

  const systemTheme = useSyncExternalStore<ResolvedTheme>(
    subscribeSystemTheme,
    getSystemThemeSnapshot,
    () => "light"
  );

  // Use deterministic SSR defaults before hydration to avoid mismatches
  const themePref: ThemePref = hydrated ? themePrefState : "system";
  const langPref: LanguagePref = hydrated ? langPrefState : "auto";

  const resolvedTheme: ResolvedTheme =
    themePref === "system" ? systemTheme : themePref;
  const resolvedLang: ResolvedLang =
    !hydrated ? "tr" : langPref === "auto" ? detectBrowserLang() : langPref;

  // Sync resolved theme to <html> element
  useEffect(() => {
    const html = document.documentElement;
    if (resolvedTheme === "dark") {
      html.classList.add("dark");
      html.style.colorScheme = "dark";
    } else {
      html.classList.remove("dark");
      html.style.colorScheme = "light";
    }
  }, [resolvedTheme]);

  // Sync resolved language to <html lang="...">
  useEffect(() => {
    document.documentElement.lang = resolvedLang;
  }, [resolvedLang]);

  const setThemePref = useCallback((pref: ThemePref) => {
    setThemePrefState(pref);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, pref);
    } catch {}
  }, []);

  const setLangPref = useCallback((pref: LanguagePref) => {
    setLangPrefState(pref);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, pref);
    } catch {}
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const dict = TRANSLATIONS[resolvedLang] || TRANSLATIONS.tr;
      let text: string = dict[key] || TRANSLATIONS.tr[key] || key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [resolvedLang]
  );

  return (
    <AppPreferencesContext.Provider
      value={{
        themePref,
        resolvedTheme,
        setThemePref,
        langPref,
        resolvedLang,
        setLangPref,
        t,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return ctx;
}
