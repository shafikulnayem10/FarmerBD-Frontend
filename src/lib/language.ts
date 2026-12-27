"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "bn";

const STORAGE_KEY = "farmerbd_lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current === null) {
    try {
      current = localStorage.getItem(STORAGE_KEY) === "bn" ? "bn" : "en";
    } catch {
      current = "en"; 
    }
  }
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLanguage() {

  const lang = useSyncExternalStore(subscribe, read, (): Lang => "en");
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  return { lang, setLang, t };
}