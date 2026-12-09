"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode
} from "react";

export type SiteLang = "mn" | "en" | "ko";

type LanguageState = {
  lang: SiteLang;
  change: (next: SiteLang) => void;
};

const Context = createContext<LanguageState | null>(null);

export function SiteLanguageProvider({
  initialLang,
  children
}: {
  initialLang: SiteLang;
  children: ReactNode;
}) {
  const [lang, setLang] = useState<SiteLang>(initialLang);

  const change = (next: SiteLang) => {
    setLang(next);
    document.documentElement.lang = next;
    document.cookie =
      `mn-lang=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    try {
      localStorage.setItem("mn-lang", next);
    } catch {}
  };

  return (
    <Context.Provider value={{ lang, change }}>
      {children}
    </Context.Provider>
  );
}

export function useSiteLanguage(): [
  SiteLang,
  (next: SiteLang) => void
] {
  const state = useContext(Context);
  if (!state) {
    throw new Error("SiteLanguageProvider is missing");
  }
  return [state.lang, state.change];
}
