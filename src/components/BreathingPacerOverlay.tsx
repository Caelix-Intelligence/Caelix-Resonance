import React, { useEffect, useState } from 'react';
import { Sparkles, Wind } from 'lucide-react';

interface BreathingPacerOverlayProps {
  isActive: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
}

export const BreathingPacerOverlay: React.FC<BreathingPacerOverlayProps> = ({
  isActive,
  onClose,
  isDarkTheme,
}) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [countdown, setCountdown] = useState<number>(4);

  useEffect(() => {
    if (!isActive) return;

    let timer: number;

    const runCycle = () => {
      // Phase 1: Inhale 4 seconds
      setPhase('inhale');
      setCountdown(4);

      let sec = 4;
      const inhaleInterval = window.setInterval(() => {
        sec -= 1;
        if (sec > 0) setCountdown(sec);
        else clearInterval(inhaleInterval);
      }, 1000);

      timer = window.setTimeout(() => {
        // Phase 2: Hold 7 seconds
        setPhase('hold');
        setCountdown(7);
        let holdSec = 7;
        const holdInterval = window.setInterval(() => {
          holdSec -= 1;
          if (holdSec > 0) setCountdown(holdSec);
          else clearInterval(holdInterval);
        }, 1000);

        timer = window.setTimeout(() => {
          // Phase 3: Exhale 8 seconds
          setPhase('exhale');
          setCountdown(8);
          let exhaleSec = 8;
          const exhaleInterval = window.setInterval(() => {
            exhaleSec -= 1;
            if (exhaleSec > 0) setCountdown(exhaleSec);
            else clearInterval(exhaleInterval);
          }, 1000);

          timer = window.setTimeout(() => {
            runCycle();
          }, 8000);
        }, 7000);
      }, 4000);
    };

    runCycle();

    return () => {
      clearTimeout(timer);
    };
  }, [isActive]);

  if (!isActive) return null;

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale':
        return 'Adem rustig in door je neus';
      case 'hold':
        return 'Houd je adem ontspannen vast';
      case 'exhale':
        return 'Adem langzaam uit door je mond';
    }
  };

  const getCircleScale = () => {
    switch (phase) {
      case 'inhale':
        return 'scale-125 duration-[4000ms]';
      case 'hold':
        return 'scale-125 duration-300';
      case 'exhale':
        return 'scale-75 duration-[8000ms]';
    }
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-between p-6 pointer-events-none bg-black/40 backdrop-blur-xs">
      {/* Top Banner */}
      <div className="pointer-events-auto flex items-center justify-between w-full max-w-md px-4 py-2 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/85 text-zinc-950 dark:text-white text-xs shadow-md">
        <div className="flex items-center gap-2">
          <Wind className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          <span className="font-semibold">4-7-8 Pranayama Ademgids</span>
        </div>
        <button
          onClick={onClose}
          className="text-zinc-700 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white px-2 py-0.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-[11px]"
        >
          Sluit Gids
        </button>
      </div>

      {/* Center Animated Breathing Orb */}
      <div className="flex flex-col items-center justify-center my-auto">
        <div
          className={`w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-white/80 flex flex-col items-center justify-center transition-transform ease-in-out ${getCircleScale()} shadow-[0_0_50px_rgba(255,255,255,0.15)]`}
        >
          <span className="text-4xl sm:text-5xl font-mono font-bold text-white tracking-tight">
            {countdown}
          </span>
          <span className="text-xs uppercase font-medium tracking-widest text-zinc-300 mt-1">
            {phase === 'inhale' ? 'Inademen' : phase === 'hold' ? 'Vasthouden' : 'Uitademen'}
          </span>
        </div>

        <p className="mt-8 text-sm font-medium text-white/90 text-center tracking-wide px-4">
          {getPhaseText()}
        </p>
      </div>

      {/* Bottom info */}
      <div className="text-[11px] text-zinc-400 text-center font-mono">
        Activeert de Nervus Vagus en verlaagt je rusthartslag
      </div>
    </div>
  );
};
