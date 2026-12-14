import { useCallback, useEffect, useState } from "react";
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from "../i18n/translations";

const STORAGE_KEY = "kukotava_lang";

function getInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read blocks
  }
  return "lv";
}

export function useLanguage() {
  const [lang, setLangState] = useState(getInitialLanguage);

  const setLang = useCallback((next) => {
    if (!SUPPORTED_LANGUAGES.includes(next)) return;
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  useEffect(() => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.lv;
    document.documentElement.lang = lang;
    document.title = dict.siteTitle;
  }, [lang]);

  const fieldLang = useCallback((item, prefix) => {
    if (lang === "ru" && item?.[prefix + "Ru"]) return "ru";
    if (lang !== "lv" && item?.[prefix + "En"]) return "en";
    if (item?.[prefix + "Lv"]) return "lv";
    return item?.[prefix + "En"] ? "en" : lang;
  }, [lang]);

  const pickField = useCallback((item, prefix) => {
    const code = fieldLang(item, prefix);
    return item?.[prefix + code[0].toUpperCase() + code[1]] || "";
  }, [fieldLang]);

  const pickSetting = useCallback(
    (settings, keyPrefix) => {
      if (!settings) return "";
      if (lang === "ru") {
        return settings[`${keyPrefix}_ru`] || settings[`${keyPrefix}_en`] || settings[`${keyPrefix}_lv`] || "";
      }
      if (lang === "en") {
        return settings[`${keyPrefix}_en`] || settings[`${keyPrefix}_lv`] || "";
      }
      return settings[`${keyPrefix}_lv`] || settings[`${keyPrefix}_en`] || "";
    },
    [lang]
  );

  return {
    lang,
    setLang,
    t: TRANSLATIONS[lang] || TRANSLATIONS.lv,
    pickField,
    fieldLang,
    pickSetting,
  };
}
