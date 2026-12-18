"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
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

function detectBrowserLang(): ResolvedLang {
  if (typeof navigator === "undefined") return "tr";
  const navLang = (navigator.language || "tr").toLowerCase();
  return navLang.startsWith("tr") ? "tr" : "en";
}

function detectSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function AppPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [themePref, setThemePrefState] = useState<ThemePref>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [langPref, setLangPrefState] = useState<LanguagePref>("auto");
  const [resolvedLang, setResolvedLang] = useState<ResolvedLang>("tr");

  // Load saved preferences on mount
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemePref | null;
      if (savedTheme === "system" || savedTheme === "light" || savedTheme === "dark") {
        setThemePrefState(savedTheme);
      }
      const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY) as LanguagePref | null;
      if (savedLang === "auto" || savedLang === "tr" || savedLang === "en") {
        setLangPrefState(savedLang);
      }
    } catch {}
  }, []);

  // Apply theme to <html> element and listen to OS theme changes when set to "system"
  useEffect(() => {
    const apply = () => {
      const next: ResolvedTheme = themePref === "system" ? detectSystemTheme() : themePref;
      setResolvedTheme(next);
      const html = document.documentElement;
      if (next === "dark") {
        html.classList.add("dark");
        html.style.colorScheme = "dark";
      } else {
        html.classList.remove("dark");
        html.style.colorScheme = "light";
      }
    };

    apply();

    if (themePref === "system" && typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => apply();
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [themePref]);

  // Resolve language from preference or browser language
  useEffect(() => {
    const next: ResolvedLang = langPref === "auto" ? detectBrowserLang() : langPref;
    setResolvedLang(next);
    document.documentElement.lang = next;
  }, [langPref]);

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
