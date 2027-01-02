import React, { useState, useEffect, useCallback } from 'react';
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
  KeyRound,
  Mail,
  Copy,
  Ticket,
  Smartphone,
  Building2,
  PlusCircle,
  Ban,
  AlertCircle,
} from 'lucide-react';
import {
  SUBSCRIPTION_TIERS,
  subscriptionTierService,
} from '../services/subscriptionTierService';
import { masterAuthService, MasterAuthState } from '../services/masterAuthService';
import {
  ActiveAppAccessMode,
  LocalTrialStatus,
  PartnerLicenseStatus,
} from '../types/subscription';
import { ProBadge } from './ProBadge';

interface SubscriptionTierModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  lockedFeatureReason?: string | null;
  onOpenMasterLogin?: () => void;
}

interface AdminIssuedLicenseItem {
  id: string;
  codePreview: string;
  email: string;
  holderName: string;
  organization: string;
  roleTitle: string;
  devicesUsed: number;
  maxDevices: number;
  revoked: boolean;
  createdAt: number;
  source: 'admin_issued' | 'env_secret';
}

export const SubscriptionTierModal: React.FC<SubscriptionTierModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  lockedFeatureReason = null,
  onOpenMasterLogin,
}) => {
  const [activeMode, setActiveMode] = useState<ActiveAppAccessMode>(() =>
    subscriptionTierService.getActiveMode()
  );
  const [trialStatus, setTrialStatus] = useState<LocalTrialStatus>(() =>
    subscriptionTierService.getTrialStatus()
  );
  const [partnerLicense, setPartnerLicense] = useState<PartnerLicenseStatus | null>(() =>
    subscriptionTierService.getPartnerLicense()
  );
  const [masterAuth, setMasterAuth] = useState<MasterAuthState>(() =>
    masterAuthService.getState()
  );

  // 14-day email-bound trial claim form
  const [trialEmail, setTrialEmail] = useState('');
  const [trialSubmitting, setTrialSubmitting] = useState(false);
  const [trialFeedback, setTrialFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Partner license activation form
  const [licenseEmail, setLicenseEmail] = useState('');
  const [licenseCode, setLicenseCode] = useState('');
  const [licenseSubmitting, setLicenseSubmitting] = useState(false);
  const [licenseFeedback, setLicenseFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedRequestTemplate, setCopiedRequestTemplate] = useState(false);

  // Master Admin license issuance state
  const [adminLicenses, setAdminLicenses] = useState<AdminIssuedLicenseItem[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [issueName, setIssueName] = useState('');
  const [issueOrg, setIssueOrg] = useState('');
  const [issueRole, setIssueRole] = useState('');
  const [issueEmail, setIssueEmail] = useState('');
  const [issueSubmitting, setIssueSubmitting] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [lastIssued, setLastIssued] = useState<{ code: string; email: string; holderName: string; organization: string } | null>(null);
  const [copiedReplyMail, setCopiedReplyMail] = useState(false);

  const loadAdminLicenses = useCallback(async () => {
    if (!masterAuthService.getState().isAuthenticated) return;
    setAdminLoading(true);
    try {
      const res = await fetch('/api/licenses/admin/list', {
        method: 'GET',
        headers: masterAuthService.getAuthHeaders(),
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.licenses)) {
        setAdminLicenses(data.licenses);
      }
    } catch {
      // ignore network error
    } finally {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = subscriptionTierService.subscribe((mode) => {
      setActiveMode(mode);
      setTrialStatus(subscriptionTierService.getTrialStatus());
      setPartnerLicense(subscriptionTierService.getPartnerLicense());
    });
    const unsubAuth = masterAuthService.subscribe((state) => {
      setMasterAuth(state);
    });

    const tick = window.setInterval(() => {
      setTrialStatus(subscriptionTierService.getTrialStatus());
    }, 60000);

    return () => {
      unsub();
      unsubAuth();
      window.clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    if (isOpen && masterAuth.isAuthenticated) {
      void loadAdminLicenses();
    }
  }, [isOpen, masterAuth.isAuthenticated, loadAdminLicenses]);

  if (!isOpen) return null;

  const handleSelectMode = (mode: ActiveAppAccessMode) => {
    subscriptionTierService.setActiveMode(mode);
    setActiveMode(mode);
    setTrialStatus(subscriptionTierService.getTrialStatus());
  };

  const handleClaimTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrialFeedback(null);
    setTrialSubmitting(true);
    const result = await subscriptionTierService.claimRegisteredFreeTrial(trialEmail);
    setTrialSubmitting(false);
    if (result.success) {
      setTrialFeedback({
        type: 'success',
        text: result.alreadyActive
          ? 'Je lopende 14-dagen gratis proefperiode (Basis, Standaard & Professional) is opnieuw gekoppeld.'
          : 'Je 14-dagen gratis proefperiode is gestart! Je hebt nu 14 dagen toegang tot Basis, Standaard en Professional.',
      });
      setTrialStatus(subscriptionTierService.getTrialStatus());
    } else {
      setTrialFeedback({
        type: 'error',
        text: result.error || 'Kan de proefperiode niet activeren.',
      });
    }
  };

  const handleResetTrial = () => {
    subscriptionTierService.resetTrialForDemo();
    setTrialStatus(subscriptionTierService.getTrialStatus());
    setTrialFeedback(null);
  };

  const handleActivatePartnerLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setLicenseFeedback(null);
    setLicenseSubmitting(true);
    const result = await subscriptionTierService.activatePartnerLicense(licenseCode, licenseEmail);
    setLicenseSubmitting(false);
    if (result.success && result.license) {
      setPartnerLicense(result.license);
      setLicenseCode('');
      setLicenseFeedback({
        type: 'success',
        text: `Professional-licentie geactiveerd voor ${result.license.email} (${result.license.devicesUsed}/${result.license.maxDevices} apparaten in gebruik).`,
      });
    } else {
      setLicenseFeedback({
        type: 'error',
        text: result.error || 'Licentiecode kon niet worden geactiveerd.',
      });
    }
  };

  const handleDeactivatePartnerLicense = () => {
    subscriptionTierService.deactivatePartnerLicense();
    setPartnerLicense(null);
    setLicenseFeedback({
      type: 'success',
      text: 'Partnerlicentie is op dit apparaat ontkoppeld.',
    });
  };

  const handleIssuePartnerLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError(null);
    setIssueSubmitting(true);
    try {
      const res = await fetch('/api/licenses/admin/issue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...masterAuthService.getAuthHeaders(),
        },
        body: JSON.stringify({
          holderName: issueName.trim(),
          organization: issueOrg.trim(),
          roleTitle: issueRole.trim(),
          email: issueEmail.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.code) {
        setIssueError(data.error || 'Uitgeven van licentiecode mislukt.');
      } else {
        setLastIssued({
          code: data.code,
          email: issueEmail.trim(),
          holderName: issueName.trim(),
          organization: issueOrg.trim(),
        });
        setIssueName('');
        setIssueOrg('');
        setIssueRole('');
        setIssueEmail('');
        void loadAdminLicenses();
      }
    } catch {
      setIssueError('Geen verbinding met de server.');
    } finally {
      setIssueSubmitting(false);
    }
  };

  const handleRevokeLicense = async (id: string) => {
    try {
      const res = await fetch('/api/licenses/admin/revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...masterAuthService.getAuthHeaders(),
        },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        void loadAdminLicenses();
      }
    } catch {
      // ignore
    }
  };

  const partnerRequestSubject = encodeURIComponent('Aanvraag Partner/Leverancier Licentiecode — Caelix Resonance');
  const partnerRequestBodyText = `Beste Caelix Intelligence,\n\nHierbij vraag ik een gratis Professional licentiecode aan voor Caelix Resonance.\n\n- Voor- en achternaam:\n- Naam organisatie:\n- Functie:\n- E-mailadres voor registratie (max. 2 apparaten):\n\nMet vriendelijke groet,`;
  const partnerRequestMailto = `mailto:caelixintel@gmail.com?subject=${partnerRequestSubject}&body=${encodeURIComponent(
    partnerRequestBodyText
  )}`;

  const inputClass = isDarkTheme
    ? 'w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-700 bg-zinc-900 text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-emerald-400'
    : 'w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-zinc-950 placeholder-zinc-500 text-xs focus:outline-none focus:border-emerald-600';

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
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-zinc-950 shadow-md shrink-0">
              <Crown className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`text-base font-bold tracking-tight ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                  Abonnementen & Licentiemodel
                </h3>
                <ProBadge size="sm" />
              </div>
              <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700 font-medium'}`}>
                14 dagen gratis proef (Basis, Standaard &amp; Professional) · Alle prijzen incl. 21% Nederlandse btw
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer shrink-0 ${
              isDarkTheme
                ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-800 font-bold'
            }`}
            aria-label="Sluiten"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Locked Feature Reason Alert */}
          {lockedFeatureReason && (
            <div
              className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                isDarkTheme
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${isDarkTheme ? 'text-rose-400' : 'text-rose-700'}`} />
                <div>
                  <div className="font-bold">Functie vergrendeld in jouw huidige pakket</div>
                  <p className={`mt-0.5 ${isDarkTheme ? 'text-rose-200/90' : 'text-rose-900'}`}>
                    {lockedFeatureReason} Start je eenmalige 14-dagen gratis proef, voer een partner-licentiecode in of log in met je hoofd-/reviewer-account.
                  </p>
                </div>
              </div>
              {onOpenMasterLogin && !masterAuth.isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMasterLogin();
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer ${
                    isDarkTheme
                      ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                      : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Account / Reviewer Login</span>
                </button>
              )}
            </div>
          )}

          {/* 1. 14-Day All-Access Free Trial Card (One-time per registered email) */}
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              isDarkTheme
                ? 'border-emerald-500/40 bg-emerald-950/20 text-white'
                : 'border-emerald-400 bg-emerald-50 text-zinc-950'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-200 text-emerald-950'
                  }`}
                >
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className={`text-sm font-bold ${isDarkTheme ? 'text-emerald-300' : 'text-emerald-950'}`}>
                      14 Dagen Gratis Proefperiode (Basis, Standaard &amp; Professional)
                    </h4>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isDarkTheme
                          ? 'bg-zinc-900 text-emerald-300 border-emerald-500/30'
                          : 'bg-white text-emerald-950 border-emerald-400'
                      }`}
                    >
                      <ShieldCheck className="w-3 h-3" />
                      Eenmalig per e-mailadres
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                    {!trialStatus.hasStarted
                      ? 'Probeer 14 dagen gratis alle functies uit Basis, Standaard én Professional (eenmalig geldig onder het te registreren e-mailadres). Na 14 dagen valt je abonnement automatisch terug op het Basis-abonnement van € 2,99/mnd (introductie-actie tijdelijk € 1,99/mnd), tenzij je uiterlijk binnen 24 uur vóór afloop van de 14 dagen verlengt of opzegt via Google Play Store.'
                      : trialStatus.isActive
                      ? `Proefperiode actief voor ${trialStatus.registeredEmail || 'dit toestel'}: nog ${trialStatus.daysRemaining} dagen en ${trialStatus.hoursRemaining} uur volledige toegang tot Basis, Standaard & Professional. Verleng of zeg uiterlijk 24 uur vóór afloop op via Google Play Store; anders valt de app terug op Basis (€ 2,99/mnd).`
                      : `Je eenmalige 14-dagen proefperiode (${trialStatus.registeredEmail || 'dit e-mailadres'}) is afgelopen. De app is automatisch teruggevallen op het Basis-abonnement (€ 2,99/mnd).`}
                  </p>
                </div>
              </div>

              {trialStatus.hasStarted && masterAuth.isAuthenticated && (
                <button
                  type="button"
                  onClick={handleResetTrial}
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0 self-end sm:self-start ${
                    isDarkTheme
                      ? 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                      : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Teller</span>
                </button>
              )}
            </div>

            {!trialStatus.hasStarted && !partnerLicense && (
              <form onSubmit={handleClaimTrial} className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="email"
                  required
                  value={trialEmail}
                  onChange={(e) => setTrialEmail(e.target.value)}
                  placeholder="Jouw e-mailadres (eenmalig voor 14 dagen proef)"
                  className={inputClass}
                />
                <button
                  type="submit"
                  disabled={trialSubmitting}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-bold text-xs shadow-sm transition cursor-pointer shrink-0"
                >
                  {trialSubmitting ? 'Activeren...' : 'Start 14 Dagen Proef'}
                </button>
              </form>
            )}

            {trialFeedback && (
              <div
                className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                  trialFeedback.type === 'success'
                    ? isDarkTheme
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-emerald-400 bg-white text-emerald-950'
                    : isDarkTheme
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-rose-300 bg-rose-50 text-rose-950'
                }`}
              >
                {trialFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                )}
                <span>{trialFeedback.text}</span>
              </div>
            )}

            {trialStatus.hasStarted && (
              <div className="space-y-1.5">
                <div
                  className={`flex items-center justify-between text-[11px] font-mono ${
                    isDarkTheme ? 'text-emerald-300' : 'text-emerald-950 font-bold'
                  }`}
                >
                  <span>
                    {trialStatus.isActive
                      ? `${trialStatus.daysRemaining} dagen, ${trialStatus.hoursRemaining} uur over (Basis + Standaard + PRO)`
                      : 'Proefperiode verlopen · Teruggevallen op Basis (€ 2,99/mnd)'}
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

          {/* 2. Partner, Bekenden & Leveranciers — Gratis Professional via Licentiecode */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
              isDarkTheme
                ? 'border-amber-500/40 bg-amber-950/15 text-white'
                : 'border-amber-400 bg-amber-50/70 text-zinc-950'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isDarkTheme ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-200 text-amber-950'
                  }`}
                >
                  <Ticket className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className={`text-sm font-bold ${isDarkTheme ? 'text-amber-300' : 'text-amber-950'}`}>
                      Gratis Professional voor Partners, Bekenden &amp; Leveranciers
                    </h4>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isDarkTheme
                          ? 'bg-zinc-900 text-amber-300 border-amber-500/30'
                          : 'bg-white text-amber-950 border-amber-400'
                      }`}
                    >
                      <Smartphone className="w-3 h-3" />
                      Max. 2 apparaten per e-mailadres
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                    Voor <strong>partners, bekenden en leveranciers</strong> is volledige, onbeperkte toegang tot het{' '}
                    <strong>Professional-abonnement gratis</strong> via een persoonlijke licentiecode. De licentiecode is{' '}
                    <strong>eenmalig geldig voor maximaal 2 apparaten</strong> die geregistreerd staan onder hetzelfde e-mailadres of dezelfde inloggegevens.
                  </p>
                </div>
              </div>
            </div>

            {/* Aanvraaginstructie */}
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-2.5 ${
                isDarkTheme ? 'bg-black/35 border-zinc-800 text-zinc-200' : 'bg-white border-amber-300 text-zinc-900'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Licentiecode aanvragen (controle &amp; goedkeuring)</span>
              </div>
              <p className={`leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                Stuur een e-mail naar{' '}
                <strong className="font-mono select-all">caelixintel@gmail.com</strong> onder vermelding van:
              </p>
              <ul className={`grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] font-semibold ${isDarkTheme ? 'text-zinc-200' : 'text-zinc-900'}`}>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>1. Voor- en achternaam</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>2. Naam organisatie</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>3. Functie</span>
                </li>
              </ul>
              <p className={`text-[11px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                Na controle en goedkeuring ontvang je per e-mail je persoonlijke licentiecode retour.
              </p>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <a
                  href={partnerRequestMailto}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 transition shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Vraag licentiecode aan per e-mail</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `Aan: caelixintel@gmail.com\nOnderwerp: Aanvraag Partner/Leverancier Licentiecode — Caelix Resonance\n\n${partnerRequestBodyText}`
                    );
                    setCopiedRequestTemplate(true);
                    setTimeout(() => setCopiedRequestTemplate(false), 2200);
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    isDarkTheme
                      ? 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      : 'border-zinc-300 bg-zinc-100 text-zinc-950 hover:bg-zinc-200'
                  }`}
                >
                  {copiedRequestTemplate ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Aanvraagtekst gekopieerd</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopieer aanvraagtekst</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Active Partner License Status OR Activation Form */}
            {partnerLicense ? (
              <div
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isDarkTheme
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-emerald-400 bg-emerald-50 text-emerald-950'
                }`}
              >
                <div className="space-y-0.5 text-xs">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Partner Professional Licentie Actief (Gratis Onbeperkt)</span>
                  </div>
                  <p className="text-[11px] opacity-90">
                    {partnerLicense.holderName} · {partnerLicense.organization} ({partnerLicense.roleTitle})
                  </p>
                  <p className="text-[11px] font-mono opacity-85">
                    {partnerLicense.email} · Code {partnerLicense.codePreview} · Apparaten:{' '}
                    <strong>
                      {partnerLicense.devicesUsed}/{partnerLicense.maxDevices}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDeactivatePartnerLicense}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer shrink-0 ${
                    isDarkTheme
                      ? 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  Ontkoppel apparaat
                </button>
              </div>
            ) : (
              <form onSubmit={handleActivatePartnerLicense} className="space-y-2.5">
                <div className="text-xs font-bold">Heb je al een goedgekeurde licentiecode ontvangen?</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="email"
                    required
                    value={licenseEmail}
                    onChange={(e) => setLicenseEmail(e.target.value)}
                    placeholder="Geregistreerd e-mailadres"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    value={licenseCode}
                    onChange={(e) => setLicenseCode(e.target.value.toUpperCase())}
                    placeholder="Licentiecode (bijv. CAELIX-PRO-XXXX-XXXX-XXXX)"
                    className={`${inputClass} font-mono uppercase`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={licenseSubmitting}
                  className={`min-h-[44px] w-full sm:w-auto px-4 py-2 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                    isDarkTheme
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                      : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{licenseSubmitting ? 'Controleren...' : 'Activeer Professional Licentiecode'}</span>
                </button>
              </form>
            )}

            {licenseFeedback && (
              <div
                className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                  licenseFeedback.type === 'success'
                    ? isDarkTheme
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-emerald-400 bg-white text-emerald-950'
                    : isDarkTheme
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-rose-300 bg-rose-50 text-rose-950'
                }`}
              >
                {licenseFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                )}
                <span>{licenseFeedback.text}</span>
              </div>
            )}
          </div>

          {/* 3. Master / Reviewer Login OR Authenticated Admin Panel (License Generator + Tier Switcher) */}
          {!masterAuth.isAuthenticated ? (
            <div
              className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDarkTheme
                  ? 'border-zinc-800 bg-zinc-900/60 text-zinc-200'
                  : 'border-zinc-300 bg-zinc-50 text-zinc-900'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isDarkTheme ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-200 text-amber-950'
                  }`}
                >
                  <KeyRound className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <strong className="block font-bold">Hoofdaccount of Google Play Reviewer?</strong>
                  <span className={isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}>
                    Log in met je beheer- of reviewer-account om Professional direct te testen of partner-licentiecodes uit te geven.
                  </span>
                </div>
              </div>
              {onOpenMasterLogin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMasterLogin();
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer ${
                    isDarkTheme
                      ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                      : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Inloggen / Sign In</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Master Admin: Issue & Manage Partner License Codes */}
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isDarkTheme ? 'border-indigo-500/40 bg-indigo-950/20' : 'border-indigo-300 bg-indigo-50/70'
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkTheme ? 'text-indigo-300' : 'text-indigo-950'}`}>
                      Beheer · Partner Licentiecode Uitgeven (Max. 2 apparaten)
                    </h4>
                  </div>
                  <span className={`text-[11px] font-mono ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                    {masterAuth.email}
                  </span>
                </div>

                <form onSubmit={handleIssuePartnerLicense} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={issueName}
                    onChange={(e) => setIssueName(e.target.value)}
                    placeholder="Voor- en achternaam"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    value={issueOrg}
                    onChange={(e) => setIssueOrg(e.target.value)}
                    placeholder="Naam organisatie"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    value={issueRole}
                    onChange={(e) => setIssueRole(e.target.value)}
                    placeholder="Functie"
                    className={inputClass}
                  />
                  <input
                    type="email"
                    required
                    value={issueEmail}
                    onChange={(e) => setIssueEmail(e.target.value)}
                    placeholder="E-mailadres ontvanger"
                    className={inputClass}
                  />
                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={issueSubmitting}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{issueSubmitting ? 'Genereren...' : 'Genereer Partner Licentiecode'}</span>
                    </button>
                    {issueError && <span className="text-xs text-rose-400 font-semibold">{issueError}</span>}
                  </div>
                </form>

                {lastIssued && (
                  <div
                    className={`p-3 rounded-xl border text-xs space-y-2 ${
                      isDarkTheme
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                        : 'border-emerald-400 bg-white text-emerald-950'
                    }`}
                  >
                    <div className="font-bold">Nieuwe partner-licentiecode gegenereerd (eenmalig zichtbaar):</div>
                    <div className="font-mono text-sm font-black select-all">{lastIssued.code}</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const reply = `Beste ${lastIssued.holderName},\n\nNa controle en goedkeuring van je aanvraag namens ${lastIssued.organization} ontvang je hierbij jouw gratis Caelix Resonance Professional licentiecode:\n\nLicentiecode: ${lastIssued.code}\nGeregistreerd e-mailadres: ${lastIssued.email}\n\nZo activeer je de code:\n1. Open Caelix Resonance en ga naar Menu → Abonnementen & Licentiemodel.\n2. Vul jouw e-mailadres (${lastIssued.email}) en bovenstaande licentiecode in.\n3. Klik op 'Activeer Professional Licentiecode'.\n\nDeze code geeft onbeperkte toegang tot Professional en is eenmalig geldig voor maximaal 2 apparaten onder dit e-mailadres.\n\nMet vriendelijke groet,\nPascal van Wijk\nCaelix Intelligence`;
                          navigator.clipboard.writeText(reply);
                          setCopiedReplyMail(true);
                          setTimeout(() => setCopiedReplyMail(false), 2500);
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        {copiedReplyMail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedReplyMail ? 'Antwoordmail gekopieerd' : 'Kopieer antwoordmail met code'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {adminLoading ? (
                  <p className="text-[11px] opacity-75">Uitgegeven licenties laden...</p>
                ) : adminLicenses.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold opacity-80">
                      Uitgegeven partnerlicenties ({adminLicenses.length}):
                    </div>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {adminLicenses.map((lic) => (
                        <div
                          key={lic.id}
                          className={`p-2.5 rounded-xl border text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                            isDarkTheme ? 'border-zinc-800 bg-zinc-900/80' : 'border-zinc-300 bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">
                              {lic.holderName} · {lic.organization} ({lic.roleTitle})
                            </div>
                            <div className="font-mono opacity-80 truncate">
                              {lic.email} · {lic.codePreview} · Apparaten: {lic.devicesUsed}/{lic.maxDevices}
                            </div>
                          </div>
                          {lic.revoked ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400">
                              Ingetrokken
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRevokeLicense(lic.id)}
                              className="px-2.5 py-1 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/15 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Ban className="w-3 h-3" />
                              <span>Trek in</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Master Admin: Live Tier Switcher */}
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800'}`}>
                    Beheer · Live Tier-Vergrendeling Testen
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
                        Actie
                      </span>
                    </div>
                    <div className="mt-1">
                      <span className={`text-[11px] font-black block ${isDarkTheme ? 'text-blue-400' : 'text-blue-900'}`}>
                        {SUBSCRIPTION_TIERS.basis.price} <span className="text-[9px] font-normal opacity-70">/ {SUBSCRIPTION_TIERS.basis.regularPrice}</span>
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
            </div>
          )}

          {/* 4. Detailed Cards for the 3 Subscription Tiers */}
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
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isDarkTheme ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-blue-200 text-blue-950 border-blue-400'
                    }`}
                  >
                    Tijdelijke Actie
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${
                      isDarkTheme ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-emerald-200 text-emerald-950 border-emerald-400'
                    }`}
                  >
                    14d Proef
                  </span>
                </div>

                <div>
                  <h4 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Basis</h4>
                  <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
                    <span className={`text-2xl font-black ${isDarkTheme ? 'text-blue-400' : 'text-blue-950'}`}>
                      {SUBSCRIPTION_TIERS.basis.price}
                    </span>
                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                      / maand (tijdelijk)
                    </span>
                  </div>
                  <div className={`text-[11px] font-semibold mt-0.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                    Daarna regulier <strong>{SUBSCRIPTION_TIERS.basis.regularPrice} / maand</strong>
                  </div>
                  <div className={`text-[10px] ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {SUBSCRIPTION_TIERS.basis.vatNotice}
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
                    <li>• Rust (Relax - Alfa &amp; Theta)</li>
                    <li>• Focus (Focus - Beta 18Hz)</li>
                    <li>• Slaap (Sleep - Delta 2.2Hz)</li>
                    <li>• Beweging (Activity - Cadans)</li>
                  </ul>
                </div>

                <ul className={`space-y-1.5 text-[11px] ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>14 dagen gratis proef incl. Basis, Standaard &amp; Professional (1× per e-mail)</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Daarna automatisch Basis (€ 2,99/mnd) tenzij binnen 24u vóór afloop opgezegd/verlengd</span>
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
                    Pakket 2
                  </span>
                  <span className={`text-xs font-mono font-bold ${isDarkTheme ? 'text-purple-300' : 'text-purple-950'}`}>
                    20 tracks
                  </span>
                </div>

                <div>
                  <h4 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Standaard</h4>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className={`text-2xl font-black ${isDarkTheme ? 'text-purple-400' : 'text-purple-950'}`}>
                      {SUBSCRIPTION_TIERS.standaard.price}
                    </span>
                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                      {SUBSCRIPTION_TIERS.standaard.billingPeriod}
                    </span>
                  </div>
                  <div className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {SUBSCRIPTION_TIERS.standaard.vatNotice}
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
                    <li>• 5x Rust &amp; Ontspanning</li>
                    <li>• 5x Focus &amp; Concentratie</li>
                    <li>• 5x Slaap &amp; Nachtrust</li>
                    <li>• 5x Beweging &amp; Activiteit</li>
                  </ul>
                </div>

                <ul className={`space-y-1.5 text-[11px] ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    <span>Sound Engine Mixer, Thema &amp; Timer</span>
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
                    <span>Pakket 3</span>
                  </span>
                  <ProBadge size="xs" />
                </div>

                <div>
                  <h4 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Professional</h4>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className={`text-2xl font-black ${isDarkTheme ? 'text-amber-400' : 'text-amber-950'}`}>
                      {SUBSCRIPTION_TIERS.professional.price}
                    </span>
                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                      {SUBSCRIPTION_TIERS.professional.billingPeriod}
                    </span>
                  </div>
                  <div className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {SUBSCRIPTION_TIERS.professional.vatNotice}
                  </div>
                  <div className={`text-[11px] font-bold mt-1 ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-800'}`}>
                    Gratis voor partners, bekenden &amp; leveranciers via licentiecode
                  </div>
                  <p className={`text-xs mt-1.5 leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800 font-medium'}`}>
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
                    <li>• Alle soundscapes, albums &amp; scenario&apos;s</li>
                    <li>• 24/7 Autonoom Radio &amp; Streaming Deck</li>
                    <li>• Synchronized Listening &amp; Dashboard</li>
                    <li>• Video&apos;s &amp; Geavanceerde Hardware</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Google Play Store Voorwaarden, Opzeggen & BTW */}
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
              isDarkTheme ? 'border-zinc-800 bg-zinc-900/60' : 'border-zinc-300 bg-zinc-100 text-zinc-950 shadow-xs'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${isDarkTheme ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-200 text-blue-950'}`}>
                <Shield className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <strong className={`block font-semibold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                  BTW, Automatische Terugval &amp; Opzeggen via Google Play Store
                </strong>
                <p className={`text-[11px] leading-relaxed ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800 font-medium'}`}>
                  Alle tarieven zijn inclusief <strong>21% Nederlandse btw</strong> (Basis tijdelijk € 1,99/mnd, daarna € 2,99/mnd; Standaard € 7,99/mnd; Professional € 17,99/mnd). Na afloop van de eenmalige 14-dagen gratis proefperiode (Basis, Standaard &amp; Professional) valt het abonnement automatisch terug op Basis (€ 2,99/mnd), tenzij je dit uiterlijk <strong>binnen 24 uur vóór afloop van de 14 dagen</strong> verlengt of opzegt. Het beheren en beëindigen van abonnementen verloopt volledig via de <strong>Google Play Store</strong> volgens de regels van Google.
                </p>
              </div>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold shrink-0 self-end sm:self-center ${
                isDarkTheme ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-emerald-200 border-emerald-400 text-emerald-950'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Google Play Beheer</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`p-4 border-t flex items-center justify-between gap-2 text-xs ${
            isDarkTheme ? 'border-zinc-800/80 bg-zinc-900/40 text-zinc-400' : 'border-zinc-300 bg-zinc-100 text-zinc-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-500 shrink-0" />
            <span className={isDarkTheme ? 'text-zinc-400' : 'text-zinc-800 font-medium'}>
              {masterAuth.isAuthenticated
                ? 'Ingelogd als Hoofdaccount · Alle Professional-modules & licentiebeheer actief.'
                : partnerLicense
                ? `Partner Professional Licentie actief (${partnerLicense.devicesUsed}/${partnerLicense.maxDevices} apparaten).`
                : trialStatus.isActive && trialStatus.registeredEmail
                ? `14-dagen proef actief (${trialStatus.daysRemaining}d ${trialStatus.hoursRemaining}u over) · Volledige toegang.`
                : 'Basis actief · Alle prijzen incl. 21% btw · Opzeggen via Google Play Store.'}
            </span>
          </div>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-xl font-bold transition shadow cursor-pointer shrink-0 ${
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
