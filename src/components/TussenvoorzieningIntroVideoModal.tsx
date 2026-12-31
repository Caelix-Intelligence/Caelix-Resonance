import React, { useState } from 'react';
import { Film, Play, ArrowLeft } from 'lucide-react';
import { getYoutubeEmbedUrl } from '../data/tussenvoorzieningVideo';
import { useTranslation } from '../i18n/LanguageContext';
import { SupportedLanguage } from '../types';

export interface IntroSlide {
  id: number;
  title: string;
  subtitle: string;
  chapterBadge: string;
  narrationText: string;
  accentColor: string;
  visualType: 'founder' | 'why_tussenvoorziening' | 'app_showcase' | 'privacy_security' | 'ready';
}

export const INTRO_SLIDES: IntroSlide[] = [
  {
    id: 1,
    chapterBadge: '01 / 05 • Introductie & Maker',
    title: 'Welkom bij Caelix Resonance',
    subtitle: 'Gemaakt door Pascal van Wijk • Oprichter Caelix Intelligence',
    narrationText: 'Welkom bij Caelix Resonance. Mijn naam is Pascal van Wijk, oprichter van Caelix Intelligence. Als maker heet ik je van harte welkom bij deze applicatie.',
    accentColor: 'from-indigo-600 to-violet-600',
    visualType: 'founder',
  },
  {
    id: 2,
    chapterBadge: '02 / 05 • Doel & Betekenis',
    title: 'Speciaal voor De Tussenvoorziening',
    subtitle: 'Voor begeleiders, nachtwachten en leidinggevenden in Utrecht en regio',
    narrationText: 'Deze app is speciaal en met grote toewijding ontworpen voor jou en je collega\'s bij De Tussenvoorziening in Utrecht en omstreken...',
    accentColor: 'from-emerald-600 to-teal-600',
    visualType: 'why_tussenvoorziening',
  },
  {
    id: 3,
    chapterBadge: '03 / 05 • Hoe het Werkt',
    title: 'Wat Doet de App & Hoe Ziet het Eruit?',
    subtitle: 'Neurowetenschappelijke soundscapes, circadiane klok & 4-7-8 adembegeleider',
    narrationText: 'Wat doet de app precies? Caelix Resonance combineert neurowetenschappelijke binaural beats met adaptieve geluidslandschappen...',
    accentColor: 'from-cyan-600 to-blue-600',
    visualType: 'app_showcase',
  },
  {
    id: 4,
    chapterBadge: '04 / 05 • Privacy Garantie',
    title: '100% Privacy & Lokale Gegevensopslag',
    subtitle: 'Geen cloud, geen tracking: al jouw data blijft strikt op jouw toestel',
    narrationText: 'Heel belangrijk om te weten: niets van jouw persoonlijke gegevens, jouw dienstrooster of instellingen wordt ooit via het internet gedeeld...',
    accentColor: 'from-amber-600 to-emerald-600',
    visualType: 'privacy_security',
  },
  {
    id: 5,
    chapterBadge: '05 / 05 • Start & Afronding',
    title: 'Samen Sterk in Zorg & Welzijn',
    subtitle: 'Dank voor jouw waardevolle inzet bij De Tussenvoorziening',
    narrationText: 'Ik dank je voor het waardevolle en onmisbare werk dat je elke dag verricht voor kwetsbare mensen...',
    accentColor: 'from-indigo-600 to-emerald-600',
    visualType: 'ready',
  },
];

interface VideoItem {
  id: string;
  title: string;
  description: string;
  duration: string;
}

