import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  HeartHandshake,
  Film,
  User,
  Sparkles,
  MapPin,
  Headphones,
  Speaker,
  CloudOff,
  Heart,
  Clock,
  Sliders,
  Leaf,
  Battery,
  Globe,
  Radio,
  Info,
  Lock,
  Watch,
  Glasses,
  Shield,
  Users,
  Palette,
  Crown,
  ChevronDown,
  ChevronUp,
  Cpu,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { UserProfile } from '../types';
import { useTranslation } from '../i18n/LanguageContext';
import { ProBadge } from './ProBadge';
import { subscriptionTierService } from '../services/subscriptionTierService';
import { masterAuthService, MasterAuthState } from '../services/masterAuthService';
import { ActiveAppAccessMode } from '../types/subscription';

interface MainMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  activeProfile: UserProfile;
  batterySaver: boolean;
  onToggleBatterySaver: (enabled: boolean) => void;
  isLiveHR: boolean;
  heartRate: number;
  timer: any;
  sonyConfig: any;
  activeHeadphoneBrand: any;
  onOpenModal: (modalName: string, lockedReason?: string) => void;
  lastActiveMenuItem?: string | null;
}

export const MainMenuOverlay: React.FC<MainMenuOverlayProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  activeProfile,
  batterySaver,
  onToggleBatterySaver,
  isLiveHR,
  heartRate,
  timer,
  activeHeadphoneBrand,
  onOpenModal,
  lastActiveMenuItem = null,
}) => {
  const { t } = useTranslation();
  const lastActiveRef = useRef<HTMLButtonElement | null>(null);
  const [showAdvancedHardware, setShowAdvancedHardware] = useState(false);
  const [accessMode, setAccessMode] = useState<ActiveAppAccessMode>(() =>
    subscriptionTierService.getActiveMode()
  );
  const [masterAuth, setMasterAuth] = useState<MasterAuthState>(() => masterAuthService.getState());

  useEffect(() => {
    const unsubTier = subscriptionTierService.subscribe((mode) => {
      setAccessMode(mode);
    });
    const unsubAuth = masterAuthService.subscribe((state) => {
      setMasterAuth(state);
    });
    return () => {
      unsubTier();
      unsubAuth();
    };
  }, []);

  const menuItemLabels: Record<string, string> = {
    masterAccount: 'Hoofdaccount / Reviewer Login',
    profile: t.menu?.items?.profile?.title || 'Profiel & Werkgever',
    securitySettings: t.menu?.items?.securitySettings?.title || 'Beveiliging & Privacy',
    lockApp: t.menu?.items?.lockApp?.title || 'App Vergrendeling',
    tvDashboard: t.menu?.items?.tvDashboard?.defaultTitle || 'Akoestisch Welzijnsdashboard',
    introVideo: t.menu?.items?.introVideo?.title || 'Video uitleg',
    smartwatch: t.menu?.items?.smartwatch?.title || 'Smartwatch Companion Hub',
    xrGlasses: t.menu?.items?.xrGlasses?.title || 'Mindroid & XR Meditatie Bril',
    syncListening: t.menu?.items?.syncListening?.title || 'Synchronized Listening',
    autonomousRadio: t.menu?.items?.autonomousRadio?.title || '24/7 Autonoom Radio',
    settings: t.menu?.items?.settings?.title || 'Sound Engine Settings',
    sony: t.menu?.items?.sony?.title || 'Headphone & Connectivity',
    location: t.menu?.items?.location?.title || 'Akoestisch Bioom & Omgeving',
    smartHome: t.menu?.items?.smartHome?.title || 'Smart Home Audio',
    theme: t.menu?.items?.theme?.title || 'Thema & Kleurschema',
    timer: t.menu?.items?.timer?.title || 'Timer & Alarms',
    hr: t.menu?.items?.hr?.title || 'Biometric Heart Rate',
    batterySaver: t.menu?.items?.batterySaver?.title || 'Battery Saver',
    offline: t.menu?.items?.offline?.title || 'Offline Manager',
    language: t.menu?.items?.language?.title || 'Language Settings',
    videoLibrary: t.menu?.items?.videoLibrary?.title || 'Videomodule & Playlist',
    appInfo: t.menu?.items?.appInfo?.title || 'App Info & Disclaimer',
  };

  useEffect(() => {
    if (isOpen && lastActiveMenuItem && lastActiveRef.current) {
      const timerId = setTimeout(() => {
        lastActiveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
      return () => clearTimeout(timerId);
    }
  }, [isOpen, lastActiveMenuItem]);

  if (!isOpen) return null;

  const activeOrg = activeProfile.isIndependent
    ? null
    : activeProfile.organizations?.find((o) => o.id === activeProfile.activeOrganizationId) ||
      activeProfile.organizations?.[0];

  const dashboardTitle = activeOrg
    ? `${activeOrg.shortName || activeOrg.name} Dashboard`
    : activeProfile.isIndependent
    ? t.menu?.items?.tvDashboard?.title || 'Persoonlijk Welzijnsdashboard'
    : t.menu?.items?.tvDashboard?.defaultTitle || 'Akoestisch Welzijnsdashboard';

  const dashboardSubtitle = activeOrg
    ? `${activeOrg.branch || t.menu?.items?.tvDashboard?.desc || 'Akoestisch Welzijnsadvies & Rooster'}`
    : t.menu?.items?.tvDashboard?.desc || 'Akoestisch Welzijnsadvies & Focus';

  const isPoliceOrg = activeOrg?.sector === 'emergency_police';
  const isTvOrg =
    !activeProfile.isIndependent &&
    (activeProfile.isTussenvoorzieningUser || activeOrg?.id === 'org_tussenvoorziening');

  const isLocked = (menuId: string) => !subscriptionTierService.isMenuAllowed(menuId);

  const handleMenuClick = (menuId: string) => {
    if (isLocked(menuId)) {
      const reqTier = subscriptionTierService.getRequiredTierLabelForMenu(menuId);
      const label = menuItemLabels[menuId] || menuId;
      onOpenModal('subscription', `"${label}" vereist het ${reqTier} pakket.`);
      return;
    }
    onOpenModal(menuId);
  };

  const getItemClass = (id: string, defaultBorder: string, defaultBg: string = '') => {
    const locked = isLocked(id);
    if (locked) {
      return isDarkTheme
        ? 'border-zinc-800/70 bg-zinc-900/30 opacity-75 hover:opacity-100 hover:border-amber-500/40'
        : 'border-zinc-200 bg-zinc-100/70 opacity-80 hover:opacity-100 hover:border-amber-400';
    }
    const isLast = lastActiveMenuItem === id;
    if (isLast) {
      return isDarkTheme
        ? 'border-indigo-400 bg-indigo-950/50 ring-2 ring-indigo-500/80 shadow-lg shadow-indigo-500/10'
        : 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/60 shadow-sm';
    }
    return `${defaultBorder} ${defaultBg}`.trim();
  };

  const renderTierIndicator = (id: string, showProBadgeWhenUnlocked = true) => {
    if (isLocked(id)) {
      const reqTier = subscriptionTierService.getRequiredTierLabelForMenu(id);
      return (
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border shrink-0 ${
            isDarkTheme
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
              : 'bg-amber-100 text-amber-950 border-amber-400'
          }`}
        >
          <Lock className="w-2.5 h-2.5" />
          <span>{reqTier}</span>
        </span>
      );
    }
    return showProBadgeWhenUnlocked ? <ProBadge size="xs" /> : null;
  };

  const renderActiveBadge = (id: string) => {
    if (lastActiveMenuItem !== id || isLocked(id)) return null;
    return (
      <span
        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 shrink-0 ${
          isDarkTheme
            ? 'bg-indigo-500/30 text-indigo-300 border-indigo-400/60'
            : 'bg-indigo-100 text-indigo-950 border-indigo-400'
        }`}
      >
        <Sparkles className={`w-3 h-3 ${isDarkTheme ? 'text-indigo-400' : 'text-indigo-700'}`} />
        <span>{t.menu?.lastVisited || 'Laatst bezocht'}</span>
      </span>
    );
  };

  const trialStatus = subscriptionTierService.getTrialStatus();
  const partnerLicense = subscriptionTierService.getPartnerLicense();
  const subscriptionBannerTitle =
    masterAuth.isAuthenticated && accessMode === 'professional'
      ? 'Master Account · Professional'
      : partnerLicense
      ? `Partner Licentie · PRO (${partnerLicense.devicesUsed}/${partnerLicense.maxDevices})`
      : accessMode === 'beta_all_access'
      ? 'Beta: Alle Opties Vrij'
      : accessMode === 'basis'
      ? trialStatus.isActive && trialStatus.registeredEmail
        ? `14d Proef (PRO): ${trialStatus.daysRemaining}d ${trialStatus.hoursRemaining}u over`
        : 'Pakket: Basis (€ 1,99 / € 2,99)'
      : accessMode === 'standaard'
      ? 'Pakket: Standaard (€ 7,99)'
      : 'Pakket: Professional (€ 17,99)';

  const neutralItemBorder = isDarkTheme
    ? 'border-zinc-800 hover:border-zinc-600'
    : 'border-zinc-200 hover:border-zinc-300';
  const neutralItemBg = isDarkTheme ? 'bg-zinc-900/50' : 'bg-zinc-50 hover:bg-zinc-100';
  const subTextClass = isDarkTheme ? 'text-zinc-400' : 'text-zinc-600';

  return (
    <div
      className={`fixed inset-0 z-[45] flex justify-end transition-opacity duration-300 ${
        isDarkTheme ? 'bg-black/60' : 'bg-black/30'
      } backdrop-blur-sm`}
    >
      <div
        className={`w-full max-w-sm h-full shadow-2xl flex flex-col p-6 animate-in slide-in-from-right duration-300 ${
          isDarkTheme ? 'bg-zinc-950 text-zinc-100' : 'bg-white text-zinc-950'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight">{t.menu?.title || 'Menu'}</h2>
            <p className={`text-[11px] ${subTextClass}`}>
              {t.menu?.subtitle || 'Overzicht en snelle navigatie'}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition cursor-pointer ${
              isDarkTheme
                ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
                : 'hover:bg-zinc-200 text-zinc-600 hover:text-zinc-950'
            }`}
            title={t.menu?.close || 'Sluit menu'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Laatst geopend banner */}
        {lastActiveMenuItem && menuItemLabels[lastActiveMenuItem] && (
          <div
            className={`mb-3 p-2.5 rounded-2xl border flex items-center justify-between text-xs animate-in fade-in duration-200 ${
              isDarkTheme
                ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-200'
                : 'border-indigo-300 bg-indigo-50 text-indigo-950'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping shrink-0" />
              <span className="truncate">
                {t.menu?.lastOpened || 'Laatst geopend:'}{' '}
                <strong className={isDarkTheme ? 'text-white' : 'text-zinc-950'}>
                  {menuItemLabels[lastActiveMenuItem]}
                </strong>
              </span>
            </div>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                isDarkTheme
                  ? 'bg-indigo-500/20 text-indigo-300'
                  : 'bg-indigo-200/80 text-indigo-950 font-bold'
              }`}
            >
              {t.menu?.menuActive || 'Actief'}
            </span>
          </div>
        )}

        {/* Abonnement & Proefperiode Banner */}
        <button
          onClick={() => onOpenModal('subscription')}
          className={`mb-4 w-full p-2.5 rounded-2xl border flex items-center justify-between text-left text-xs transition group cursor-pointer ${
            isDarkTheme
              ? 'border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-amber-500/10 hover:border-amber-400'
              : 'border-amber-400 bg-amber-50 hover:bg-amber-100 text-zinc-950'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`p-1.5 rounded-xl shrink-0 ${
                isDarkTheme ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-200 text-amber-950'
              }`}
            >
              <Crown className="w-4 h-4 fill-current" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`font-bold truncate ${isDarkTheme ? 'text-amber-300' : 'text-amber-950'}`}>
                  {subscriptionBannerTitle}
                </span>
                <ProBadge size="xs" />
              </div>
              <p className={`text-[10px] truncate ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Basis (€ 1,99/€ 2,99) &bull; Standaard (€ 7,99) &bull; Pro (€ 17,99) · incl. 21% btw
              </p>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-md border shrink-0 transition ${
              isDarkTheme
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30 group-hover:bg-amber-500 group-hover:text-black'
                : 'bg-amber-200 text-amber-950 border-amber-400 font-bold group-hover:bg-amber-300'
            }`}
          >
            Beheer
          </span>
        </button>

        {/* Hoofdaccount / Google Play Reviewer Login Banner (Always Unlocked) */}
        <button
          onClick={() => onOpenModal('masterAccount')}
          className={`mb-4 w-full min-h-[52px] p-2.5 rounded-2xl border flex items-center justify-between text-left text-xs transition cursor-pointer ${
            masterAuth.isAuthenticated
              ? isDarkTheme
                ? 'border-emerald-500/40 bg-emerald-950/25 hover:border-emerald-400'
                : 'border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-zinc-950'
              : isDarkTheme
              ? 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-600'
              : 'border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-zinc-950'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`p-1.5 rounded-xl shrink-0 ${
                masterAuth.isAuthenticated
                  ? isDarkTheme
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-emerald-200 text-emerald-900'
                  : isDarkTheme
                  ? 'bg-zinc-800 text-zinc-300'
                  : 'bg-zinc-200 text-zinc-800'
              }`}
            >
              {masterAuth.isAuthenticated ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <span className="font-bold block truncate">
                Hoofdaccount / Reviewer Login
              </span>
              <span className={`text-[10px] block truncate ${subTextClass}`}>
                {masterAuth.isAuthenticated
                  ? `${masterAuth.email} · Professional actief`
                  : 'Admin & Google Play Review · Sign In'}
              </span>
            </div>
          </div>
          <span
            className={`text-[10px] font-semibold px-2 py-1 rounded-lg border shrink-0 ${
              masterAuth.isAuthenticated
                ? isDarkTheme
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-emerald-200 text-emerald-950 border-emerald-400'
                : isDarkTheme
                ? 'bg-zinc-800 text-zinc-200 border-zinc-700'
                : 'bg-white text-zinc-900 border-zinc-300'
            }`}
          >
            {masterAuth.isAuthenticated ? 'Actief' : 'Inloggen'}
          </span>
        </button>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 pb-20">
          {/* SECTION 1: AUDIO & OMGEVING (PRIMARY FOCUS FIRST) */}
          <div className="space-y-2">
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>
              {t.menu?.sections?.audioEnvironment || 'Audio & Radio'}
            </h3>

            <button
              ref={lastActiveMenuItem === 'autonomousRadio' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('autonomousRadio')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'autonomousRadio',
                isDarkTheme ? 'border-cyan-500/30 hover:border-cyan-500/60' : 'border-cyan-300 hover:border-cyan-400',
                isDarkTheme ? 'bg-cyan-950/20' : 'bg-cyan-50'
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-cyan-500/20 text-cyan-400' : 'bg-cyan-200 text-cyan-900'}`}>
                <Radio className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-bold">{t.menu?.items?.autonomousRadio?.title || '24/7 Autonoom Radio'}</span>
                  {renderTierIndicator('autonomousRadio')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.autonomousRadio?.desc || 'Programmagids • Live Streams • Sensoren'}
                </div>
              </div>
              {renderActiveBadge('autonomousRadio')}
            </button>

            <button
              ref={lastActiveMenuItem === 'settings' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('settings')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'settings',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-zinc-500/20 text-zinc-300' : 'bg-zinc-200 text-zinc-800'}`}>
                <Sliders className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.settings?.title || 'Sound Engine Settings'}</span>
                  {renderTierIndicator('settings')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.settings?.desc || 'Mixer, Visualizer & Thema'}
                </div>
              </div>
              {renderActiveBadge('settings')}
            </button>

            <button
              ref={lastActiveMenuItem === 'syncListening' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('syncListening')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'syncListening',
                isDarkTheme ? 'border-cyan-500/40 hover:border-cyan-500/70' : 'border-cyan-300 hover:border-cyan-400',
                isDarkTheme ? 'bg-cyan-950/25' : 'bg-cyan-50/70'
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-cyan-500/20 text-cyan-400' : 'bg-cyan-200 text-cyan-900'}`}>
                <Users className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-semibold">{t.menu?.items?.syncListening?.title || 'Synchronized Listening'}</span>
                  {renderTierIndicator('syncListening')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.syncListening?.desc || 'Samen Luisteren • Intervisie • Teams'}
                </div>
              </div>
              {renderActiveBadge('syncListening')}
            </button>

            <button
              ref={lastActiveMenuItem === 'sony' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('sony')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'sony',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className="p-2 rounded-full bg-zinc-500/15 shrink-0" style={{ color: activeHeadphoneBrand.color }}>
                <Headphones className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.sony?.title || 'Headphone & Connectivity'}</span>
                  {renderTierIndicator('sony')}
                </div>
                <div className={`text-xs ${subTextClass}`}>{activeHeadphoneBrand.name}</div>
              </div>
              {renderActiveBadge('sony')}
            </button>

            <button
              ref={lastActiveMenuItem === 'location' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('location')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'location',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
                <MapPin className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.location?.title || 'Akoestisch Bioom & Omgeving'}</span>
                  {renderTierIndicator('location')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.location?.desc || 'Caelix Engine • Realtime adaptatie'}
                </div>
              </div>
              {renderActiveBadge('location')}
            </button>
          </div>

          {/* SECTION 2: ACCOUNT & PROFIEL */}
          <div className="space-y-2">
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 mt-5 ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>
              {t.menu?.sections?.accountProfile || 'Profiel & Privacy'}
            </h3>

            <button
              ref={lastActiveMenuItem === 'profile' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('profile')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'profile',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-800'}`}>
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.profile?.title || 'Profiel & Werkgever'}</span>
                  {activeProfile.isIndependent ? (
                    <span className={`text-[10px] font-mono ${isDarkTheme ? 'text-amber-400' : 'text-amber-800 font-bold'}`}>
                      {t.menu?.items?.profile?.zzp || 'ZZP / Zelfstandig'}
                    </span>
                  ) : activeProfile.organizations && activeProfile.organizations.length > 0 ? (
                    <span className={`text-[10px] font-mono ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-800 font-bold'}`}>
                      {activeProfile.organizations.length} {t.menu?.items?.profile?.employers || 'Werkgever(s)'}
                    </span>
                  ) : null}
                </div>
                <div className={`text-xs truncate ${subTextClass}`}>
                  {activeProfile.name} {activeProfile.organizations?.[0] ? `• ${activeProfile.organizations[0].name}` : ''}
                </div>
              </div>
              {renderActiveBadge('profile')}
            </button>

            <button
              ref={lastActiveMenuItem === 'securitySettings' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('securitySettings')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'securitySettings',
                isDarkTheme ? 'border-indigo-500/30 hover:border-indigo-500/60' : 'border-indigo-200 hover:border-indigo-300',
                isDarkTheme ? 'bg-indigo-950/20' : 'bg-indigo-50/70'
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-800'}`}>
                <Shield className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{t.menu?.items?.securitySettings?.title || 'Beveiliging & Wachtwoorden'}</div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.securitySettings?.desc || 'Pincode, Patroon, Biometrie & Reset'}
                </div>
              </div>
              {renderActiveBadge('securitySettings')}
            </button>

            <button
              onClick={() => handleMenuClick('lockApp')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${neutralItemBorder} ${neutralItemBg}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-700'}`}>
                <Lock className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{t.menu?.items?.lockApp?.title || 'Vergrendel App Nu'}</div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.lockApp?.desc || 'Toon Caelix Vergrendelscherm'}
                </div>
              </div>
            </button>

            <button
              ref={lastActiveMenuItem === 'tvDashboard' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('tvDashboard')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'tvDashboard',
                isDarkTheme
                  ? isPoliceOrg
                    ? 'border-blue-500/30 hover:border-blue-500/60 bg-blue-950/20'
                    : isTvOrg
                    ? 'border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-950/20'
                    : 'border-indigo-500/30 hover:border-indigo-500/60 bg-indigo-950/20'
                  : isPoliceOrg
                  ? 'border-blue-300 hover:border-blue-400 bg-blue-50'
                  : isTvOrg
                  ? 'border-emerald-300 hover:border-emerald-400 bg-emerald-50'
                  : 'border-indigo-300 hover:border-indigo-400 bg-indigo-50'
              )}`}
            >
              <div
                className={`p-2 rounded-full shrink-0 ${
                  isPoliceOrg
                    ? isDarkTheme ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-200 text-blue-900'
                    : isTvOrg
                    ? isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-200 text-emerald-900'
                    : isDarkTheme ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-200 text-indigo-900'
                }`}
              >
                <HeartHandshake className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{dashboardTitle}</span>
                  {renderTierIndicator('tvDashboard')}
                </div>
                <div className={`text-xs truncate ${subTextClass}`}>{dashboardSubtitle}</div>
              </div>
              {renderActiveBadge('tvDashboard')}
            </button>

            {activeProfile.isTussenvoorzieningUser && (
              <button
                ref={lastActiveMenuItem === 'introVideo' ? lastActiveRef : undefined}
                onClick={() => handleMenuClick('introVideo')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                  'introVideo',
                  neutralItemBorder,
                  neutralItemBg
                )}`}
              >
                <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-800'}`}>
                  <Film className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium flex items-center justify-between gap-1">
                    <span className="truncate">{t.menu?.items?.introVideo?.title || 'Video uitleg'}</span>
                    {renderTierIndicator('introVideo')}
                  </div>
                  <div className={`text-xs ${subTextClass}`}>
                    {t.menu?.items?.introVideo?.desc || 'Caelix Intelligence'}
                  </div>
                </div>
                {renderActiveBadge('introVideo')}
              </button>
            )}
          </div>

          {/* SECTION 3: TOOLS & SYSTEEM */}
          <div className="space-y-2">
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 mt-5 ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>
              {t.menu?.sections?.toolsSystem || 'Tools & Systeem'}
            </h3>

            <button
              ref={lastActiveMenuItem === 'theme' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('theme')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'theme',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-800'}`}>
                <Palette className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.theme?.title || 'Thema & Kleurschema'}</span>
                  {renderTierIndicator('theme')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.theme?.desc || 'Android Systeem / Licht / Donker'}
                </div>
              </div>
              {renderActiveBadge('theme')}
            </button>

            <button
              ref={lastActiveMenuItem === 'timer' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('timer')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'timer',
                timer.isRunning ? (isDarkTheme ? 'border-amber-500/40' : 'border-amber-400') : neutralItemBorder,
                timer.isRunning ? (isDarkTheme ? 'bg-amber-900/30' : 'bg-amber-50') : neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-800'}`}>
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.timer?.title || 'Timer & Alarms'}</span>
                  {renderTierIndicator('timer')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.timer?.desc || 'Sleeptimer & Pomodoro'}
                </div>
              </div>
              {renderActiveBadge('timer')}
            </button>

            <button
              ref={lastActiveMenuItem === 'hr' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('hr')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'hr',
                isLiveHR ? (isDarkTheme ? 'border-rose-500/40' : 'border-rose-400') : neutralItemBorder,
                isLiveHR ? (isDarkTheme ? 'bg-rose-900/30' : 'bg-rose-50') : neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-700'}`}>
                <Heart className={`w-4 h-4 ${isLiveHR ? 'animate-pulse' : ''}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="truncate">{t.menu?.items?.hr?.title || 'Biometric Heart Rate'}</span>
                    {renderTierIndicator('hr')}
                  </div>
                  <div className={`text-xs font-mono ${subTextClass}`}>{heartRate} BPM</div>
                </div>
              </div>
              {renderActiveBadge('hr')}
            </button>

            <button
              onClick={() => {
                if (isLocked('batterySaver')) {
                  handleMenuClick('batterySaver');
                } else {
                  onToggleBatterySaver(!batterySaver);
                }
              }}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition cursor-pointer ${
                isLocked('batterySaver')
                  ? isDarkTheme
                    ? 'border-zinc-800/70 bg-zinc-900/30 opacity-75'
                    : 'border-zinc-200 bg-zinc-100/70 opacity-80'
                  : batterySaver
                  ? isDarkTheme
                    ? 'border-emerald-500/40 bg-emerald-900/30'
                    : 'border-emerald-400 bg-emerald-50'
                  : `${neutralItemBorder} ${neutralItemBg}`
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
                  {batterySaver ? <Leaf className="w-4 h-4" /> : <Battery className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium flex items-center gap-1.5">
                    <span>{t.menu?.items?.batterySaver?.title || 'Battery Saver'}</span>
                    {renderTierIndicator('batterySaver')}
                  </div>
                  <div className={`text-xs ${subTextClass}`}>
                    {batterySaver
                      ? t.menu?.items?.batterySaver?.active || 'Eco modus actief'
                      : t.menu?.items?.batterySaver?.disabled || 'Uitgeschakeld'}
                  </div>
                </div>
              </div>
              <div
                className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors shrink-0 ${
                  batterySaver ? 'bg-emerald-500' : isDarkTheme ? 'bg-zinc-700' : 'bg-zinc-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                    batterySaver ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </div>
            </button>

            <button
              ref={lastActiveMenuItem === 'offline' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('offline')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'offline',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-zinc-500/20 text-zinc-300' : 'bg-zinc-200 text-zinc-800'}`}>
                <CloudOff className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.offline?.title || 'Offline Manager'}</span>
                  {renderTierIndicator('offline')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.offline?.desc || 'Modellen downloaden'}
                </div>
              </div>
              {renderActiveBadge('offline')}
            </button>

            <button
              ref={lastActiveMenuItem === 'language' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('language')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'language',
                neutralItemBorder,
                neutralItemBg
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-zinc-500/20 text-zinc-300' : 'bg-zinc-200 text-zinc-800'}`}>
                <Globe className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{t.menu?.items?.language?.title || 'Language Settings'}</div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.language?.desc || 'Nederlands / English / Deutsch / ...'}
                </div>
              </div>
              {renderActiveBadge('language')}
            </button>

            <button
              ref={lastActiveMenuItem === 'videoLibrary' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('videoLibrary')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'videoLibrary',
                isDarkTheme ? 'border-red-500/40 hover:border-red-500/80' : 'border-red-200 hover:border-red-300',
                isDarkTheme ? 'bg-red-950/20' : 'bg-red-50/70'
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-700'}`}>
                <Film className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium flex items-center justify-between gap-1">
                  <span className="truncate">{t.menu?.items?.videoLibrary?.title || 'Videomodule & YouTube Playlist'}</span>
                  {renderTierIndicator('videoLibrary')}
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.videoLibrary?.desc || "Instructievideo's op A-Z volgorde"}
                </div>
              </div>
              {renderActiveBadge('videoLibrary')}
            </button>

            <button
              ref={lastActiveMenuItem === 'appInfo' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('appInfo')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'appInfo',
                isDarkTheme ? 'border-emerald-500/30 hover:border-emerald-500/60' : 'border-emerald-200 hover:border-emerald-300',
                isDarkTheme ? 'bg-emerald-950/20' : 'bg-emerald-50/70'
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
                <Info className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium">{t.menu?.items?.appInfo?.title || 'App Info & Disclaimer'}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                      isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-200 text-emerald-950'
                    }`}
                  >
                    v2026.4
                  </span>
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  {t.menu?.items?.appInfo?.desc || 'Bouw, Updates & Voorwaarden'}
                </div>
              </div>
              {renderActiveBadge('appInfo')}
            </button>

            <button
              ref={lastActiveMenuItem === 'privacy' ? lastActiveRef : undefined}
              onClick={() => handleMenuClick('privacy')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                'privacy',
                isDarkTheme
                  ? 'border-emerald-500/35 hover:border-emerald-400/60'
                  : 'border-emerald-300 hover:border-emerald-400',
                isDarkTheme ? 'bg-emerald-950/20' : 'bg-emerald-50/70'
              )}`}
            >
              <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
                <Shield className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold flex items-center justify-between gap-1">
                  <span className="truncate">Privacybeleid (Google Play)</span>
                </div>
                <div className={`text-xs ${subTextClass}`}>
                  100% lokale privacy, sensoren &amp; openbare URL
                </div>
              </div>
              {renderActiveBadge('privacy')}
            </button>
          </div>

          {/* SECTION 4: COLLAPSIBLE "GEAVANCEERD" (SIMULATED HARDWARE & EXPERIMENTAL TOOLS) */}
          <div
            className={`mt-5 rounded-2xl border overflow-hidden ${
              isDarkTheme ? 'border-zinc-800 bg-zinc-900/40' : 'border-zinc-300 bg-zinc-50'
            }`}
          >
            <button
              type="button"
              onClick={() => setShowAdvancedHardware((prev) => !prev)}
              className={`w-full px-3.5 py-3 flex items-center justify-between text-left transition cursor-pointer ${
                isDarkTheme ? 'hover:bg-zinc-800/50' : 'hover:bg-zinc-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isDarkTheme ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-200 text-zinc-800'
                  }`}
                >
                  <Cpu className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wider">Geavanceerd</div>
                  <div className={`text-[11px] truncate ${subTextClass}`}>
                    Smartwatch, XR-bril & Smart Home simulaties
                  </div>
                </div>
              </div>
              {showAdvancedHardware ? (
                <ChevronUp className={`w-4 h-4 shrink-0 ${subTextClass}`} />
              ) : (
                <ChevronDown className={`w-4 h-4 shrink-0 ${subTextClass}`} />
              )}
            </button>

            {showAdvancedHardware && (
              <div className={`p-2.5 pt-1 space-y-2 border-t ${isDarkTheme ? 'border-zinc-800/80' : 'border-zinc-200'}`}>
                <button
                  ref={lastActiveMenuItem === 'smartwatch' ? lastActiveRef : undefined}
                  onClick={() => handleMenuClick('smartwatch')}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                    'smartwatch',
                    isDarkTheme ? 'border-indigo-500/30 hover:border-indigo-500/60' : 'border-indigo-200 hover:border-indigo-300',
                    isDarkTheme ? 'bg-indigo-950/20' : 'bg-white'
                  )}`}
                >
                  <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-800'}`}>
                    <Watch className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium flex items-center justify-between gap-1">
                      <span className="truncate">{t.menu?.items?.smartwatch?.title || 'Smartwatch Companion Hub'}</span>
                      {renderTierIndicator('smartwatch')}
                    </div>
                    <div className={`text-xs ${subTextClass}`}>
                      {t.menu?.items?.smartwatch?.desc || 'Apple Watch • Wear OS • Garmin'}
                    </div>
                  </div>
                  {renderActiveBadge('smartwatch')}
                </button>

                <button
                  ref={lastActiveMenuItem === 'xrGlasses' ? lastActiveRef : undefined}
                  onClick={() => handleMenuClick('xrGlasses')}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                    'xrGlasses',
                    isDarkTheme ? 'border-emerald-500/30 hover:border-emerald-500/60' : 'border-emerald-200 hover:border-emerald-300',
                    isDarkTheme ? 'bg-emerald-950/20' : 'bg-white'
                  )}`}
                >
                  <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
                    <Glasses className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium flex items-center justify-between gap-1">
                      <span className="truncate">{t.menu?.items?.xrGlasses?.title || 'Mindroid & XR Meditatie Bril'}</span>
                      {renderTierIndicator('xrGlasses')}
                    </div>
                    <div className={`text-xs ${subTextClass}`}>
                      {t.menu?.items?.xrGlasses?.desc || 'Audio-Visual Entrainment (AVE)'}
                    </div>
                  </div>
                  {renderActiveBadge('xrGlasses')}
                </button>

                <button
                  ref={lastActiveMenuItem === 'smartHome' ? lastActiveRef : undefined}
                  onClick={() => handleMenuClick('smartHome')}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${getItemClass(
                    'smartHome',
                    neutralItemBorder,
                    isDarkTheme ? 'bg-zinc-900/50' : 'bg-white'
                  )}`}
                >
                  <div className={`p-2 rounded-full shrink-0 ${isDarkTheme ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-100 text-orange-800'}`}>
                    <Speaker className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium flex items-center justify-between gap-1">
                      <span className="truncate">{t.menu?.items?.smartHome?.title || 'Smart Home Audio'}</span>
                      {renderTierIndicator('smartHome')}
                    </div>
                    <div className={`text-xs ${subTextClass}`}>
                      {t.menu?.items?.smartHome?.desc || 'Speakers & Cast'}
                    </div>
                  </div>
                  {renderActiveBadge('smartHome')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
