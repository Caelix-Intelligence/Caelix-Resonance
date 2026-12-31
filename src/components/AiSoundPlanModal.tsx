import React, { useState } from 'react';
import { Sparkles, Clock, Play, CheckCircle2, Loader2, X } from 'lucide-react';
import { Soundscape, SoundscapeId } from '../types';
import { SOUNDSCAPES } from '../data/soundscapes';

interface AiSoundPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAndPlay: (soundscape: Soundscape) => void;
  isDarkTheme: boolean;
}

interface PlanItem {
  time: string;
  phase: string;
  soundscapeId: SoundscapeId;
  durationMinutes: number;
  description: string;
}

export function AiSoundPlanModal({ isOpen, onClose, onSelectAndPlay, isDarkTheme }: AiSoundPlanModalProps) {
  const [goal, setGoal] = useState('Diepe focus en energie in de middag');
  const [sleepQuality, setSleepQuality] = useState('Goed (7.5 uur)');
  const [workIntensity, setWorkIntensity] = useState('Hoog');
  const [loading, setLoading] = useState(false);
  const [planData, setPlanData] = useState<{ plan: PlanItem[]; aiSummary: string } | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/generate-ai-sound-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, sleepQuality, workIntensity }),
      });
      const data = await res.json();
      setPlanData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySoundscape = (soundscapeId: SoundscapeId) => {
    const found = SOUNDSCAPES.find(s => s.id === soundscapeId) || SOUNDSCAPES[0];
    onSelectAndPlay(found);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl p-6 sm:p-8 ${
        isDarkTheme ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Caelix Intelligence Circadian Sound Plan</h2>
              <p className="text-xs opacity-60">Gepersonaliseerd 24-uurs neuro-akoestisch schema</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800/10 transition opacity-70 hover:opacity-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Form */}
        <div className="py-6 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase opacity-70 mb-1">Jouw hoofddoel vandaag</label>
            <input 
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Bijv. Creatieve flow, rustige nachtrust, stressvrij werken..."
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition outline-none ${
                isDarkTheme ? 'bg-zinc-950 border-zinc-800 focus:border-indigo-500 text-zinc-100' : 'bg-zinc-50 border-zinc-200 focus:border-indigo-500 text-zinc-900'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase opacity-70 mb-1">Slaapkwaliteit afgelopen nacht</label>
              <select
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                }`}
              >
                <option value="Uitstekend (8+ uur)">Uitstekend (8+ uur)</option>
                <option value="Goed (7 uur)">Goed (7 uur)</option>
                <option value="Matig (5-6 uur)">Matig (5-6 uur)</option>
                <option value="Slecht (<5 uur)">Slecht (&lt;5 uur)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase opacity-70 mb-1">Werk / Activiteit Intensiteit</label>
              <select
                value={workIntensity}
                onChange={(e) => setWorkIntensity(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                }`}
              >
                <option value="Laag (Ontspannen dag)">Laag (Ontspannen dag)</option>
                <option value="Gemiddeld (Normaal tempo)">Gemiddeld (Normaal tempo)</option>
                <option value="Hoog (Deadline / Druk)">Hoog (Deadline / Druk)</option>
                <option value="Intensief (Sport / Fysiek)">Intensief (Sport / Fysiek)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full mt-2 py-3 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AI Genereert Circadiaans Schema...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Genereer AI Sound Plan</span>
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {planData && (
          <div className="mt-4 pt-6 border-t border-zinc-200 dark:border-zinc-800/20 space-y-4 animate-in fade-in duration-300">
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs sm:text-sm text-indigo-800 dark:text-indigo-300">
              <span className="font-semibold block mb-1">AI Analyse & Advies:</span>
              {planData.aiSummary}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider opacity-60">Aanbevolen Dagindeling</h3>
              {planData.plan.map((item, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition hover:border-indigo-500/40 ${
                    isDarkTheme ? 'bg-zinc-950/60 border-zinc-800/80' : 'bg-zinc-50 border-zinc-200'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/40 font-mono text-xs text-indigo-400 mt-0.5">
                      {item.time}
                    </div>
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-2">
                        <span>{item.phase}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/60 opacity-70">
                          {item.durationMinutes} min
                        </span>
                      </div>
                      <p className="text-xs opacity-70 mt-0.5">{item.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handlePlaySoundscape(item.soundscapeId)}
                    className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-md flex items-center gap-1.5 shrink-0 text-xs font-medium"
                    title="Start dit kanaal direct"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span className="hidden sm:inline">Start</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
