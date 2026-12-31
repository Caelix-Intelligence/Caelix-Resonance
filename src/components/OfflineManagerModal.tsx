import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  CloudOff,
  Download,
  HardDrive,
  ShieldCheck,
  Trash2,
  Plane,
  Plus,
  Minus,
  Search,
  Filter,
  Sparkles,
  RefreshCw,
  Info,
  ChevronDown,
  ChevronUp,
  Layers,
  Eye,
  EyeOff,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { generativePackService } from '../services/generativePackService';
import { GenerativePack } from '../types';

interface OfflineManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
}

export const OfflineManagerModal: React.FC<OfflineManagerModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
}) => {
  const [offlineForced, setOfflineForced] = useState(() => soundEngine.isAirplaneModeActive());
  const [packs, setPacks] = useState<GenerativePack[]>(() => generativePackService.getPacks());
  const [showCacheInspector, setShowCacheInspector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'installed' | 'cache_only'>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  useEffect(() => {
    const updateLocalPacks = () => {
      setPacks(generativePackService.getPacks());
    };
    const unsubscribe = generativePackService.subscribe(updateLocalPacks);
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 3000);
  };

  const handleToggleAirplaneMode = (enabled: boolean) => {
    setOfflineForced(enabled);
    soundEngine.setAirplaneMode(enabled);
    showNotification(enabled ? '✈️ Vliegtuigmodus Actief — 100% Offline' : '🌐 Netwerkverbinding Hersteld');
  };

  const handleInstallToApp = (id: string, name: string) => {
    generativePackService.installToApp(id);
    showNotification(`➕ '${name}' toegevoegd aan actieve app menu`);
  };

  const handleUninstallFromApp = (id: string, name: string) => {
    generativePackService.uninstallFromApp(id);
    showNotification(`➖ '${name}' verwijderd uit app menu (Blijft bewaard in Cache)`);
  };

  const handleDeleteFromCache = (id: string, name: string) => {
    generativePackService.deleteFromCache(id);
    showNotification(`🗑️ '${name}' gewist uit lokale geheugencache`);
  };

  const handleDownloadToCache = (id: string, name: string) => {
    setDownloadingId(id);
    setTimeout(() => {
      generativePackService.restoreToCache(id);
      setDownloadingId(null);
      showNotification(`📥 '${name}' opnieuw gedownload naar geheugencache`);
    }, 800);
  };

  const handleBulkInstallVisible = () => {
    const targetIds = filteredPacks.filter((p) => p.inCache && !p.installedInApp).map((p) => p.id);
    if (targetIds.length === 0) return;
    generativePackService.bulkInstallToApp(targetIds);
    showNotification(`⚡ ${targetIds.length} pakketten toegevoegd aan actieve app`);
  };

  const handleBulkUninstallVisible = () => {
    const targetIds = filteredPacks.filter((p) => p.installedInApp).map((p) => p.id);
    if (targetIds.length === 0) return;
    generativePackService.bulkUninstallFromApp(targetIds);
    showNotification(`🧹 ${targetIds.length} pakketten verwijderd uit app (Alle ${targetIds.length} blijven in cache)`);
  };

  const handleResetDefaults = () => {
    generativePackService.resetAllToDefault();
    showNotification('🔄 Cache hersteld naar standaardinstellingen');
  };

  // Stats calculation
  const totalPacksInCache = packs.filter((p) => p.inCache).length;
  const installedInAppCount = packs.filter((p) => p.inCache && p.installedInApp).length;
  const cacheOnlyCount = totalPacksInCache - installedInAppCount;
  const totalCacheMB = packs.filter((p) => p.inCache).reduce((acc, p) => acc + p.sizeMB, 0).toFixed(1);
  const installedMB = packs.filter((p) => p.inCache && p.installedInApp).reduce((acc, p) => acc + p.sizeMB, 0).toFixed(1);

  // Filter packs for rendering
  const filteredPacks = packs.filter((pack) => {
    // Search query match
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      pack.name.toLowerCase().includes(q) ||
      pack.subtitle.toLowerCase().includes(q) ||
      pack.description.toLowerCase().includes(q) ||
      pack.tags.some((t) => t.toLowerCase().includes(q));

    // Category match
    const matchesCategory = selectedCategory === 'all' || pack.category === selectedCategory;

    // Status filter match
    let matchesStatus = true;
    if (statusFilter === 'installed') matchesStatus = pack.inCache && pack.installedInApp;
    if (statusFilter === 'cache_only') matchesStatus = pack.inCache && !pack.installedInApp;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [
    { id: 'all', label: 'Alle Categories', count: packs.length },
    { id: 'solfeggio', label: 'Solfeggio (432/528Hz)', count: packs.filter((p) => p.category === 'solfeggio').length },
    { id: 'nature', label: 'Natuur & Biomen', count: packs.filter((p) => p.category === 'nature').length },
    { id: 'binaural', label: 'Binaural Brainwaves', count: packs.filter((p) => p.category === 'binaural').length },
    { id: 'sleep', label: 'Diepe Slaap', count: packs.filter((p) => p.category === 'sleep').length },
    { id: 'focus', label: 'Focus & Work', count: packs.filter((p) => p.category === 'focus').length },
    { id: 'cosmic', label: 'Kosmisch & Drones', count: packs.filter((p) => p.category === 'cosmic').length },
    { id: 'zen', label: 'Zen & Instrumenten', count: packs.filter((p) => p.category === 'zen').length },
    { id: 'noise', label: 'Colored Noise', count: packs.filter((p) => p.category === 'noise').length },
    { id: 'neural', label: 'Neural Stems', count: packs.filter((p) => p.category === 'neural').length },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className={`w-full max-w-2xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between shrink-0 bg-zinc-50 dark:bg-zinc-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-950 dark:text-white shrink-0">
              <CloudOff className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-base">Offline Luistermodus & Geheugen</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  100 Generatieve Packs
                </span>
              </div>
              <p className="text-xs opacity-60">
                100% offline bruikbaar — bewaar in geheugencache & kies wat in de app zichtbaar is
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Notification Banner Toast */}
        {notificationMsg && (
          <div className="bg-emerald-500/20 border-b border-emerald-500/30 px-4 py-2 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in duration-150">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{notificationMsg}</span>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Autonomous Guarantee Banner */}
          <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-xs flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="font-semibold text-emerald-800 dark:text-emerald-300">Offline Garantie & Vliegtuigmodus</h5>
              <p className="opacity-80 mt-0.5 leading-relaxed text-zinc-800 dark:text-zinc-300 text-[11px]">
                Caelix Intelligence gebruikt een interne Web Audio synthese-engine. Alle 100 geluidspakketten zijn royalty-free en direct beschikbaar in de lokale browsercache.
              </p>
            </div>
          </div>

          {/* Vliegtuigmodus Toggle Card */}
          <div
            className={`p-3.5 rounded-2xl border transition ${
              offlineForced ? 'border-amber-500/50 bg-amber-500/10' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    offlineForced ? 'bg-amber-500 text-zinc-950 shadow-sm' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Plane className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h5 className="font-semibold text-xs text-zinc-950 dark:text-white">Vliegtuigmodus / Volledig Offline</h5>
                    {offlineForced && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30">
                        ACTIEF
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] opacity-70">
                    Schakelt netwerk- en radio-overdrachten uit naar lokale 432/528Hz bio-synthese
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={offlineForced}
                onChange={(e) => handleToggleAirplaneMode(e.target.checked)}
                className="w-5 h-5 accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {/* INTERACTIVE CACHE BAR / STORAGE METER */}
          <div
            id="caelix-cache-storage-meter"
            onClick={() => setShowCacheInspector(!showCacheInspector)}
            className="p-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-zinc-100 dark:from-zinc-900/90 via-zinc-100 dark:via-zinc-900/60 to-emerald-50 dark:to-emerald-950/30 cursor-pointer hover:border-emerald-500/60 transition group shadow-md"
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-2 font-semibold text-zinc-100">
                <HardDrive className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span>Geïnstalleerde Soundscape Packs in Cache</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 font-mono">
                  Klik om te beheren
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-zinc-800 dark:text-zinc-300 text-xs">
                  {totalCacheMB} MB in Cache ({totalPacksInCache}/100)
                </span>
                {showCacheInspector ? (
                  <ChevronUp className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-emerald-400 group-hover:translate-y-0.5 transition-transform" />
                )}
              </div>
            </div>

            {/* Visual Storage Meter Progress Bar */}
            <div className="w-full h-3 bg-zinc-200 dark:bg-zinc-800/90 rounded-full overflow-hidden p-0.5 flex gap-0.5 border border-zinc-300 dark:border-zinc-700/50">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${(installedInAppCount / 100) * 100}%` }}
                title={`${installedInAppCount} actief in App (${installedMB} MB)`}
              />
              <div
                className="h-full bg-amber-400/80 rounded-full transition-all duration-500"
                style={{ width: `${(cacheOnlyCount / 100) * 100}%` }}
                title={`${cacheOnlyCount} in Cache bewaard (${(parseFloat(totalCacheMB) - parseFloat(installedMB)).toFixed(1)} MB)`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] mt-2 opacity-80">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  Actief in App ({installedInAppCount})
                </span>
                <span className="flex items-center gap-1 text-amber-900 dark:text-amber-300 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                  In Cache Bewaard ({cacheOnlyCount})
                </span>
              </div>
              <span className="text-zinc-600 dark:text-zinc-400 text-[10px] underline decoration-emerald-500/50">
                {showCacheInspector ? 'Sluit Cache Inspector' : 'Open Cache Inspector & Details ➔'}
              </span>
            </div>
          </div>

          {/* EXPANDABLE CACHE INSPECTOR DRAWER */}
          {showCacheInspector && (
            <div className="p-4 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900/80 space-y-3 animate-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between text-xs border-b border-zinc-200 dark:border-zinc-800 pb-2">
                <h4 className="font-bold flex items-center gap-2 text-emerald-400">
                  <Layers className="w-4 h-4" />
                  Cache Memory Inspector
                </h4>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    onClick={handleResetDefaults}
                    className="px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300 transition flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset Cache</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 text-center">
                  <span className="text-[10px] opacity-60 block">Totale Cache</span>
                  <span className="font-bold font-mono text-emerald-400">{totalCacheMB} MB</span>
                  <span className="text-[9px] opacity-50 block">100/100 Beschikbaar</span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 text-center">
                  <span className="text-[10px] opacity-60 block">Zichtbaar in App</span>
                  <span className="font-bold font-mono text-emerald-800 dark:text-emerald-300">{installedInAppCount} Packs</span>
                  <span className="text-[9px] opacity-50 block">{installedMB} MB</span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 text-center">
                  <span className="text-[10px] opacity-60 block">In Cache Bewaard</span>
                  <span className="font-bold font-mono text-amber-900 dark:text-amber-300">{cacheOnlyCount} Packs</span>
                  <span className="text-[9px] opacity-50 block">Verborgen uit app</span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 text-center">
                  <span className="text-[10px] opacity-60 block">Licentie</span>
                  <span className="font-bold font-mono text-zinc-900 dark:text-zinc-200">Royalty-Free</span>
                  <span className="text-[9px] opacity-50 block">CC0 Open Source</span>
                </div>
              </div>

              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed bg-zinc-50 dark:bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800/60">
                💡 <strong>Systeemregel:</strong> Wanneer je een pakket uit de app verwijdert, wordt het verborgen in het hoofdmenu, maar blijft het <strong>100% veilig in de offline cache</strong>. Je kunt het op elk gewenst moment weer toevoegen met 1-klik!
              </p>
            </div>
          )}

          {/* SEARCH, CATEGORY & STATUS FILTERS */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold uppercase tracking-wider opacity-80 flex items-center gap-1.5 text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generatieve Geluidspakketten (100 Stuks in Cache)</span>
              </label>

              {/* Status Filter Tabs */}
              <div className="flex items-center p-0.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-2.5 py-1 rounded-lg transition font-medium text-[11px] ${
                    statusFilter === 'all'
                      ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  Alle ({totalPacksInCache})
                </button>
                <button
                  onClick={() => setStatusFilter('installed')}
                  className={`px-2.5 py-1 rounded-lg transition font-medium text-[11px] ${
                    statusFilter === 'installed'
                      ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  Actief in App ({installedInAppCount})
                </button>
                <button
                  onClick={() => setStatusFilter('cache_only')}
                  className={`px-2.5 py-1 rounded-lg transition font-medium text-[11px] ${
                    statusFilter === 'cache_only'
                      ? 'bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  In Cache ({cacheOnlyCount})
                </button>
              </div>
            </div>

            {/* Search Input Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Zoek in 100 generatieve pakketten (bijv. 432Hz, Regen, Solfeggio, Delta, Viool...)"
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-950 dark:text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2 text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Horizontal Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-xl whitespace-nowrap transition text-[11px] border shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40 font-semibold'
                      : 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-700 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              ))}
            </div>

            {/* Bulk Action Controls */}
            <div className="p-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-xs flex-wrap">
              <span className="text-[11px] text-zinc-600 dark:text-zinc-400 font-mono">
                Getoond: {filteredPacks.length} pakketten
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBulkInstallVisible}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 transition text-[11px] font-medium flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Selectie Toevoegen aan App</span>
                </button>
                <button
                  onClick={handleBulkUninstallVisible}
                  className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 transition text-[11px] font-medium flex items-center gap-1"
                >
                  <Minus className="w-3 h-3" />
                  <span>Selectie Verwijderen uit App</span>
                </button>
              </div>
            </div>
          </div>

          {/* GENERATIVE SOUND PACKS ITEM LIST */}
          <div className="space-y-2">
            {filteredPacks.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 text-xs text-zinc-600 dark:text-zinc-400 space-y-2">
                <Info className="w-6 h-6 mx-auto text-zinc-500" />
                <p className="font-semibold text-zinc-800 dark:text-zinc-300">Geen geluidspakketten gevonden</p>
                <p className="opacity-70 text-[11px]">
                  Probeer een andere zoekterm of wis het categorie/status filter.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setStatusFilter('all');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-white hover:bg-zinc-300 dark:hover:bg-zinc-700 text-[11px] font-medium mt-2"
                >
                  Filters Herstellen
                </button>
              </div>
            ) : (
              filteredPacks.map((pack) => (
                <div
                  key={pack.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    pack.installedInApp
                      ? 'bg-zinc-100 dark:bg-zinc-900/70 border-emerald-500/30 shadow-sm'
                      : pack.inCache
                      ? 'bg-zinc-50 dark:bg-zinc-900/30 border-zinc-200 dark:border-zinc-800/90'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-900 opacity-60'
                  }`}
                >
                  {/* Left info */}
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-zinc-100">{pack.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        {pack.sizeMB} MB
                      </span>

                      {/* Badges */}
                      {pack.installedInApp && (
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <Eye className="w-3 h-3 text-emerald-400" />
                          Actief in App
                        </span>
                      )}
                      {pack.inCache && !pack.installedInApp && (
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                          <EyeOff className="w-3 h-3 text-amber-400" />
                          In Cache (Niet in App)
                        </span>
                      )}
                      {!pack.inCache && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          Niet in Cache
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] opacity-70 text-zinc-800 dark:text-zinc-300 leading-snug">{pack.description}</p>

                    <div className="flex items-center gap-2 pt-0.5 text-[10px] opacity-60 text-zinc-600 dark:text-zinc-400 flex-wrap">
                      <span>Auteur: {pack.author}</span>
                      <span>•</span>
                      <span>Licentie: {pack.license}</span>
                      <span>•</span>
                      <div className="flex gap-1">
                        {pack.tags.slice(0, 3).map((tag, i) => (
                          <span key={i} className="px-1 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {/* Add to App Button */}
                    {!pack.installedInApp && pack.inCache && (
                      <button
                        onClick={() => handleInstallToApp(pack.id, pack.name)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold transition shadow-sm text-xs"
                        title="Toevoegen aan actieve app geluidscatalogus"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Toevoegen aan App</span>
                      </button>
                    )}

                    {/* Remove from App Button */}
                    {pack.installedInApp && pack.inCache && (
                      <button
                        onClick={() => handleUninstallFromApp(pack.id, pack.name)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800/80 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 font-medium transition text-xs"
                        title="Verwijder uit zichtbare app menu (Blijft veilig in offline geheugencache)"
                      >
                        <Minus className="w-3.5 h-3.5 text-amber-400" />
                        <span>Verwijderen uit App</span>
                      </button>
                    )}

                    {/* Download to Cache Button (if purged) */}
                    {!pack.inCache && (
                      <button
                        onClick={() => handleDownloadToCache(pack.id, pack.name)}
                        disabled={downloadingId === pack.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 transition text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{downloadingId === pack.id ? 'Downloaden...' : 'Download naar Cache'}</span>
                      </button>
                    )}

                    {/* Purge / Delete from Cache permanently button */}
                    {pack.inCache && (
                      <button
                        onClick={() => handleDeleteFromCache(pack.id, pack.name)}
                        className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800/80 text-zinc-500 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition"
                        title="Wissen uit lokale schijf/geheugencache"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs shrink-0 bg-zinc-50 dark:bg-zinc-900/40">
          <span className="text-[11px] opacity-60 text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            100 Generatieve packs direct paraat in de offline browser-cache
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition text-xs"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
