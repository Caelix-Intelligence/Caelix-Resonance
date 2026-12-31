import { useState, useEffect } from 'react';

// Returns an energy level from 0.0 to 1.0 based on time of day
// Using simplified 24h sine wave interpolation (Caelix Circadian Rhythm Engine)
export function useCircadian() {
  const [energyLevel, setEnergyLevel] = useState(0.5);
  const [phaseName, setPhaseName] = useState('Dag');

  useEffect(() => {
    const updateCircadian = () => {
      const now = new Date();
      const hours = now.getHours() + (now.getMinutes() / 60);
      
      // Calculate phase
      // 0:00 - 6:00 -> Deep night, rising to morning
      // 6:00 - 14:00 -> Morning to Afternoon peak
      // 14:00 - 18:00 -> Afternoon dip
      // 18:00 - 24:00 -> Evening wind down
      
      let energy = 0.5;
      let phase = 'Dag';
      
      if (hours >= 5 && hours < 10) {
        // Morning rise: 0.3 -> 0.9
        const progress = (hours - 5) / 5;
        energy = 0.3 + (progress * 0.6);
        phase = 'Ochtend Rise';
      } else if (hours >= 10 && hours < 14) {
        // Peak day: 0.9 -> 1.0 -> 0.8
        energy = 0.9 + (Math.sin(((hours - 10)/4) * Math.PI) * 0.1);
        phase = 'Middag Piek';
      } else if (hours >= 14 && hours < 18) {
        // Afternoon dip & recover: 0.8 -> 0.7 -> 0.85
        energy = 0.8 - (Math.sin(((hours - 14)/4) * Math.PI) * 0.15);
        phase = 'Namiddag Dip';
      } else if (hours >= 18 && hours < 22) {
        // Evening wind down: 0.85 -> 0.3
        const progress = (hours - 18) / 4;
        energy = 0.85 - (progress * 0.55);
        phase = 'Avond Rust';
      } else {
        // Night: 0.3 -> 0.1 -> 0.3
        // Shift hours for night math (22 to 5)
        const nightHour = hours >= 22 ? hours - 22 : hours + 2; // 0 to 7 span
        const progress = nightHour / 7;
        energy = 0.3 - (Math.sin(progress * Math.PI) * 0.2);
        phase = 'Diepe Slaap';
      }
      
      setEnergyLevel(Math.max(0.0, Math.min(1.0, energy)));
      setPhaseName(phase);
    };

    updateCircadian();
    const interval = setInterval(updateCircadian, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  return { energyLevel, phaseName };
}
