import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { ScaleCategory, ScaleMetaItem } from "./scaleMeta";

export type Lang = "en" | "zh";

const LANG_STORAGE_KEY = "scales-dots-lang-v1";

function readInitialLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "zh" || saved === "en") return saved;
  } catch {
    /* ignore storage errors */
  }
  return "en";
}

type LanguageContextValue = {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => undefined,
  toggleLang: () => undefined,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    }
  }, [lang]);

  function setLang(next: Lang) {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
  }

  function toggleLang() {
    setLang(lang === "en" ? "zh" : "en");
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

/** Compact segmented EN / 繁中 toggle for the top nav bar on every screen. */
export function LanguageToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label={lang === "zh" ? "語言切換" : "Language switch"}>
      <button
        type="button"
        className={`lang-toggle-btn${lang === "en" ? " is-active" : ""}`}
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-toggle-btn${lang === "zh" ? " is-active" : ""}`}
        aria-pressed={lang === "zh"}
        onClick={() => setLang("zh")}
      >
        繁中
      </button>
    </div>
  );
}

const QUALITY_ZH: Record<string, string> = {
  major: "大調",
  "harmonic minor": "和聲小調",
  "melodic minor": "旋律小調",
};

const CATEGORY_ZH: Record<ScaleCategory, { label: string; heading: string }> = {
  major: { label: "大調", heading: "大調音階" },
  "harmonic-minor": { label: "和聲小調", heading: "和聲小調音階" },
  "melodic-minor": { label: "旋律小調", heading: "旋律小調音階" },
};

const SIGNATURE_ZH: Record<string, string> = {
  "No sharps or flats": "無升降記號",
  "1 sharp": "1 個升號",
  "2 sharps": "2 個升號",
  "3 sharps": "3 個升號",
  "4 sharps": "4 個升號",
  "5 sharps": "5 個升號",
  "6 sharps": "6 個升號",
  "1 flat": "1 個降號",
  "2 flats": "2 個降號",
  "3 flats": "3 個降號",
  "4 flats": "4 個降號",
  "5 flats": "5 個降號",
  "6 flats": "6 個降號",
};

export function formatScaleQuality(quality: string, lang: Lang): string {
  return lang === "zh" ? (QUALITY_ZH[quality] ?? quality) : quality;
}

export function formatScaleName(meta: Pick<ScaleMetaItem, "keyName" | "quality" | "label">, lang: Lang): string {
  if (lang === "zh") {
    return `${meta.keyName} ${QUALITY_ZH[meta.quality] ?? meta.quality}`;
  }
  return meta.label;
}

export function formatSignature(signature: string, lang: Lang): string {
  return lang === "zh" ? (SIGNATURE_ZH[signature] ?? signature) : signature;
}

export function formatCategoryLabel(id: ScaleCategory, fallback: string, lang: Lang): string {
  return lang === "zh" ? CATEGORY_ZH[id].label : fallback;
}

export function formatCategoryHeading(id: ScaleCategory, fallback: string, lang: Lang): string {
  return lang === "zh" ? CATEGORY_ZH[id].heading : fallback;
}

export function formatReleaseDate(enDate: string, lang: Lang): string {
  if (lang !== "zh") return enDate;
  const months: Record<string, number> = {
    January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
    July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
  };
  const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(enDate.trim());
  if (!match) return enDate;
  const month = months[match[2]];
  if (!month) return enDate;
  return `${match[3]} 年 ${month} 月 ${Number(match[1])} 日`;
}
