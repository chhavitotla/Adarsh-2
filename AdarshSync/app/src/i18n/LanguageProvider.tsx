import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ReactNode } from "react";
import { languages as LANGS, type LangCode } from "./i18n"; // adjust path to your i18n.ts

const STORAGE_KEY = "app:lang";

type LanguageContextValue = {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  available: { code: LangCode; label: string }[];
  loading: boolean;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && (LANGS.find((s) => s.code === (stored as LangCode)))) {
          setLangState(stored as LangCode);
        }
      } catch (e) {
        console.warn("Failed to load lang", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setLang = async (l: LangCode) => {
    try {
      setLangState(l);
      await AsyncStorage.setItem(STORAGE_KEY, l);
    } catch (e) {
      console.warn("Failed to save lang", e);
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, available: LANGS, loading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
