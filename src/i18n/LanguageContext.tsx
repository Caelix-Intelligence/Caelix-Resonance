import React, { createContext, useContext, useEffect, useState } from 'react';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, translations, Translations } from './translations';
import { profileService } from '../services/profileService';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: Translations;
  languages: typeof SUPPORTED_LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function detectInitialLanguage(): SupportedLanguage {
  try {
    const saved = localStorage.getItem('caelix_language') as SupportedLanguage;
    if (saved && (saved in translations)) {
      return saved;
    }

    const activeProf = profileService.getActiveProfile();
    if (activeProf?.language && (activeProf.language in translations)) {
      return activeProf.language as SupportedLanguage;
    }

    const browserLang = navigator.language?.slice(0, 2).toLowerCase();
    if (browserLang && (browserLang in translations)) {
      return browserLang as SupportedLanguage;
    }
  } catch {}
  return 'nl'; // Default to Dutch as standard base language
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(detectInitialLanguage);

  const setLanguage = (lang: SupportedLanguage) => {
    if (!lang || !(lang in translations)) return;
    setLanguageState(lang);
    try {
      localStorage.setItem('caelix_language', lang);
      document.documentElement.lang = lang;

      // Sync language with active user profile without looping
      const activeProf = profileService.getActiveProfile();
      if (activeProf && activeProf.language !== lang) {
        profileService.updateProfile({ id: activeProf.id, language: lang });
      }

      // Notify any external listeners
      window.dispatchEvent(
        new CustomEvent('caelix_language_changed', { detail: { language: lang } })
      );
    } catch (err) {
      console.warn('Could not persist language change:', err);
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Listen for storage or external language change events
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'caelix_language' && e.newValue && e.newValue in translations) {
        setLanguageState(e.newValue as SupportedLanguage);
      }
    };

    const handleCustomChange = (e: Event) => {
      const custom = e as CustomEvent<{ language: SupportedLanguage }>;
      if (custom.detail?.language && custom.detail.language in translations) {
        setLanguageState(custom.detail.language);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('caelix_language_changed', handleCustomChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('caelix_language_changed', handleCustomChange);
    };
  }, []);

  const t = translations[language] || translations.nl;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Fallback if rendered outside provider
    return {
      language: 'nl' as SupportedLanguage,
      setLanguage: () => {},
      t: translations.nl,
      languages: SUPPORTED_LANGUAGES,
    };
  }
  return context;
};
