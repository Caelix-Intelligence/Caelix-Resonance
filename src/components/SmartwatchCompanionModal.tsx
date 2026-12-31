import React, { useState, useEffect } from 'react';
import {
  Watch,
  Heart,
  Activity,
  Battery,
  Bluetooth,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RefreshCw,
  Zap,
  Info,
  ExternalLink,
} from 'lucide-react';
import {
  PRESET_SMARTWATCH_MODELS,
  smartwatchCompanionService,
} from '../services/smartwatchCompanionService';
import { SmartwatchBrand, SmartwatchDevice } from '../types';

interface SmartwatchCompanionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
}

export const SmartwatchCompanionModal: React.FC<SmartwatchCompanionModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
}) => {
  const [devices, setDevices] = useState<SmartwatchDevice[]>(() => smartwatchCompanionService.getDevices());
  const [selectedBrandGuide, setSelectedBrandGuide] = useState<SmartwatchBrand>('wearos');
  const [isPairingBluetooth, setIsPairingBluetooth] = useState(false);
  const [bleStatusMsg, setBleStatusMsg] = useState<{ text: string; success: boolean } | null>(null);
  const [hapticTestState, setHapticTestState] = useState<string | null>(null);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    const unsub = smartwatchCompanionService.subscribe((devs) => {
      setDevices(devs);
    });
    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleWebBlePair = async () => {
    setIsPairingBluetooth(true);
    setBleStatusMsg({ text: 'Zoeken naar Bluetooth LE Smartwatch / Hartslagsensor in bereik...', success: true });
    const res = await smartwatchCompanionService.requestWebBluetoothPairing();
    setIsPairingBluetooth(false);
    if (res.success) {
      setBleStatusMsg({ text: `Succesvol gekoppeld met: ${res.deviceName}`, success: true });
    } else {
      setBleStatusMsg({ text: res.error || 'Geen BLE apparaat geselecteerd', success: false });
    }
    setTimeout(() => setBleStatusMsg(null), 5000);
  };

  const handleTestHaptics = (pattern: 'calm' | 'focus_pulse' | 'binaural_beat') => {
    const supported = smartwatchCompanionService.triggerWatchHapticFeedback(pattern);
    if (supported) {
      setHapticTestState(`Haptische trilling verzonden naar apparaat (${pattern})`);
    } else {
      setHapticTestState('Vibratie API niet ondersteund in deze browser');
    }
    setTimeout(() => setHapticTestState(null), 2500);
  };

  const activeGuide = PRESET_SMARTWATCH_MODELS.find((p) => p.brand === selectedBrandGuide) || PRESET_SMARTWATCH_MODELS[0];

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
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Watch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Smartwatch Companion Hub</h3>
              <p className="text-xs opacity-60">
                Echte koppeling via Bluetooth LE (Wear OS, Apple Watch, Garmin, Polar)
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
          {/* Proactive notice if in preview iframe */}
          {isInIframe && (
            <div className="p-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-800 dark:text-indigo-200 text-xs text-left flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold text-zinc-950 dark:text-white block">Preview Modus Beveiliging</span>
                <p className="text-[11px] opacity-80 leading-relaxed">
                  Webbrowsers blokkeren Bluetooth binnen een preview-venster. Open de app direct in een eigen browsertabblad om te koppelen met een fysieke BLE-smartwatch of hartslagmeter.
                </p>
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-1 text-xs text-indigo-800 dark:text-indigo-300 hover:text-zinc-950 dark:hover:text-white font-bold underline"
                >
                  <span>Open in Volledig Tabblad voor Bluetooth</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {bleStatusMsg && (
            <div
              className={`p-3 rounded-2xl border text-xs flex items-center gap-2 animate-in fade-in ${
                bleStatusMsg.success
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-300'
              }`}
            >
              {bleStatusMsg.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              )}
              <span>{bleStatusMsg.text}</span>
            </div>
          )}

          {hapticTestState && (
            <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
              <Zap className="w-4 h-4 shrink-0" />
              <span>{hapticTestState}</span>
            </div>
          )}

          {/* Section: Connected Devices */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-zinc-950 dark:text-white uppercase tracking-wider">
                Gekoppelde Smartwatches ({devices.length})
              </h4>
              <button
                onClick={handleWebBlePair}
                disabled={isPairingBluetooth}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 transition shadow"
              >
                <Bluetooth className="w-3.5 h-3.5" />
                <span>{isPairingBluetooth ? 'Zoeken...' : 'Koppel via Bluetooth LE'}</span>
              </button>
            </div>

            {devices.length === 0 ? (
              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 text-center space-y-2">
                <Watch className="w-8 h-8 text-zinc-500 mx-auto" />
                <p className="font-semibold text-zinc-800 dark:text-zinc-300">Geen smartwatch of hartslagsensor verbonden</p>
                <p className="text-[11px] opacity-70 max-w-sm mx-auto leading-relaxed">
                  Tik op <strong>&ldquo;Koppel via Bluetooth LE&rdquo;</strong> om een echte smartwatch of BLE hartslagband (zoals WearOS, Apple Watch, Garmin of Polar) direct te koppelen.
                </p>
              </div>
            ) : (
              devices.map((device) => (
                <div
                  key={device.id}
                  className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-3 hover:border-zinc-400 dark:hover:border-zinc-700 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
                        <Watch className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-sm text-zinc-950 dark:text-white">{device.name}</h5>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            BLE Actief
                          </span>
                        </div>
                        <p className="text-[10px] opacity-60 font-mono mt-0.5">
                          {device.model} &bull; {device.lastSyncTime}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => smartwatchCompanionService.unpairDevice(device.id)}
                      className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg transition"
                      title="Ontkoppel smartwatch"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
                    <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                      <span className="opacity-70 text-[11px]">Hartslag (Live BLE):</span>
                      <span className="font-mono font-bold text-rose-400">
                        {device.heartRateBpm ? `${device.heartRateBpm} BPM` : 'Wachten op meting...'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                      <span className="opacity-70 text-[11px]">Batterij:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {device.batteryLevel !== undefined ? `${device.batteryLevel}%` : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] opacity-70">Haptische trilling testen:</span>
                    <button
                      onClick={() => handleTestHaptics('calm')}
                      className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-[11px] text-zinc-800 dark:text-zinc-300 font-medium transition"
                    >
                      Test Trilling
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Section: Multi-brand Integratie & Koppelinstructies */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
            <h4 className="font-bold text-xs text-zinc-950 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-400" />
              <span>Ondersteunde Smartwatches & Koppelinstructies</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRESET_SMARTWATCH_MODELS.map((p) => {
                const isSelected = selectedBrandGuide === p.brand;
                return (
                  <button
                    key={p.brand}
                    type="button"
                    onClick={() => setSelectedBrandGuide(p.brand)}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-400 text-white font-bold shadow'
                        : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <span className="block text-xs">{p.brandLabel.split('/')[0]}</span>
                    <span className="text-[9px] opacity-70 block truncate">{p.osName}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 space-y-1 text-[11px]">
              <div className="font-semibold text-zinc-900 dark:text-zinc-200">{activeGuide.brandLabel} Integratie:</div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{activeGuide.connectionGuide}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="opacity-50">Caelix Wearable Bridge</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 font-semibold transition"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
