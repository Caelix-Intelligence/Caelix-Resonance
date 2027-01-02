import React, { useEffect, useState } from 'react';
import {
  X,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Loader2,
  Lock,
} from 'lucide-react';
import { masterAuthService, MasterAuthState } from '../services/masterAuthService';

interface MasterAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  onAuthenticated?: (email: string) => void;
  onLoggedOut?: () => void;
}

const GOOGLE_PLAY_INSTRUCTIONS_NAME = 'Master Reviewer Account (Full Professional Access)';

function buildGooglePlayReviewText(email: string): string {
  return `Instructions name: ${GOOGLE_PLAY_INSTRUCTIONS_NAME}
Username / Email: ${email}
Password: [Enter the CAELIX_MASTER_PASSWORD you configured in Secrets]

Instructions for Google Play Reviewer:
Caelix Resonance can be used immediately without creating an account (local privacy mode starts on the Basic tier with a 14-day local free trial). To review all restricted Professional features (all 35+ soundscapes, 24/7 Autonomous Radio, Live Streaming Deck, Synchronized Listening, Wellness Dashboard, Video Library, AI Sound Plan, and Advanced Hardware):
1. Launch the app. On the welcome screen, tap "Account / Reviewer Login" (or close onboarding, open the Menu button, and tap "Hoofdaccount / Reviewer Login").
2. Enter the provided email address and password, then tap "Inloggen / Sign In".
3. All Professional modules are unlocked immediately for full inspection. You can sign out anytime via Menu -> Hoofdaccount / Reviewer Login -> Sign Out.`;
}

