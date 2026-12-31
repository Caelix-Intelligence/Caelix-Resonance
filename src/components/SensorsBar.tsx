import React, { useState } from 'react';
import { Activity, CloudRain, Heart, Moon, Sun, Wind, Zap } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { BiometricInputs, CircadianState } from '../types';

interface SensorsBarProps {
  biometrics: BiometricInputs;
  circadian: CircadianState;
  onUpdateBiometrics: (updates: Partial<BiometricInputs>) => void;
  isDarkTheme: boolean;
  onOpenLocationBiome?: () => void;
  defaultExpanded?: boolean;
}

export const SensorsBar: React.FC<SensorsBarProps> = ({
  biometrics,
  circadian,
  onUpdateBiometrics,
  isDarkTheme,
  onOpenLocationBiome,
  defaultExpanded = false,
}) => {
  const { t } = useTranslation();
  const [showSensorDetails, setShowSensorDetails] = useState(defaultExpanded);

  const getWeatherIcon = () => {
    switch (biometrics.weather) {
      case 'sunny':
        return <Sun className="w-3.5 h-3.5 text-amber-500" />;
      case 'rain':
        return <CloudRain className="w-3.5 h-3.5 text-cyan-500" />;
      case 'windy':
        return <Wind className="w-3.5 h-3.5 text-sky-500" />;
      case 'night':
        return <Moon className="w-3.5 h-3.5 text-indigo-500" />;
      default:
        return <Sun className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  const getMotionLabel = () => {
    switch (biometrics.motionState) {
      case 'stationary':
        return t.sensors?.stationary || 'Stilstaand';
      case 'sitting':
        return t.sensors?.sitting || 'Zittend';
      case 'walking':
        return t.sensors?.walking || 'Wandelen';
      case 'running':
        return t.sensors?.running || 'Hardlopen';
      default:
        return 'Stilstaand';
    }
  };

  return (
    <div id="caelix-sensors-bar" className="w-full px-4 py-1">
      {/* Top micro sensor strip */}
      <div
        onClick={() => setShowSensorDetails(!showSensorDetails)}
        className={`flex items-center justify-between mx-auto max-w-md px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-all duration-300 ${
          isDarkTheme
            ? 'bg-zinc-900/60 border-zinc-800/80 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900'
            : 'bg-zinc-100 border-zinc-300 text-zinc-950 hover:border-zinc-400 hover:bg-zinc-200/70'
        }`}
      >
        {/* Circadian Energy */}
        <div className="flex items-center gap-1.5">
          <Zap className={`w-3.5 h-3.5 ${isDarkTheme ? 'text-amber-400' : 'text-amber-600'}`} />
          <span className="font-mono font-semibold">{circadian.energyLevel}%</span>
          <span className={`text-[10px] hidden sm:inline ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
            {t.sensors?.energy || 'Energie'}
          </span>
        </div>

        <div className={`w-px h-3 ${isDarkTheme ? 'bg-zinc-700/60' : 'bg-zinc-300'}`} />

        {/* Heart Rate */}
        <div className="flex items-center gap-1.5">
          <Heart className={`w-3.5 h-3.5 text-rose-500 ${biometrics.heartRate > 90 ? 'animate-pulse' : ''}`} />
          <span className="font-mono font-semibold">{biometrics.heartRate}</span>
          <span className={`text-[10px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
            {biometrics.isHeartRateLive ? 'BPM (Live)' : 'BPM'}
          </span>
        </div>

        <div className={`w-px h-3 ${isDarkTheme ? 'bg-zinc-700/60' : 'bg-zinc-300'}`} />

        {/* Weather & Daylight */}
        <div className="flex items-center gap-1.5">
          {getWeatherIcon()}
          <span className="font-mono font-semibold">{biometrics.temperatureC}°C</span>
        </div>

        <div className={`w-px h-3 ${isDarkTheme ? 'bg-zinc-700/60' : 'bg-zinc-300'}`} />

        {/* Motion Cadence */}
        <div className="flex items-center gap-1.5">
          <Activity className={`w-3.5 h-3.5 ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-600'}`} />
          <span className="text-[11px] font-semibold">{getMotionLabel()}</span>
        </div>
      </div>

      {/* Expanded Interactive Biometric Controls */}
      {showSensorDetails && (
        <div
          className={`mt-2 p-3.5 rounded-2xl border text-xs max-w-md mx-auto animate-in fade-in slide-in-from-top-2 duration-200 ${
            isDarkTheme
              ? 'bg-zinc-900 border-zinc-800 text-zinc-200'
              : 'bg-white border-zinc-300 text-zinc-950 shadow-md'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`font-bold tracking-wide uppercase text-[10px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800'}`}>
              Biometrische & Omgevingssensoren
            </span>
            <span className={`text-[10px] ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>
              Realtime adaptatie
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Heart Rate Adjuster */}
            <div>
              <label className={`text-[11px] flex items-center justify-between mb-1 font-medium ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-900'}`}>
                <span>Hartslag (BPM)</span>
                <span className="font-mono font-bold">{biometrics.heartRate}</span>
              </label>
              <input
                type="range"
                min="48"
                max="145"
                value={biometrics.heartRate}
                onChange={(e) => onUpdateBiometrics({ heartRate: Number(e.target.value) })}
                className={`w-full accent-rose-500 h-1.5 rounded-lg cursor-pointer ${isDarkTheme ? 'bg-zinc-700' : 'bg-zinc-300'}`}
              />
              <div className={`flex justify-between text-[9px] mt-0.5 ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>
                <span>Rust (50)</span>
                <span>Cardio (130)</span>
              </div>
            </div>

            {/* Motion Cadence */}
            <div>
              <label className={`text-[11px] flex items-center justify-between mb-1 font-medium ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-900'}`}>
                <span>Fysieke Activiteit</span>
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(['sitting', 'walking', 'running'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      onUpdateBiometrics({
                        motionState: mode,
                        stepCadence: mode === 'sitting' ? 0 : mode === 'walking' ? 95 : 160,
                        heartRate: mode === 'sitting' ? 64 : mode === 'walking' ? 88 : 128,
                      });
                    }}
                    className={`px-2 py-1 rounded text-[10px] border transition cursor-pointer ${
                      biometrics.motionState === mode
                        ? isDarkTheme
                          ? 'bg-white text-zinc-950 border-white font-bold'
                          : 'bg-zinc-900 text-white border-zinc-900 font-bold'
                        : isDarkTheme
                        ? 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
                        : 'border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                    }`}
                  >
                    {mode === 'sitting' ? 'Rust' : mode === 'walking' ? 'Loop' : 'Ren'}
                  </button>
                ))}
              </div>
            </div>

            {/* Weather condition */}
            <div className="col-span-2 pt-1">
              <label className={`text-[11px] block mb-1 font-medium ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-900'}`}>
                Weersomstandigheid & Lux
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'sunny', label: 'Zonnig', icon: Sun },
                  { id: 'rain', label: 'Regen', icon: CloudRain },
                  { id: 'windy', label: 'Wind', icon: Wind },
                  { id: 'night', label: 'Nacht', icon: Moon },
                ].map((w) => {
                  const Icon = w.icon;
                  const isSelected = biometrics.weather === w.id;
                  return (
                    <button
                      key={w.id}
                      onClick={() =>
                        onUpdateBiometrics({
                          weather: w.id as BiometricInputs['weather'],
                          daylightLux: w.id === 'sunny' ? 85000 : w.id === 'rain' ? 12000 : w.id === 'windy' ? 24000 : 2,
                        })
                      }
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border text-[10px] transition cursor-pointer ${
                        isSelected
                          ? isDarkTheme
                            ? 'bg-white text-zinc-950 border-white font-bold'
                            : 'bg-zinc-900 text-white border-zinc-900 font-bold'
                          : isDarkTheme
                          ? 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
                          : 'border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span className="hidden sm:inline">{w.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Google Maps Acoustic Biome trigger */}
            {onOpenLocationBiome && (
              <div className={`col-span-2 pt-2 border-t ${isDarkTheme ? 'border-zinc-800/80' : 'border-zinc-200'}`}>
                <button
                  type="button"
                  onClick={() => {
                    setShowSensorDetails(false);
                    onOpenLocationBiome();
                  }}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                    isDarkTheme
                      ? 'border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300'
                      : 'border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>Akoestisch Bioom & Omgeving Analyseren</span>
                  </span>
                  <span className="text-[10px] font-mono underline">Open &rarr;</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
