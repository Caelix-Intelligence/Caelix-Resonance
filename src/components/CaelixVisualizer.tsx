import React, { useEffect, useRef, useState, useCallback } from 'react';
import lottie, { AnimationItem } from 'lottie-web';
import { Soundscape } from '../types';

export interface CaelixVisualizerProps {
  soundscape: Soundscape;
  circadian: any;
  biometrics: any;
  geometry: string;
  isPlaying: boolean;
  isDarkTheme: boolean;
  isBatterySaver: boolean;
  onCenterClick: () => void;
}

// In-memory cache for fetched animation JSONs to avoid repeated network requests
const animationDataCache = new Map<string, any>();

function sanitizeLottieData(data: any): any {
  if (!data || typeof data !== 'object') return data;
  const clone = JSON.parse(JSON.stringify(data));
  if (Array.isArray(clone.layers)) {
    // Only strip solid background layers (AE Solid Layer ty === 1) to remove square background blocks
    // while leaving 100% of all shape layers (ty === 4), precomps, waves, and animations completely intact.
    clone.layers = clone.layers.filter((layer: any) => layer.ty !== 1);
  }
  return clone;
}

async function fetchLottieAnimationData(path: string): Promise<any | null> {
  if (animationDataCache.has(path)) {
    return animationDataCache.get(path);
  }
  try {
    const resolvedPath = path.startsWith('/') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;
    const res = await fetch(resolvedPath);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rawData = await res.json();
    const sanitized = sanitizeLottieData(rawData);
    animationDataCache.set(path, sanitized);
    return sanitized;
  } catch (err) {
    console.warn(`[CaelixVisualizer] Could not fetch Lottie JSON from ${path}:`, err);
    return null;
  }
}

