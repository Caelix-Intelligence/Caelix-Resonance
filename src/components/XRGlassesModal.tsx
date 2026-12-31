import React, { useState, useEffect } from 'react';
import {
  Glasses,
  Zap,
  AlertTriangle,
  Info,
  ExternalLink,
} from 'lucide-react';
import {
  xrGlassesService,
} from '../services/xrGlassesService';
import { XRGlassesDevice } from '../types';

interface XRGlassesModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  currentBinauralHz?: number;
}

export const XRGlassesModal: React.FC<XRGlassesModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  currentBinauralHz = 10,
}) => {
  const [device, setDevice] = useState<XRGlassesDevice>(() => xrGlassesService.getDevice());
  const [isStrobeFlashOn, setIsStrobeFlashOn] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);

  useEffect(() => {
    const unsub = xrGlassesService.subscribe((dev) => {
      setDevice(dev);
    });
    const unsubFlash = xrGlassesService.subscribeStrobeTick((isOn) => {
      setIsStrobeFlashOn(isOn);
    });
    return () => {
      unsub();
      unsubFlash();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleAVEStrobe = () => {
    if (!device.photosensitivityWarningAccepted && !device.aveLightStrobeEnabled) {
      setShowWarningModal(true);
      return;
    }
    xrGlassesService.saveConfig({
      aveLightStrobeEnabled: !device.aveLightStrobeEnabled,
    });
  };

  const handleAcceptWarningAndEnable = () => {
    xrGlassesService.saveConfig({
      photosensitivityWarningAccepted: true,
      aveLightStrobeEnabled: true,
    });
    setShowWarningModal(false);
  };

  const getColorThemeBg = () => {
    if (!isStrobeFlashOn) return 'bg-zinc-950';
    switch (device.colorPalette) {
      case 'red_blue_mindroid':
        return 'bg-gradient-to-r from-red-600 to-blue-600';
      case 'amber_twilight':
        return 'bg-amber-500';
      case 'emerald_focus':
        return 'bg-emerald-500';
      case 'solfeggio_violet':
        return 'bg-purple-600';
      case 'zen_white':
      default:
        return 'bg-white';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className={`w-full max-w-xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Glasses className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Mindroid & AVE Lichtstroboscoop</h3>
              <p className="text-xs opacity-60">
                Audio-Visual Entrainment (AVE) hersengolfstimulatie
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 max-h-[66vh] text-xs">
          {/* Info Card */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-zinc-950 dark:text-white">Audio-Visual Entrainment (AVE)</h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                Beeldscherm / USB-C
              </span>
            </div>
            <p className="text-xs opacity-75 leading-relaxed">
              AVE synchroniseert ritmische visuele lichtflitsen direct met de binaurale geluidsgolven van Caelix. Houd je ogen gesloten en richt je telefoonscherm of USB-C AVE-lichtbril naar je gezicht voor ontspanning of diepe focus.
            </p>
            <div className="pt-1">
              <a
                href="https://www.happy-electronics.eu/products/mindroid-glasses/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                <span>Documentatie Happy Electronics Mindroid AVE</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Audio-Visual Entrainment (AVE) Strobe Engine */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-xs text-zinc-950 dark:text-white">
                  AVE Lichtflitsen Besturing
                </h4>
              </div>
              <button
                type="button"
                onClick={handleToggleAVEStrobe}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                  device.aveLightStrobeEnabled
                    ? 'bg-amber-500 text-zinc-950 shadow'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {device.aveLightStrobeEnabled ? 'AVE Flitsen Uitzetten' : 'AVE Flitsen Starten'}
              </button>
            </div>

            {/* Interactive Live Strobe Simulator */}
            <div className="relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 h-28 flex flex-col items-center justify-center p-3 text-center transition-all duration-75">
              <div className={`absolute inset-0 transition-colors duration-75 ${getColorThemeBg()}`} />
              <div className="relative z-10 p-2.5 rounded-xl bg-zinc-100 dark:bg-black/60 backdrop-blur-sm space-y-1">
                <span className="font-bold text-xs text-zinc-950 dark:text-white">
                  {device.aveLightStrobeEnabled
                    ? `Live Flitstempo: ${device.strobeFrequencyHz} Hz (${
                        device.strobeFrequencyHz >= 30
                          ? 'Gamma Focus'
                          : device.strobeFrequencyHz >= 8
                          ? 'Alpha Ontspanning'
                          : device.strobeFrequencyHz >= 4
                          ? 'Theta Meditatie'
                          : 'Delta Slaap'
                      })`
                    : 'Lichtstroboscoop is gepauzeerd'}
                </span>
                <p className="text-[10px] text-zinc-800 dark:text-zinc-300">
                  {device.syncWithBinauralBeat
                    ? `Gesynchroniseerd met actieve binaurale beat (${currentBinauralHz} Hz)`
                    : 'Handmatig ingestelde flitsfrequentie'}
                </p>
              </div>
            </div>

            {/* Frequency Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-800 dark:text-zinc-300">Lichtflits Frequentie (Hz):</span>
                <span className="font-bold text-emerald-400 font-mono text-xs">
                  {device.strobeFrequencyHz} Hz
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                step="0.5"
                value={device.strobeFrequencyHz}
                onChange={(e) =>
                  xrGlassesService.saveConfig({
                    strobeFrequencyHz: parseFloat(e.target.value),
                    syncWithBinauralBeat: false,
                  })
                }
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] opacity-60">
                <span>Delta (1-4 Hz)</span>
                <span>Theta (4-8 Hz)</span>
                <span>Alpha (8-13 Hz)</span>
                <span>Gamma (30-40 Hz)</span>
              </div>
            </div>

            {/* Brightness Slider */}
            <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-800 dark:text-zinc-300">Licht Helderheid:</span>
                <span className="font-bold text-zinc-950 dark:text-white font-mono text-xs">{device.brightnessPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={device.brightnessPct}
                onChange={(e) =>
                  xrGlassesService.saveConfig({
                    brightnessPct: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Color Mode Selector */}
            <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
              <span className="block font-semibold text-zinc-800 dark:text-zinc-300">AVE Kleurenpalet:</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'red_blue_mindroid', label: 'Rood / Blauw (Mindroid)' },
                  { id: 'amber_twilight', label: 'Warm Amber (Avond)' },
                  { id: 'emerald_focus', label: 'Smaragdgroen (Focus)' },
                  { id: 'solfeggio_violet', label: 'Violet (Harmonisch)' },
                  { id: 'zen_white', label: 'Helder Wit' },
                ].map((palette) => (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() =>
                      xrGlassesService.saveConfig({
                        colorPalette: palette.id as XRGlassesDevice['colorPalette'],
                      })
                    }
                    className={`p-2 rounded-xl border text-xs transition text-left ${
                      device.colorPalette === palette.id
                        ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 opacity-60'
                    }`}
                  >
                    {palette.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="opacity-50">Caelix AVE Mindroid Engine</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 font-semibold transition"
          >
            Sluiten
          </button>
        </div>
      </div>

      {/* Safety Warning Modal for Photosensitivity */}
      {showWarningModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-amber-500/50 text-zinc-950 dark:text-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-950 dark:text-white">Veiligheidswaarschuwing: Stroboscopisch Licht</h3>
                <p className="text-[11px] text-amber-900 dark:text-amber-300">Belangrijke gezondheidsinformatie</p>
              </div>
            </div>

            <p className="text-xs text-zinc-800 dark:text-zinc-300 leading-relaxed">
              Audio-Visual Entrainment (AVE) en Mindroid maken gebruik van ritmisch knipperende lichten (1 - 40 Hz) om hersengolfsynchronisatie te stimuleren.
            </p>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-bold">Niet gebruiken indien:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Je een voorgeschiedenis hebt met epilepsie of toevallen.</li>
                <li>Je overgevoelig bent voor lichtflitsen (fotosensitiviteit).</li>
                <li>Je onder invloed bent van sedativa of alcohol.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowWarningModal(false)}
                className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 text-xs"
              >
                Annuleren
              </button>
              <button
                type="button"
                onClick={handleAcceptWarningAndEnable}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow"
              >
                Ik Begrijp het & Schakel In
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
