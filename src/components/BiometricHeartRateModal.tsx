import React, { useState } from 'react';
import { Heart, Bluetooth, X, RefreshCw, AlertCircle, ExternalLink, Info } from 'lucide-react';
import { bluetoothHeartRateService } from '../services/bluetoothHeartRateService';

interface BiometricHeartRateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onHeartRateUpdate: (hr: number, isLive: boolean) => void;
  currentHR: number;
  isLiveHR: boolean;
  isDarkTheme: boolean;
}

export function BiometricHeartRateModal({ 
  isOpen, onClose, onHeartRateUpdate, currentHR, isLiveHR, isDarkTheme 
}: BiometricHeartRateModalProps) {
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deviceName, setDeviceName] = useState<string | null>(null);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  if (!isOpen) return null;

  const handleConnectBluetooth = async () => {
    setConnecting(true);
    setErrorMsg(null);
    try {
      const name = await bluetoothHeartRateService.connect((hr) => {
        onHeartRateUpdate(hr, true);
      });
      setDeviceName(name);
    } catch (err: any) {
      setErrorMsg(err.message || 'Kon geen verbinding maken via Bluetooth.');
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    bluetoothHeartRateService.disconnect();
    setDeviceName(null);
    onHeartRateUpdate(currentHR, false);
  };

  const isIframeError = Boolean(
    errorMsg && (errorMsg.includes('PERMISSION_POLICY_IFRAME') || errorMsg.toLowerCase().includes('permissions policy'))
  );

  const modalClass = "relative w-full max-w-md rounded-3xl border shadow-2xl p-6 sm:p-8 " + 
    (isDarkTheme ? "bg-zinc-900 border-zinc-800 text-zinc-100" : "bg-white border-zinc-200 text-zinc-900");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className={modalClass}>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Heart className="w-5 h-5 fill-current animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Biometrische Hartslag Sync</h2>
              <p className="text-xs opacity-60">Adaptieve soundscapes op basis van jouw puls</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800/10 transition opacity-70 hover:opacity-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-6 space-y-5 text-center">
          {/* Proactive notice if in preview iframe */}
          {isInIframe && !isLiveHR && (
            <div className="p-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-800 dark:text-indigo-200 text-xs text-left flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold text-zinc-950 dark:text-white block">Preview Modus Beveiliging</span>
                <p className="text-[11px] opacity-80 leading-relaxed">
                  Webbrowsers blokkeren Bluetooth binnen een preview-venster. Open de app in een eigen tabblad om direct met je fysieke hartslagmeter te verbinden.
                </p>
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-1 text-xs text-indigo-800 dark:text-indigo-300 hover:text-zinc-950 dark:hover:text-white font-bold underline"
                >
                  <span>Open Caelix in Volledig Tabblad</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          <div className="p-6 rounded-3xl bg-gradient-to-br from-rose-500/10 via-pink-500/5 to-transparent border border-rose-500/20 relative overflow-hidden">
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono text-rose-500">
              {currentHR} <span className="text-sm font-normal opacity-70">BPM</span>
            </div>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-xs">
              {isLiveHR ? (
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Live verbonden met {deviceName || 'Bluetooth Sensor'}
                </span>
              ) : (
                <span className="text-zinc-600 dark:text-zinc-400">
                  Handmatige basiswaarde (geen sensor verbonden)
                </span>
              )}
            </div>
          </div>

          {/* Manual Baseline Slider when no sensor connected */}
          {!isLiveHR && (
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 text-left space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-800 dark:text-zinc-300">Stel je rusthartslag in:</span>
                <span className="font-mono font-bold text-rose-400">{currentHR} BPM</span>
              </div>
              <input
                type="range"
                min="48"
                max="120"
                value={currentHR}
                onChange={(e) => onHeartRateUpdate(Number(e.target.value), false)}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] opacity-50">
                <span>Diepe rust (50 BPM)</span>
                <span>Gemiddeld (70 BPM)</span>
                <span>Actief (100 BPM)</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {!isLiveHR ? (
              <button
                onClick={handleConnectBluetooth}
                disabled={connecting}
                className="w-full py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-500/25 disabled:opacity-50"
              >
                <Bluetooth className="w-4 h-4" />
                <span>{connecting ? 'Zoeken naar BLE Hartslagsensor...' : 'Koppel Echte BLE Hartslagband / Horloge'}</span>
              </button>
            ) : (
              <button
                onClick={handleDisconnect}
                className="w-full py-3 px-4 rounded-2xl bg-rose-600/20 border border-rose-500/40 text-rose-800 dark:text-rose-300 hover:bg-rose-600/30 font-medium text-sm transition flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Verbreek Bluetooth Verbinding</span>
              </button>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200 text-xs space-y-2 text-left">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-zinc-950 dark:text-amber-300">
                      {isIframeError
                        ? 'Bluetooth geblokkeerd door preview-venster'
                        : 'Bluetooth koppeling mislukt'}
                    </p>
                    <p className="text-[11px] leading-relaxed text-zinc-900 dark:text-amber-200/85">
                      {isIframeError
                        ? 'Webbrowsers staan Web Bluetooth om beveiligingsredenen niet toe binnen een ingesloten iFrame. Open de app direct in een eigen browsertabblad om te verbinden.'
                        : errorMsg}
                    </p>
                  </div>
                </div>

                {isIframeError && (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs transition shadow mt-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in Eigen Tabblad om te Koppelen</span>
                  </a>
                )}
              </div>
            )}

            <p className="text-[11px] opacity-60 leading-relaxed text-left">
              Ondersteunt alle standaard Bluetooth Smart (BLE) hartslagmeters zoals de Polar H10, Garmin HRM, Wahoo TICKR en smartwatches die BLE-hartslag uitzenden.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
