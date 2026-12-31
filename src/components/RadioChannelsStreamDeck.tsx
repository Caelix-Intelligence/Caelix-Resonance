import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Square,
  Radio,
  Sparkles,
  Volume2,
  VolumeX,
  Heart,
  AlertCircle,
  Plane,
  RotateCcw,
  Waves,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { FREE_RADIO_CHANNELS, getRecommendedRadioChannelForTime } from '../data/radioChannels';
import { SOUNDSCAPES } from '../data/soundscapes';
import { localAiNeuroEngine, NeuroEngineAcousticState } from '../services/localAiNeuroEngine';
import { syncListeningService } from '../services/syncListeningService';
import { RadioChannel, RadioPlaybackStatus, Soundscape } from '../types';
import { ProBadge } from './ProBadge';

interface RadioChannelsStreamDeckProps {
  isDarkTheme: boolean;
  onSelectRadioChannel?: (channel: RadioChannel) => void;
  onFallbackToSoundscape?: (soundscape: Soundscape) => void;
  isAirplaneMode?: boolean;
}

export const RadioChannelsStreamDeck: React.FC<RadioChannelsStreamDeckProps> = ({
  isDarkTheme,
  onSelectRadioChannel,
  onFallbackToSoundscape,
  isAirplaneMode = false,
}) => {
  const [radioStatus, setRadioStatus] = useState<RadioPlaybackStatus>(soundEngine.getRadioStatus());
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [aiState, setAiState] = useState<NeuroEngineAcousticState>(localAiNeuroEngine.getState());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => soundEngine.getFavoriteRadioIds());

  useEffect(() => {
    const unsubRadio = soundEngine.subscribeRadioStatus((status) => {
      setRadioStatus(status);
    });
    const unsubAi = localAiNeuroEngine.subscribe((state) => {
      setAiState(state);
    });
    return () => {
      unsubRadio();
      unsubAi();
    };
  }, []);

  const handlePlayChannel = async (channel: RadioChannel) => {
    if (radioStatus.isPlaying && radioStatus.channel?.id === channel.id) {
      soundEngine.pauseRadio();
      if (syncListeningService.isOrchestrator()) {
        syncListeningService.broadcastRadioChange(channel, false);
      }
    } else {
      await soundEngine.playRadioChannel(channel);
      if (syncListeningService.isOrchestrator()) {
        syncListeningService.broadcastRadioChange(channel, true);
      }
      if (onSelectRadioChannel) {
        onSelectRadioChannel(channel);
      }
    }
  };

  const handleStopRadio = () => {
    soundEngine.stopRadio();
    if (syncListeningService.isOrchestrator() && radioStatus.channel) {
      syncListeningService.broadcastRadioChange(radioStatus.channel, false);
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent, channelId: string) => {
    e.stopPropagation();
    setFavoriteIds(soundEngine.toggleFavoriteRadio(channelId));
  };

  const handleSwitchToLocalSoundscape = () => {
    const fallback = SOUNDSCAPES.find((s) => s.id === 'relax') || SOUNDSCAPES[0];
    soundEngine.stopRadio();
    if (onFallbackToSoundscape) {
      onFallbackToSoundscape(fallback);
    } else {
      soundEngine.play(fallback);
    }
  };

  const filteredChannels =
    selectedGenre === 'all'
      ? FREE_RADIO_CHANNELS
      : selectedGenre === 'favorites'
      ? FREE_RADIO_CHANNELS.filter((c) => favoriteIds.includes(c.id))
      : FREE_RADIO_CHANNELS.filter((c) => c.genre === selectedGenre);

  const isCurrentChannel = (id: string) => radioStatus.channel?.id === id;

  const currentHour = new Date().getHours();
  const recommendedChannel = aiState.recommendedRadioChannel || getRecommendedRadioChannelForTime(currentHour);
  const volumePercent = Math.round((radioStatus.volume ?? 0.8) * 100);

  return (
    <div className="w-full space-y-4">
      {/* --- ACTIVE RADIO VOLUME & QUICK CONTROL STRIP --- */}
      {radioStatus.channel && (
        <div
          className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isDarkTheme
              ? 'bg-zinc-900/80 border-emerald-500/30 text-white'
              : 'bg-emerald-50 border-emerald-300 text-zinc-950 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                radioStatus.isPlaying
                  ? 'bg-emerald-500 animate-pulse'
                  : radioStatus.isLoading
                  ? 'bg-amber-500 animate-ping'
                  : 'bg-zinc-400'
              }`}
            />
            <div className="min-w-0">
              <div className={`text-xs font-bold truncate ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                {radioStatus.channel.title}
              </div>
              <div className={`text-[10px] font-mono ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                {radioStatus.isLoading
                  ? 'Verbinden met stream...'
                  : radioStatus.isPlaying
                  ? `LIVE ON AIR • ${radioStatus.channel.bitrate}`
                  : 'Gepauzeerd'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => soundEngine.toggleMute()}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                isDarkTheme
                  ? 'border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                  : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100'
              }`}
              title={volumePercent === 0 ? 'Geluid aan' : 'Demp geluid'}
            >
              {volumePercent === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={volumePercent}
              onChange={(e) => soundEngine.setMasterVolume(Number(e.target.value) / 100)}
              className="w-24 sm:w-28 accent-emerald-500 cursor-pointer"
              aria-label="Radio volume"
            />
            <span className={`text-[10px] font-mono w-8 text-right ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-bold'}`}>
              {volumePercent}%
            </span>
          </div>
        </div>
      )}

      {/* --- AI 24H CIRCADIAN RECOMMENDATION HERO BANNER --- */}
      <div
        className={`relative overflow-hidden rounded-3xl border p-4 sm:p-5 transition-all ${
          isDarkTheme
            ? 'bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-indigo-950/40 border-emerald-500/30 text-white'
            : 'bg-gradient-to-r from-emerald-50 via-zinc-50 to-indigo-50 border-emerald-300 text-zinc-950 shadow-sm'
        }`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 shadow-md border border-zinc-300/40">
              <img
                src={recommendedChannel.imageUrl}
                alt={recommendedChannel.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <Radio className="w-6 h-6 text-white drop-shadow" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    isDarkTheme
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-emerald-100 text-emerald-950 border-emerald-400'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  AI 24-Uurs Circadiaanse Suggestie
                </span>
                <span className={`text-[10px] font-mono ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700 font-semibold'}`}>
                  {recommendedChannel.recommendedPhaseLabel}
                </span>
              </div>
              <h4 className={`text-base sm:text-lg font-bold tracking-tight ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                {recommendedChannel.title}
              </h4>
              <p className={`text-xs max-w-xl ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-700'}`}>
                {aiState.circadianAdviceSummary || recommendedChannel.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end">
            <button
              onClick={() => handlePlayChannel(recommendedChannel)}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs tracking-wide transition shadow-md cursor-pointer ${
                isCurrentChannel(recommendedChannel.id) && radioStatus.isPlaying
                  ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                  : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
              }`}
            >
              {isCurrentChannel(recommendedChannel.id) && radioStatus.isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pauzeer Aanbeveling</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                  <span>Start Aanbevolen Zender</span>
                </>
              )}
            </button>

            {isCurrentChannel(recommendedChannel.id) && (
              <button
                onClick={handleStopRadio}
                className={`p-2.5 rounded-full border transition cursor-pointer ${
                  isDarkTheme
                    ? 'border-red-500/30 text-red-400 hover:bg-red-500/20'
                    : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                }`}
                title="Stop Zender"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- ERROR BANNER WITH RETRY & LOCAL SOUNDSCAPE RECOVERY --- */}
      {radioStatus.error && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200 ${
            isDarkTheme
              ? 'border-red-500/40 bg-red-500/10 text-red-200'
              : 'border-red-300 bg-red-50 text-red-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${isDarkTheme ? 'text-red-400' : 'text-red-600'}`} />
            <p className={`text-xs font-medium ${isDarkTheme ? 'text-red-200' : 'text-red-950'}`}>
              {radioStatus.error}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {radioStatus.channel && (
              <button
                onClick={() => handlePlayChannel(radioStatus.channel!)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition cursor-pointer ${
                  isDarkTheme
                    ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                    : 'bg-white border-zinc-300 text-zinc-950 hover:bg-zinc-100'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Opnieuw</span>
              </button>
            )}
            <button
              onClick={handleSwitchToLocalSoundscape}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Waves className="w-3.5 h-3.5" />
              <span>Lokale Soundscape</span>
            </button>
          </div>
        </div>
      )}

      {/* --- AIRPLANE MODE / OFFLINE BANNER --- */}
      {isAirplaneMode && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-start gap-3 animate-in fade-in duration-200 ${
            isDarkTheme
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              : 'border-amber-400 bg-amber-50 text-zinc-950'
          }`}
        >
          <Plane className={`w-5 h-5 shrink-0 mt-0.5 ${isDarkTheme ? 'text-amber-400' : 'text-amber-700'}`} />
          <div>
            <div className={`flex items-center gap-2 font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
              <span>Vliegtuigstand Actief</span>
            </div>
            <p className={`text-[11px] mt-0.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
              Live internet radio vereist een actieve internetverbinding. Schakel over naar de offline soundscapes in het startscherm voor 100% on-device audio.
            </p>
          </div>
        </div>
      )}

      {/* --- GENRE & FAVORITES FILTER BAR --- */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        {[
          { id: 'all', label: 'Alle Zenders' },
          { id: 'favorites', label: `Favorieten (${favoriteIds.length})` },
          { id: 'meditation', label: 'Meditatie & Drones' },
          { id: 'yoga', label: 'Yoga & Rust' },
          { id: 'mindfulness', label: 'Mindfulness & Akoestiek' },
          { id: 'solfeggio', label: 'Chillout & Synths' },
          { id: 'ambient_zen', label: 'Zen Wereldmuziek' },
          { id: 'deep_sleep', label: 'Diepe Slaap' },
        ].map((g) => (
          <button
            key={g.id}
            onClick={() => setSelectedGenre(g.id)}
            className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition border text-xs cursor-pointer ${
              selectedGenre === g.id
                ? isDarkTheme
                  ? 'bg-white text-zinc-950 font-semibold border-white shadow-md'
                  : 'bg-zinc-900 text-white font-semibold border-zinc-900 shadow-md'
                : isDarkTheme
                ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                : 'bg-zinc-100 border-zinc-300 text-zinc-800 hover:text-zinc-950 hover:bg-zinc-200'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* --- EMPTY FAVORITES STATE --- */}
      {selectedGenre === 'favorites' && filteredChannels.length === 0 && (
        <div
          className={`p-6 rounded-2xl border text-center space-y-2 ${
            isDarkTheme ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400' : 'bg-zinc-100 border-zinc-300 text-zinc-700'
          }`}
        >
          <Heart className="w-6 h-6 mx-auto opacity-50" />
          <p className="text-xs font-medium">
            Je hebt nog geen favoriete radiozenders opgeslagen. Tik op het hartje op een zender om hem lokaal vast te pinnen.
          </p>
        </div>
      )}

      {/* --- STREAMING CHANNELS GRID --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredChannels.map((channel) => {
          const isPlayingThis = isCurrentChannel(channel.id) && radioStatus.isPlaying;
          const isLoadingThis = isCurrentChannel(channel.id) && radioStatus.isLoading;
          const isRecommended = recommendedChannel.id === channel.id;
          const isFav = favoriteIds.includes(channel.id);

          return (
            <div
              key={channel.id}
              className={`group relative rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col justify-between ${
                isPlayingThis
                  ? isDarkTheme
                    ? 'border-emerald-500 bg-zinc-900 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-500/30'
                    : 'border-emerald-500 bg-emerald-50/40 shadow-md ring-2 ring-emerald-500/30'
                  : isDarkTheme
                  ? 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-700 hover:bg-zinc-900'
                  : 'border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:shadow-md'
              }`}
            >
              {/* Card Image Banner */}
              <div className="relative h-36 w-full overflow-hidden">
                <img
                  src={channel.imageUrl}
                  alt={channel.title}
                  className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent" />

                {/* Badges Top */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap pr-10">
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600/90 text-white tracking-wider font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    LIVE
                  </span>
                  <ProBadge size="xs" />
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/65 backdrop-blur-md text-zinc-100 border border-white/15 font-mono">
                    {channel.bitrate}
                  </span>
                  {channel.solfeggioHz && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-600/90 text-white border border-indigo-400/30 font-mono">
                      {channel.solfeggioHz} Hz
                    </span>
                  )}
                </div>

                {/* Favorite Heart Button */}
                <button
                  onClick={(e) => handleToggleFavorite(e, channel.id)}
                  className={`absolute top-2.5 right-2.5 p-1.5 rounded-full backdrop-blur-md border transition cursor-pointer ${
                    isFav
                      ? 'bg-rose-500 text-white border-rose-400 shadow-md'
                      : 'bg-black/55 text-white/90 border-white/20 hover:bg-black/75'
                  }`}
                  title={isFav ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten'}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                </button>

                {isRecommended && (
                  <div className="absolute bottom-2.5 right-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-zinc-950 shadow-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      AI Keuze
                    </span>
                  </div>
                )}

                {/* Animated Audio Equalizer Wave if Playing */}
                {isPlayingThis && (
                  <div className="absolute bottom-2.5 left-3 flex items-end gap-1 h-5 z-10">
                    <span className="w-1 bg-emerald-400 rounded-full animate-[bounce_0.6s_infinite_alternate]" style={{ height: '70%' }} />
                    <span className="w-1 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite_alternate]" style={{ height: '100%' }} />
                    <span className="w-1 bg-emerald-400 rounded-full animate-[bounce_0.5s_infinite_alternate]" style={{ height: '40%' }} />
                    <span className="w-1 bg-emerald-400 rounded-full animate-[bounce_0.7s_infinite_alternate]" style={{ height: '85%' }} />
                    <span className="w-1 bg-emerald-400 rounded-full animate-[bounce_0.9s_infinite_alternate]" style={{ height: '60%' }} />
                    <span className="text-[10px] font-mono text-emerald-300 ml-1.5 font-bold drop-shadow">ON AIR</span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className={`flex items-center justify-between text-[11px] font-mono mb-1 ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    <span>{channel.genreLabel}</span>
                    <span>{channel.listenersEst}</span>
                  </div>
                  <h5 className={`font-bold text-sm tracking-tight line-clamp-1 ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    {channel.title}
                  </h5>
                  <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    {channel.description}
                  </p>
                </div>

                {/* Tag Pills */}
                <div className="flex items-center gap-1.5 flex-wrap pt-2">
                  {channel.tags.slice(0, 3).map((tag, idx) => (
                    <span
                      key={idx}
                      className={`text-[9px] font-mono px-2 py-0.5 rounded-md border ${
                        isDarkTheme
                          ? 'bg-zinc-800/80 text-zinc-300 border-zinc-700/50'
                          : 'bg-zinc-200/80 text-zinc-900 border-zinc-300'
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                  <span className={`text-[9px] font-mono ml-auto font-bold ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    Free to Use
                  </span>
                </div>

                {/* Transport Buttons: Play, Pause, Stop */}
                <div className={`pt-2.5 border-t flex items-center justify-between gap-2 ${isDarkTheme ? 'border-zinc-800/60' : 'border-zinc-200'}`}>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePlayChannel(channel)}
                      disabled={isLoadingThis}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                        isPlayingThis
                          ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                          : isDarkTheme
                          ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                          : 'bg-zinc-900 text-white hover:bg-zinc-800'
                      }`}
                    >
                      {isLoadingThis ? (
                        <div className={`w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin ${isDarkTheme ? 'border-zinc-950' : 'border-white'}`} />
                      ) : isPlayingThis ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      )}
                      <span>{isPlayingThis ? 'Pauze' : 'Luister Live'}</span>
                    </button>

                    {isPlayingThis && (
                      <button
                        onClick={handleStopRadio}
                        className={`p-1.5 rounded-xl border transition cursor-pointer ${
                          isDarkTheme
                            ? 'border-red-500/40 text-red-400 hover:bg-red-500/20'
                            : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                        title="Stop Zender"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    )}
                  </div>

                  <span className={`text-[10px] font-mono truncate max-w-[120px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`} title={channel.sourceInspiration}>
                    {channel.sourceInspiration.split('•')[0]}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
