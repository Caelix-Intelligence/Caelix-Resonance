import React, { useRef, useState, useEffect } from 'react';
import { motion, useAnimation, PanInfo } from 'motion/react';
import { SoundscapeCategory } from '../types';

interface TunePadProps {
  category: SoundscapeCategory;
  isDarkTheme: boolean;
  onTuneChange: (x: number, y: number) => void;
  onClose: () => void;
}

export const TunePad: React.FC<TunePadProps> = ({
  category,
  isDarkTheme,
  onTuneChange,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 }); // -1 to 1

  const labels = {
    focus: { top: 'Intense', right: 'Structured', bottom: 'Easy', left: 'Fluid' },
    relax: { top: 'Dense', right: 'Bright', bottom: 'Sparse', left: 'Dimmed' },
    sleep: { top: 'Melodies on', right: 'Ocean waves', bottom: 'Melodies off', left: 'White noise' },
    activity: { top: 'Energetic', right: 'Rhythmic', bottom: 'Steady', left: 'Free' },
    nature: { top: 'Wild', right: 'Close', bottom: 'Calm', left: 'Distant' },
    core: { top: 'Intense', right: 'Structured', bottom: 'Easy', left: 'Fluid' },
  }[category] || { top: 'High', right: 'Right', bottom: 'Low', left: 'Left' };

  const handleDrag = (event: any, info: PanInfo) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate normalized -1 to 1 based on center
    const xPos = info.point.x - rect.left;
    const yPos = info.point.y - rect.top;
    
    const w = rect.width;
    const h = rect.height;
    
    let normX = ((xPos / w) * 2) - 1;
    let normY = ((yPos / h) * 2) - 1;
    
    // clamp
    normX = Math.max(-1, Math.min(1, normX));
    normY = Math.max(-1, Math.min(1, normY)); // Note: visual Y is inverted, -1 is top in our math, but visually 0,0 is top-left.
    
    // Invert Y so 1 is Top and -1 is Bottom
    normY = -normY;
    
    setPosition({ x: normX, y: normY });
    onTuneChange(normX, normY);
  };

  const handleDragEnd = () => {
    // Caelix retains the customized coordinate position
  };

  // Convert -1 to 1 into 0 to 100% for the puck visual position
  const visualX = ((position.x + 1) / 2) * 100;
  const visualY = ((-position.y + 1) / 2) * 100;

  return (
    <div className={`absolute inset-0 z-40 flex items-center justify-center bg-zinc-100 dark:bg-black/40 backdrop-blur-sm transition-opacity p-4 animate-in fade-in duration-300`}>
      <div className={`relative w-full max-w-sm aspect-square rounded-3xl border flex flex-col items-center justify-center overflow-hidden shadow-2xl ${
        isDarkTheme ? 'bg-zinc-900/80 border-zinc-700' : 'bg-white/80 border-zinc-200'
      }`}>
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 z-50 w-8 h-8 flex items-center justify-center rounded-full bg-black/20 text-zinc-950 dark:text-white backdrop-blur-md">
           ✕
        </button>

        {/* Labels */}
        <span className="absolute top-4 text-[10px] uppercase font-mono tracking-widest opacity-60 pointer-events-none">{labels.top}</span>
        <span className="absolute bottom-4 text-[10px] uppercase font-mono tracking-widest opacity-60 pointer-events-none">{labels.bottom}</span>
        <span className="absolute left-4 -rotate-90 text-[10px] uppercase font-mono tracking-widest opacity-60 pointer-events-none transform -translate-x-3">{labels.left}</span>
        <span className="absolute right-4 rotate-90 text-[10px] uppercase font-mono tracking-widest opacity-60 pointer-events-none transform translate-x-3">{labels.right}</span>

        {/* The Grid / Crosshair */}
        <div className="absolute inset-8 border border-zinc-500/20 rounded-full pointer-events-none" />
        <div className="absolute w-px h-full bg-zinc-500/10 pointer-events-none" />
        <div className="absolute h-px w-full bg-zinc-500/10 pointer-events-none" />

        {/* Drag Area */}
        <div 
          ref={containerRef}
          className="absolute inset-8 z-10"
        >
           <motion.div
              drag
              dragConstraints={containerRef}
              dragElastic={0}
              dragMomentum={false}
              onDrag={handleDrag}
              onDragEnd={handleDragEnd}
              animate={{ x: `calc(${visualX}% - 50%)`, y: `calc(${visualY}% - 50%)` }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{ left: 0, top: 0, position: 'absolute' }}
              className={`w-12 h-12 -ml-6 -mt-6 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center shadow-lg border-2 ${
                isDarkTheme ? 'bg-white border-zinc-200' : 'bg-zinc-900 border-zinc-700'
              }`}
           >
              <div className={`w-3 h-3 rounded-full ${isDarkTheme ? 'bg-zinc-900' : 'bg-white'}`} />
           </motion.div>
        </div>

      </div>
    </div>
  );
};
