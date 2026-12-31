import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Key,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Fingerprint,
  ScanFace,
  Watch,
  RotateCcw,
  Check,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  Trash2,
  Sliders,
  Grid3X3,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { appSecurityService, DEFAULT_SECURITY_QUESTIONS_OPTIONS } from '../services/appSecurityService';
import { AppSecurityConfig, LockMethod, SecurityQuestionAnswer } from '../types';

interface SecuritySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  onOpenSmartwatchCompanion?: () => void;
  onOpenXRGlasses?: () => void;
}

export const SecuritySettingsModal: React.FC<SecuritySettingsModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  onOpenSmartwatchCompanion,
  onOpenXRGlasses,
}) => {
  const [config, setConfig] = useState<AppSecurityConfig>(() => appSecurityService.getConfig());

  // Local form editing states
  const [isLockEnabled, setIsLockEnabled] = useState(config.isLockEnabled);
  const [lockMethod, setLockMethod] = useState<LockMethod>(config.lockMethod || 'password');
  const [password, setPassword] = useState(config.password || '');
  const [pinCode, setPinCode] = useState(config.pinCode || '1234');
  const [patternNodes, setPatternNodes] = useState<number[]>(config.patternSequence || [0, 1, 2, 5, 8]);
  const [showPassword, setShowPassword] = useState(config.showPasswordPlaintext);

  // Security questions
  const [q1Question, setQ1Question] = useState(
    config.securityQuestions?.[0]?.question || DEFAULT_SECURITY_QUESTIONS_OPTIONS[0]
  );
  const [q1Answer, setQ1Answer] = useState(config.securityQuestions?.[0]?.answer || '');
  const [q2Question, setQ2Question] = useState(
    config.securityQuestions?.[1]?.question || DEFAULT_SECURITY_QUESTIONS_OPTIONS[1]
  );
  const [q2Answer, setQ2Answer] = useState(config.securityQuestions?.[1]?.answer || '');

  // Biometrics
  const [fingerprintEnabled, setFingerprintEnabled] = useState(config.biometricsEnabled?.fingerprint ?? true);
  const [faceIdEnabled, setFaceIdEnabled] = useState(config.biometricsEnabled?.faceId ?? true);
  const [smartwatchUnlockEnabled, setSmartwatchUnlockEnabled] = useState(
    config.biometricsEnabled?.smartwatchUnlock ?? true
  );

  const [savedSuccessBanner, setSavedSuccessBanner] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Factory reset modal
  const [showFactoryResetModal, setShowFactoryResetModal] = useState(false);
  const [factoryConfirmText, setFactoryConfirmText] = useState('');

  useEffect(() => {
    const unsub = appSecurityService.subscribe((cfg) => {
      setConfig(cfg);
      setIsLockEnabled(cfg.isLockEnabled);
      setLockMethod(cfg.lockMethod);
      setPassword(cfg.password);
      setPinCode(cfg.pinCode);
      setPatternNodes(cfg.patternSequence);
      setShowPassword(cfg.showPasswordPlaintext);
      setQ1Question(cfg.securityQuestions?.[0]?.question || DEFAULT_SECURITY_QUESTIONS_OPTIONS[0]);
      setQ1Answer(cfg.securityQuestions?.[0]?.answer || '');
      setQ2Question(cfg.securityQuestions?.[1]?.question || DEFAULT_SECURITY_QUESTIONS_OPTIONS[1]);
      setQ2Answer(cfg.securityQuestions?.[1]?.answer || '');
      setFingerprintEnabled(cfg.biometricsEnabled?.fingerprint ?? true);
      setFaceIdEnabled(cfg.biometricsEnabled?.faceId ?? true);
      setSmartwatchUnlockEnabled(cfg.biometricsEnabled?.smartwatchUnlock ?? true);
    });
    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePatternDotToggle = (idx: number) => {
    if (patternNodes.includes(idx)) {
      setPatternNodes(patternNodes.filter((n) => n !== idx));
    } else {
      setPatternNodes([...patternNodes, idx]);
    }
  };

  const handleSaveSecuritySettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    // Validation if lock enabled
    if (isLockEnabled) {
      if (lockMethod === 'password' && !password.trim()) {
        setErrorMessage('Voer een wachtwoord in van maximaal 16 karakters.');
        return;
      }
      if (lockMethod === 'pin' && pinCode.length < 4) {
        setErrorMessage('Voer een geldige pincode in van minimaal 4 cijfers.');
        return;
      }
      if (lockMethod === 'pattern' && patternNodes.length < 3) {
        setErrorMessage('Selecteer minimaal 3 punten voor het ontgrendelingspatroon.');
        return;
      }
      if (!q1Answer.trim() || !q2Answer.trim()) {
        setErrorMessage('Vul alsjeblieft beide hulpvragen in voor noodherstel.');
        return;
      }
    }

    const updatedQuestions: [SecurityQuestionAnswer, SecurityQuestionAnswer] = [
      { question: q1Question, answer: q1Answer.trim() },
      { question: q2Question, answer: q2Answer.trim() },
    ];

    appSecurityService.saveConfig({
      isLockEnabled,
      lockMethod,
      password: password.slice(0, 16),
      pinCode,
      patternSequence: patternNodes,
      securityQuestions: updatedQuestions,
      biometricsEnabled: {
        fingerprint: fingerprintEnabled,
        faceId: faceIdEnabled,
        smartwatchUnlock: smartwatchUnlockEnabled,
      },
      showPasswordPlaintext: showPassword,
    });

    setSavedSuccessBanner(true);
    setTimeout(() => {
      setSavedSuccessBanner(false);
    }, 2500);
  };

  const handleExecuteFactoryReset = () => {
    if (factoryConfirmText.trim().toUpperCase() !== 'RESET') {
      setErrorMessage('Typ exact "RESET" om te bevestigen.');
      return;
    }
    appSecurityService.performFactoryReset();
    setShowFactoryResetModal(false);
    window.location.reload();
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
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">App-Beveiliging & Inlog Module</h3>
              <p className="text-xs opacity-60">
                Schermvergrendeling, biometrie, hulpvragen & wachtwoordbeheer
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
          {savedSuccessBanner && (
            <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Beveiligingsinstellingen succesvol opgeslagen en geactiveerd!</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-800 dark:text-rose-300 flex items-center gap-2 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Toggle Startup Lock */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-sm text-zinc-950 dark:text-white flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-indigo-400" />
                <span>Beveiliging bij Opstarten Inschakelen</span>
              </h4>
              <p className="text-xs opacity-60 mt-0.5">
                Vraag om wachtwoord, pincode, patroon of biometrie bij het openen van Caelix Resonance.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isLockEnabled}
                onChange={(e) => setIsLockEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
            </label>
          </div>

          {/* Section 2: Lock Method Selector */}
          {isLockEnabled && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <label className="block text-xs font-semibold mb-1.5 opacity-80">
                  Selecteer Hoofd Schermvergrendeling:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'password' as LockMethod, label: 'Wachtwoord', icon: Key, desc: 'Max 16 tekens' },
                    { id: 'pin' as LockMethod, label: 'Pincode', icon: Smartphone, desc: '4-8 Cijfers' },
                    { id: 'pattern' as LockMethod, label: 'Patroon', icon: Grid3X3, desc: '3x3 Grid' },
                    { id: 'swipe' as LockMethod, label: 'Swipen', icon: Sliders, desc: 'Snelle swipe' },
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = lockMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setLockMethod(m.id)}
                        className={`p-3 rounded-2xl border text-left transition flex flex-col gap-1 ${
                          isSelected
                            ? 'bg-indigo-600 text-white font-bold border-indigo-400 shadow-md'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{m.label}</span>
                        <span className="text-[10px] opacity-70 font-normal">{m.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Password Configuration */}
              {lockMethod === 'password' && (
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-xs text-zinc-800 dark:text-zinc-300">
                      Wachtwoord Instellen (maximaal 16 cijfers, letters of karakters):
                    </label>
                    <span className="text-[11px] opacity-60">{password.length}/16</span>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      maxLength={16}
                      value={password}
                      onChange={(e) => setPassword(e.target.value.slice(0, 16))}
                      placeholder="Typ nieuw wachtwoord"
                      className="w-full px-3 py-2.5 pr-10 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-indigo-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                      title={showPassword ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-[11px] text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      checked={showPassword}
                      onChange={(e) => setShowPassword(e.target.checked)}
                      className="rounded accent-indigo-500"
                    />
                    <span>Wachtwoord standaard zichtbaar maken i.p.v. sterretjes (••••)</span>
                  </label>
                </div>
              )}

              {/* PIN Code Configuration */}
              {lockMethod === 'pin' && (
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                  <label className="block font-semibold text-xs text-zinc-800 dark:text-zinc-300">
                    Pincode Instellen (4 tot 8 numerieke cijfers):
                  </label>
                  <input
                    type="number"
                    maxLength={8}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.slice(0, 8))}
                    placeholder="Bijv. 1234"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs font-mono tracking-widest focus:outline-none focus:border-indigo-400"
                  />
                </div>
              )}

              {/* Pattern Configuration */}
              {lockMethod === 'pattern' && (
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-xs text-zinc-800 dark:text-zinc-300">
                      Patroon Samenstellen (Tik op de punten in volgorde):
                    </label>
                    <button
                      type="button"
                      onClick={() => setPatternNodes([])}
                      className="text-[11px] text-indigo-400 hover:underline"
                    >
                      Wissen
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3 w-44 mx-auto p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    {Array.from({ length: 9 }).map((_, idx) => {
                      const isSelected = patternNodes.includes(idx);
                      const order = patternNodes.indexOf(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePatternDotToggle(idx)}
                          className={`w-10 h-10 rounded-full border text-xs font-mono font-bold flex items-center justify-center transition ${
                            isSelected
                              ? 'bg-indigo-600 border-white text-white shadow'
                              : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-600 hover:border-zinc-400 dark:hover:border-zinc-500'
                          }`}
                        >
                          {isSelected ? order + 1 : '•'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Section 3: Two Security Recovery Questions */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
                  <HelpCircle className="w-4 h-4" />
                  <span className="font-bold text-xs">2 Noodherstel Hulpvragen (Verplicht)</span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                  Als je je wachtwoord vergeet, kun je met deze 2 vragen een nieuw wachtwoord aanmaken zonder dataverlies.
                </p>

                {/* Question 1 */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-semibold text-zinc-800 dark:text-zinc-300">Hulpvraag 1:</label>
                  <select
                    value={q1Question}
                    onChange={(e) => setQ1Question(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none"
                  >
                    {DEFAULT_SECURITY_QUESTIONS_OPTIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={q1Answer}
                    onChange={(e) => setQ1Answer(e.target.value)}
                    placeholder="Antwoord op vraag 1"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Question 2 */}
                <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <label className="block text-[11px] font-semibold text-zinc-800 dark:text-zinc-300">Hulpvraag 2:</label>
                  <select
                    value={q2Question}
                    onChange={(e) => setQ2Question(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none"
                  >
                    {DEFAULT_SECURITY_QUESTIONS_OPTIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={q2Answer}
                    onChange={(e) => setQ2Answer(e.target.value)}
                    placeholder="Antwoord op vraag 2"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              {/* Section 4: Biometrics & Wearable Unlock */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                <h4 className="font-bold text-xs text-zinc-950 dark:text-white flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-emerald-400" />
                  <span>Biometrische & Wearable Snelle Ontgrendeling</span>
                </h4>

                <div className="space-y-2.5">
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Fingerprint className="w-4 h-4 text-emerald-400" />
                      <div>
                        <span className="font-semibold text-zinc-950 dark:text-white">Vingerafdrukherkenning</span>
                        <p className="text-[10px] opacity-60">Touch ID & WebAuthn biometrische sensoren</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={fingerprintEnabled}
                      onChange={(e) => setFingerprintEnabled(e.target.checked)}
                      className="rounded accent-emerald-500 w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <ScanFace className="w-4 h-4 text-indigo-400" />
                      <div>
                        <span className="font-semibold text-zinc-950 dark:text-white">Gezichtsherkenning</span>
                        <p className="text-[10px] opacity-60">Face ID & biometrische camera verificatie</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={faceIdEnabled}
                      onChange={(e) => setFaceIdEnabled(e.target.checked)}
                      className="rounded accent-indigo-500 w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Watch className="w-4 h-4 text-amber-400" />
                      <div>
                        <span className="font-semibold text-zinc-950 dark:text-white">Smartwatch Instant Unlock</span>
                        <p className="text-[10px] opacity-60">
                          Ontgrendel direct wanneer je gekoppelde smartwatch om je pols zit
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={smartwatchUnlockEnabled}
                      onChange={(e) => setSmartwatchUnlockEnabled(e.target.checked)}
                      className="rounded accent-amber-500 w-4 h-4"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Quick links to Wearables & Mindroid Brillen */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {onOpenSmartwatchCompanion && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSmartwatchCompanion();
                }}
                className="p-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 flex items-center justify-center gap-2 transition"
              >
                <Watch className="w-4 h-4 text-indigo-400" />
                <span>Smartwatch Companion Hub</span>
              </button>
            )}

            {onOpenXRGlasses && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenXRGlasses();
                }}
                className="p-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 flex items-center justify-center gap-2 transition"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Mindroid & XR Brillen Hub</span>
              </button>
            )}
          </div>

          {/* Section 5: Dangerous Zone - Factory Reset */}
          <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Wachtwoord Reset & Fabrieksinstellingen</span>
                </h4>
                <p className="text-[11px] text-rose-800 dark:text-rose-200/80 mt-0.5">
                  Wis alle persoonsgegevens, biometrie en profielen om de app terug te zetten naar fabrieksinstellingen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowFactoryResetModal(true);
                  setFactoryConfirmText('');
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0 transition"
              >
                Reset App
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 font-medium transition"
          >
            Sluiten
          </button>
          <button
            type="button"
            onClick={handleSaveSecuritySettings}
            className="px-5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition shadow"
          >
            Instellingen Opslaan
          </button>
        </div>
      </div>

      {/* Factory Reset Prompt Modal */}
      {showFactoryResetModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-rose-500 text-zinc-950 dark:text-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-950 dark:text-white">Volledige Fabrieksreset</h3>
                <p className="text-[11px] text-rose-800 dark:text-rose-300">Wis alle persoonsgegevens & herstel app</p>
              </div>
            </div>

            <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
              Weet je het zeker? Hierdoor worden al je profielen, wachtwoorden, biometrieën, geluidsinstellingen en voorkeuren gewist.
            </p>

            <div className="space-y-1.5 text-xs">
              <label className="block text-zinc-800 dark:text-zinc-300 font-semibold">
                Typ <strong className="text-rose-400">RESET</strong> om te bevestigen:
              </label>
              <input
                type="text"
                value={factoryConfirmText}
                onChange={(e) => setFactoryConfirmText(e.target.value)}
                placeholder="Typ RESET"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs font-mono uppercase focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowFactoryResetModal(false)}
                className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 text-xs"
              >
                Annuleren
              </button>
              <button
                type="button"
                onClick={handleExecuteFactoryReset}
                disabled={factoryConfirmText.trim().toUpperCase() !== 'RESET'}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs"
              >
                Wis Alles & Fabrieksreset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
