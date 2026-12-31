import React, { useState } from 'react';
import {
  Bluetooth,
  CheckCircle2,
  ExternalLink,
  Headphones,
  Info,
  Radio,
  RefreshCw,
  Sliders,
  Sparkles,
  Volume2,
  Zap,
  Globe,
  Leaf,
  Smartphone,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { sonyConnectService } from '../audio/sonyConnectService';
import { soundEngine } from '../audio/soundEngine';
import {
  HEADPHONE_BRANDS,
  HeadphoneBrandId,
  getBrandById,
} from '../data/headphoneBrands';
import { SOUNDSCAPES } from '../data/soundscapes';
import { useTranslation } from '../i18n/LanguageContext';
import { SonySoundConnectConfig, SoundscapeId } from '../types';

interface SonySoundConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SonySoundConnectConfig;
  onUpdateConfig: (newConfig: Partial<SonySoundConnectConfig>) => void;
  onTriggerQuickAccess: (soundscapeId: SoundscapeId) => void;
  isDarkTheme: boolean;
}

export const SonySoundConnectModal: React.FC<SonySoundConnectModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onTriggerQuickAccess,
  isDarkTheme,
}) => {
  const { t } = useTranslation();
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'brands' | 'status' | 'quick_access' | 'auto_play' | 'sound_engine'
  >('status');

  if (!isOpen) return null;

  const currentBrandId: HeadphoneBrandId = config.activeBrand || 'generic';
  const currentBrand = getBrandById(currentBrandId);

  const handleSelectBrand = (brandId: HeadphoneBrandId) => {
    sonyConnectService.selectBrand(brandId);
    onUpdateConfig(sonyConnectService.getConfig());
  };

  const handleSelectModel = (model: string) => {
    sonyConnectService.selectBrand(currentBrandId, model);
    onUpdateConfig(sonyConnectService.getConfig());
  };

  const handleScanBluetooth = async () => {
    setIsScanning(true);
    setScanMessage('Scannen naar Bluetooth audio-apparaten...');
    try {
      const dev = await sonyConnectService.scanBluetoothAudio();
      if (dev) {
        onUpdateConfig(sonyConnectService.getConfig());
        setScanMessage(`Succesvol gekoppeld met ${dev.name} (${dev.brand.name})!`);
      } else {
        setScanMessage('Koppeling geannuleerd of universele modus actief.');
      }
    } catch (e: unknown) {
      setScanMessage((e as Error).message || 'Koppeling niet voltooid.');
    } finally {
      setIsScanning(false);
      setTimeout(() => setScanMessage(null), 4500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6">
      <div
        className={`w-full max-w-2xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-zinc-950 dark:text-white border"
              style={{
                backgroundColor: currentBrand.color + '25',
                borderColor: currentBrand.color + '55',
              }}
            >
              <Headphones className="w-5 h-5" style={{ color: currentBrand.color }} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold tracking-tight">
                  {currentBrand.id === 'generic' ? 'Hoofdtelefoon & ANC Bediening' : `${currentBrand.name} & ANC Bediening`}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Bluetooth & Audio Bridge
                </span>
              </div>
              <p className="text-xs opacity-60">
                Universele Bluetooth audio-integratie voor ruisonderdrukking, Quick Access & ruimtelijke audio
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

        {/* Brand Selector Bar */}
        <div className="border-b border-zinc-200 dark:border-zinc-800/60 px-4 py-2 bg-zinc-50 dark:bg-zinc-900/30 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <span className="text-[11px] font-mono opacity-50 uppercase mr-1">Merken:</span>
            {HEADPHONE_BRANDS.map((brand) => {
              const isSelected = brand.id === currentBrandId;
              return (
                <button
                  key={brand.id}
                  onClick={() => handleSelectBrand(brand.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-sm'
                      : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/40'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: brand.color }}
                  />
                  <span>{brand.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800/60 px-4 sm:px-5 pt-2 gap-2 text-xs overflow-x-auto">
          {[
            { id: 'status', label: `Akoestisch Profiel & ${currentBrand.name}` },
            { id: 'brands', label: 'Alle Fabrikanten (12)' },
            { id: 'quick_access', label: 'Hardware Knoppen & Taps' },
            { id: 'auto_play', label: 'Auto Play Routines' },
            { id: 'sound_engine', label: 'ANC & Spatial Audio' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`pb-2.5 px-2 border-b-2 font-medium whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'border-white text-white dark:border-white font-bold'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[62vh]">
          {/* TAB 1: DEVICE STATUS & ANDROID APP LAUNCHER */}
          {activeTab === 'status' && (
            <div className="space-y-4">
              {/* Connected Device Card */}
              <div
                className={`p-4 rounded-2xl border ${
                  isDarkTheme ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                }`}
              >
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center border"
                      style={{
                        backgroundColor: currentBrand.color + '20',
                        borderColor: currentBrand.color + '50',
                      }}
                    >
                      <Headphones className="w-6 h-6 text-zinc-950 dark:text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm">
                          {config.connectedDevice?.model || currentBrand.defaultModel}
                        </h4>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                          style={{
                            color: currentBrand.color,
                            borderColor: currentBrand.color + '60',
                            backgroundColor: currentBrand.color + '20',
                          }}
                        >
                          {currentBrand.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {config.connectedDevice?.isConnected ? (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Gekoppeld via Web Bluetooth
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400 font-mono">
                            <span className="w-2 h-2 rounded-full bg-zinc-500" />
                            Akoestisch DSP-profiel
                          </span>
                        )}
                        {config.connectedDevice?.batteryLevel !== undefined && (
                          <>
                            <span className="text-[10px] opacity-40">•</span>
                            <span className="text-[11px] font-mono opacity-80">
                              Batterij: {config.connectedDevice.batteryLevel}%
                            </span>
                          </>
                        )}
                        <span className="text-[10px] opacity-40">•</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700">
                          {config.connectedDevice?.codec || currentBrand.defaultCodec}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleScanBluetooth}
                    disabled={isScanning}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition shadow-sm shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                    <span>Scan Bluetooth</span>
                  </button>
                </div>

                {scanMessage && (
                  <div className="mt-3 p-2.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-xs text-zinc-800 dark:text-zinc-300 font-mono border border-zinc-300 dark:border-zinc-700">
                    {scanMessage}
                  </div>
                )}

                {/* Model Quick Switcher */}
                <div className="mt-3.5 pt-3 border-t border-zinc-200 dark:border-zinc-800/80">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Selecteer {currentBrand.name} model:</span>
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {currentBrand.popularModels.length} modellen
                    </span>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {currentBrand.popularModels.map((model) => (
                      <button
                        key={model}
                        onClick={() => handleSelectModel(model)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium transition whitespace-nowrap ${
                          config.connectedDevice?.model === model
                            ? 'bg-zinc-200 text-zinc-950 font-bold'
                            : 'bg-zinc-200 dark:bg-zinc-800/70 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/50'
                        }`}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Official Android Companion App Launcher Box */}
              <div
                className={`p-4 rounded-2xl border ${
                  isDarkTheme ? 'bg-zinc-900/40 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                } space-y-3`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="p-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700">
                      <Smartphone className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-semibold text-xs text-zinc-100">
                          {currentBrand.androidAppName}
                        </h5>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700">
                          {currentBrand.packageName}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-70 mt-0.5 leading-relaxed">
                        Open de officiële Android-beheerapp van {currentBrand.name} voor geavanceerde equalizer, firmware-updates en touchpad-configuratie.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => sonyConnectService.openCompanionApp(currentBrandId)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition shadow"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open App</span>
                    </button>

                    <a
                      href={currentBrand.playStoreUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300 transition"
                      title="Bekijk in Google Play Store"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Feature Highlights of this brand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-zinc-200 dark:border-zinc-800/60">
                  <div className="p-2 rounded-xl bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="font-semibold text-[11px] text-zinc-800 dark:text-zinc-300">
                      {currentBrand.spatialAudioName}
                    </div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                      {currentBrand.spatialAudioDescription}
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="font-semibold text-[11px] text-zinc-800 dark:text-zinc-300">
                      {currentBrand.hardwareControlsName}
                    </div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                      {currentBrand.hardwareControlsDescription}
                    </div>
                  </div>
                </div>
              </div>

              {/* Universal Hardware Gesture / MediaSession Simulator */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                    Hardware Knoppen & Touch Simulator ({currentBrand.name})
                  </span>
                  <span className="text-[10px] opacity-60">Fysieke knoppen & aanrakingen</span>
                </div>
                <p className="text-[11px] opacity-70 mb-3">
                  Test hier hoe Caelix Resonance reageert op knopdrukken of tikken op je {currentBrand.name} oorschelp:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      sonyConnectService.handleQuickAccessTrigger('double_tap', onTriggerQuickAccess);
                    }}
                    className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-center transition"
                  >
                    <span className="block text-xs font-semibold">Dubbeltik (Tap x2)</span>
                    <span className="text-[10px] text-amber-400 capitalize">
                      {config.quickAccess.doubleTapAction}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      sonyConnectService.handleQuickAccessTrigger('triple_tap', onTriggerQuickAccess);
                    }}
                    className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-center transition"
                  >
                    <span className="block text-xs font-semibold">Driemaal tik (Tap x3)</span>
                    <span className="text-[10px] text-emerald-400 capitalize">
                      {config.quickAccess.tripleTapAction}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      sonyConnectService.handleQuickAccessTrigger('wear_sensor', onTriggerQuickAccess);
                    }}
                    className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-center transition"
                  >
                    <span className="block text-xs font-semibold">Draagsensor (Opzetten)</span>
                    <span className="text-[10px] text-blue-400">Auto Play</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ALL 12 POPULAR HEADPHONE MANUFACTURERS */}
          {activeTab === 'brands' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-xs">
                <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-200">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>Compatibel met 's Werelds Meest Populaire Koptelefoon Fabrikanten</span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  Caelix Resonance ondersteunt standaard Android Bluetooth (A2DP, AVRCP, MediaSession) en integreert direct met de officiële Android-apps van alle toonaangevende merken. Kies hieronder jouw merk om te koppelen.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HEADPHONE_BRANDS.map((brand) => {
                  const isSelected = brand.id === currentBrandId;
                  return (
                    <div
                      key={brand.id}
                      onClick={() => handleSelectBrand(brand.id)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-white bg-zinc-100 dark:bg-zinc-900 shadow-md ring-1 ring-white/20'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/30'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: brand.color }}
                            />
                            <h4 className="font-bold text-xs text-zinc-100">{brand.name}</h4>
                          </div>
                          {isSelected ? (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Actief
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-500 font-mono">
                              {brand.defaultCodec.split(' ')[0]}
                            </span>
                          )}
                        </div>

                        <p className="text-[10px] text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                          {brand.tagline}
                        </p>

                        <div className="mt-2 text-[10px] font-mono text-zinc-500 truncate">
                          App: {brand.androidAppName}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            sonyConnectService.openCompanionApp(brand.id);
                          }}
                          className="flex-1 py-1 px-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 text-[11px] font-semibold transition flex items-center justify-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Open App</span>
                        </button>

                        <a
                          href={brand.playStoreUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="py-1 px-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300 text-[11px] font-semibold transition flex items-center justify-center gap-1"
                        >
                          <Globe className="w-3 h-3" />
                          <span>Play Store</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: QUICK ACCESS & HARDWARE TAPS */}
          {activeTab === 'quick_access' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                <div>
                  <h5 className="font-medium text-xs">Hardware Sneltoetsen & Taps Ingeschakeld</h5>
                  <p className="text-[11px] opacity-60">
                    Laat knoppen of touchgebaren van {currentBrand.name} direct soundscapes starten
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.quickAccess.enabled}
                  onChange={(e) =>
                    onUpdateConfig({
                      quickAccess: { ...config.quickAccess, enabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 accent-zinc-900 dark:accent-white cursor-pointer"
                />
              </div>

              {/* Double Tap Selector */}
              <div>
                <label className="text-xs font-medium block mb-1.5">
                  Dubbeltik / 2x Klik Actie (Quick Access 1)
                </label>
                <select
                  value={config.quickAccess.doubleTapAction}
                  onChange={(e) =>
                    onUpdateConfig({
                      quickAccess: {
                        ...config.quickAccess,
                        doubleTapAction: e.target.value as SoundscapeId,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs"
                >
                  {SOUNDSCAPES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.subtitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Triple Tap Selector */}
              <div>
                <label className="text-xs font-medium block mb-1.5">
                  Driemaal Tikken / 3x Klik Actie (Quick Access 2)
                </label>
                <select
                  value={config.quickAccess.tripleTapAction}
                  onChange={(e) =>
                    onUpdateConfig({
                      quickAccess: {
                        ...config.quickAccess,
                        tripleTapAction: e.target.value as SoundscapeId,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs"
                >
                  {SOUNDSCAPES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.subtitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Auto resume option */}
              <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                <span className="text-xs">Hervat altijd de laatst afgespeelde soundscape</span>
                <input
                  type="checkbox"
                  checked={config.quickAccess.autoResumeLast}
                  onChange={(e) =>
                    onUpdateConfig({
                      quickAccess: { ...config.quickAccess, autoResumeLast: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-zinc-900 dark:accent-white cursor-pointer"
                />
              </div>

              {/* Brand Hardware Note */}
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <div className="font-semibold text-zinc-800 dark:text-zinc-300">
                  {currentBrand.name} Besturing: {currentBrand.hardwareControlsName}
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {currentBrand.hardwareControlsDescription}
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: AUTO PLAY SCENE-BASED ROUTINES */}
          {activeTab === 'auto_play' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                <div>
                  <h5 className="font-medium text-xs">Scene-based Listening / Auto Play</h5>
                  <p className="text-[11px] opacity-60">
                    Schakelt automatisch soundscapes in op basis van activiteiten en sensoren
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.autoPlay.enabled}
                  onChange={(e) =>
                    onUpdateConfig({
                      autoPlay: { ...config.autoPlay, enabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 accent-zinc-900 dark:accent-white cursor-pointer"
                />
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <label className="text-xs font-medium block mb-1">Bij opzetten van hoofdtelefoon:</label>
                  <select
                    value={config.autoPlay.onWearingHeadphones}
                    onChange={(e) =>
                      onUpdateConfig({
                        autoPlay: {
                          ...config.autoPlay,
                          onWearingHeadphones: e.target.value as SoundscapeId | 'last_played',
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs"
                  >
                    <option value="last_played">Laatst afgespeelde soundscape</option>
                    <option value="focus">Focus (Diepe concentratie)</option>
                    <option value="relax">Relax (Rust)</option>
                  </select>
                </div>

                <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <label className="text-xs font-medium block mb-1">Bij detectie van wandelen:</label>
                  <select
                    value={config.autoPlay.onWalkingDetected}
                    onChange={(e) =>
                      onUpdateConfig({
                        autoPlay: {
                          ...config.autoPlay,
                          onWalkingDetected: e.target.value as SoundscapeId,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs"
                  >
                    <option value="move">Move (Stappensynchronisatie)</option>
                    <option value="rainy_walk">Rainy Walk (Buitennatuur)</option>
                  </select>
                </div>

                <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <label className="text-xs font-medium block mb-1">Bij forenzen / openbaar vervoer:</label>
                  <select
                    value={config.autoPlay.onCommuteTransit}
                    onChange={(e) =>
                      onUpdateConfig({
                        autoPlay: {
                          ...config.autoPlay,
                          onCommuteTransit: e.target.value as SoundscapeId,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs"
                  >
                    <option value="commute">Commute (Akoestisch schild)</option>
                    <option value="focus">Focus</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ANC & SPATIAL AUDIO ENGINE */}
          {activeTab === 'sound_engine' && (
            <div className="space-y-4">
              {/* Ambient Sound Control Sync */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h5 className="font-medium text-xs">Ruisbeheersing (ANC) & Omgevingsgeluid Koppeling</h5>
                    <p className="text-[11px] opacity-60">
                      Caelix Resonance past automatisch {currentBrand.name} ruisonderdrukking aan per soundscape
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.ambientSoundControl.syncWithSoundscape}
                    onChange={(e) =>
                      onUpdateConfig({
                        ambientSoundControl: {
                          ...config.ambientSoundControl,
                          syncWithSoundscape: e.target.checked,
                        },
                      })
                    }
                    className="w-5 h-5 accent-zinc-900 dark:accent-white cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3">
                  {[
                    { id: 'cancelling', label: currentBrand.noiseCancellingName },
                    { id: 'ambient', label: currentBrand.transparencyName },
                    { id: 'off', label: 'Uitgeschakeld' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() =>
                        onUpdateConfig({
                          ambientSoundControl: {
                            ...config.ambientSoundControl,
                            mode: m.id as 'cancelling' | 'ambient' | 'off',
                          },
                        })
                      }
                      className={`py-2 px-2 rounded-xl text-center border text-[11px] transition ${
                        config.ambientSoundControl.mode === m.id
                          ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 text-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand Spatial Audio Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-indigo-400" />
                    <h5 className="font-semibold text-xs">{currentBrand.spatialAudioName}</h5>
                  </div>
                  <p className="text-[11px] opacity-60 mt-0.5">
                    {currentBrand.spatialAudioDescription}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.audioEnhancements.spatialAudio360}
                  onChange={(e) =>
                    onUpdateConfig({
                      audioEnhancements: {
                        ...config.audioEnhancements,
                        spatialAudio360: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 accent-zinc-900 dark:accent-white cursor-pointer"
                />
              </div>

              {/* DSEE Extreme / Audio Upscaling */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <h5 className="font-semibold text-xs">AI Audio-opschaling & Detailherstel</h5>
                  </div>
                  <p className="text-[11px] opacity-60 mt-0.5">
                    Herstelt hoge frequenties en ruimtelijke akoestiek tot 96kHz psychoakoestisch detail
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.audioEnhancements.dseeExtreme}
                  onChange={(e) =>
                    onUpdateConfig({
                      audioEnhancements: {
                        ...config.audioEnhancements,
                        dseeExtreme: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 accent-zinc-900 dark:accent-white cursor-pointer"
                />
              </div>

              {/* Battery Saver Eco-mode */}
              <div
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition ${
                  config.batterySaver
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500/40'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-emerald-400" />
                    <h5 className="font-semibold text-xs text-emerald-800 dark:text-emerald-300">Batterijbesparing / Battery Saver</h5>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                      0 FPS ECO
                    </span>
                  </div>
                  <p className="text-[11px] opacity-60 mt-0.5">
                    Schakelt 60 FPS visualizer uit & verlaagt achtergrond sensorpolling voor maximale accuduur
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.batterySaver ?? false}
                  onChange={(e) =>
                    onUpdateConfig({
                      batterySaver: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Tuning Scale Selector */}
              <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">Akoestische Grondtoon Stemming</div>
                  <p className="text-[10px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                    Harmoniseert de binaurale dragerfrequenties voor maximale resonantie
                  </p>
                </div>
                <select
                  value={config.audioEnhancements.tuningScale}
                  onChange={(e) =>
                    onUpdateConfig({
                      audioEnhancements: {
                        ...config.audioEnhancements,
                        tuningScale: e.target.value as '432hz' | '440hz' | '528hz',
                      },
                    })
                  }
                  className="px-2.5 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs font-mono"
                >
                  <option value="432hz">432 Hz (Natuurlijke Solfeggio)</option>
                  <option value="440hz">440 Hz (Concert A Standaard)</option>
                  <option value="528hz">528 Hz (Herstel & Transformatie)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-[11px] opacity-70">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            <span>
              Actief profiel: <strong>{currentBrand.name}</strong> • {currentBrand.defaultModel}
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-medium hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
          >
            Klaar
          </button>
        </div>
      </div>
    </div>
  );
};