const LOCALIZED_PLAYLISTS: Record<SupportedLanguage, VideoItem[]> = {
  nl: [
    {
      id: 'd3Z_EwFHIBA',
      title: 'Introductiefilm Caelix Resonance',
      description: 'Welkom en uitleg over de applicatie door Pascal van Wijk.',
      duration: '5:30',
    },
    {
      id: 'PLACEHOLDER_1',
      title: 'Binnenkort: Diepe Slaap & Herstel',
      description: 'Uitleg over delta-golven na een nachtdienst.',
      duration: '--:--',
    },
    {
      id: 'PLACEHOLDER_2',
      title: 'Binnenkort: Acute De-escalatie',
      description: 'Hoe je de 4-7-8 ademhaling toepast in de praktijk.',
      duration: '--:--',
    },
  ],
  en: [
    {
      id: 'd3Z_EwFHIBA',
      title: 'Introduction Film Caelix Resonance',
      description: 'Welcome and overview of the application by Pascal van Wijk.',
      duration: '5:30',
    },
    {
      id: 'PLACEHOLDER_1',
      title: 'Coming Soon: Deep Sleep & Restoration',
      description: 'Explanation of delta brainwaves after night shifts.',
      duration: '--:--',
    },
    {
      id: 'PLACEHOLDER_2',
      title: 'Coming Soon: Acute De-escalation',
      description: 'How to apply 4-7-8 breathwork in practice.',
      duration: '--:--',
    },
  ],
  de: [
    {
      id: 'd3Z_EwFHIBA',
      title: 'Einführungsfilm Caelix Resonance',
      description: 'Begrüßung und Erklärung der App durch Pascal van Wijk.',
      duration: '5:30',
    },
    {
      id: 'PLACEHOLDER_1',
      title: 'Demnächst: Tiefer Schlaf & Erholung',
      description: 'Erklärung zu Delta-Wellen nach Nachtschichten.',
      duration: '--:--',
    },
    {
      id: 'PLACEHOLDER_2',
      title: 'Demnächst: Akute Deeskalation',
      description: 'Wie Sie die 4-7-8-Atmung in der Praxis anwenden.',
      duration: '--:--',
    },
  ],
  fr: [
    {
      id: 'd3Z_EwFHIBA',
      title: 'Film d’Introduction Caelix Resonance',
      description: 'Bienvenue et présentation de l’application par Pascal van Wijk.',
      duration: '5:30',
    },
    {
      id: 'PLACEHOLDER_1',
      title: 'Bientôt disponible: Sommeil Profond & Récupération',
      description: 'Explication des ondes delta après les gardes de nuit.',
      duration: '--:--',
    },
    {
      id: 'PLACEHOLDER_2',
      title: 'Bientôt disponible: Désescalade Aiguë',
      description: 'Comment appliquer la respiration 4-7-8 en pratique.',
      duration: '--:--',
    },
  ],
  es: [
    {
      id: 'd3Z_EwFHIBA',
      title: 'Película de Introducción Caelix Resonance',
      description: 'Bienvenida y explicación de la aplicación por Pascal van Wijk.',
      duration: '5:30',
    },
    {
      id: 'PLACEHOLDER_1',
      title: 'Próximamente: Sueño Profundo y Recuperación',
      description: 'Explicación sobre ondas delta tras turnos nocturnos.',
      duration: '--:--',
    },
    {
      id: 'PLACEHOLDER_2',
      title: 'Próximamente: Desescalada Aguda',
      description: 'Cómo aplicar la respiración 4-7-8 en la práctica.',
      duration: '--:--',
    },
  ],
  ja: [
    {
      id: 'd3Z_EwFHIBA',
      title: 'Caelix Resonance 紹介動画',
      description: 'Pascal van Wijk によるアプリの歓迎と解説。',
      duration: '5:30',
    },
    {
      id: 'PLACEHOLDER_1',
      title: '近日公開: 深層睡眠＆リカバリー',
      description: '夜勤後のデルタ脳波の解説。',
      duration: '--:--',
    },
    {
      id: 'PLACEHOLDER_2',
      title: '近日公開: 緊急デエスカレーション',
      description: '4-7-8呼吸法の実践的活用法。',
      duration: '--:--',
    },
  ],
};

interface TussenvoorzieningIntroVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueInstallation?: () => void;
  isDarkTheme?: boolean;
}

