import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Palette,
  Sun,
  Moon,
  Sparkles,
  Smartphone,
  Check,
  X,
  Eye,
  Layers,
} from 'lucide-react';
import { AppTheme, VisualGeometry } from '../types';
import { useTranslation } from '../i18n/LanguageContext';

interface ThemeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  geometry?: VisualGeometry;
  onSelectGeometry?: (geometry: VisualGeometry) => void;
}

export const ThemeSettingsModal: React.FC<ThemeSettingsModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  theme,
  onSelectTheme,
  geometry = 'pentagon',
  onSelectGeometry,
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const themeOptions: {
    id: AppTheme;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    {
      id: 'auto',
      title: t.themeModal?.autoTitle || 'Automatisch (Android Systeemstand)',
      description: t.themeModal?.autoDesc || 'Volgt direct de donkere of lichte modus van je Android toestel of browser.',
      icon: Smartphone,
      badge: t.themeModal?.autoBadge || 'Aanbevolen',
    },
    {
      id: 'light',
      title: t.themeModal?.lightTitle || 'Lichte Modus (Alabast Wit)',
      description: t.themeModal?.lightDesc || 'Heldere weergave met lichte achtergronden en maximale leesbaarheid overdag.',
      icon: Sun,
    },
    {
      id: 'dark',
      title: t.themeModal?.darkTitle || 'Donkere Modus (OLED Zwart)',
      description: t.themeModal?.darkDesc || 'Energiezuinige diepzwarte achtergrond met rustgevende contrasten.',
      icon: Moon,
    },
    {
      id: 'circadian_auto',
      title: t.themeModal?.circadianTitle || 'Circadiaans Adaptief (Zonnetracker)',
      description: t.themeModal?.circadianDesc || 'Schakelt automatisch tussen licht overdag en rustgevend donker bij zonsondergang.',
      icon: Sparkles,
    },
  ];

  const geometryOptions: {
    id: VisualGeometry;
    label: string;
    desc: string;
  }[] = [
    { id: 'pentagon', label: 'Sacred Pentagon', desc: '5-voudige harmonie' },
    { id: 'circadian_orbit', label: 'Circadiaanse Baan', desc: 'Zonnetracker visual' },
    { id: 'soundwave', label: 'Harmonische Golf', desc: 'Sinus resonantie' },
    { id: 'sacred_mesh', label: 'Heilige Matrix', desc: 'Dimensionale mesh' },
    { id: 'minimal_pulse', label: 'Minimale Puls', desc: 'Rustgevende ademhaling' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
            isDarkTheme
              ? 'bg-zinc-50 dark:bg-neutral-950 border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white'
              : 'bg-white border-zinc-200 text-zinc-900'
          }`}
        >
          {/* Header */}
          <div
            className={`p-5 border-b flex items-center justify-between ${
              isDarkTheme ? 'border-white/10 bg-white/5' : 'border-zinc-200 bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold tracking-tight">
                  {t.themeModal?.modalTitle || 'Thema & Kleurschema'}
                </h3>
                <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {t.themeModal?.modalSubtitle || 'Weergave, contrast & visuele resonantie'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`p-2 rounded-full transition ${
                isDarkTheme
                  ? 'hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
              }`}
              title={t.themeModal?.closeModal || 'Sluit venster'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-6 flex-1">
            {/* 1. THEMA KEUZE */}
            <div>
              <label
                className={`text-xs font-bold uppercase tracking-wider block mb-3 ${
                  isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'
                }`}
              >
                {t.themeModal?.displayTheme || 'Kies Weergavestand'}
              </label>

              <div className="space-y-2.5">
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectTheme(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                        isSelected
                          ? isDarkTheme
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 shadow-md ring-1 ring-indigo-500'
                            : 'bg-indigo-50/90 border-indigo-500 shadow-sm ring-1 ring-indigo-500'
                          : isDarkTheme
                          ? 'bg-zinc-100 dark:bg-neutral-900/60 border-zinc-200 dark:border-white/10 hover:border-zinc-900 dark:hover:border-white/20 hover:bg-zinc-100 dark:hover:bg-neutral-900'
                          : 'bg-zinc-50 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-100/70'
                      }`}
                    >
                      <div
                        className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow'
                            : isDarkTheme
                            ? 'bg-zinc-100 dark:bg-white/5 text-zinc-600 dark:text-zinc-400'
                            : 'bg-zinc-200 text-zinc-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              isSelected
                                ? isDarkTheme
                                  ? 'text-zinc-950 dark:text-white'
                                  : 'text-indigo-950'
                                : isDarkTheme
                                ? 'text-zinc-900 dark:text-zinc-200'
                                : 'text-zinc-800'
                            }`}
                          >
                            {opt.title}
                          </span>
                          {opt.badge && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0 font-mono">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs mt-0.5 leading-relaxed ${
                            isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'
                          }`}
                        >
                          {opt.description}
                        </p>
                      </div>

                      <div className="shrink-0 self-center">
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : isDarkTheme
                              ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-neutral-900'
                              : 'border-zinc-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. VISUELE GEOMETRIE (OPTIONEEL) */}
            {onSelectGeometry && (
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/40">
                <div className="flex items-center justify-between mb-3">
                  <label
                    className={`text-xs font-bold uppercase tracking-wider block ${
                      isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'
                    }`}
                  >
                    {t.themeModal?.visualGeometry || 'Sacred Audio Geometrie'}
                  </label>
                  <span className="text-[11px] opacity-60 flex items-center gap-1">
                    <Layers className="w-3 h-3" /> Visualizer
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {geometryOptions.map((g) => {
                    const isSelected = geometry === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => onSelectGeometry(g.id)}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          isSelected
                            ? isDarkTheme
                              ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white font-bold border-zinc-900'
                            : isDarkTheme
                            ? 'bg-zinc-50 dark:bg-neutral-900/40 border-zinc-200 dark:border-white/10 hover:border-zinc-900 dark:hover:border-white/20 text-zinc-800 dark:text-zinc-300'
                            : 'bg-zinc-100 border-zinc-200 hover:border-zinc-300 text-zinc-700'
                        }`}
                      >
                        <div className="text-xs font-medium truncate">{g.label}</div>
                        <div className="text-[10px] opacity-60 truncate">{g.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Actieve stand samenvatting */}
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-center gap-3 ${
                isDarkTheme
                  ? 'bg-zinc-100 dark:bg-neutral-900/80 border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-300'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-700'
              }`}
            >
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                <Eye className="w-4 h-4" />
              </div>
              <p className="text-[11px] leading-relaxed">
                {t.themeModal?.currentDisplay || 'Huidige actieve weergave:'}{' '}
                <strong className={isDarkTheme ? 'text-white' : 'text-zinc-950'}>
                  {isDarkTheme ? (t.themeModal?.darkMode || 'Donkere Modus') : (t.themeModal?.lightMode || 'Lichte Modus')}
                </strong>{' '}
                {theme === 'auto'
                  ? (t.themeModal?.syncedWithAndroid || '(gesynchroniseerd met Android systeem)')
                  : theme === 'circadian_auto'
                  ? (t.themeModal?.syncedWithSun || '(gesynchroniseerd met zonstand)')
                  : (t.themeModal?.manualSelected || '(handmatig gekozen)')}
                .
              </p>
            </div>
          </div>

          {/* Footer */}
          <div
            className={`p-4 border-t flex items-center justify-end ${
              isDarkTheme ? 'border-white/10 bg-white/5' : 'border-zinc-200 bg-zinc-50'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                isDarkTheme
                  ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800'
              }`}
            >
              {t.themeModal?.done || t.common?.done || 'Klaar'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
