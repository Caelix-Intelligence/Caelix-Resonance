import React, { useState } from 'react';
import { Sparkles, Brain, Heart, Zap, Compass, CheckCircle2, X, RefreshCw } from 'lucide-react';
import { SoundscapeId } from '../types';

interface PersonalProfileCalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyProfile: (recommendedSoundscape: SoundscapeId, profileName: string) => void;
  isDarkTheme: boolean;
}

export const PersonalProfileCalibrationModal: React.FC<PersonalProfileCalibrationModalProps> = ({
  isOpen,
  onClose,
  onApplyProfile,
  isDarkTheme,
}) => {
  const [step, setStep] = useState<number>(1);
  const [energy, setEnergy] = useState<'low' | 'balanced' | 'high'>('balanced');
  const [environment, setEnvironment] = useState<'office' | 'home' | 'nature' | 'travel'>('office');
  const [goal, setGoal] = useState<'deep_work' | 'calm' | 'sleep' | 'energy'>('deep_work');
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [resultProfile, setResultProfile] = useState<{ name: string; soundscape: SoundscapeId; description: string } | null>(null);

  if (!isOpen) return null;

  const handleRunCalibration = () => {
    setIsCalibrating(true);
    setTimeout(() => {
      setIsCalibrating(false);
      let recommended: SoundscapeId = 'focus';
      let title = 'Diepe Focus Flow';
      let desc = 'Geoptimaliseerd op basis van jouw energie en kantooromgeving voor maximale productiviteit.';

      if (goal === 'sleep') {
        recommended = 'sleep';
        title = 'Diepe Slaap & Herstel';
        desc = 'Lage delta-frequenties en warme nachtelijke binaurale tonen om je zenuwstelsel te kalmeren.';
      } else if (goal === 'calm') {
        recommended = 'relax';
        title = 'Zenuwstelsel Kalmering';
        desc = 'Subtiele harmonische golven om stress en mentale ruis direct te neutraliseren.';
      } else if (goal === 'energy') {
        recommended = 'move';
        title = 'Energie & Beweging';
        desc = 'Ritmematige pulsen en frisse frequenties om je metabolisme en alertheid te verhogen.';
      } else if (environment === 'travel') {
        recommended = 'commute';
        title = 'Pendel & Reizen';
        desc = 'Adaptieve ruisonderdrukking en dynamische frequenties die storende reizigersomgevingen wegfilteren.';
      }

      setResultProfile({ name: title, soundscape: recommended, description: desc });
      setStep(3);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
        isDarkTheme ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Persoonlijk Geluidsprofiel Calibratie</h3>
              <p className="text-xs opacity-60">Caelix Intelligence Biometrische Afstemming</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800/40 opacity-70 hover:opacity-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-1">
                <h4 className="font-bold text-base">Stap 1: Wat is je huidige energieniveau?</h4>
                <p className="text-xs opacity-65">De AI-motor past het tempo en de harmonische tonen hierop aan.</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'low', label: 'Rustig / Moe', icon: Heart, desc: 'Behoefte aan zachtheid' },
                  { id: 'balanced', label: 'Gebalanceerd', icon: Compass, desc: 'Klaar voor focus' },
                  { id: 'high', label: 'Energiek / Druk', icon: Zap, desc: 'Behoefte aan structuur' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = energy === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setEnergy(item.id as typeof energy)}
                      className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition ${
                        isSelected 
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400 font-semibold' 
                          : 'bg-zinc-100 dark:bg-zinc-800/30 border-zinc-300 dark:border-zinc-700/50 hover:border-zinc-400 dark:hover:border-zinc-600 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <Icon className="w-5 h-5 mb-3" />
                      <div>
                        <div className="text-xs font-bold">{item.label}</div>
                        <div className="text-[10px] opacity-65 mt-0.5">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1 pt-2">
                <h4 className="font-bold text-base">Stap 2: Wat is je huidige omgeving?</h4>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'office', label: 'Kantoor / Workspace', desc: 'Achtergrondruis filteren' },
                  { id: 'home', label: 'Thuis / Studio', desc: 'Ontspanned & creëren' },
                  { id: 'nature', label: 'Buiten / Park', desc: 'Verbinding met natuur' },
                  { id: 'travel', label: 'Reizen / Trein / Vliegtuig', desc: 'Maximale ANC & isolatie' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setEnvironment(item.id as typeof environment)}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      environment === item.id 
                        ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400 font-semibold' 
                        : 'bg-zinc-100 dark:bg-zinc-800/30 border-zinc-300 dark:border-zinc-700/50 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] opacity-65 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 mt-4"
              >
                <span>Volgende stap</span>
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-1">
                <h4 className="font-bold text-base">Stap 3: Wat is je hoofddoel voor dit moment?</h4>
                <p className="text-xs opacity-65">De algoritmes genereren een unieke akoestische frequentie.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'deep_work', label: 'Diepe Concentratie', desc: 'Focussen zonder afleiding' },
                  { id: 'calm', label: 'Ontspanning & Rust', desc: 'Stress en spanning loslaten' },
                  { id: 'sleep', label: 'Slaap & Herstel', desc: 'Voorbereiden op diepe slaap' },
                  { id: 'energy', label: 'Energie & Flow', desc: 'Metabolisme en productiviteit' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setGoal(item.id as typeof goal)}
                    className={`p-4 rounded-2xl border text-left transition ${
                      goal === item.id 
                        ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400 font-semibold' 
                        : 'bg-zinc-100 dark:bg-zinc-800/30 border-zinc-300 dark:border-zinc-700/50 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] opacity-65 mt-1">{item.desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="w-1/3 py-3.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 font-medium text-sm transition"
                >
                  Vorige
                </button>
                <button
                  onClick={handleRunCalibration}
                  disabled={isCalibrating}
                  className="w-2/3 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
                >
                  {isCalibrating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Profiel berekenen...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Start Biometrische Calibratie</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 3 && resultProfile && (
            <div className="space-y-6 text-center py-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <div className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 inline-block font-semibold">
                  Jouw Gepersonaliseerde Profiel Klaar
                </div>
                <h4 className="text-xl font-bold">{resultProfile.name}</h4>
                <p className="text-xs opacity-75 max-w-sm mx-auto leading-relaxed">
                  {resultProfile.description}
                </p>
              </div>

              <button
                onClick={() => {
                  onApplyProfile(resultProfile.soundscape, resultProfile.name);
                  onClose();
                }}
                className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Activeer Persoonlijk Soundscape</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