export function CaelixVisualizer({
  soundscape,
  circadian,
  biometrics,
  geometry,
  isPlaying,
  isDarkTheme,
  isBatterySaver,
  onCenterClick,
}: CaelixVisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tapContainerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const tapAnimRef = useRef<AnimationItem | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [isTapPlaying, setIsTapPlaying] = useState(false);

  // Resolve vector geometry animation path
  const getLottiePath = useCallback((): string => {
    if (soundscape.lottieFile) return soundscape.lottieFile;
    switch (soundscape.category) {
      case 'focus':
        return '/caelix/lottie/mode_focus.json';
      case 'sleep':
        return '/caelix/lottie/mode_sleep.json';
      case 'activity':
        return '/caelix/lottie/mode_activity.json';
      case 'relax':
      default:
        return '/caelix/lottie/mode_relax.json';
    }
  }, [soundscape]);

  const getLottieTapPath = useCallback((): string => {
    if (soundscape.lottieTapFile) return soundscape.lottieTapFile;
    switch (soundscape.category) {
      case 'focus':
        return '/caelix/lottie/mode_focus_tap.json';
      case 'sleep':
        return '/caelix/lottie/mode_sleep_tap.json';
      case 'activity':
        return '/caelix/lottie/mode_activity_tap.json';
      case 'relax':
      default:
        return '/caelix/lottie/mode_relax_tap.json';
    }
  }, [soundscape]);

  // Main Background Vector Animation
  useEffect(() => {
    if (!containerRef.current) return;

    let isMounted = true;

    if (animRef.current) {
      animRef.current.destroy();
      animRef.current = null;
    }

    setLoadError(false);

    const lottiePath = getLottiePath();

    fetchLottieAnimationData(lottiePath).then((animationData) => {
      if (!isMounted || !containerRef.current) return;

      if (!animationData) {
        setLoadError(true);
        return;
      }

      try {
        const anim = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: isPlaying,
          animationData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: false,
            hideOnTransparent: true,
          },
        });

        anim.addEventListener('data_failed', () => {
          if (isMounted) setLoadError(true);
        });
        anim.addEventListener('error', () => {
          if (isMounted) setLoadError(true);
        });

        animRef.current = anim;
      } catch (err) {
        console.warn('Caelix Visualizer Lottie init exception:', err);
        if (isMounted) setLoadError(true);
      }
    });

    return () => {
      isMounted = false;
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
    };
  }, [getLottiePath]);

  // Handle Play/Pause
  useEffect(() => {
    if (!animRef.current) return;
    if (isPlaying) {
      animRef.current.play();
    } else {
      animRef.current.pause();
    }
  }, [isPlaying]);

  // Speed adaptation based on biometrics & energy
  useEffect(() => {
    if (!animRef.current) return;
    let targetSpeed = 1.0;

    if (isBatterySaver) {
      targetSpeed = 0.5;
    } else if (soundscape.category === 'activity') {
      const cadence = biometrics?.stepCadence || 120;
      targetSpeed = Math.min(2.0, Math.max(0.7, cadence / 110));
    } else if (soundscape.category === 'sleep') {
      targetSpeed = 0.45;
    } else if (soundscape.category === 'focus') {
      targetSpeed = 0.85;
    } else {
      const energy = circadian?.energyLevel ?? 50;
      targetSpeed = 0.6 + (energy / 100) * 0.6;
    }

    animRef.current.setSpeed(targetSpeed);
  }, [circadian?.energyLevel, biometrics?.stepCadence, soundscape.category, isBatterySaver]);

  // Load Tap Animation
  useEffect(() => {
    if (!tapContainerRef.current) return;

    let isMounted = true;

    if (tapAnimRef.current) {
      tapAnimRef.current.destroy();
      tapAnimRef.current = null;
    }

    const tapPath = getLottieTapPath();

    fetchLottieAnimationData(tapPath).then((tapAnimationData) => {
      if (!isMounted || !tapContainerRef.current) return;

      if (!tapAnimationData) return;

      try {
        const tapAnim = lottie.loadAnimation({
          container: tapContainerRef.current,
          renderer: 'svg',
          loop: false,
          autoplay: false,
          animationData: tapAnimationData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: false,
          },
        });

        tapAnim.addEventListener('complete', () => {
          if (isMounted) setIsTapPlaying(false);
        });

        tapAnimRef.current = tapAnim;
      } catch (e) {
        console.warn('Could not load tap animation:', e);
      }
    });

    return () => {
      isMounted = false;
      if (tapAnimRef.current) {
        tapAnimRef.current.destroy();
        tapAnimRef.current = null;
      }
    };
  }, [getLottieTapPath]);

  // Center tap trigger
  const handleContainerClick = () => {
    if (tapAnimRef.current) {
      setIsTapPlaying(true);
      tapAnimRef.current.goToAndPlay(0, true);
    }
    onCenterClick();
  };

  const getGlowColor = () => {
    if (!isDarkTheme) {
      switch (soundscape.category) {
        case 'focus':
          return 'rgba(217, 119, 6, 0.15)';
        case 'sleep':
          return 'rgba(79, 70, 229, 0.12)';
        case 'activity':
          return 'rgba(220, 38, 38, 0.15)';
        case 'relax':
        default:
          return 'rgba(13, 148, 136, 0.12)';
      }
    }
    switch (soundscape.category) {
      case 'focus':
        return 'rgba(234, 179, 8, 0.25)';
      case 'sleep':
        return 'rgba(129, 140, 248, 0.22)';
      case 'activity':
        return 'rgba(239, 68, 68, 0.25)';
      case 'relax':
      default:
        return 'rgba(100, 116, 139, 0.2)';
    }
  };

  return (
    <div
      id="caelix-vector-visualizer"
      className="relative w-full max-w-[280px] sm:max-w-[340px] md:max-w-[380px] aspect-square flex items-center justify-center cursor-pointer select-none transition-transform duration-700 mx-auto group"
      onClick={handleContainerClick}
      style={{ transform: isPlaying ? 'scale(1)' : 'scale(0.96)' }}
      role="button"
      tabIndex={0}
      aria-label={`${soundscape.name} interactieve visualizer. Klik om af te spelen of te pauzeren.`}
    >
      {/* Dynamic Ambient Aura Glow */}
      <div
        className="absolute inset-4 rounded-full transition-all duration-1000 blur-3xl pointer-events-none"
        style={{
          backgroundColor: getGlowColor(),
          opacity: isPlaying ? 0.8 : 0.2,
          transform: isPlaying ? 'scale(1.15)' : 'scale(0.85)',
        }}
      />

      {/* Subtle Circadian Pulse Orbit Ring */}
      <div
        className={`absolute inset-2 rounded-full border border-current/10 pointer-events-none transition-all duration-1000 ${
          isPlaying ? 'scale-100 opacity-60' : 'scale-90 opacity-20'
        }`}
      />

      {/* Primary Caelix Lottie Vector Stage */}
      <div
        ref={containerRef}
        className="relative z-10 w-full h-full flex items-center justify-center pointer-events-none transition-opacity duration-500"
        style={{
          filter: isDarkTheme
            ? 'none'
            : 'invert(1) hue-rotate(180deg) contrast(1.8) brightness(0.65)',
          opacity: isPlaying ? 1 : 0.75,
        }}
      />

      {/* Interactive Vector Tap Animation Layer */}
      <div
        ref={tapContainerRef}
        className={`absolute inset-0 z-20 flex items-center justify-center pointer-events-none transition-opacity duration-200 ${
          isTapPlaying ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          filter: isDarkTheme
            ? 'none'
            : 'invert(1) hue-rotate(180deg) contrast(1.8) brightness(0.65)',
        }}
      />

      {/* Play/Pause subtle central badge indicator when paused */}
      {!isPlaying && (
        <div className="absolute z-30 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-[11px] font-mono tracking-wider uppercase text-white/80 transition-opacity duration-300 pointer-events-none">
          Klik om te starten
        </div>
      )}
    </div>
  );
}

export const EndelVisualizer = CaelixVisualizer;
export type EndelVisualizerProps = CaelixVisualizerProps;
