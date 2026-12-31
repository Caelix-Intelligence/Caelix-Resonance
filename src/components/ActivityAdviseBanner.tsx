import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Car,
  Bike,
  Footprints,
  Armchair,
  Radio,
  Check,
  X,
  Sparkles,
  ChevronDown,
  Minimize2,
} from 'lucide-react';
import { DetectedActivityState, Soundscape } from '../types';
import { SOUNDSCAPES } from '../data/soundscapes';
import { useTranslation } from '../i18n/LanguageContext';

interface ActivityAdviseBannerProps {
  activityState: DetectedActivityState;
  isAutonomousRadioActive: boolean;
  onApplyRecommendation: (soundscape: Soundscape, ancMode: string, binauralHz: number) => void;
  onEnableAutonomousRadio: () => void;
  onDismiss: () => void;
  isDismissed: boolean;
  isDarkTheme?: boolean;
  defaultExpanded?: boolean;
}

export const ActivityAdviseBanner: React.FC<ActivityAdviseBannerProps> = ({
  activityState,
  isAutonomousRadioActive,
  onApplyRecommendation,
  onEnableAutonomousRadio,
  onDismiss,
  isDismissed,
  isDarkTheme = true,
  defaultExpanded = false,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  if (isDismissed) return null;

  const targetSoundscape =
    SOUNDSCAPES.find((s) => s.id === activityState.recommendedSoundscape) || SOUNDSCAPES[0];

  const getActivityIcon = () => {
    switch (activityState.activity) {
      case 'in_vehicle':
        return <Car className={`w-4 h-4 ${isDarkTheme ? 'text-amber-400' : 'text-amber-700'}`} />;
      case 'bicycling':
        return <Bike className={`w-4 h-4 ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'}`} />;
      case 'walking':
        return <Footprints className={`w-4 h-4 ${isDarkTheme ? 'text-cyan-400' : 'text-cyan-700'}`} />;
      case 'sitting':
      default:
        return <Armchair className={`w-4 h-4 ${isDarkTheme ? 'text-indigo-400' : 'text-indigo-700'}`} />;
    }
  };

  const getActivityLabel = () => {
    switch (activityState.activity) {
      case 'in_vehicle':
        return t.activityBanner?.activities?.in_vehicle || 'In de auto (Rijden)';
      case 'bicycling':
        return t.activityBanner?.activities?.bicycling || 'Op de fiets';
      case 'walking':
        return t.activityBanner?.activities?.walking || 'Wandelen';
      case 'sitting':
      default:
        return t.activityBanner?.activities?.sitting || 'Zittend (Bureau)';
    }
  };

  const getAncModeLabel = (mode: string) => {
    if (mode === 'cancelling') {
      return t.activityBanner?.ancModes?.cancelling || 'Actieve Ruisonderdrukking';
    }
    if (mode === 'ambient_voice') {
      return t.activityBanner?.ancModes?.ambient_voice || 'Ambient Voice (Stemfocus)';
    }
    return t.activityBanner?.ancModes?.ambient || 'Ambient Transparant';
  };

  const getActivityBadgeColor = () => {
    switch (activityState.activity) {
      case 'in_vehicle':
        return isDarkTheme ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-amber-100 text-zinc-950 font-bold border-amber-300';
      case 'bicycling':
        return isDarkTheme ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-emerald-100 text-zinc-950 font-bold border-emerald-300';
      case 'walking':
        return isDarkTheme ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' : 'bg-cyan-100 text-zinc-950 font-bold border-cyan-300';
      case 'sitting':
      default:
        return isDarkTheme ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' : 'bg-indigo-100 text-zinc-950 font-bold border-indigo-300';
    }
  };

  return (
    <AnimatePresence>
      {!isExpanded ? (
        /* --- MINIMIZED PICTOGRAM BADGE --- */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full flex justify-center px-4 my-1.5 z-20"
        >
          <div className={`flex items-center gap-1 backdrop-blur-md border rounded-full px-3 py-1 shadow-sm ${
            isDarkTheme ? 'bg-neutral-900/80 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950'
          }`}>
            <button
              onClick={() => setIsExpanded(true)}
              className={`flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                isDarkTheme ? 'text-neutral-300 hover:text-white' : 'text-zinc-950 font-bold hover:text-zinc-700'
              }`}
            >
              <div className={`p-1 rounded-full border ${getActivityBadgeColor()}`}>
                {getActivityIcon()}
              </div>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className={`font-bold ${isDarkTheme ? 'text-neutral-200' : 'text-zinc-950'}`}>
                {t.activityBanner?.sensor || 'Sensor'}: {getActivityLabel()}
              </span>
              {activityState.speedKmh > 0 && (
                <span className={`text-[10px] font-mono ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-bold'}`}>
                  {activityState.speedKmh} km/h
                </span>
              )}
              <span className={`text-[10px] font-bold ml-1 flex items-center gap-0.5 ${
                isDarkTheme ? 'text-cyan-400' : 'text-cyan-900'
              }`}>
                <Sparkles className="w-3 h-3" />
                {t.activityBanner?.advice || 'Advies'}
                <ChevronDown className="w-3 h-3" />
              </span>
            </button>
            <button
              onClick={onDismiss}
              className={`ml-1 p-1 rounded-full transition-colors cursor-pointer ${
                isDarkTheme ? 'text-neutral-500 hover:text-neutral-300' : 'text-zinc-600 hover:text-zinc-950'
              }`}
              title={t.activityBanner?.hideSensor || 'Verberg sensor pictogram'}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      ) : (
        /* --- EXPANDED DETAILS CARD --- */
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          className="w-full max-w-3xl mx-auto my-1.5 px-4 z-20"
        >
          <div className={`relative overflow-hidden rounded-2xl backdrop-blur-xl border p-4 shadow-lg ${
            isDarkTheme ? 'bg-neutral-900/95 border-white/10 text-white' : 'bg-white border-zinc-300 text-zinc-950'
          }`}>
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-amber-500 to-indigo-500 opacity-80" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className={`p-2.5 rounded-xl border flex-shrink-0 mt-0.5 sm:mt-0 ${getActivityBadgeColor()}`}>
                  {getActivityIcon()}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-bold uppercase tracking-wider ${
                      isDarkTheme ? 'text-neutral-400' : 'text-zinc-800'
                    }`}>
                      {t.activityBanner?.detection || 'Sensor Detectie'}
                    </span>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold border ${getActivityBadgeColor()}`}>
                      {getActivityLabel()}
                    </span>

                    {activityState.speedKmh > 0 && (
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isDarkTheme ? 'text-neutral-400 bg-white/5' : 'text-zinc-950 bg-zinc-200'
                      }`}>
                        {activityState.speedKmh} km/h
                      </span>
                    )}

                    {activityState.activeBluetoothCar && (
                      <span className={`text-[11px] px-2 py-0.5 rounded-full border font-bold ${
                        isDarkTheme ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' : 'text-zinc-950 bg-amber-100 border-amber-300'
                      }`}>
                        BT Carkit
                      </span>
                    )}

                    {activityState.uwbAnchorType === 'car_cockpit' && (
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isDarkTheme ? 'text-amber-300 bg-amber-500/10' : 'text-zinc-950 bg-amber-100'
                      }`}>
                        UWB Cockpit
                      </span>
                    )}

                    {activityState.uwbAnchorType === 'desk_dock' && (
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isDarkTheme ? 'text-indigo-300 bg-indigo-500/10' : 'text-zinc-950 bg-indigo-100'
                      }`}>
                        UWB Werkplek Dock
                      </span>
                    )}
                  </div>

                  <h4 className={`text-sm font-bold mt-1 ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    {activityState.adviceTitle}
                  </h4>
                  <p className={`text-xs line-clamp-2 max-w-xl ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                    {activityState.adviceReason}
                  </p>

                  <div className={`flex items-center gap-3 mt-2 text-[11px] flex-wrap ${
                    isDarkTheme ? 'text-neutral-300' : 'text-zinc-900 font-semibold'
                  }`}>
                    <span className={`flex items-center gap-1 font-bold ${isDarkTheme ? 'text-cyan-400' : 'text-cyan-900'}`}>
                      <Sparkles className="w-3 h-3" />
                      {t.activityBanner?.advice || 'Advies'}: {targetSoundscape.name} ({activityState.recommendedBinauralHz} Hz)
                    </span>
                    <span className={isDarkTheme ? 'text-neutral-500' : 'text-zinc-400'}>•</span>
                    <span className={isDarkTheme ? 'text-neutral-400' : 'text-zinc-700'}>
                      ANC Modus: {getAncModeLabel(activityState.recommendedAncMode)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className={`flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 ${
                isDarkTheme ? 'border-white/5' : 'border-zinc-200'
              }`}>
                {!isAutonomousRadioActive && (
                  <button
                    onClick={() => {
                      onApplyRecommendation(
                        targetSoundscape,
                        activityState.recommendedAncMode,
                        activityState.recommendedBinauralHz
                      );
                      setIsExpanded(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer ${
                      isDarkTheme
                        ? 'bg-white text-black hover:bg-neutral-200'
                        : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {t.activityBanner?.apply || 'Toepassen'}
                  </button>
                )}

                {!isAutonomousRadioActive && (
                  <button
                    onClick={() => {
                      onEnableAutonomousRadio();
                      setIsExpanded(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      isDarkTheme
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30'
                        : 'bg-cyan-100 text-cyan-950 border-cyan-400 hover:bg-cyan-200'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    {t.activityBanner?.radioOn || '24/7 Radio Aan'}
                  </button>
                )}

                <button
                  onClick={() => setIsExpanded(false)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    isDarkTheme
                      ? 'bg-white/5 text-neutral-300 hover:text-white'
                      : 'bg-zinc-100 text-zinc-900 border border-zinc-300 hover:bg-zinc-200'
                  }`}
                  title={t.activityBanner?.minimize || 'Minimaliseer naar pictogram'}
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  {t.activityBanner?.minimize || 'Minimaliseer'}
                </button>

                <button
                  onClick={onDismiss}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isDarkTheme
                      ? 'text-neutral-400 hover:text-white hover:bg-white/5'
                      : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                  }`}
                  title={t.activityBanner?.close || t.common?.close || 'Sluit'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
