import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Unlock,
  Key,
  Shield,
  ShieldAlert,
  Fingerprint,
  ScanFace,
  Watch,
  Eye,
  EyeOff,
  RotateCcw,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Grid3X3,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { appSecurityService, DEFAULT_SECURITY_QUESTIONS_OPTIONS } from '../services/appSecurityService';
import { smartwatchCompanionService } from '../services/smartwatchCompanionService';
import { AppSecurityConfig, LockMethod } from '../types';

interface AppLockScreenOverlayProps {
  isOpen?: boolean;
  onUnlockSuccess: () => void;
  isDarkTheme?: boolean;
  onFactoryReset?: () => void;
}

export const AppLockScreenOverlay: React.FC<AppLockScreenOverlayProps> = ({
  isOpen = true,
  onUnlockSuccess,
  isDarkTheme = true,
  onFactoryReset,
}) => {
  const [config, setConfig] = useState<AppSecurityConfig>(() => appSecurityService.getConfig());
  const [activeMethod, setActiveMethod] = useState<LockMethod>(config.lockMethod || 'password');
  
  // Inputs
  const [passwordInput, setPasswordInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [patternInput, setPatternInput] = useState<number[]>([]);
  const [isDrawingPattern, setIsDrawingPattern] = useState(false);
  
  // States & Feedback
  const [showPassword, setShowPassword] = useState(config.showPasswordPlaintext);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [biometricScanType, setBiometricScanType] = useState<'fingerprint' | 'faceId' | null>(null);
  
  // Recovery & Reset Modals
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [recoveryAnswers, setRecoveryAnswers] = useState<[string, string]>(['', '']);
  const [recoveryStep, setRecoveryStep] = useState<'questions' | 'new_password'>('questions');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  
  // Factory Reset Alert Modal
  const [showFactoryResetModal, setShowFactoryResetModal] = useState(false);
  const [factoryResetConfirmText, setFactoryResetConfirmText] = useState('');

  // Smartwatch check
  const [smartUnlockInfo, setSmartUnlockInfo] = useState(() => smartwatchCompanionService.isSmartUnlockAvailable());

  useEffect(() => {
    const unsub = appSecurityService.subscribe((cfg) => {
      setConfig(cfg);
      setActiveMethod(cfg.lockMethod);
    });
    const unsubWatch = smartwatchCompanionService.subscribe(() => {
      setSmartUnlockInfo(smartwatchCompanionService.isSmartUnlockAvailable());
    });
    return () => {
      unsub();
      unsubWatch();
    };
  }, []);

  const handlePasswordSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!passwordInput.trim()) {
      setErrorMessage('Voer je wachtwoord in.');
      return;
    }
    const ok = appSecurityService.verifyPassword(passwordInput);
    if (ok) {
      triggerSuccess('Toegang verleend!');
    } else {
      triggerError('Onjuist wachtwoord. Probeer opnieuw.');
      setPasswordInput('');
    }
  };

  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= 8) return;
    const newPin = pinInput + digit;
    setPinInput(newPin);
    setErrorMessage(null);

    // If matches configured pin length or target
    if (newPin.length === (config.pinCode?.length || 4)) {
      setTimeout(() => {
        const ok = appSecurityService.verifyPin(newPin);
        if (ok) {
          triggerSuccess('Pincode correct!');
        } else {
          triggerError('Onjuiste pincode.');
          setPinInput('');
        }
      }, 150);
    }
  };

  const handlePinBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setErrorMessage(null);
  };

  const handlePatternDotClick = (index: number) => {
    if (!patternInput.includes(index)) {
      const updated = [...patternInput, index];
      setPatternInput(updated);
      setErrorMessage(null);

      // If user reached minimum pattern length (e.g. 4 nodes or matches configured)
      if (updated.length >= (config.patternSequence?.length || 4)) {
        setTimeout(() => {
          const ok = appSecurityService.verifyPattern(updated);
          if (ok) {
            triggerSuccess('Patroon correct!');
          } else {
            triggerError('Onjuist patroon.');
            setPatternInput([]);
          }
        }, 200);
      }
    }
  };

  const handleSwipeUnlock = () => {
    appSecurityService.verifySwipeUnlock();
    triggerSuccess('Ontgrendeld via swipe');
  };

  const handleBiometrics = async (type: 'fingerprint' | 'faceId') => {
    setIsBiometricScanning(true);
    setBiometricScanType(type);
    setErrorMessage(null);

    const res = await appSecurityService.verifyBiometrics(type);
    setIsBiometricScanning(false);
    setBiometricScanType(null);

    if (res.success) {
      triggerSuccess(res.message);
    } else {
      triggerError(res.message);
    }
  };

  const handleSmartwatchUnlock = () => {
    if (smartUnlockInfo.available && smartUnlockInfo.watchName) {
      const ok = appSecurityService.verifySmartwatchUnlock(smartUnlockInfo.watchName);
      if (ok) {
        smartwatchCompanionService.triggerWatchHapticFeedback('calm');
        triggerSuccess(`Ontgrendeld via ${smartUnlockInfo.watchName}`);
      }
    }
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setErrorMessage(null);
    setTimeout(() => {
      onUnlockSuccess();
    }, 450);
  };

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => {
      setErrorMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // Recovery: Submit answers
  const handleVerifyQuestions = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = appSecurityService.verifySecurityQuestions(recoveryAnswers);
    if (ok) {
      setRecoveryStep('new_password');
      setErrorMessage(null);
    } else {
      setErrorMessage('Een of meerdere antwoorden komen niet overeen.');
    }
  };

  // Recovery: Save new password
  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeMethod === 'password' && !newPasswordInput.trim()) {
      setErrorMessage('Voer een nieuw wachtwoord in (max 16 karakters).');
      return;
    }
    if (activeMethod === 'pin' && newPinInput.length < 4) {
      setErrorMessage('Pincode moet minimaal 4 cijfers bevatten.');
      return;
    }

    appSecurityService.resetCredentialsViaQuestions({
      password: newPasswordInput.slice(0, 16),
      pinCode: newPinInput || '1234',
    });

    setShowForgotModal(false);
    setRecoveryStep('questions');
    triggerSuccess('Wachtwoord succesvol gewijzigd en ontgrendeld!');
  };

  // Factory Reset Execution
  const handleExecuteFactoryReset = () => {
    if (factoryResetConfirmText.trim().toUpperCase() !== 'RESET') {
      setErrorMessage('Typ exact "RESET" om te bevestigen.');
      return;
    }
    appSecurityService.performFactoryReset();
    setShowFactoryResetModal(false);
    if (onFactoryReset) {
      onFactoryReset();
    } else {
      window.location.reload();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="caelix-app-lock-screen"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-zinc-50 dark:bg-zinc-950/95 backdrop-blur-2xl text-zinc-950 dark:text-white p-4 sm:p-8 select-none animate-in fade-in duration-200"
    >
      {/* Background Subtle Gradient Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />
      </div>

      {/* Top Bar: Brand & Security Badge */}
      <header className="relative z-10 w-full max-w-md flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold flex items-center justify-center text-xs shadow-lg">
            CR
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-zinc-950 dark:text-white flex items-center gap-1.5">
              <span>Caelix Resonance</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-mono border border-emerald-500/30">
                AES-256 Lock
              </span>
            </h1>
            <p className="text-[10px] text-zinc-600 dark:text-zinc-400">Beveiligde toegang & persoonsgegevens</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {smartUnlockInfo.available && (
            <button
              onClick={handleSmartwatchUnlock}
              title={`Ontgrendel direct met ${smartUnlockInfo.watchName}`}
              className="px-2.5 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-800 dark:text-indigo-300 text-[11px] flex items-center gap-1 transition"
            >
              <Watch className="w-3.5 h-3.5 animate-pulse" />
              <span className="hidden sm:inline">Watch Unlock</span>
            </button>
          )}
        </div>
      </header>

      {/* Center Stage: Unlock Pad */}
      <main className="relative z-10 w-full max-w-sm flex flex-col items-center my-auto space-y-6">
        {/* Status Icon */}
        <div className="relative flex items-center justify-center">
          <motion.div
            animate={{
              scale: isBiometricScanning ? [1, 1.15, 1] : 1,
              borderColor: errorMessage ? '#f43f5e' : successMessage ? '#10b981' : '#3f3f46',
            }}
            transition={{ repeat: isBiometricScanning ? Infinity : 0, duration: 1.2 }}
            className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-900/80 border-2 border-zinc-300 dark:border-zinc-700 flex items-center justify-center shadow-xl text-zinc-950 dark:text-white"
          >
            {isBiometricScanning ? (
              biometricScanType === 'faceId' ? (
                <ScanFace className="w-8 h-8 text-indigo-400 animate-spin" />
              ) : (
                <Fingerprint className="w-8 h-8 text-emerald-400 animate-pulse" />
              )
            ) : successMessage ? (
              <Unlock className="w-8 h-8 text-emerald-400" />
            ) : (
              <Lock className="w-8 h-8 text-zinc-800 dark:text-zinc-300" />
            )}
          </motion.div>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
            {successMessage || 'Voer Beveiligingscode In'}
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {activeMethod === 'password' && 'Wachtwoord (maximaal 16 karakters)'}
            {activeMethod === 'pin' && 'Voer je 4 tot 8-cijferige pincode in'}
            {activeMethod === 'pattern' && 'Teken het ontgrendelingspatroon'}
            {activeMethod === 'swipe' && 'Veeg over de balk om Caelix te ontgrendelen'}
          </p>
        </div>

        {/* Feedback Messages */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="p-2 px-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-2 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. PASSWORD FORM */}
        {activeMethod === 'password' && (
          <form onSubmit={handlePasswordSubmit} className="w-full space-y-3">
            <div className="relative w-full">
              <input
                type={showPassword ? 'text' : 'password'}
                maxLength={16}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value.slice(0, 16));
                  setErrorMessage(null);
                }}
                placeholder="Wachtwoord (max. 16 tekens)"
                autoFocus
                className="w-full px-4 py-3.5 pr-11 rounded-2xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white placeholder-zinc-500 text-center text-sm font-medium tracking-wide focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400/50 shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition p-1"
                title={showPassword ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400 px-1">
              <span>{passwordInput.length}/16 tekens</span>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-indigo-800 dark:text-indigo-300 hover:underline"
              >
                {showPassword ? 'Toon als sterretjes' : 'Toon wachtwoord'}
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition shadow-lg flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Ontgrendel Caelix</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* 2. PINCODE PAD */}
        {activeMethod === 'pin' && (
          <div className="w-full space-y-4">
            {/* PIN Bubbles Indicator */}
            <div className="flex items-center justify-center gap-3 py-1">
              {Array.from({ length: config.pinCode?.length || 4 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    pinInput.length > i
                      ? 'bg-white border-white scale-110 shadow-sm shadow-white/50'
                      : 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900'
                  }`}
                />
              ))}
            </div>

            {/* Numeric Keypad Grid */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  onClick={() => handlePinDigit(digit)}
                  className="w-16 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-lg font-bold transition active:scale-95 flex items-center justify-center shadow"
                >
                  {digit}
                </button>
              ))}
              <div className="w-16 h-14 flex items-center justify-center" />
              <button
                onClick={() => handlePinDigit('0')}
                className="w-16 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-lg font-bold transition active:scale-95 flex items-center justify-center shadow"
              >
                0
              </button>
              <button
                onClick={handlePinBackspace}
                className="w-16 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition active:scale-95 flex items-center justify-center"
              >
                Wis
              </button>
            </div>
          </div>
        )}

        {/* 3. PATTERN LOCK GRID (3x3) */}
        {activeMethod === 'pattern' && (
          <div className="w-full space-y-4 flex flex-col items-center">
            <div className="grid grid-cols-3 gap-5 p-4 rounded-3xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
              {Array.from({ length: 9 }).map((_, idx) => {
                const isSelected = patternInput.includes(idx);
                const orderIndex = patternInput.indexOf(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePatternDotClick(idx)}
                    className={`w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center text-xs font-mono font-bold ${
                      isSelected
                        ? 'bg-indigo-600 border-white text-white shadow-lg shadow-indigo-500/50 scale-105'
                        : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 text-zinc-600 hover:border-zinc-400 dark:hover:border-zinc-500'
                    }`}
                  >
                    {isSelected ? orderIndex + 1 : '•'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPatternInput([])}
                className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 text-xs hover:text-zinc-950 dark:hover:text-white transition"
              >
                Opnieuw tekenen
              </button>
            </div>
          </div>
        )}

        {/* 4. SWIPE TO UNLOCK */}
        {activeMethod === 'swipe' && (
          <div className="w-full space-y-3">
            <button
              type="button"
              onClick={handleSwipeUnlock}
              className="group relative w-full py-4 rounded-2xl bg-gradient-to-r from-zinc-100 dark:from-zinc-900 via-indigo-50 dark:via-indigo-950 to-zinc-100 dark:to-zinc-900 border border-indigo-500/40 hover:border-indigo-400 text-zinc-950 dark:text-white font-bold text-xs tracking-wider uppercase transition shadow-xl overflow-hidden flex items-center justify-center gap-2"
            >
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
              <ArrowRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform" />
              <span>Tik of Veeg om te Ontgrendelen</span>
            </button>
          </div>
        )}

        {/* Biometrics & Alternative Fast-Unlocks */}
        <div className="w-full pt-2 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-center gap-2">
          {config.biometricsEnabled?.fingerprint && (
            <button
              type="button"
              onClick={() => handleBiometrics('fingerprint')}
              disabled={isBiometricScanning}
              className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition flex items-center gap-2 text-xs"
              title="Ontgrendel met vingerafdruk"
            >
              <Fingerprint className="w-4 h-4 text-emerald-400" />
              <span>Vingerafdruk</span>
            </button>
          )}

          {config.biometricsEnabled?.faceId && (
            <button
              type="button"
              onClick={() => handleBiometrics('faceId')}
              disabled={isBiometricScanning}
              className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition flex items-center gap-2 text-xs"
              title="Ontgrendel met gezichtsherkenning"
            >
              <ScanFace className="w-4 h-4 text-indigo-400" />
              <span>Gezichtsscan</span>
            </button>
          )}
        </div>

        {/* Switch Lock Method Selector */}
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
          <span>Methode:</span>
          {(['password', 'pin', 'pattern', 'swipe'] as LockMethod[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setActiveMethod(m);
                setErrorMessage(null);
              }}
              className={`px-2 py-0.5 rounded-lg border capitalize transition ${
                activeMethod === m
                  ? 'bg-zinc-200 dark:bg-zinc-800 border-zinc-600 text-zinc-950 dark:text-white font-bold'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              {m === 'password' && 'Wachtwoord'}
              {m === 'pin' && 'PIN'}
              {m === 'pattern' && 'Patroon'}
              {m === 'swipe' && 'Swipe'}
            </button>
          ))}
        </div>
      </main>

      {/* Footer: Recovery & Factory Reset Options */}
      <footer className="relative z-10 w-full max-w-md flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800/80 text-xs">
        <button
          type="button"
          onClick={() => {
            setShowForgotModal(true);
            setRecoveryStep('questions');
            setRecoveryAnswers(['', '']);
          }}
          className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition flex items-center gap-1.5"
        >
          <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
          <span>Wachtwoord vergeten?</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowFactoryResetModal(true);
            setFactoryResetConfirmText('');
          }}
          className="text-rose-400 hover:text-rose-300 transition flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Fabrieksreset</span>
        </button>
      </footer>

      {/* --- MODAL 1: FORGOT PASSWORD (2 SECURITY QUESTIONS RECOVERY) --- */}
      {showForgotModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white p-5 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-500/40 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Wachtwoord Herstel</h3>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Beantwoord je 2 ingestelde beveiligingsvragen</p>
                </div>
              </div>
              <button
                onClick={() => setShowForgotModal(false)}
                className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {recoveryStep === 'questions' ? (
              <form onSubmit={handleVerifyQuestions} className="space-y-3 text-xs">
                <div>
                  <label className="block text-zinc-800 dark:text-zinc-300 font-semibold mb-1">
                    Vraag 1: {config.securityQuestions?.[0]?.question || DEFAULT_SECURITY_QUESTIONS_OPTIONS[0]}
                  </label>
                  <input
                    type="text"
                    required
                    value={recoveryAnswers[0]}
                    onChange={(e) => setRecoveryAnswers([e.target.value, recoveryAnswers[1]])}
                    placeholder="Jouw antwoord op vraag 1"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="block text-zinc-800 dark:text-zinc-300 font-semibold mb-1">
                    Vraag 2: {config.securityQuestions?.[1]?.question || DEFAULT_SECURITY_QUESTIONS_OPTIONS[1]}
                  </label>
                  <input
                    type="text"
                    required
                    value={recoveryAnswers[1]}
                    onChange={(e) => setRecoveryAnswers([recoveryAnswers[0], e.target.value])}
                    placeholder="Jouw antwoord op vraag 2"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {errorMessage && (
                  <p className="text-rose-400 text-[11px] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{errorMessage}</span>
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300"
                  >
                    Annuleren
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white shadow"
                  >
                    Verifieer Antwoorden
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSaveNewPassword} className="space-y-3 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                  Antwoorden geverifieerd! Stel nu direct een nieuw wachtwoord in.
                </div>

                {activeMethod === 'password' ? (
                  <div>
                    <label className="block text-zinc-800 dark:text-zinc-300 font-semibold mb-1">
                      Nieuw Wachtwoord (maximaal 16 karakters)
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      required
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value.slice(0, 16))}
                      placeholder="Max. 16 letters, cijfers of symbolen"
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-zinc-800 dark:text-zinc-300 font-semibold mb-1">
                      Nieuwe Pincode (4-8 cijfers)
                    </label>
                    <input
                      type="number"
                      maxLength={8}
                      required
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value.slice(0, 8))}
                      placeholder="Bijv. 4829"
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-white shadow"
                  >
                    Nieuw Wachtwoord Opslaan & Openen
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- MODAL 2: FACTORY RESET (WIPE ALL DATA ALERT) --- */}
      {showFactoryResetModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-rose-500/40 text-zinc-950 dark:text-white p-5 space-y-4 animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-950 dark:text-white">Fabrieksinstellingen Herstellen?</h3>
                <p className="text-[11px] text-rose-800 dark:text-rose-300">Onomkeerbare gegevensverwijdering</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-800 dark:text-rose-200 space-y-2 leading-relaxed">
              <p className="font-bold text-rose-800 dark:text-rose-300">
                Let op: als je je wachtwoord niet meer weet en de hulpvragen niet kunt beantwoorden, kun je een fabrieksreset uitvoeren.
              </p>
              <p>
                Dit wist <strong>ALLE persoonsgegevens</strong>, geconfigureerde profielen, biometrische calibraties, favoriete soundscapes en instellingen. De app wordt volledig teruggezet naar de nieuwstaat.
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block text-zinc-800 dark:text-zinc-300 font-semibold">
                Typ <strong className="text-rose-400">RESET</strong> om te bevestigen:
              </label>
              <input
                type="text"
                value={factoryResetConfirmText}
                onChange={(e) => setFactoryResetConfirmText(e.target.value)}
                placeholder="Typ RESET"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-xs font-mono uppercase focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowFactoryResetModal(false)}
                className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 text-xs hover:bg-zinc-300 dark:hover:bg-zinc-700"
              >
                Annuleren
              </button>
              <button
                type="button"
                onClick={handleExecuteFactoryReset}
                disabled={factoryResetConfirmText.trim().toUpperCase() !== 'RESET'}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:pointer-events-none text-white font-bold text-xs shadow flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ja, Wis Alles & Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
