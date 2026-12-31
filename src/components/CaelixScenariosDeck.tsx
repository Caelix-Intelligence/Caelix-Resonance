import React from 'react';
import { Play, Clock, Sparkles, CheckCircle2 } from 'lucide-react';
import { CAELIX_SCENARIOS, CaelixScenario, SOUNDSCAPES } from '../data/soundscapes';
import { Soundscape } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { ProBadge } from './ProBadge';

export type { CaelixScenario };
export type EndelScenario = CaelixScenario;

interface CaelixScenariosDeckProps {
  currentSoundscape: Soundscape;
  onSelectSoundscape: (soundscape: Soundscape) => void;
  onStartScenarioSession?: (scenario: CaelixScenario, durationMin: number) => void;
  isDarkTheme: boolean;
}

export const CaelixScenariosDeck: React.FC<CaelixScenariosDeckProps> = ({
  currentSoundscape,
  onSelectSoundscape,
  onStartScenarioSession,
  isDarkTheme,
}) => {
  const handleSelectScenario = (scenario: CaelixScenario) => {
    // Find associated base soundscape
    const baseSoundscape = SOUNDSCAPES.find((s) => s.id === scenario.soundscapeId) || SOUNDSCAPES[0];

    // Create customized scenario soundscape with dedicated scenario Lottie art, unique ID & acoustic tuning
    const scenarioSoundscape: Soundscape = {
      ...baseSoundscape,
      id: scenario.id,
      name: scenario.name,
      subtitle: scenario.subtitle,
      description: scenario.description || baseSoundscape.description,
      category: scenario.category,
      defaultDurationMin: scenario.durationMin,
      lottieFile: scenario.lottieFile,
      binauralType: scenario.binauralType || baseSoundscape.binauralType,
      targetFrequency: scenario.targetFrequency || baseSoundscape.targetFrequency,
      baseCarrierFrequency: scenario.baseCarrierFrequency || baseSoundscape.baseCarrierFrequency,
      tempo: scenario.tempo || baseSoundscape.tempo,
      noiseType: scenario.noiseType || baseSoundscape.noiseType,
      tags: [...scenario.tags, 'Caelix Scenario'],
    };

    onSelectSoundscape(scenarioSoundscape);
    soundEngine.playCue('scenario_start');

    if (onStartScenarioSession) {
      onStartScenarioSession(scenario, scenario.durationMin);
    }
  };

  return (
    <div id="caelix-scenarios-deck" className="space-y-4">
      {/* Introduction Banner */}
      <div
        className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
          isDarkTheme
            ? 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-200'
            : 'bg-zinc-50 border-zinc-200 text-zinc-800'
        }`}
      >
        <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
          <Clock className="w-5 h-5" />
        </div>
        <div className="text-xs space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm">Caelix Doelgerichte Scenario's</h4>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
              Met Vector Art
            </span>
          </div>
          <p className="opacity-75 leading-relaxed">
            Doelgerichte sessies met wetenschappelijk afgestemde tijdsduren, dynamische vector-animaties en akoestische resonanties voor elk moment van de dag.
          </p>
        </div>
      </div>

      {/* Grid of Scenarios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
        {CAELIX_SCENARIOS.map((scenario) => {
          const isActive = currentSoundscape.name === scenario.name;
          return (
            <div
              key={scenario.id}
              id={`scenario-card-${scenario.id}`}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                isActive
                  ? isDarkTheme
                    ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-500/60 shadow-lg ring-1 ring-blue-500/30'
                    : 'bg-blue-50 border-blue-400 shadow-md ring-1 ring-blue-400/20'
                  : isDarkTheme
                  ? 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-700'
                  : 'bg-white border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-sm flex items-center gap-1.5 flex-wrap">
                    <span>{scenario.name}</span>
                    <ProBadge size="xs" />
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    )}
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700/60 shrink-0">
                    {scenario.durationMin} min
                  </span>
                </div>

                <p className="text-[11px] opacity-60 font-medium mt-0.5">
                  {scenario.subtitle}
                </p>

                {scenario.description && (
                  <p className="text-xs opacity-75 mt-2 leading-relaxed">
                    {scenario.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1 mt-3">
                  {scenario.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800/60 opacity-60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleSelectScenario(scenario)}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDarkTheme
                    ? 'bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-100'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900'
                }`}
              >
                {isActive ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Actief Scenario</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Scenario</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const EndelScenariosDeck = CaelixScenariosDeck;
