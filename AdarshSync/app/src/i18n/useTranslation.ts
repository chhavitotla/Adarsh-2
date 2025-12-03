import { useMemo } from "react";
import { useLanguage } from "./LanguageProvider";
import { t as T } from "./i18n";

export function useTranslation() {
  const { lang, setLang, available, loading } = useLanguage();

  const t = useMemo(
    () => (key: string, fallback?: string) => {
      const translated = T(lang, key);
      if (!translated || translated === key) return fallback ?? key;
      return translated;
    },
    [lang]
  );

  return { t, lang, setLang, available, loading };
}
