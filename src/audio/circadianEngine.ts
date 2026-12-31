import { CircadianState } from '../types';

export function calculateCircadianState(currentDate: Date = new Date()): CircadianState {
  const hours = currentDate.getHours() + currentDate.getMinutes() / 60 + currentDate.getSeconds() / 3600;

  // Approximate sunrise & sunset for mid-latitudes (e.g. Amsterdam/Central Europe)
  const sunriseHour = 6.75; // ~06:45
  const sunsetHour = 19.5; // ~19:30

  // Calculate 360 degree solar position where noon is 180 deg, midnight is 0 deg
  const solarPosition = (hours / 24) * 360;

  let phaseCode: CircadianState['phaseCode'];
  let currentPhase: string;
  let energyLevel: number;
  let cycleTimeRemainingMin: number;

  if (hours >= 0 && hours < 6.5) {
    // Deep Recharge
    phaseCode = 'sleep';
    currentPhase = 'Diepe Slaap & Celherstel';
    // Energy curve lowest around 3:30 AM
    const distFromLow = Math.abs(hours - 3.5);
    energyLevel = Math.round(15 + distFromLow * 5);
    cycleTimeRemainingMin = Math.round((6.5 - hours) * 60);
  } else if (hours >= 6.5 && hours < 9.5) {
    // Energy Rise
    phaseCode = 'energy_rise';
    currentPhase = 'Natuurlijke Energieopbouw';
    const progress = (hours - 6.5) / 3;
    energyLevel = Math.round(35 + progress * 40); // 35 -> 75%
    cycleTimeRemainingMin = Math.round((9.5 - hours) * 60);
  } else if (hours >= 9.5 && hours < 12.75) {
    // Peak Energy
    phaseCode = 'peak_energy';
    currentPhase = 'Piekmoment Focus & Alertheid';
    energyLevel = Math.round(85 + Math.sin(((hours - 9.5) / 3.25) * Math.PI) * 12); // ~90-97%
    cycleTimeRemainingMin = Math.round((12.75 - hours) * 60);
  } else if (hours >= 12.75 && hours < 15.0) {
    // Post-Lunch Dip
    phaseCode = 'post_lunch_dip';
    currentPhase = 'Post-Lunch Dip (Ideaal voor Power Nap)';
    const dip = Math.sin(((hours - 12.75) / 2.25) * Math.PI);
    energyLevel = Math.round(65 - dip * 25); // drops to ~40%
    cycleTimeRemainingMin = Math.round((15.0 - hours) * 60);
  } else if (hours >= 15.0 && hours < 18.5) {
    // High Productivity
    phaseCode = 'high_productivity';
    currentPhase = 'Tweede Productiviteitsgolf';
    energyLevel = Math.round(75 + Math.sin(((hours - 15.0) / 3.5) * Math.PI) * 15);
    cycleTimeRemainingMin = Math.round((18.5 - hours) * 60);
  } else if (hours >= 18.5 && hours < 22.0) {
    // Wind Down
    phaseCode = 'wind_down';
    currentPhase = 'Afschakeling & Melatonineafgifte';
    const progress = (hours - 18.5) / 3.5;
    energyLevel = Math.round(60 - progress * 35); // 60 -> 25%
    cycleTimeRemainingMin = Math.round((22.0 - hours) * 60);
  } else {
    // Pre-sleep recharge
    phaseCode = 'recharge';
    currentPhase = 'Slaapvoorbereiding & Parasympathische Rust';
    energyLevel = Math.round(20 - ((hours - 22) / 2) * 8);
    cycleTimeRemainingMin = Math.round((24 - hours + 6.5) * 60);
  }

  // 90-minute Ultradian Basic Rest-Activity Cycle (BRAC)
  const totalMinutes = hours * 60;
  const ultradianProgress = (totalMinutes % 90) / 90;
  let ultradianPhase: CircadianState['ultradianPhase'];
  if (ultradianProgress < 0.25) ultradianPhase = 'upward';
  else if (ultradianProgress < 0.5) ultradianPhase = 'peak';
  else if (ultradianProgress < 0.75) ultradianPhase = 'downward';
  else ultradianPhase = 'trough';

  const formatTime = (h: number) => {
    const hh = Math.floor(h);
    const mm = Math.floor((h - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  return {
    currentPhase,
    phaseCode,
    energyLevel: Math.min(100, Math.max(10, energyLevel)),
    solarPosition,
    sunriseTime: formatTime(sunriseHour),
    sunsetTime: formatTime(sunsetHour),
    ultradianPhase,
    cycleTimeRemainingMin,
  };
}
