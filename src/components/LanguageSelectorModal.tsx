import React from 'react';
import { Check, Globe, X } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { SupportedLanguage } from '../types';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
}) => {
  const { language, setLanguage, languages, t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div
        className={`w-full max-w-md rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-950 dark:text-white">
              <Globe className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-base">{t.common.selectLanguage}</h3>
              <p className="text-xs opacity-60">Multilingual audio & interface support</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language List */}
        <div className="p-5 space-y-2.5">
          {languages.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code as SupportedLanguage);
                  onClose();
                }}
                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  isSelected
                    ? isDarkTheme
                      ? 'bg-zinc-100 dark:bg-zinc-900 border-indigo-500/80 text-zinc-950 dark:text-white shadow-sm'
                      : 'bg-indigo-50/80 border-indigo-500 text-indigo-950 shadow-sm'
                    : isDarkTheme
                    ? 'border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900/40 text-zinc-800 dark:text-zinc-300'
                    : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl select-none">{lang.flag}</span>
                  <div>
                    <span className="font-semibold text-sm block">
                      {lang.nativeName}
                    </span>
                    <span className="text-xs opacity-60">
                      {lang.name} ({lang.code.toUpperCase()})
                    </span>
                  </div>
                </div>

                {isSelected ? (
                  <div className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                ) : (
                  <span className="text-xs font-mono opacity-40 uppercase">
                    {lang.code}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs opacity-60 px-5">
          <span>Automatic browser sync enabled</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-white hover:bg-zinc-300 dark:hover:bg-zinc-700 transition"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
};
