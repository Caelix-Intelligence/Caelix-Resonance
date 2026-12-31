import React, { useState } from 'react';
import {
  CheckCircle2,
  Music2,
  FolderArchive,
  Layers,
  Play,
  Volume2,
} from 'lucide-react';
import {
  CAELIX_ALBUM_PACKS,
  CaelixAlbumPack,
} from '../services/caelixAlbumPackService';
import { SOUNDSCAPES } from '../data/soundscapes';
import { Soundscape } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { ProBadge } from './ProBadge';

interface CaelixAlbumPacksDeckProps {
  currentSoundscape: Soundscape;
  onSelectSoundscape: (soundscape: Soundscape) => void;
  isDarkTheme: boolean;
}

export const CaelixAlbumPacksDeck: React.FC<CaelixAlbumPacksDeckProps> = ({
  currentSoundscape,
  onSelectSoundscape,
  isDarkTheme,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'focus' | 'relax' | 'sleep' | 'activity'>('all');

  const albums = CAELIX_ALBUM_PACKS.filter(
    (a) => activeTab === 'all' || a.category === activeTab
  );

  const handleActivateAlbum = (album: CaelixAlbumPack) => {
    // Find matching soundscape or create one
    const matching = SOUNDSCAPES.find((s) => s.albumId === album.id);
    if (matching) {
      onSelectSoundscape(matching);
      soundEngine.playCue('scenario_start');
    } else {
      // Fallback soundscape
      const fallback: Soundscape = {
        id: album.id,
        name: album.name,
        subtitle: album.artist || 'Caelix Dynamic Soundscape Pack',
        description: album.description,
        category: album.category as any,
        defaultDurationMin: 45,
        isPro: true,
        binauralType: 'alpha',
        targetFrequency: 10,
        baseCarrierFrequency: 216,
        tempo: 68,
        noiseType: 'pink',
        sonyRecommendedANC: 'cancelling',
        tags: ['Caelix Pack', 'Modular Audio', 'Opus Stems'],
        albumId: album.id,
        lottieFile: album.modeLottieFile,
        lottieTapFile: album.modeLottieTapFile,
        hasStemAudio: album.hasOpusAudio,
      };
      onSelectSoundscape(fallback);
      soundEngine.playCue('scenario_start');
    }
  };

  return (
    <div id="caelix-albums-deck" className="space-y-4">
      {/* Banner explaining in-app modular feature packs without external server */}
      <div
        className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
          isDarkTheme
            ? 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-200'
            : 'bg-zinc-50 border-zinc-200 text-zinc-800'
        }`}
      >
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
          <FolderArchive className="w-5 h-5" />
        </div>
        <div className="text-xs space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm">Caelix Modulaire Dynamic Feature Packs (Albums)</h4>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              100% In-App Gebundeld
            </span>
          </div>
          <p className="opacity-75 leading-relaxed">
            Alle Caelix-albums, akoestische multi-track stem audiobestanden (<code className="font-mono">assets2.opus</code>) en dynamische vector visualizers zijn lokaal in de app geïntegreerd.
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
        {[
          { id: 'all', label: 'Alle Albums' },
          { id: 'relax', label: 'Ontspanning' },
          { id: 'focus', label: 'Focus & Studie' },
          { id: 'sleep', label: 'Slaap' },
          { id: 'activity', label: 'Beweging' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-full border text-xs whitespace-nowrap transition ${
              activeTab === tab.id
                ? isDarkTheme
                  ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-medium'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white font-medium'
                : 'border-zinc-200 dark:border-zinc-800 opacity-60 hover:opacity-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Album Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
        {albums.map((album) => {
          const isActive = currentSoundscape.albumId === album.id;
          return (
            <div
              key={album.id}
              id={`album-card-${album.id}`}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                isActive
                  ? isDarkTheme
                    ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-500/60 shadow-lg ring-1 ring-purple-500/30'
                    : 'bg-purple-50 border-purple-400 shadow-md ring-1 ring-purple-400/20'
                  : isDarkTheme
                  ? 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-700'
                  : 'bg-white border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-sm flex items-center gap-1.5 flex-wrap">
                      <span>{album.name}</span>
                      <ProBadge size="xs" />
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                      )}
                    </h4>
                    {album.artist && (
                      <p className="text-[11px] opacity-60 font-medium">{album.artist}</p>
                    )}
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700/60 shrink-0">
                    {album.sizeMB} MB
                  </span>
                </div>

                <p className="text-xs opacity-75 mt-2 leading-relaxed">
                  {album.description}
                </p>

                {/* Badges: manifest + Opus + MIDI */}
                <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[10px] font-mono">
                  {album.hasOpusAudio && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <Volume2 className="w-3 h-3" />
                      Opus Stems
                    </span>
                  )}
                  {album.hasManifest && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      manifest.json
                    </span>
                  )}
                  {album.midiCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                      <Music2 className="w-3 h-3" />
                      {album.midiCount} MIDI Stems
                    </span>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleActivateAlbum(album)}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-sm'
                    : isDarkTheme
                    ? 'bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-100'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900'
                }`}
              >
                {isActive ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Actief Speelt</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Activeer Feature Pack</span>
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

export const EndelAlbumPacksDeck = CaelixAlbumPacksDeck;
