import React, { useEffect, useState, useCallback } from 'react';
import {
  AlertCircle,
  Bluetooth,
  Cast,
  Check,
  CheckCircle2,
  Headphones,
  Info,
  Radio,
  RefreshCw,
  Sliders,
  Speaker,
  Volume2,
  Wifi,
  X,
  ExternalLink,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface SmartHomeAudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
}

interface RealAudioOutputDevice {
  id: string;
  name: string;
  isDefault: boolean;
}

export const SmartHomeAudioModal: React.FC<SmartHomeAudioModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
}) => {
  const [audioDevices, setAudioDevices] = useState<RealAudioOutputDevice[]>([]);
  const [activeSinkId, setActiveSinkId] = useState<string>(() => soundEngine.getAudioOutputSink());
  const [isScanning, setIsScanning] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [hasUnlabeledDevices, setHasUnlabeledDevices] = useState(false);
  const [isTestingAudio, setIsTestingAudio] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string | null>(null);
  const [isSinkSupported, setIsSinkSupported] = useState<boolean>(true);
  const [isNativePickerSupported, setIsNativePickerSupported] = useState<boolean>(false);

  // Detect real hardware audio output devices from the browser
  const fetchAudioDevices = useCallback(async () => {
    setIsScanning(true);

    const nowStr = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // Check setSinkId browser support
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const testCtx = AudioCtx ? new AudioCtx() : null;
    const sinkSupported = Boolean(testCtx && typeof (testCtx as any).setSinkId === 'function');
    if (testCtx) {
      testCtx.close().catch(() => {});
    }
    setIsSinkSupported(sinkSupported);

    // Check selectAudioOutput native picker support
    const hasPicker = typeof (navigator.mediaDevices as any)?.selectAudioOutput === 'function';
    setIsNativePickerSupported(hasPicker);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        setAudioDevices([
          {
            id: 'default',
            name: 'Standaard Systeem Audio-uitvoer (Telefoon / Bluetooth)',
            isDefault: true,
          },
        ]);
        setStatusMessage({
          text: `Browser audio-API beperkt. Audio volgt automatisch je systeem-Bluetooth verbinding.`,
          type: 'info',
        });
        setLastRefreshedAt(nowStr);
        setIsScanning(false);
        return;
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const outputDevices = devices.filter((d) => d.kind === 'audiooutput');

      let unlabeledFound = false;
      const parsed: RealAudioOutputDevice[] = [];

      if (outputDevices.length === 0) {
        // Many mobile browsers (Android Chrome, iOS Safari) do not list individual outputs
        // for fingerprinting security reasons. Audio is routed at the OS level.
        parsed.push({
          id: 'default',
          name: 'Systeem Audio-uitvoer (Luidspreker / Verbonden Bluetooth)',
          isDefault: true,
        });
      } else {
        outputDevices.forEach((d, idx) => {
          const isDefault = d.deviceId === 'default' || idx === 0;
          let label = d.label;
          if (!label) {
            unlabeledFound = true;
            label = isDefault ? 'Standaard Audio-uitvoer' : `Audio-uitvoer ${idx + 1}`;
          }

          parsed.push({
            id: d.deviceId || (isDefault ? 'default' : `output_${idx}`),
            name: label,
            isDefault,
          });
        });
      }

      setHasUnlabeledDevices(unlabeledFound);
      setAudioDevices(parsed);

      const current = soundEngine.getAudioOutputSink();
      setActiveSinkId(current || 'default');

      setLastRefreshedAt(nowStr);
      setStatusMessage({
        text: `Lijst vernieuwd om ${nowStr} • ${parsed.length} apparaat${parsed.length === 1 ? '' : 'en'} gevonden`,
        type: 'success',
      });
    } catch (err: any) {
      console.warn('Error enumerating audio devices:', err);
      setStatusMessage({
        text: 'Fout bij het ophalen van audio apparaten.',
        type: 'warning',
      });
    } finally {
      setIsScanning(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchAudioDevices();
    }
  }, [isOpen, fetchAudioDevices]);

  // Listen to hardware connect/disconnect events from OS
  useEffect(() => {
    if (!isOpen || !navigator.mediaDevices?.addEventListener) return;
    const handleDeviceChange = () => {
      fetchAudioDevices();
    };
    navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
    };
  }, [isOpen, fetchAudioDevices]);

  if (!isOpen) return null;

  // Request temporary device permission to reveal hardware names if browser hides them
  const handleUnlockDeviceLabels = async () => {
    setIsScanning(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Immediately release microphone
        stream.getTracks().forEach((track) => track.stop());
        await fetchAudioDevices();
        setStatusMessage({
          text: 'Hardware namen succesvol ontgrendeld!',
          type: 'success',
        });
      }
    } catch (err) {
      setStatusMessage({
        text: 'Toestemming geweigerd. Algemene apparaatnamen blijven zichtbaar.',
        type: 'info',
      });
    } finally {
      setIsScanning(false);
    }
  };

  // Open native Android / Chrome System Audio Output Picker
  const handleOpenSystemAudioPicker = async () => {
    if (typeof (navigator.mediaDevices as any)?.selectAudioOutput === 'function') {
      try {
        const chosen = await (navigator.mediaDevices as any).selectAudioOutput();
        if (chosen && chosen.deviceId) {
          await handleSelectDevice(chosen.deviceId, chosen.label);
          await fetchAudioDevices();
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.warn('selectAudioOutput error:', err);
        }
      }
    }
  };

  // Select device and route audio through soundEngine
  const handleSelectDevice = async (id: string, name?: string) => {
    setActiveSinkId(id);
    const result = await soundEngine.setAudioOutputSink(id);

    // Play test confirmation tone through chosen speaker
    setIsTestingAudio(true);
    await soundEngine.playTestChime();
    setTimeout(() => setIsTestingAudio(false), 500);

    const displayName = name || audioDevices.find((d) => d.id === id)?.name || 'Geselecteerd apparaat';

    if (result.success) {
      setStatusMessage({
        text: `Geluid actief gerouteerd naar: ${displayName}`,
        type: 'success',
      });
    } else {
      // Explain real mobile behavior honestly
      setStatusMessage({
        text: `Geselecteerd: ${displayName}. Op mobiel (Android/iOS) stuurt je telefoon het geluid automatisch naar je verbonden Bluetooth speaker.`,
        type: 'info',
      });
    }
  };

  const handleTestAudio = async () => {
    setIsTestingAudio(true);
    await soundEngine.playTestChime();
    setTimeout(() => setIsTestingAudio(false), 600);
  };

  const activeDevice = audioDevices.find((d) => d.id === activeSinkId) || audioDevices[0];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div
        className={`w-full max-w-xl rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-950 dark:text-white">
              <Speaker className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-base">Smart Home & Bluetooth Audio</h3>
              <p className="text-xs opacity-60">
                Echte hardware-uitvoer en draadloos streamen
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
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Status Alert if any */}
          {statusMessage && (
            <div
              className={`p-3 rounded-2xl border text-xs flex items-center justify-between animate-in fade-in duration-200 ${
                statusMessage.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : statusMessage.type === 'warning'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                  : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-800 dark:text-indigo-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMessage.text}</span>
              </div>
              <button
                onClick={() => setStatusMessage(null)}
                className="text-[10px] opacity-70 hover:opacity-100 p-1 ml-2"
              >
                ✕
              </button>
            </div>
          )}

          {/* Quick Scan Bar */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
            <div className="text-xs space-y-0.5">
              <div className="flex items-center gap-2 font-medium">
                <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Beschikbare Audio-uitvoeren</span>
              </div>
              {lastRefreshedAt && (
                <p className="text-[10px] opacity-60 font-mono">
                  Laatst vernieuwd: {lastRefreshedAt}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={fetchAudioDevices}
              disabled={isScanning}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition font-medium disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Zoeken...' : 'Vernieuw lijst'}</span>
            </button>
          </div>

          {/* Device Label Unlock Prompt (if browser hides labels behind privacy) */}
          {hasUnlabeledDevices && (
            <div className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 space-y-2 text-xs text-amber-950 dark:text-amber-200">
              <div className="flex items-center gap-2 font-semibold text-amber-950 dark:text-amber-300">
                <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Hardware apparaatnamen zichtbaar maken</span>
              </div>
              <p className="text-[11px] leading-relaxed text-zinc-900 dark:text-amber-200/90 font-medium dark:font-normal">
                Browsers tonen specifieke apparaatnamen van aangesloten Bluetooth hoofdtelefoons of luidsprekers pas na eenmalige toestemming. Zonder toestemming gebruikt de browser de algemene systeemnaam.
              </p>
              <button
                type="button"
                onClick={handleUnlockDeviceLabels}
                disabled={isScanning}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs transition flex items-center gap-1.5"
              >
                <span>Toon Exacte Hardware Namen</span>
              </button>
            </div>
          )}

          {/* Hardware Device List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold opacity-70 block uppercase tracking-wider">
                Gedetecteerde Audio-uitvoeren ({audioDevices.length})
              </label>
              <button
                type="button"
                onClick={handleTestAudio}
                disabled={isTestingAudio}
                className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition px-2 py-0.5 rounded-md hover:bg-emerald-500/10"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isTestingAudio ? 'animate-bounce' : ''}`} />
                <span>{isTestingAudio ? 'Speelt testtoon (432Hz)...' : 'Test Geluid'}</span>
              </button>
            </div>

            {audioDevices.map((dev) => {
              const isSelected = activeSinkId === dev.id;
              return (
                <div
                  key={dev.id}
                  onClick={() => handleSelectDevice(dev.id, dev.name)}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900 border-indigo-400 shadow-md ring-2 ring-indigo-500/50'
                      : 'border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/30 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-400'
                          : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      <Speaker className="w-5 h-5 text-indigo-800 dark:text-indigo-300" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-xs truncate text-zinc-950 dark:text-white">{dev.name}</span>
                        {dev.isDefault && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                            Systeem Standaard
                          </span>
                        )}
                        {isSelected && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40 font-bold">
                            Actief
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] opacity-60 font-mono mt-0.5 truncate">
                        {dev.isDefault ? 'Hoofduitvoer van besturingssysteem' : `Apparaat-ID: ${dev.id.slice(0, 16)}...`}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 pl-2">
                    {isSelected ? (
                      <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="text-xs px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition font-medium"
                      >
                        Kies
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Systeem Audio Picker if browser supports selectAudioOutput */}
          {isNativePickerSupported && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleOpenSystemAudioPicker}
                className="w-full p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 hover:bg-zinc-200 dark:hover:bg-zinc-800/60 transition text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-zinc-950 dark:text-white block">Systeem Audio-Kiezer</span>
                    <span className="text-[10px] opacity-60 block">Open Android / Chrome apparaatkeuze venster</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-indigo-400">&rarr;</span>
              </button>
            </div>
          )}

          {/* Eerlijke uitleg over Bluetooth & Google Cast op mobiel */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-200">
              <Bluetooth className="w-4 h-4 text-indigo-400" />
              <span>Hoe werkt audio-doorvoer op je telefoon?</span>
            </div>

            <div className="space-y-2 text-[11px] opacity-80 leading-relaxed">
              <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="font-semibold text-zinc-950 dark:text-white block">1. Bluetooth Box & Hoofdtelefoon:</span>
                <p>
                  Webbrowsers op Android en iOS kunnen niet rechtstreeks een Bluetooth-verbinding forceren. Koppel je speaker of koptelefoon simpelweg via de <strong>Bluetooth-instellingen van je telefoon</strong>. Caelix Resonance speelt het geluid automatisch over je gekoppelde luidspreker.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5">
                  <Cast className="w-3.5 h-3.5 text-amber-400" />
                  <span>2. Google Cast, Chromecast & Google Nest:</span>
                </span>
                <p>
                  Wil je geluid naar een Nest speaker of TV sturen? Tik in de browser rechtsboven op de <strong>drie puntjes (⋮) &rarr; Casten / Streamen</strong> en selecteer je Google Home of Chromecast.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="opacity-70 font-mono truncate max-w-[280px]">
            Actief: {activeDevice?.name || 'Standaard Luidspreker'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
          >
            Klaar
          </button>
        </div>
      </div>
    </div>
  );
};
