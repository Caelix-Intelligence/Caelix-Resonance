import React from 'react';
import { Clock, Sunrise, Sunset } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { CircadianState } from '../types';

interface CircadianRhythmWidgetProps {
  circadian: CircadianState;
  isDarkTheme: boolean;
}

export const CircadianRhythmWidget: React.FC<CircadianRhythmWidgetProps> = ({
  circadian,
  isDarkTheme,
}) => {
  const { t } = useTranslation();

  const phaseTitle = (t.circadian as any)?.[circadian.phaseCode] || circadian.currentPhase;

  return (
    <div
      id="circadian-rhythm-widget"
      className={`mx-auto max-w-md px-4 py-3 rounded-2xl border transition-all ${
        isDarkTheme
          ? 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800/80 text-zinc-800 dark:text-zinc-300'
          : 'bg-zinc-50/90 border-zinc-200 text-zinc-800 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 opacity-60" />
          <span className="text-[11px] font-medium uppercase tracking-wider opacity-70">
            {t.circadian?.title || '24-Uurs Circadiaans Bioritme'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>{circadian.cycleTimeRemainingMin}m {t.timer?.remaining || 'resterend'}</span>
        </div>
      </div>

      {/* Main Phase Indicator */}
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <h4 className="text-sm font-semibold text-zinc-100 dark:text-white">
            {phaseTitle}
          </h4>
          <p className="text-[11px] opacity-60">
            {t.circadian?.ultradianCycle || '90-min ultradiaan cyclus'}: <span className="capitalize font-mono">{circadian.ultradianPhase}</span>
          </p>
        </div>
        <div className="text-right">
          <span className="text-xl font-mono font-bold text-zinc-100 dark:text-white">
            {circadian.energyLevel}%
          </span>
          <span className="block text-[9px] uppercase tracking-wider opacity-60">{t.circadian?.energy || 'Energie'}</span>
        </div>
      </div>

      {/* Circadian Energy Wave Visualization Bar */}
      <div className="relative w-full h-3 bg-zinc-200 dark:bg-zinc-800/60 rounded-full overflow-hidden mb-2">
        {/* Fill based on energy */}
        <div
          className="h-full bg-gradient-to-r from-zinc-600 via-zinc-400 to-zinc-200 dark:from-zinc-700 dark:via-zinc-300 dark:to-white transition-all duration-700 rounded-full"
          style={{ width: `${circadian.energyLevel}%` }}
        />
        {/* Sun marker indicator along the 24h bar */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
          style={{ left: `${(circadian.solarPosition / 360) * 100}%` }}
          title={`${t.circadian?.solarPosition || 'Zonnestand'}: ${Math.round(circadian.solarPosition)}°`}
        />
      </div>

      {/* Sunrise & Sunset milestones */}
      <div className="flex justify-between items-center text-[10px] opacity-60 font-mono">
        <div className="flex items-center gap-1">
          <Sunrise className="w-3 h-3 text-amber-400" />
          <span>{t.circadian?.sunrise || 'Zonsopkomst'} {circadian.sunriseTime}</span>
        </div>
        <div className="flex items-center gap-1">
          <Sunset className="w-3 h-3 text-orange-400" />
          <span>{t.circadian?.sunset || 'Zonsondergang'} {circadian.sunsetTime}</span>
        </div>
      </div>
    </div>
  );
};

