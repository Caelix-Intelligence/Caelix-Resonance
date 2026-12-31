import React, { useState, useRef } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cloud,
  Copy,
  Download,
  FileCheck,
  FileDown,
  FileUp,
  HardDrive,
  HelpCircle,
  Info,
  Key,
  Layers,
  Lock,
  RefreshCw,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  BackupCompatibilityReport,
  CaelixAppBackup,
  CompatibilityDiscrepancy,
  UserProfile,
} from '../types';
import { backupMigrationService } from '../services/backupMigrationService';
import { profileService } from '../services/profileService';
import { appSecurityService } from '../services/appSecurityService';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  onRestoreSuccess?: (newActiveProfile: UserProfile) => void;
  defaultTab?: 'export' | 'import';
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  onRestoreSuccess,
  defaultTab = 'export',
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>(defaultTab);

  // Export States
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Import States
  const [pastedJson, setPastedJson] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [inspectedBackup, setInspectedBackup] = useState<CaelixAppBackup | null>(null);
  const [compatibilityReport, setCompatibilityReport] = useState<BackupCompatibilityReport | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [applySuccessMessage, setApplySuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const currentDevice = backupMigrationService.getCurrentDeviceMetadata();
  const activeProfile = profileService.getActiveProfile();
  const allProfiles = profileService.getProfiles();
  const securityConfig = appSecurityService.getConfig();

  // Export Handlers
  const handleExportDownload = () => {
    const filename = backupMigrationService.exportBackupToFile();
    setExportNotice(`Back-up bestand "${filename}" succesvol gedownload. Sla dit bestand op in je Google Drive, Dropbox, OneDrive of lokale opslag.`);
    setTimeout(() => setExportNotice(null), 7000);
  };

  const handleShareCloud = async () => {
    const res = await backupMigrationService.shareBackupViaCloud();
    if (res.success) {
      if (res.method === 'web_share') {
        setExportNotice('Deel-venster geopend! Kies Google Drive, Dropbox, OneDrive of Bestanden om direct op te slaan.');
      } else {
        setExportNotice('Bestand gedownload naar je toestel. Upload dit bestand nu naar je gewenste cloudmap.');
      }
      setTimeout(() => setExportNotice(null), 8000);
    }
  };

  const handleCopyJson = () => {
    const backup = backupMigrationService.generateBackup();
    navigator.clipboard.writeText(JSON.stringify(backup, null, 2)).then(() => {
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 3000);
    });
  };

  // Import Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      processRawBackup(content);
    };
    reader.readAsText(file);
    // Reset file input so user can pick the same file again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processRawBackup = (content: string) => {
    setValidationError(null);
    setInspectedBackup(null);
    setCompatibilityReport(null);
    setApplySuccessMessage(null);

    const result = backupMigrationService.inspectAndValidateBackup(content);
    if (!result.isValid || !result.backup || !result.report) {
      setValidationError(result.error || 'Onbekend back-up formaat. Controleer of het bestand niet beschadigd is.');
      return;
    }

    setInspectedBackup(result.backup);
    setCompatibilityReport(result.report);
  };

  const handleValidatePasted = () => {
    if (!pastedJson.trim()) {
      setValidationError('Plak eerst de JSON back-up code in het tekstveld.');
      return;
    }
    processRawBackup(pastedJson);
  };

  const handleExecuteRestore = () => {
    if (!inspectedBackup) return;
    setIsApplying(true);

    setTimeout(() => {
      const res = backupMigrationService.applyBackup(inspectedBackup);
      setIsApplying(false);

      if (res.success) {
        setApplySuccessMessage(res.message);
        const newActive = profileService.getActiveProfile();
        if (onRestoreSuccess) {
          onRestoreSuccess(newActive);
        }

        setTimeout(() => {
          onClose();
          // Reload page to smoothly reinitialize all audio synthesizers, locks & theme
          window.location.reload();
        }, 1800);
      } else {
        setValidationError(res.message);
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5">
      <div
        className={`w-full max-w-2xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold tracking-tight">Back-up, Export & Cloud Herstel</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-500/30">
                  Cross-Device & Fallback
                </span>
              </div>
              <p className="text-xs opacity-60">
                Veilig exporteren naar Google Drive / Dropbox of importeren vanaf een ander toestel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800/60 bg-zinc-50 dark:bg-zinc-900/30 flex gap-2">
          <button
            onClick={() => {
              setActiveTab('export');
              setValidationError(null);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
              activeTab === 'export'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : isDarkTheme
                ? 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800/60'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
          >
            <FileDown className="w-4 h-4" />
            <span>1. Back-up Maken & Exporteren</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('import');
              setExportNotice(null);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
              activeTab === 'import'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : isDarkTheme
                ? 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800/60'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
          >
            <FileUp className="w-4 h-4" />
            <span>2. Gegevens Importeren & Herstellen</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* ========================================================= */}
          {/* TAB 1: EXPORT / BACKUP                                    */}
          {/* ========================================================= */}
          {activeTab === 'export' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Export Status Card */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-300">Inbegrepen in deze back-up:</span>
                  <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Compleet & Versleuteld
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex items-center gap-2.5">
                    <User className="w-4 h-4 text-indigo-400 shrink-0" />
                    <div>
                      <p className="font-semibold">{allProfiles.length} Profiel(en)</p>
                      <p className="text-[10px] opacity-60">Actief: {activeProfile.name}</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex items-center gap-2.5">
                    <Key className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <p className="font-semibold">Beveiliging & PIN</p>
                      <p className="text-[10px] opacity-60">
                        {securityConfig.isLockEnabled ? `Vergrendeld (${securityConfig.lockMethod})` : 'Geen pincode'}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex items-center gap-2.5 col-span-2 sm:col-span-1">
                    <Smartphone className="w-4 h-4 text-blue-400 shrink-0" />
                    <div>
                      <p className="font-semibold">Toestel-Profiel</p>
                      <p className="text-[10px] opacity-60">
                        {currentDevice.deviceBrand} ({currentDevice.osName} {currentDevice.osVersion})
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notification Banner */}
              {exportNotice && (
                <div className="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-zinc-950 dark:text-white">Back-up Gereed!</p>
                    <p className="text-[11px] opacity-90">{exportNotice}</p>
                  </div>
                </div>
              )}

              {/* Export Actions */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-300 uppercase tracking-wider block">
                  Exporteer of Deel naar Cloud Opslag
                </label>

                {/* 1. Direct Share to Google Drive / OneDrive / Dropbox */}
                <button
                  type="button"
                  onClick={handleShareCloud}
                  className="w-full p-4 rounded-2xl border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:bg-indigo-900/30 hover:border-indigo-400 transition flex items-center justify-between text-left group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition">
                      <Cloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-zinc-950 dark:text-white flex items-center gap-1.5">
                        Deel naar Google Drive / Dropbox / OneDrive
                        <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        Opent direct het Android/iOS deelvenster om direct op te slaan in je cloud drive
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-0.5 transition" />
                </button>

                {/* 2. Download File */}
                <button
                  type="button"
                  onClick={handleExportDownload}
                  className="w-full p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-200 dark:hover:bg-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-700 transition flex items-center justify-between text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs text-zinc-950 dark:text-white">Downloaden als .caelixbackup bestand</p>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Sla het bestand lokaal op om handmatig te verplaatsen of via e-mail te bewaren
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition" />
                </button>

                {/* 3. Copy JSON Code */}
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="w-full p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-200 dark:hover:bg-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-700 transition flex items-center justify-between text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-blue-400 group-hover:scale-105 transition">
                      <Copy className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs text-zinc-950 dark:text-white">
                        {copiedSuccess ? '✓ Gekopieerd naar Klembord!' : 'Kopieer Back-up Code naar Klembord'}
                      </p>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Handig om direct in een notitie-app of wachtwoordkluis te plakken
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition" />
                </button>
              </div>

              {/* Cloud Help Box */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 text-xs space-y-2">
                <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-300 font-semibold">
                  <HelpCircle className="w-4 h-4 text-indigo-400" />
                  <span>Hoe herstel je dit op een ander apparaat?</span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  1. Sla het bestand op in je <strong>Google Drive</strong> of <strong>Dropbox</strong> map.<br />
                  2. Open Caelix Resonance op je nieuwe toestel (bij installatie of in Instellingen).<br />
                  3. Kies <strong>Gegevens Importeren</strong> &gt; selecteer het bestand uit je Google Drive.<br />
                  4. De ingebouwde <em>Cross-Device Fallback Engine</em> controleert automatisch alle compatibiliteit en stelt je profiel direct in zonder dat je opnieuw een wachtwoord hoeft aan te maken!
                </p>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: IMPORT / RESTORE                                   */}
          {/* ========================================================= */}
          {activeTab === 'import' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Cloud & File Import Options */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-300 uppercase tracking-wider block">
                  Kies je Opslaglocatie voor Importeren
                </label>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".caelixbackup,.json,.txt"
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Option 1: Google Drive */}
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const win = window.open('https://drive.google.com', '_blank');
                      } catch (e) {}
                      fileInputRef.current?.click();
                    }}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between text-left transition group ${
                      isDarkTheme ? 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 hover:border-indigo-500/50' : 'bg-zinc-100 border-zinc-300 hover:bg-zinc-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <Cloud className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Google Drive</p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Importeer direct vanuit Drive map</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition" />
                  </button>

                  {/* Option 2: Dropbox */}
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const win = window.open('https://www.dropbox.com/home', '_blank');
                      } catch (e) {}
                      fileInputRef.current?.click();
                    }}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between text-left transition group ${
                      isDarkTheme ? 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 hover:border-indigo-500/50' : 'bg-zinc-100 border-zinc-300 hover:bg-zinc-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-500 border border-blue-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <Cloud className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Dropbox</p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Koppel aan Dropbox cloudopslag</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition" />
                  </button>

                  {/* Option 3: Microsoft OneDrive */}
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const win = window.open('https://onedrive.live.com', '_blank');
                      } catch (e) {}
                      fileInputRef.current?.click();
                    }}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between text-left transition group ${
                      isDarkTheme ? 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 hover:border-indigo-500/50' : 'bg-zinc-100 border-zinc-300 hover:bg-zinc-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-500 border border-sky-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <Cloud className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Microsoft OneDrive</p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Open je Microsoft Drive kluis</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition" />
                  </button>

                  {/* Option 4: Local Storage / Files */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between text-left transition group ${
                      isDarkTheme ? 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 hover:border-indigo-500/50' : 'bg-zinc-100 border-zinc-300 hover:bg-zinc-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                        <HardDrive className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Lokaal Bestand / Downloads</p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Kies .caelixbackup vanaf toestel</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition" />
                  </button>
                </div>
              </div>

              {/* Validation Error Banner */}
              {validationError && (
                <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-in shake">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-zinc-950 dark:text-white">Back-up kon niet worden gelezen</p>
                    <p className="text-[11px] opacity-90 mt-0.5">{validationError}</p>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* INSPECTION & CROSS-DEVICE COMPATIBILITY REPORT            */}
              {/* ========================================================= */}
              {inspectedBackup && compatibilityReport && (
                <div className="p-4 rounded-2xl border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-950/20 space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-sm text-zinc-950 dark:text-white">Compatibiliteitsanalyse & Voorvertoning</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Geldig Back-up Bestand
                    </span>
                  </div>

                  {/* Device Comparison Box */}
                  <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[10px] text-zinc-600 dark:text-zinc-400 font-mono uppercase">Vorig Toestel (Bron):</p>
                      <p className="font-semibold text-zinc-950 dark:text-white mt-0.5">{compatibilityReport.sourceDeviceSummary}</p>
                      <p className="text-[10px] text-zinc-500">
                        Export: {inspectedBackup.exportedAt ? new Date(inspectedBackup.exportedAt).toLocaleDateString('nl-NL') : 'Onbekend'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-zinc-600 dark:text-zinc-400 font-mono uppercase">Huidig Toestel (Doel):</p>
                      <p className="font-semibold text-emerald-400 mt-0.5">{compatibilityReport.targetDeviceSummary}</p>
                      <p className="text-[10px] text-zinc-500">
                        Sample rate: {currentDevice.sampleRate} Hz DAC
                      </p>
                    </div>
                  </div>

                  {/* Restored Elements Summary */}
                  <div className="space-y-2 text-xs">
                    <p className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-300">Wat wordt hersteld:</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <p className="font-medium text-zinc-950 dark:text-white">{inspectedBackup.profiles.length} Gebruikersprofiel(en)</p>
                          <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                            {inspectedBackup.profiles.map((p) => p.name).join(', ')}
                          </p>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <p className="font-medium text-zinc-950 dark:text-white">Beveiliging & Wachtwoord/PIN</p>
                          <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                            {inspectedBackup.securityConfig?.isLockEnabled
                              ? `Methode: ${inspectedBackup.securityConfig.lockMethod}`
                              : 'Standaard ontgrendeld'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fallback & Discrepancies Alerts */}
                  {compatibilityReport.discrepancies.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Automatische Fallback & Aanpassingen ({compatibilityReport.discrepancies.length})</span>
                      </div>

                      <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                        {compatibilityReport.discrepancies.map((disc, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl border text-xs ${
                              disc.severity === 'warning'
                                ? 'border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
                                : 'border-blue-500/30 bg-blue-50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-200'
                            }`}
                          >
                            <p className="font-semibold text-zinc-950 dark:text-white">{disc.title}</p>
                            <p className="text-[11px] opacity-85 mt-0.5">{disc.description}</p>
                            <p className="text-[10px] font-mono mt-1 opacity-75">
                              ✓ Oplossing: {disc.actionTaken}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Important User Instructions */}
                  {compatibilityReport.instructionsForUser.length > 0 && (
                    <div className="p-3 rounded-xl border border-indigo-500/30 bg-indigo-50 dark:bg-indigo-950/30 text-xs text-indigo-800 dark:text-indigo-200">
                      <p className="font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5 mb-1">
                        <Info className="w-3.5 h-3.5 text-indigo-400" />
                        Advies na het importeren:
                      </p>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px] opacity-90">
                        {compatibilityReport.instructionsForUser.map((inst, i) => (
                          <li key={i}>{inst}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Success Apply Message */}
                  {applySuccessMessage && (
                    <div className="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-zinc-950 dark:text-white">Import Voltooid!</p>
                        <p className="text-[11px]">{applySuccessMessage} Caelix herstart nu automatisch...</p>
                      </div>
                    </div>
                  )}

                  {/* Big CTA to Apply */}
                  {!applySuccessMessage && (
                    <button
                      type="button"
                      onClick={handleExecuteRestore}
                      disabled={isApplying}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 group disabled:opacity-50"
                    >
                      {isApplying ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Gegevens Toepassen & Initialiseren...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-800 dark:text-emerald-300" />
                          <span>Herstel en Pas Gegevens Nu Toe (Herstart Caelix)</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="text-[11px] opacity-60">
            Caelix Versie: {currentDevice.appVersion} • Veilige Lokale Verwerking
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition text-xs font-semibold"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
