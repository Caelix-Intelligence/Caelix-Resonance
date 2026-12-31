import React, { useEffect, useState, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface VUMeterProps {
  isDarkTheme: boolean;
}

export const VUMeter: React.FC<VUMeterProps> = React.memo(({ isDarkTheme }) => {
  const [levels, setLevels] = useState({ left: 0, right: 0 });
  const reqRef = useRef<number | null>(null);
  const lastLevelsRef = useRef({ left: 0, right: 0 });

  useEffect(() => {
    const tick = () => {
      const data = soundEngine.getVuMeterData();
      // Quantize to integer percentage to prevent micro-jitter React re-render thrashing
      const curL = Math.round(data.left * 100);
      const curR = Math.round(data.right * 100);

      if (curL !== lastLevelsRef.current.left || curR !== lastLevelsRef.current.right) {
        lastLevelsRef.current = { left: curL, right: curR };
        setLevels({ left: data.left, right: data.right });
      }

      reqRef.current = requestAnimationFrame(tick);
    };

    reqRef.current = requestAnimationFrame(tick);
    return () => {
      if (reqRef.current !== null) {
        cancelAnimationFrame(reqRef.current);
        reqRef.current = null;
      }
    };
  }, []);

  const segments = 12;
  const leftPct = levels.left * 100;
  const rightPct = levels.right * 100;

  return (
    <div className="flex items-end gap-1.5 pointer-events-none opacity-85 select-none" title="VU Meter">
      {/* Left Channel */}
      <div className="flex flex-col items-center gap-0.5">
        <div className="flex flex-col-reverse gap-[2px]">
          {Array.from({ length: segments }).map((_, i) => {
            const threshold = (i / segments) * 100;
            const isActive = leftPct >= threshold;
            // Soft anthracite gray colors
            let color = isDarkTheme ? 'bg-zinc-400' : 'bg-zinc-600';
            if (i >= segments * 0.7) color = isDarkTheme ? 'bg-zinc-300' : 'bg-zinc-700';
            if (i >= segments * 0.9) color = isDarkTheme ? 'bg-zinc-100' : 'bg-zinc-900';
            return (
              <div
                key={i}
                className={`w-2 h-[2px] sm:w-2.5 sm:h-[2.5px] rounded-xs transition-all duration-75 ${
                  isActive ? color : (isDarkTheme ? 'bg-zinc-800/50' : 'bg-zinc-200/70')
                }`}
                style={{ opacity: isActive ? 1 : 0.3 }}
              />
            );
          })}
        </div>
        <span className="text-[7px] font-mono tracking-wider text-zinc-400">L</span>
      </div>

      {/* Right Channel */}
      <div className="flex flex-col items-center gap-0.5">
        <div className="flex flex-col-reverse gap-[2px]">
          {Array.from({ length: segments }).map((_, i) => {
            const threshold = (i / segments) * 100;
            const isActive = rightPct >= threshold;
            // Soft anthracite gray colors
            let color = isDarkTheme ? 'bg-zinc-400' : 'bg-zinc-600';
            if (i >= segments * 0.7) color = isDarkTheme ? 'bg-zinc-300' : 'bg-zinc-700';
            if (i >= segments * 0.9) color = isDarkTheme ? 'bg-zinc-100' : 'bg-zinc-900';
            return (
              <div
                key={i}
                className={`w-2 h-[2px] sm:w-2.5 sm:h-[2.5px] rounded-xs transition-all duration-75 ${
                  isActive ? color : (isDarkTheme ? 'bg-zinc-800/50' : 'bg-zinc-200/70')
                }`}
                style={{ opacity: isActive ? 1 : 0.3 }}
              />
            );
          })}
        </div>
        <span className="text-[7px] font-mono tracking-wider text-zinc-400">R</span>
      </div>
    </div>
  );
});

