import React from 'react';
import { Users, Crown, Headphones, Radio, Sparkles, Play, Pause, Square, LogOut } from 'lucide-react';
import { SyncRoomInfo } from '../types';

interface SyncListeningFloatingBarProps {
  roomInfo: SyncRoomInfo | null;
  isOrchestrator: boolean;
  onOpenModal: () => void;
  onTogglePlay: (e: React.MouseEvent) => void;
  onStopOrLeave: (e: React.MouseEvent) => void;
  isDarkTheme?: boolean;
}

export const SyncListeningFloatingBar: React.FC<SyncListeningFloatingBarProps> = ({
  roomInfo,
  isOrchestrator,
  onOpenModal,
  onTogglePlay,
  onStopOrLeave,
  isDarkTheme = true,
}) => {
  if (!roomInfo) return null;

  const participantsCount = roomInfo.participants?.length || 1;
  const isRadio = roomInfo.audioState?.audioType === 'radio';
  const isPlaying = Boolean(roomInfo.audioState?.isPlaying);
  const audioTitle = isRadio
    ? roomInfo.audioState?.radioChannelTitle || 'Live Radio'
    : roomInfo.audioState?.soundscapeName || 'Soundscape';

  return (
    <div className="z-30 w-full px-4 py-1 flex justify-center animate-fade-in">
      <div
        onClick={onOpenModal}
        className={`flex items-center gap-2.5 px-3 py-1.5 rounded-full border shadow-lg backdrop-blur-md transition cursor-pointer hover:scale-101 ${
          isOrchestrator
            ? isDarkTheme
              ? 'bg-amber-50 dark:bg-amber-950/85 border-amber-500/50 text-amber-900 dark:text-amber-200'
              : 'bg-amber-50/95 border-amber-400 text-amber-900'
            : isDarkTheme
            ? 'bg-cyan-50 dark:bg-cyan-950/85 border-cyan-500/50 text-cyan-800 dark:text-cyan-200'
            : 'bg-cyan-50/95 border-cyan-400 text-cyan-900'
        }`}
        title="Klik om de luistersessie-instellingen te openen"
      >
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
          {isRadio ? (
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="flex items-center gap-1 font-bold">
            {isOrchestrator ? <Crown className="w-3 h-3 text-amber-400" /> : <Headphones className="w-3 h-3 text-cyan-400" />}
            <span className="hidden xs:inline">Samen Luisteren</span>
          </span>

          <span className="opacity-40">&bull;</span>

          <span className="font-mono text-cyan-800 dark:text-cyan-300 font-extrabold tracking-wider">
            {roomInfo.roomCode}
          </span>

          <span className="opacity-40">&bull;</span>

          <span className="font-medium truncate max-w-[120px] sm:max-w-[180px]">
            {isRadio ? '📻' : '🎧'} {audioTitle}
          </span>

          <span className="opacity-40 hidden sm:inline">&bull;</span>

          <span className="hidden sm:flex items-center gap-1 opacity-90">
            <Users className="w-3 h-3" />
            <span>{participantsCount}</span>
          </span>
        </div>

        {/* --- DEDICATED PLAY / PAUSE AND STOP CONTROLS IN MINIMIZED BAR --- */}
        <div className="flex items-center gap-1 ml-1 border-l border-zinc-200 dark:border-white/20 pl-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={onTogglePlay}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
              isPlaying
                ? 'bg-amber-500/30 text-amber-900 dark:text-amber-200 hover:bg-amber-500/50'
                : 'bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/50'
            }`}
            title={
              isOrchestrator
                ? isPlaying ? 'Pauzeer voor de hele groep' : 'Start voor de hele groep'
                : isPlaying ? 'Pauzeer audio' : 'Start audio'
            }
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={onStopOrLeave}
            className="w-7 h-7 rounded-full flex items-center justify-center bg-red-500/30 text-red-800 dark:text-red-200 hover:bg-red-500/50 transition"
            title={isOrchestrator ? 'Sluit sessie voor iedereen (Stop)' : 'Verlaat luistersessie & stop audio'}
          >
            {isOrchestrator ? (
              <Square className="w-3 h-3 fill-current" />
            ) : (
              <LogOut className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
