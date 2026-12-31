import React, { useState } from 'react';
import { CloudRain, Flame, Trees, Waves, Wind, Volume2, X, Sliders, Check } from 'lucide-react';

interface NatureLayerMixerModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
}

export const NatureLayerMixerModal: React.FC<NatureLayerMixerModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
}) => {
  const [layers, setLayers] = useState([
    { id: 'rain', name: 'Zachte Regen & Ramen', volume: 0, active: false, icon: CloudRain, color: 'text-blue-400' },
    { id: 'fire', name: 'Haardvuur & Knisperende Hout', volume: 0, active: false, icon: Flame, color: 'text-amber-400' },
    { id: 'forest', name: 'Bosvogels & Zachte Wind', volume: 0, active: false, icon: Trees, color: 'text-emerald-400' },
    { id: 'waves', name: 'Ocean Golven & branding', volume: 0, active: false, icon: Waves, color: 'text-cyan-400' },
    { id: 'wind', name: 'Warme Zomerwind', volume: 0, active: false, icon: Wind, color: 'text-teal-400' },
  ]);

  if (!isOpen) return null;

  const toggleLayer = (id: string) => {
    setLayers(layers.map(l => l.id === id ? { ...l, active: !l.active, volume: !l.active ? (l.volume === 0 ? 50 : l.volume) : 0 } : l));
  };

  const updateVolume = (id: string, vol: number) => {
    setLayers(layers.map(l => l.id === id ? { ...l, volume: vol, active: vol > 0 } : l));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
        isDarkTheme ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <CloudRain className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Natuur Elementen & Ruis Laag</h3>
              <p className="text-xs opacity-60">Meng natuuropnames door je soundscape</p>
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
        <div className="p-6 space-y-4">
          <p className="text-xs opacity-70 leading-relaxed">
            Voeg subtiele organische texturen toe aan de generatieve synthese voor een nog realistischere focus- of slaapomgeving.
          </p>

          <div className="space-y-3 pt-2">
            {layers.map((layer) => {
              const Icon = layer.icon;
              return (
                <div 
                  key={layer.id}
                  className={`p-4 rounded-2xl border transition space-y-3 ${
                    layer.active 
                      ? 'bg-zinc-200 dark:bg-zinc-800/60 border-zinc-300 dark:border-zinc-700/80 shadow-md' 
                      : 'bg-zinc-100 dark:bg-zinc-800/20 border-zinc-200 dark:border-zinc-800/50 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => toggleLayer(layer.id)}
                      className="flex items-center gap-3 text-left group"
                    >
                      <div className={`w-9 h-9 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center ${layer.color} border border-zinc-700/50 group-hover:scale-105 transition`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold">{layer.name}</div>
                        <div className="text-[10px] opacity-60">
                          {layer.active ? `Volume: ${layer.volume}%` : 'Uitgeschakeld'}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => toggleLayer(layer.id)}
                      className={`w-6 h-6 rounded-full border flex items-center justify-center transition ${
                        layer.active 
                          ? 'bg-indigo-600 border-indigo-500 text-white' 
                          : 'bg-transparent border-zinc-600 opacity-40'
                      }`}
                    >
                      {layer.active && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {layer.active && (
                    <div className="flex items-center gap-3 pt-1 animate-fadeIn">
                      <Volume2 className="w-3.5 h-3.5 opacity-50" />
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={layer.volume}
                        onChange={(e) => updateVolume(layer.id, Number(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg"
                      />
                      <span className="text-[10px] font-mono opacity-60 w-8 text-right">{layer.volume}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-500/25 mt-4 flex items-center justify-center gap-2"
          >
            <span>Opslaan & Toepassen</span>
          </button>
        </div>
      </div>
    </div>
  );
};
