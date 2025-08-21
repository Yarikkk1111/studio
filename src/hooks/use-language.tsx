'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import rosetta from 'rosetta';

import ru from '@/lib/locales/ru.json';
import en from '@/lib/locales/en.json';
import de from '@/lib/locales/de.json';

// Define the shape of the context
interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string, params?: any) => string;
}

const i18n = rosetta({
    ru,
    en,
    de,
});

// Create the context
export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Create the provider component
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState('ru'); // Default language

  useEffect(() => {
    const storedLang = localStorage.getItem('language');
    if (storedLang && ['ru', 'en', 'de'].includes(storedLang)) {
      setLanguageState(storedLang);
      i18n.locale(storedLang);
      document.documentElement.lang = storedLang;
    } else {
        i18n.locale('ru');
        document.documentElement.lang = 'ru';
    }
  }, []);

  const setLanguage = (lang: string) => {
    localStorage.setItem('language', lang);
    setLanguageState(lang);
    i18n.locale(lang);
    document.documentElement.lang = lang;
  };

  const t = (key: string, params?: any): string => {
    return i18n.t(key, params);
  };

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

// Create a custom hook for using the context
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