export const MasterAccountModal: React.FC<MasterAccountModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  onAuthenticated,
  onLoggedOut,
}) => {
  const [authState, setAuthState] = useState<MasterAuthState>(() => masterAuthService.getState());
  const [email, setEmail] = useState('caelixintel@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPlayGuide, setShowPlayGuide] = useState(true);
  const [copiedPlayGuide, setCopiedPlayGuide] = useState(false);

  useEffect(() => {
    const unsub = masterAuthService.subscribe((next) => {
      setAuthState(next);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setSuccessMessage(null);
      setPassword('');
      setConfirmPassword('');
      masterAuthService.refreshStatus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isSetupMode = !authState.isLoading && !authState.configured && !authState.isAuthenticated;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Voer een geldig e-mailadres in. / Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Voer een wachtwoord in. / Please enter your password.');
      return;
    }

    if (isSetupMode) {
      if (password.length < 8) {
        setErrorMessage(
          'Gebruik minimaal 8 tekens voor het wachtwoord. / Password must be at least 8 characters.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Wachtwoorden komen niet overeen. / Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const result = isSetupMode
        ? await masterAuthService.setupMasterAccount(trimmedEmail, password)
        : await masterAuthService.login(trimmedEmail, password);

      if (!result.success) {
        setErrorMessage(result.error || 'Inloggen mislukt. / Sign in failed.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      setSuccessMessage(
        'Ingelogd · Alle Professional-modules zijn nu ontgrendeld. / Signed in with full Professional access.'
      );
      onAuthenticated?.(trimmedEmail);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await masterAuthService.logout();
      onLoggedOut?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPlayInstructions = async () => {
    const activeEmail = authState.email || 'caelixintel@gmail.com';
    try {
      await navigator.clipboard.writeText(buildGooglePlayReviewText(activeEmail));
      setCopiedPlayGuide(true);
      window.setTimeout(() => setCopiedPlayGuide(false), 2500);
    } catch {
      setErrorMessage('Kopiëren niet toegestaan door de browser. Selecteer de tekst handmatig.');
    }
  };

  const surfaceClass = isDarkTheme
    ? 'bg-zinc-950 border-zinc-800 text-zinc-100'
    : 'bg-white border-zinc-200 text-zinc-950';

  const cardClass = isDarkTheme
    ? 'bg-zinc-900/70 border-zinc-800 text-zinc-200'
    : 'bg-zinc-50 border-zinc-200 text-zinc-900';

  const inputClass = isDarkTheme
    ? 'bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500'
    : 'bg-white border-zinc-300 text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600';

  const mutedText = isDarkTheme ? 'text-zinc-400' : 'text-zinc-600';

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="master-account-modal-title"
        className={`w-full max-w-lg max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden shadow-2xl ${surfaceClass}`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${
            isDarkTheme ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                authState.isAuthenticated
                  ? isDarkTheme
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-emerald-100 text-emerald-800'
                  : isDarkTheme
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {authState.isAuthenticated ? (
                <Crown className="w-5 h-5" />
              ) : (
                <KeyRound className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="master-account-modal-title"
                className="text-base font-bold tracking-tight truncate"
              >
                Hoofdaccount / Reviewer Login
              </h2>
              <p className={`text-xs truncate ${mutedText}`}>
                {authState.isAuthenticated
                  ? 'Professional actief · Server geverifieerd'
                  : 'Beheer & Google Play App Review'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten / Close"
            className={`min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition cursor-pointer shrink-0 ${
              isDarkTheme
                ? 'border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                : 'border-zinc-300 text-zinc-700 hover:bg-zinc-200 hover:text-zinc-950'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {authState.isLoading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <p className={`text-sm ${mutedText}`}>Accountstatus controleren…</p>
            </div>
          ) : authState.isAuthenticated ? (
            <>
              {/* Active Master Account Summary */}
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isDarkTheme
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-emerald-300 bg-emerald-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'
                    }`}
                  />
                  <div className="min-w-0 space-y-1">
                    <p
                      className={`text-sm font-bold ${
                        isDarkTheme ? 'text-emerald-200' : 'text-emerald-950'
                      }`}
                    >
                      Hoofdaccount actief · Professional Ontgrendeld
                    </p>
                    <p
                      className={`text-xs font-mono break-all ${
                        isDarkTheme ? 'text-zinc-200' : 'text-zinc-800'
                      }`}
                    >
                      {authState.email}
                    </p>
                    <p className={`text-xs ${mutedText}`}>
                      Alle 35+ soundscapes, 24/7 Radio, Synchronized Listening, Welzijnsdashboard,
                      Video&apos;s en Geavanceerde Hardware zijn direct beschikbaar.
                    </p>
                  </div>
                </div>

                {authState.source === 'runtime_setup' && (
                  <div
                    className={`p-3 rounded-xl border text-xs leading-relaxed ${
                      isDarkTheme
                        ? 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                        : 'border-amber-300 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <strong className="block font-bold mb-0.5">
                      Let op vóór Google Play publicatie:
                    </strong>
                    Dit account is nu actief in het servergeheugen voor deze sessie. Stel voor
                    blijvende Google Play-beoordelingen ook{' '}
                    <span className="font-mono font-semibold">CAELIX_MASTER_EMAIL</span> en{' '}
                    <span className="font-mono font-semibold">CAELIX_MASTER_PASSWORD</span> in onder{' '}
                    <strong>AI Studio → Settings → Secrets</strong>.
                  </div>
                )}
              </div>

              {/* Google Play Console App Access Helper (English) */}
              <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
                <button
                  type="button"
                  onClick={() => setShowPlayGuide((prev) => !prev)}
                  className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div>
                    <span className="text-sm font-bold block">
                      Google Play Console · App Access Tekst (English)
                    </span>
                    <span className={`text-xs ${mutedText}`}>
                      Kopieer deze Engelse tekst direct naar App content → App access
                    </span>
                  </div>
                  {showPlayGuide ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </button>

                {showPlayGuide && (
                  <div
                    className={`px-4 pb-4 pt-2 border-t space-y-3 ${
                      isDarkTheme ? 'border-zinc-800' : 'border-zinc-200'
                    }`}
                  >
                    <pre
                      className={`p-3 rounded-xl border text-[11px] leading-relaxed whitespace-pre-wrap font-mono overflow-x-auto ${
                        isDarkTheme
                          ? 'bg-zinc-950 border-zinc-800 text-zinc-300'
                          : 'bg-white border-zinc-200 text-zinc-800'
                      }`}
                    >
                      {buildGooglePlayReviewText(authState.email || 'caelixintel@gmail.com')}
                    </pre>
                    <button
                      type="button"
                      onClick={handleCopyPlayInstructions}
                      className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                        copiedPlayGuide
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : isDarkTheme
                          ? 'bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700'
                          : 'bg-zinc-900 border-zinc-900 text-white hover:bg-zinc-800'
                      }`}
                    >
                      {copiedPlayGuide ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Engelse instructies gekopieerd / Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Kopieer Engelse Google Play tekst</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Logout Button */}
              <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isSubmitting}
                  className={`flex-1 min-h-[48px] px-4 py-3 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 ${
                    isDarkTheme
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                      : 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100'
                  }`}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogOut className="w-4 h-4" />
                  )}
                  <span>Uitloggen / Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={`flex-1 min-h-[48px] px-4 py-3 rounded-xl font-bold text-sm transition cursor-pointer ${
                    isDarkTheme
                      ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                      : 'bg-zinc-950 text-white hover:bg-zinc-800'
                  }`}
                >
                  Verder naar de app
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Setup notice when secrets are not yet configured */}
              {isSetupMode ? (
                <div
                  className={`p-3.5 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
                    isDarkTheme
                      ? 'border-amber-500/40 bg-amber-950/25 text-amber-100'
                      : 'border-amber-300 bg-amber-50 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Eerste keer hoofdaccount instellen</span>
                  </div>
                  <p>
                    Er zijn nog geen <span className="font-mono font-semibold">Secrets</span>{' '}
                    ingesteld op de server. Leg hieronder eenmalig je hoofdaccount vast om direct te
                    testen. Vul daarna voor Google Play-publicatie dezelfde waarden in onder{' '}
                    <strong>AI Studio → Settings → Secrets</strong> (
                    <span className="font-mono">CAELIX_MASTER_EMAIL</span> en{' '}
                    <span className="font-mono">CAELIX_MASTER_PASSWORD</span>).
                  </p>
                </div>
              ) : (
                <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${cardClass}`}>
                  Log in met het Caelix hoofd- of Google Play reviewer-account om alle beperkte{' '}
                  <strong>Professional</strong>-modules direct vrij te geven.
                  <span className={`block mt-1 ${mutedText}`}>
                    Sign in with the Master / Google Play Reviewer account to unlock all
                    Professional modules immediately.
                  </span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className={`p-3.5 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
                    isDarkTheme
                      ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                      : 'border-rose-300 bg-rose-50 text-rose-900'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
                    isDarkTheme
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="master-auth-email"
                  className="block text-xs font-semibold"
                >
                  E-mailadres / Email
                </label>
                <input
                  id="master-auth-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="caelixintel@gmail.com"
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputClass}`}
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="master-auth-password"
                  className="block text-xs font-semibold"
                >
                  Wachtwoord / Password
                </label>
                <div className="relative">
                  <input
                    id="master-auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSetupMode ? 'Minimaal 8 tekens' : 'Voer wachtwoord in'}
                    className={`w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl border text-sm outline-none transition ${inputClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                    className={`absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center transition cursor-pointer ${
                      isDarkTheme
                        ? 'text-zinc-400 hover:text-white'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password (Setup mode only) */}
              {isSetupMode && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="master-auth-password-confirm"
                    className="block text-xs font-semibold"
                  >
                    Bevestig wachtwoord / Confirm Password
                  </label>
                  <input
                    id="master-auth-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Herhaal wachtwoord"
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputClass}`}
                  />
                </div>
              )}

              {/* Primary CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>
                  {isSetupMode
                    ? 'Hoofdaccount instellen & inloggen'
                    : 'Inloggen / Sign In'}
                </span>
              </button>

              {/* Privacy Note for normal users */}
              <div
                className={`pt-2 border-t flex items-start gap-2 text-xs ${
                  isDarkTheme ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-600'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <span>
                  Geen account? Reguliere gebruikers gebruiken Caelix Resonance direct zonder
                  inloggen met 100% lokale privacy op dit toestel.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
