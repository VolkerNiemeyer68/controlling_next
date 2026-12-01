"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

import { TRANSLATIONS, type Language, type Messages } from "@/lib/translations";

const LANGUAGE_STORAGE_KEY = "controlling_next:language";
const LANGUAGE_CHANGED_EVENT = "controlling_next:language-changed";
let inMemoryLanguage: Language = "de";

const LanguageContext = createContext<{
  language: Language;
  messages: Messages;
  setLanguage: (language: Language) => void;
} | null>(null);

function getLanguageSnapshot(): Language {
  try {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === "de" || storedLanguage === "en") return storedLanguage;
  } catch {
    return inMemoryLanguage;
  }

  return inMemoryLanguage;
}

function getServerLanguage(): Language {
  return "de";
}

function subscribeToLanguage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(LANGUAGE_CHANGED_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LANGUAGE_CHANGED_EVENT, onChange);
  };
}

function setLanguage(language: Language) {
  inMemoryLanguage = language;

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    console.warn("Language preference is only available for the current page.");
  }

  window.dispatchEvent(new Event(LANGUAGE_CHANGED_EVENT));
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext value={{ language, messages: TRANSLATIONS[language], setLanguage }}>
      {children}
    </LanguageContext>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage requires LanguageProvider");
  return context;
}