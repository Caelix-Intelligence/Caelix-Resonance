import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Check,
  Shield,
  Crown,
  Info,
  CheckCircle2,
  Lock,
  Clock,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  SUBSCRIPTION_TIERS,
  subscriptionTierService,
} from '../services/subscriptionTierService';
import { ActiveAppAccessMode, LocalTrialStatus } from '../types/subscription';
import { ProBadge } from './ProBadge';

interface SubscriptionTierModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  lockedFeatureReason?: string | null;
}

export const SubscriptionTierModal: React.FC<SubscriptionTierModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  lockedFeatureReason = null,
}) => {
  const [activeMode, setActiveMode] = useState<ActiveAppAccessMode>(() =>
    subscriptionTierService.getActiveMode()
  );
  const [trialStatus, setTrialStatus] = useState<LocalTrialStatus>(() =>
    subscriptionTierService.getTrialStatus()
  );

  useEffect(() => {
    const unsub = subscriptionTierService.subscribe((mode) => {
      setActiveMode(mode);
      setTrialStatus(subscriptionTierService.getTrialStatus());
    });

    const tick = window.setInterval(() => {
      setTrialStatus(subscriptionTierService.getTrialStatus());
    }, 60000);

    return () => {
      unsub();
      window.clearInterval(tick);
    };
  }, []);

  if (!isOpen) return null;

  const handleSelectMode = (mode: ActiveAppAccessMode) => {
    subscriptionTierService.setActiveMode(mode);
    setActiveMode(mode);
    setTrialStatus(subscriptionTierService.getTrialStatus());
  };

  const handleStartTrial = () => {
    subscriptionTierService.startFreeTrial();
    setActiveMode(subscriptionTierService.getActiveMode());
    setTrialStatus(subscriptionTierService.getTrialStatus());
  };

  const handleResetTrial = () => {
    subscriptionTierService.resetTrialForDemo();
    setTrialStatus(subscriptionTierService.getTrialStatus());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-3xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 ${
          isDarkTheme
            ? 'bg-zinc-950 border-zinc-800 text-white'
            : 'bg-white border-zinc-200 text-zinc-950'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            isDarkTheme ? 'border-zinc-800/80 bg-zinc-950 text-white' : 'border-zinc-200 bg-zinc-100 text-zinc-950'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-zinc-950 shadow-md">
              <Crown className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`text-base font-bold tracking-tight ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                  Abonnementen & Licentiemodel
                </h3>
                <ProBadge size="sm" />
              </div>
              <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700 font-medium'}`}>
                100% lokale privacy • 14 dagen gratis proefperiode • Basis, Standaard & Professional
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer ${
              isDarkTheme
                ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-800 font-bold'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Locked Feature Reason Alert (if opened by tapping a locked module/soundscape) */}
          {lockedFeatureReason && (
            <div
              className={`p-3.5 rounded-2xl border flex items-start gap-3 text-xs ${
                isDarkTheme
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${isDarkTheme ? 'text-rose-400' : 'text-rose-700'}`} />
              <div>
                <div className="font-bold">Functie vergrendeld in jouw huidige pakket</div>
                <p className={`mt-0.5 ${isDarkTheme ? 'text-rose-200/90' : 'text-rose-900'}`}>
                  {lockedFeatureReason} Kies hieronder een passend pakket of schakel terug naar Beta Alles Vrij.
                </p>
              </div>
            </div>
          )}

          {/* Local 14-Day Free Trial Countdown Card */}
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              isDarkTheme
                ? 'border-emerald-500/40 bg-emerald-950/20 text-white'
                : 'border-emerald-400 bg-emerald-50 text-zinc-950'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-200 text-emerald-950'
                  }`}
                >
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className={`text-sm font-bold ${isDarkTheme ? 'text-emerald-300' : 'text-emerald-950'}`}>
                      Basis Proefperiode (14 Dagen Gratis)
                    </h4>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isDarkTheme
                          ? 'bg-zinc-900 text-emerald-300 border-emerald-500/30'
                          : 'bg-white text-emerald-950 border-emerald-400'
                      }`}
                    >
                      <ShieldCheck className="w-3 h-3" />
                      100% Lokaal op toestel
                    </span>
                  </div>
                  <p className={`text-xs mt-1 leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                    {!trialStatus.hasStarted
                      ? 'Start je echte lokale 14-dagen proefteller zonder account, e-mail of cloudopslag. Na activatie test je direct de Basis-vergrendeling.'
                      : trialStatus.isActive
                      ? `Proefperiode actief: nog ${trialStatus.daysRemaining} dagen en ${trialStatus.hoursRemaining} uur resterend op dit toestel.`
                      : 'Je lokale 14-dagen proefperiode is afgelopen. Kies een pakket of herstel Beta Alles Vrij.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {!trialStatus.hasStarted ? (
                  <button
                    onClick={handleStartTrial}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shadow-sm transition cursor-pointer"
                  >
                    Start 14 Dagen Proef
                  </button>
                ) : (
                  <button
                    onClick={handleResetTrial}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                      isDarkTheme
                        ? 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                        : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100'
                    }`}
                    title="Reset lokale proefteller"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Teller</span>
                  </button>
                )}
              </div>
            </div>

            {trialStatus.hasStarted && (
              <div className="space-y-1.5">
                <div className={`flex items-center justify-between text-[11px] font-mono ${isDarkTheme ? 'text-emerald-300' : 'text-emerald-950 font-bold'}`}>
                  <span>
                    {trialStatus.isActive
                      ? `${trialStatus.daysRemaining} dagen, ${trialStatus.hoursRemaining} uur over`
                      : 'Proefperiode verlopen'}
                  </span>
                  <span>{trialStatus.percentRemaining}% resterend</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkTheme ? 'bg-zinc-800' : 'bg-emerald-200'}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      trialStatus.isExpired ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${trialStatus.percentRemaining}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Active Mode & Real Tier Enforcement Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800'}`}>
                Actief Pakket & Live Tier-Vergrendeling
              </h4>
              <span className={`text-[11px] font-mono ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800'}`}>
                Actieve modus:{' '}
                <strong className={isDarkTheme ? 'text-amber-400' : 'text-amber-900 font-bold'}>
                  {activeMode === 'beta_all_access' ? 'Beta (Alles Vrij)' : activeMode.toUpperCase()}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => handleSelectMode('beta_all_access')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                  activeMode === 'beta_all_access'
                    ? isDarkTheme
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300 ring-2 ring-amber-400/40'
                      : 'border-amber-500 bg-amber-100 text-amber-950 font-bold ring-2 ring-amber-400/60 shadow-xs'
                    : isDarkTheme
                    ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 text-zinc-300'
                    : 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Beta Vrij</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="mt-1">
                  <span className={`text-[10px] font-bold block ${isDarkTheme ? 'text-amber-400' : 'text-amber-900'}`}>100% Ontgrendeld</span>
                  <span className={`text-[9px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>Geen slotjes</span>
                </div>
              </button>

              <button
                onClick={() => handleSelectMode('basis')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                  activeMode === 'basis'
                    ? isDarkTheme
                      ? 'border-blue-400 bg-blue-500/20 text-blue-300 ring-2 ring-blue-400/40'
                      : 'border-blue-500 bg-blue-100 text-blue-950 font-bold ring-2 ring-blue-400/60 shadow-xs'
                    : isDarkTheme
                    ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 text-zinc-300'
                    : 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">1. Basis</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                      isDarkTheme ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-emerald-200 text-emerald-950 border-emerald-400'
                    }`}
                  >
                    14d gratis
                  </span>
                </div>
                <div className="mt-1">
                  <span className={`text-[11px] font-black block ${isDarkTheme ? 'text-blue-400' : 'text-blue-900'}`}>
                    {SUBSCRIPTION_TIERS.basis.price} <span className="text-[9px] font-normal opacity-70">/ mnd</span>
                  </span>
                  <span className={`text-[9px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>4 core soundscapes</span>
                </div>
              </button>

              <button
                onClick={() => handleSelectMode('standaard')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                  activeMode === 'standaard'
                    ? isDarkTheme
                      ? 'border-purple-400 bg-purple-500/20 text-purple-300 ring-2 ring-purple-400/40'
                      : 'border-purple-500 bg-purple-100 text-purple-950 font-bold ring-2 ring-purple-400/60 shadow-xs'
                    : isDarkTheme
                    ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 text-zinc-300'
                    : 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">2. Standaard</span>
                  <span className="text-[9px] font-mono opacity-75">20 tracks</span>
                </div>
                <div className="mt-1">
                  <span className={`text-[11px] font-black block ${isDarkTheme ? 'text-purple-400' : 'text-purple-900'}`}>
                    {SUBSCRIPTION_TIERS.standaard.price} <span className="text-[9px] font-normal opacity-70">/ mnd</span>
                  </span>
                  <span className={`text-[9px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>5 per categorie</span>
                </div>
              </button>

              <button
                onClick={() => handleSelectMode('professional')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                  activeMode === 'professional'
                    ? isDarkTheme
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300 ring-2 ring-amber-400/40'
                      : 'border-amber-500 bg-amber-100 text-amber-950 font-bold ring-2 ring-amber-400/60 shadow-xs'
                    : isDarkTheme
                    ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 text-zinc-300'
                    : 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">3. Professional</span>
                  <ProBadge size="xs" />
                </div>
                <div className="mt-1">
                  <span className={`text-[11px] font-black block ${isDarkTheme ? 'text-amber-400' : 'text-amber-900'}`}>
                    {SUBSCRIPTION_TIERS.professional.price} <span className="text-[9px] font-normal opacity-70">/ mnd</span>
                  </span>
                  <span className={`text-[9px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>Alles onbeperkt</span>
                </div>
              </button>
            </div>
          </div>

          {/* Detailed Cards for the 3 Principles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* TIER 1: BASIS */}
            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between transition-all ${
                activeMode === 'basis'
                  ? isDarkTheme
                    ? 'border-blue-500 bg-blue-950/20 shadow-lg ring-1 ring-blue-500/30'
                    : 'border-blue-500 bg-blue-50 text-zinc-950 shadow-md ring-1 ring-blue-400'
                  : isDarkTheme
                  ? 'border-zinc-800/90 bg-zinc-900/40'
                  : 'border-zinc-300 bg-zinc-100 text-zinc-950'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isDarkTheme ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-blue-200 text-blue-950 border-blue-400'
                    }`}
                  >
                    Principe 1
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${
                      isDarkTheme ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-emerald-200 text-emerald-950 border-emerald-400'
                    }`}
                  >
                    14 Dagen Gratis
                  </span>
                </div>

                <div>
                  <h4 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Basis</h4>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className={`text-2xl font-black ${isDarkTheme ? 'text-blue-400' : 'text-blue-950'}`}>{SUBSCRIPTION_TIERS.basis.price}</span>
                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>{SUBSCRIPTION_TIERS.basis.billingPeriod}</span>
                  </div>
                  <p className={`text-xs mt-2 leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                    {SUBSCRIPTION_TIERS.basis.tagline}
                  </p>
                </div>

                <div
                  className={`p-3 rounded-xl border text-xs ${
                    isDarkTheme ? 'bg-black/30 border-zinc-800/60' : 'bg-white border-zinc-300 text-zinc-950 shadow-2xs'
                  }`}
                >
                  <strong className={`block font-semibold mb-1 ${isDarkTheme ? 'text-zinc-200' : 'text-zinc-950 font-bold'}`}>
                    Toegestane Soundscapes (4):
                  </strong>
                  <ul className={`space-y-1 text-[11px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800 font-medium'}`}>
                    <li>• Rust (Relax - Alfa & Theta)</li>
                    <li>• Focus (Focus - Beta 18Hz)</li>
                    <li>• Slaap (Sleep - Delta 2.2Hz)</li>
                    <li>• Beweging (Activity - Cadans)</li>
                  </ul>
                </div>

                <ul className={`space-y-1.5 text-[11px] ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>14 dagen gratis lokale proefperiode</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Profiel, Taal, App Info & Pincode</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* TIER 2: STANDAARD */}
            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between transition-all ${
                activeMode === 'standaard'
                  ? isDarkTheme
                    ? 'border-purple-500 bg-purple-950/20 shadow-lg ring-1 ring-purple-500/30'
                    : 'border-purple-500 bg-purple-50 text-zinc-950 shadow-md ring-1 ring-purple-400'
                  : isDarkTheme
                  ? 'border-zinc-800/90 bg-zinc-900/40'
                  : 'border-zinc-300 bg-zinc-100 text-zinc-950'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isDarkTheme ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'bg-purple-200 text-purple-950 border-purple-400'
                    }`}
                  >
                    Principe 2
                  </span>
                  <span className={`text-xs font-mono font-bold ${isDarkTheme ? 'text-purple-300' : 'text-purple-950'}`}>
                    {SUBSCRIPTION_TIERS.standaard.price}
                  </span>
                </div>

                <div>
                  <h4 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Standaard</h4>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className={`text-2xl font-black ${isDarkTheme ? 'text-purple-400' : 'text-purple-950'}`}>{SUBSCRIPTION_TIERS.standaard.price}</span>
                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>{SUBSCRIPTION_TIERS.standaard.billingPeriod}</span>
                  </div>
                  <p className={`text-xs mt-2 leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                    {SUBSCRIPTION_TIERS.standaard.tagline}
                  </p>
                </div>

                <div
                  className={`p-3 rounded-xl border text-xs ${
                    isDarkTheme ? 'bg-black/30 border-zinc-800/60' : 'bg-white border-zinc-300 text-zinc-950 shadow-2xs'
                  }`}
                >
                  <strong className={`block font-semibold mb-1 ${isDarkTheme ? 'text-purple-300' : 'text-purple-950 font-bold'}`}>
                    5 Soundscapes per Categorie:
                  </strong>
                  <ul className={`space-y-1 text-[11px] ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                    <li>• 5x Rust & Ontspanning</li>
                    <li>• 5x Focus & Concentratie</li>
                    <li>• 5x Slaap & Nachtrust</li>
                    <li>• 5x Beweging & Activiteit</li>
                  </ul>
                </div>

                <ul className={`space-y-1.5 text-[11px] ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    <span>Sound Engine Mixer, Thema & Timer</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    <span>Totaal 20 soundscapes vrijgegeven</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* TIER 3: PROFESSIONAL */}
            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between transition-all ${
                activeMode === 'professional' || activeMode === 'beta_all_access'
                  ? isDarkTheme
                    ? 'border-amber-500 bg-amber-950/20 shadow-xl ring-1 ring-amber-500/40'
                    : 'border-amber-500 bg-amber-50 text-zinc-950 shadow-md ring-1 ring-amber-400'
                  : isDarkTheme
                  ? 'border-zinc-800/90 bg-zinc-900/40'
                  : 'border-zinc-300 bg-zinc-100 text-zinc-950'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                      isDarkTheme ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-amber-200 text-amber-950 border-amber-400'
                    }`}
                  >
                    <Crown className="w-3 h-3 fill-current" />
                    <span>Principe 3</span>
                  </span>
                  <ProBadge size="xs" />
                </div>

                <div>
                  <h4 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Professional</h4>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className={`text-2xl font-black ${isDarkTheme ? 'text-amber-400' : 'text-amber-950'}`}>{SUBSCRIPTION_TIERS.professional.price}</span>
                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>{SUBSCRIPTION_TIERS.professional.billingPeriod}</span>
                  </div>
                  <p className={`text-xs mt-2 leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                    {SUBSCRIPTION_TIERS.professional.tagline}
                  </p>
                </div>

                <div
                  className={`p-3 rounded-xl border text-xs ${
                    isDarkTheme ? 'bg-black/30 border-amber-500/30' : 'bg-white border-zinc-300 text-zinc-950 shadow-2xs'
                  }`}
                >
                  <strong className={`block font-semibold mb-1 ${isDarkTheme ? 'text-amber-300' : 'text-amber-950 font-bold'}`}>
                    Alles 100% Onbeperkt:
                  </strong>
                  <ul className={`space-y-1 text-[11px] ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                    <li>• Alle soundscapes, albums & scenario's</li>
                    <li>• 24/7 Autonoom Radio & Streaming Deck</li>
                    <li>• Synchronized Listening & Dashboard</li>
                    <li>• Video's & Geavanceerde Hardware</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 100% Local Privacy & Pricing Summary Banner */}
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
              isDarkTheme ? 'border-zinc-800 bg-zinc-900/60' : 'border-zinc-300 bg-zinc-100 text-zinc-950 shadow-xs'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className={`p-2 rounded-xl shrink-0 mt-0.5 sm:mt-0 ${isDarkTheme ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-200 text-blue-950'}`}>
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <strong className={`block font-semibold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                  100% Lokale Privacy & Tarieven
                </strong>
                <span className={`text-[11px] leading-relaxed ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800 font-medium'}`}>
                  Je pakketkeuze en 14-dagen proefteller blijven uitsluitend lokaal op dit apparaat. Geen account, geen cloud en geen tracking.
                </span>
              </div>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold shrink-0 self-end sm:self-center ${
                isDarkTheme ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-emerald-200 border-emerald-400 text-emerald-950'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Lokaal Beheerd</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`p-4 border-t flex items-center justify-between text-xs ${
            isDarkTheme ? 'border-zinc-800/80 bg-zinc-900/40 text-zinc-400' : 'border-zinc-300 bg-zinc-100 text-zinc-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-500 shrink-0" />
            <span className={isDarkTheme ? 'text-zinc-400' : 'text-zinc-800 font-medium'}>
              Wissel tussen Beta, Basis, Standaard en Pro om directe toegangscontrole te testen.
            </span>
          </div>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-xl font-bold transition shadow cursor-pointer ${
              isDarkTheme ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-950 text-white hover:bg-zinc-800'
            }`}
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
