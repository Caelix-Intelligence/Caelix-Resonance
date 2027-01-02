import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  FastForward,
  ExternalLink,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import {
  DEFAULT_WELCOME_VIDEO_ID,
  DEFAULT_PLAYLIST_URL,
  getCleanFullscreenYoutubeEmbedUrl,
} from '../data/tussenvoorzieningVideo';
import { useTranslation } from '../i18n/LanguageContext';
import { SupportedLanguage } from '../types';

interface WelcomeInstructionVideoModalProps {
  isOpen: boolean;
  onCloseAndResume: () => void;
  onOpenMasterLogin?: () => void;
  videoId?: string;
  language?: SupportedLanguage;
}

export const WelcomeInstructionVideoModal: React.FC<WelcomeInstructionVideoModalProps> = ({
  isOpen,
  onCloseAndResume,
  onOpenMasterLogin,
  videoId = DEFAULT_WELCOME_VIDEO_ID,
  language: propLanguage,
}) => {
  const { t, language: contextLanguage } = useTranslation();
  const currentLang = propLanguage || contextLanguage || 'nl';

  const [isMuted, setIsMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isEnded, setIsEnded] = useState(false);
  const [showUnmuteHint, setShowUnmuteHint] = useState(true);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const hasTriggeredCloseRef = useRef(false);
  const hasPlayedRef = useRef(false);
  const currentTimeRef = useRef(0);
  const durationRef = useRef(0);

  // Resume installation callback when video genuinely finishes
  const handleCompleteAndResume = useCallback(() => {
    if (hasTriggeredCloseRef.current) return;
    hasTriggeredCloseRef.current = true;
    setIsEnded(true);

    // Give a brief smooth visual confirmation then automatically return to the installation process
    setTimeout(() => {
      onCloseAndResume();
    }, 600);
  }, [onCloseAndResume]);

  // Clean captions / subtitles disabler
  const disableCaptionsCleanly = useCallback(() => {
    try {
      const cw = iframeRef.current?.contentWindow;
      if (!cw) return;
      cw.postMessage(JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }), '*');
      cw.postMessage(JSON.stringify({ event: 'command', func: 'unloadModule', args: ['cc'] }), '*');
      cw.postMessage(JSON.stringify({ event: 'command', func: 'setOption', args: ['captions', 'track', {}] }), '*');
      cw.postMessage(JSON.stringify({ event: 'command', func: 'setOption', args: ['cc', 'track', {}] }), '*');
    } catch {
      // ignore
    }
  }, []);

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      hasTriggeredCloseRef.current = false;
      hasPlayedRef.current = false;
      currentTimeRef.current = 0;
      durationRef.current = 0;
      setIsEnded(false);
      setCurrentTime(0);
      setDuration(0);
      setShowUnmuteHint(true);
    }
  }, [isOpen]);

  // Handle iframe load
  const handleIframeLoad = useCallback(() => {
    try {
      const cw = iframeRef.current?.contentWindow;
      if (!cw) return;
      // Start listening to YouTube player events
      cw.postMessage(JSON.stringify({ event: 'listening' }), '*');
      cw.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
      disableCaptionsCleanly();
    } catch {
      // ignore
    }
  }, [disableCaptionsCleanly]);

  // Active sync timer: polls YouTube state & ensures smooth progress and exact end-of-video detection
  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      if (hasTriggeredCloseRef.current) return;

      try {
        const cw = iframeRef.current?.contentWindow;
        if (cw) {
          cw.postMessage(JSON.stringify({ event: 'listening' }), '*');
        }

        const d = durationRef.current;
        const ct = currentTimeRef.current;

        // If the video has reached the end of its duration (within 1 second)
        if (d > 0 && ct > 0 && ct >= d - 1) {
          handleCompleteAndResume();
        }
      } catch {
        // ignore
      }
    }, 750);

    return () => clearInterval(timer);
  }, [isOpen, handleCompleteAndResume]);

  // Listen to clean YouTube postMessage events
  useEffect(() => {
    if (!isOpen) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        // Only accept messages from our own iframe
        if (event.source && iframeRef.current?.contentWindow && event.source !== iframeRef.current.contentWindow) {
          return;
        }

        let payload = event.data;
        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch {
            return;
          }
        }

        if (!payload) return;

        // Track duration and current playback time
        if (payload.info) {
          if (typeof payload.info.duration === 'number' && payload.info.duration > 0) {
            const d = Math.round(payload.info.duration);
            durationRef.current = d;
            setDuration(d);
          }
          if (typeof payload.info.currentTime === 'number') {
            const ct = Math.round(payload.info.currentTime);
            currentTimeRef.current = ct;
            setCurrentTime(ct);
            if (ct >= 2) {
              hasPlayedRef.current = true;
            }

            // Check if end is reached by currentTime
            if (durationRef.current > 0 && ct >= durationRef.current - 1) {
              handleCompleteAndResume();
              return;
            }
          }
        }

        // Standard YouTube onStateChange
        // 0: ENDED, 1: PLAYING, 2: PAUSED, 3: BUFFERING
        const stateValue =
          typeof payload.info === 'number'
            ? payload.info
            : typeof payload.data === 'number'
            ? payload.data
            : typeof payload.info?.playerState === 'number'
            ? payload.info.playerState
            : undefined;

        if (stateValue === 1) {
          // Video is playing
          hasPlayedRef.current = true;
          disableCaptionsCleanly();
        } else if (stateValue === 0) {
          // Video ENDED signal
          // Ensure it's genuinely the end of the video, NOT an abrupt premature interruption!
          const d = durationRef.current;
          const ct = currentTimeRef.current;

          const isGenuinelyFinished =
            (d > 0 && ct >= Math.max(d - 3, d * 0.92)) ||
            (d === 0 && ct >= 45 && hasPlayedRef.current);

          if (isGenuinelyFinished) {
            handleCompleteAndResume();
          }
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isOpen, handleCompleteAndResume, disableCaptionsCleanly]);

  if (!isOpen) return null;

  const embedUrl = getCleanFullscreenYoutubeEmbedUrl(videoId, currentLang, isMuted);
  const progressPercent = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setShowUnmuteHint(false);

    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({
          event: 'command',
          func: nextMuted ? 'mute' : 'unMute',
          args: [],
        }),
        '*'
      );
      if (!nextMuted) {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'setVolume',
            args: [100],
          }),
          '*'
        );
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black text-zinc-950 dark:text-white flex flex-col justify-between overflow-hidden select-none animate-in fade-in duration-300">
      {/* Top Ambient Progress Bar */}
      {duration > 0 && (
        <div className="absolute top-0 left-0 right-0 z-40 h-1 bg-zinc-100 dark:bg-zinc-900/80">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 transition-all duration-500 ease-linear shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {/* Top Action Controls Bar: NO video title or subtitle header */}
      <header className="relative z-40 p-4 sm:p-5 flex flex-wrap items-center justify-end gap-2.5 bg-gradient-to-b from-black via-black/60 to-transparent">
        {onOpenMasterLogin && (
          <button
            type="button"
            onClick={() => {
              onCloseAndResume();
              onOpenMasterLogin();
            }}
            className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 text-xs font-semibold backdrop-blur-md transition cursor-pointer"
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>Account / Reviewer Login</span>
          </button>
        )}

        {/* Sound / Unmute Button */}
        <button
          type="button"
          onClick={toggleSound}
          aria-label={isMuted ? 'Geluid aanzetten' : 'Geluid dempen'}
          className={`min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all shadow-md cursor-pointer ${
            isMuted
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-200 hover:bg-amber-500/30'
              : 'bg-zinc-800/80 border-zinc-700/80 text-zinc-100 hover:bg-zinc-700/90'
          }`}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          <span className="hidden sm:inline">
            {isMuted
              ? (t.welcomeVideo?.muted || 'Gedempt')
              : (t.welcomeVideo?.soundActive || 'Geluid actief')}
          </span>
        </button>

        {/* Skip / Close & Resume Installation Button */}
        <button
          type="button"
          onClick={handleCompleteAndResume}
          className="min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 font-bold text-xs transition-all shadow-xl active:scale-95 cursor-pointer"
          title="Overslaan en doorgaan met de installatie"
        >
          <span>{t.welcomeVideo?.skipAndContinue || 'Overslaan & Installatie Hervatten'}</span>
          <FastForward className="w-3.5 h-3.5 fill-current" />
        </button>
      </header>

      {/* Main Fullscreen Video Area (NO YouTube Title, avatar or header shown) */}
      <main className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden bg-black">
        {/* Fullscreen Video Container with top-crop to hide YouTube title bar overlay completely */}
        <div className="relative w-full h-full max-w-[520px] aspect-[9/16] max-h-[88vh] flex items-center justify-center rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800/80 bg-black">
          {/* Cropped iframe wrapper pushing YouTube header out of frame */}
          <div className="absolute inset-0 overflow-hidden bg-black">
            <iframe
              ref={iframeRef}
              id="welcome-yt-iframe"
              src={embedUrl}
              title="Video"
              className="absolute -top-16 left-0 w-full h-[calc(100%+72px)] border-0 select-none scale-[1.03]"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              onLoad={handleIframeLoad}
            />
          </div>

          {/* Sleek top mask cover: prevents any momentary YouTube top-bar flicker or title display */}
          <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black via-black/80 to-transparent pointer-events-none z-20" />

          {/* Interactive Tap-to-Unmute prompt when muted */}
          {showUnmuteHint && isMuted && (
            <div
              onClick={toggleSound}
              className="absolute inset-x-4 bottom-6 z-20 cursor-pointer p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/85 backdrop-blur-md border border-amber-500/40 text-amber-900 dark:text-amber-300 flex items-center justify-between gap-3 shadow-2xl animate-bounce"
            >
              <div className="flex items-center gap-2.5">
                <VolumeX className="w-5 h-5 text-amber-400 shrink-0" />
                <span className="text-xs font-semibold">
                  {t.welcomeVideo?.unmutePrompt || 'Tik hier om het geluid van de video in te schakelen'}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-black text-[11px] font-bold shrink-0">
                🔊 Unmute
              </span>
            </div>
          )}

          {/* Ended Transition Overlay */}
          {isEnded && (
            <div className="absolute inset-0 z-30 bg-zinc-100 dark:bg-black/95 backdrop-blur-md flex flex-col items-center justify-center gap-3 animate-in fade-in duration-300">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-pulse" />
              <div className="text-center space-y-1">
                <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                  {t.welcomeVideo?.autoResumeNotice || 'Installatie wordt nu automatisch hervat...'}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  U gaat nu direct terug naar het installatieproces.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Footer Discreet Bar */}
      <footer className="relative z-40 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-2 bg-gradient-to-t from-black via-black/60 to-transparent text-xs text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-[11px] sm:text-xs">
            {t.welcomeVideo?.autoResumeNotice || 'De installatie wordt automatisch hervat zodra deze video is afgelopen.'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={DEFAULT_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition"
          >
            <span>Afspeellijst</span>
            <ExternalLink className="w-3 h-3 text-zinc-500" />
          </a>
          <button
            type="button"
            onClick={handleCompleteAndResume}
            className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition underline underline-offset-4 cursor-pointer"
          >
            {t.welcomeVideo?.skipAndContinue || 'Direct doorgaan naar installatie'}
          </button>
        </div>
      </footer>
    </div>
  );
};