export const TussenvoorzieningIntroVideoModal: React.FC<TussenvoorzieningIntroVideoModalProps> = ({
  isOpen,
  onClose,
  onContinueInstallation,
  isDarkTheme = true,
}) => {
  const { t, language } = useTranslation();
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  if (!isOpen) return null;

  const playlist = LOCALIZED_PLAYLISTS[language] || LOCALIZED_PLAYLISTS.nl;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-100 dark:bg-black/90 backdrop-blur-xl" 
        onClick={onClose}
      />

      <div className={`relative w-full max-w-5xl rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl ${
        isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'
      }`}>
        {/* Header */}
        <div className={`flex-none p-4 sm:px-6 sm:py-5 border-b flex items-center justify-between ${
          isDarkTheme ? 'border-zinc-800/80' : 'border-zinc-100'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-500">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <h2 className={`text-sm font-bold flex items-center gap-1.5 ${isDarkTheme ? 'text-zinc-100' : 'text-zinc-900'}`}>
                {t.introVideo?.modalTitle || 'Video Uitleg'}
                <span className={`text-xs font-normal ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-500'}`}>Caelix Resonance</span>
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {activeVideoId && (
              <button
                type="button"
                onClick={() => setActiveVideoId(null)}
                className={`px-3 py-1.5 rounded-full border flex items-center gap-2 text-xs font-medium transition ${
                  isDarkTheme 
                    ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800/50 text-zinc-800 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-300 dark:hover:bg-zinc-700' 
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-black hover:bg-zinc-100'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {t.introVideo?.backToOverview || 'Terug naar overzicht'}
              </button>
            )}

            {onContinueInstallation && (
              <button
                type="button"
                onClick={onContinueInstallation}
                className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition"
              >
                {t.introVideo?.continueInstallation || 'Ga Verder met Installatie'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
                isDarkTheme
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  : 'border-zinc-200 text-zinc-500 hover:text-black hover:bg-zinc-100'
              }`}
              aria-label={t.common?.close || 'Sluiten'}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        <div className={`p-4 sm:p-6 ${isDarkTheme ? 'bg-zinc-950' : 'bg-white'}`}>
          
          {activeVideoId ? (
            <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-black shadow-xl">
              <iframe
                className="w-full h-full border-0"
                src={getYoutubeEmbedUrl(activeVideoId, language)}
                title="Caelix Resonance Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {playlist.map((video, index) => {
                const isPlaceholder = video.id.startsWith('PLACEHOLDER');
                
                return (
                  <button
                    key={index}
                    onClick={() => !isPlaceholder && setActiveVideoId(video.id)}
                    disabled={isPlaceholder}
                    className={`flex flex-col text-left rounded-2xl border p-4 transition-all ${
                      isPlaceholder
                        ? isDarkTheme ? 'border-zinc-800 bg-zinc-900/30 opacity-60 cursor-not-allowed' : 'border-zinc-200 bg-zinc-50 opacity-60 cursor-not-allowed'
                        : isDarkTheme ? 'border-zinc-700 bg-zinc-900 hover:border-blue-500/50 hover:bg-zinc-800 cursor-pointer' : 'border-zinc-300 bg-white hover:border-blue-500 hover:bg-zinc-50 cursor-pointer shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div className={`w-full aspect-video rounded-xl mb-4 flex items-center justify-center overflow-hidden relative ${
                      isDarkTheme ? 'bg-zinc-800' : 'bg-zinc-200'
                    }`}>
                      {!isPlaceholder && (
                        <img 
                          src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover opacity-80 mix-blend-overlay"
                        />
                      )}
                      <div className={`absolute p-3 rounded-full ${
                        isPlaceholder ? 'bg-zinc-200 dark:bg-zinc-700/50 text-zinc-600 dark:text-zinc-400' : 'bg-blue-500/80 text-zinc-950 dark:text-white backdrop-blur-md'
                      }`}>
                        <Play className="w-6 h-6 fill-current" />
                      </div>
                      <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-zinc-100 dark:bg-black/70 text-zinc-950 dark:text-white text-[10px] font-mono backdrop-blur-md">
                        {video.duration}
                      </div>
                    </div>
                    
                    <h3 className={`text-sm font-semibold mb-1 ${isDarkTheme ? 'text-zinc-100' : 'text-zinc-900'}`}>
                      {video.title}
                    </h3>
                    <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {video.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

