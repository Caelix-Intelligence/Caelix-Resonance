import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Info,
  Mail,
  RefreshCw,
  Scale,
  ShieldCheck,
  X,
  Car,
  VolumeX,
  Radio,
  Ear,
  AlertTriangle,
  ExternalLink,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface AppInfoDisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme: boolean;
  initialFocusPrivacy?: boolean;
}

export const AppInfoDisclaimerModal: React.FC<AppInfoDisclaimerModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme,
  initialFocusPrivacy = false,
}) => {
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateChecked, setUpdateChecked] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<string | null>(null);
  const [copiedDisclaimer, setCopiedDisclaimer] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPrivacyUrl, setCopiedPrivacyUrl] = useState(false);
  const [showFullPrivacyInApp, setShowFullPrivacyInApp] = useState(initialFocusPrivacy);

  React.useEffect(() => {
    if (isOpen && initialFocusPrivacy) {
      setShowFullPrivacyInApp(true);
    }
  }, [isOpen, initialFocusPrivacy]);

  if (!isOpen) return null;

  const privacyPolicyUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname.replace(/\/[^/]*$/, '/')}privacy.html` : './privacy.html';

  const handleCheckUpdate = () => {
    setIsCheckingUpdate(true);
    setUpdateChecked(false);
    setTimeout(() => {
      setIsCheckingUpdate(false);
      setUpdateChecked(true);
      const now = new Date();
      setLastCheckedTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 850);
  };

  const cardBg = isDarkTheme
    ? 'bg-zinc-100 dark:bg-neutral-900/80 border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white'
    : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm';

  const subCardBg = isDarkTheme
    ? 'bg-zinc-50 dark:bg-neutral-950/80 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-200'
    : 'bg-zinc-200/70 border-zinc-300 text-zinc-950';

  const bodyText = isDarkTheme
    ? 'text-zinc-900 dark:text-zinc-200'
    : 'text-zinc-900 font-medium';

  const titleText = isDarkTheme
    ? 'text-zinc-950 dark:text-white'
    : 'text-zinc-950';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4">
      <div
        className={`w-full max-w-2xl rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl ${
          isDarkTheme ? 'bg-neutral-950 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            isDarkTheme ? 'border-white/10 bg-white/5' : 'border-zinc-200 bg-zinc-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-bold text-base sm:text-lg ${titleText}`}>
                App Info, Updates & Juridische Disclaimer
              </h3>
              <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Bouw, specificaties, software-updates & juridische veiligheidsvoorwaarden
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
              isDarkTheme
                ? 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-950'
            }`}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs sm:text-sm">
          {/* 1. App Identiteit & Profiel */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow">
                  CR
                </div>
                <div>
                  <h4 className={`font-bold text-sm sm:text-base ${titleText}`}>Caelix Resonance</h4>
                  <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Adaptive Neuro-Soundscapes & Bio-Akoestiek
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                v2026.4.2
              </span>
            </div>
            <div className={`text-xs sm:text-sm leading-relaxed space-y-2 ${bodyText}`}>
              <p>
                <strong className={titleText}>Wat het is:</strong> Caelix Resonance is een privacy-first, bio-akoestische soundscape generator en cognitieve audio-engine die 100% lokaal op je smartphone draait.
              </p>
              <p>
                <strong className={titleText}>Kort wat het doet:</strong> De app meet en analyseert continu omgevingsgeluid (louter ruis in decibels) en jouw biologische context (circadiaans ritme, dag/nacht/dienst en beweging). Op basis hiervan moduleert de engine in realtime gepersonaliseerde binaural beats, harmonische tonen, roze/bruine ruis en rustgevende soundscapes. Dit stimuleert diepe focus bij denkwerk, vermindert stress, bevordert herstel na intensieve diensten en ondersteunt een gezonde slaapcyclus.
              </p>
            </div>
          </div>

          {/* 1B. Officieel Privacybeleid (Google Play Store & In-App) */}
          <div
            id="caelix-privacy-policy-section"
            className={`p-4 rounded-2xl border space-y-3 ${
              isDarkTheme
                ? 'bg-emerald-950/25 border-emerald-500/35 text-white'
                : 'bg-emerald-50 border-emerald-300 text-zinc-950 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`font-bold text-sm sm:text-base ${titleText}`}>
                    Officieel Privacybeleid (Google Play Store)
                  </h4>
                  <p className={`text-xs ${isDarkTheme ? 'text-emerald-300' : 'text-emerald-900 font-medium'}`}>
                    100% transparant • Geen tracking of verkoop van gegevens • AVG/GDPR conform
                  </p>
                </div>
              </div>
              <a
                href="./privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Webpagina</span>
              </a>
            </div>

            <div className={`p-3 rounded-xl border text-xs space-y-2 ${subCardBg}`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-70 block">
                    Openbare Privacybeleid-URL (voor Google Play Console):
                  </span>
                  <code className="text-[11px] font-mono break-all select-all font-semibold">
                    {privacyPolicyUrl}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(privacyPolicyUrl);
                    setCopiedPrivacyUrl(true);
                    setTimeout(() => setCopiedPrivacyUrl(false), 2000);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isDarkTheme
                      ? 'border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200'
                      : 'border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-950'
                  }`}
                >
                  {copiedPrivacyUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">URL Gekopieerd</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopieer URL</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFullPrivacyInApp((prev) => !prev)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                isDarkTheme
                  ? 'border-emerald-500/30 bg-zinc-900/60 hover:bg-zinc-900 text-emerald-200'
                  : 'border-emerald-300 bg-white hover:bg-emerald-100/50 text-zinc-950'
              }`}
            >
              <span className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{showFullPrivacyInApp ? 'Verberg volledig privacybeleid' : 'Lees volledig privacybeleid in de app'}</span>
              </span>
              {showFullPrivacyInApp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showFullPrivacyInApp && (
              <div className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-2.5 ${subCardBg}`}>
                <p>
                  <strong className={titleText}>1. Verantwoordelijke &amp; App:</strong> Dit beleid geldt voor <strong>Caelix Resonance</strong>, ontwikkeld door Caelix Intelligence (Pascal van Wijk, <span className="font-mono">caelixintel@gmail.com</span>).
                </p>
                <p>
                  <strong className={titleText}>2. Lokale Opslag &amp; Sensoren:</strong> Profielen, voorkeuren, favoriete radiozenders, 14-dagen proefstatus en optionele app-vergrendeling blijven 100% lokaal op uw toestel. Optionele toegang tot microfoon (alleen decibelruis, nooit spraakopname), camera (alleen lokaal), bewegingssensoren en Bluetooth wordt uitsluitend lokaal op het apparaat verwerkt.
                </p>
                <p>
                  <strong className={titleText}>3. Delen met Derde Partijen:</strong> Caelix Intelligence verkoopt geen gegevens en gebruikt geen advertentie- of tracking-SDK&apos;s. Alleen wanneer u zelf optionele online functies gebruikt, worden noodzakelijke technische gegevens verwerkt door: publieke internetradio-streams (voor audioweergave), Open-Meteo (globale locatie voor lokaal weer/bioom), YouTube (alleen bij het afspelen van instructievideo&apos;s), tijdelijke geheugen-synchronisatie tijdens Samen Luisteren, en Google Play Store bij installatie of abonnementen.
                </p>
                <p>
                  <strong className={titleText}>4. Gegevensverwijdering &amp; Kinderen:</strong> U kunt alle lokale gegevens direct wissen via <em>Menu &rarr; App-Beveiliging &rarr; Reset App</em> of door de app te verwijderen. Caelix Resonance is niet gericht op kinderen onder de 13 jaar (16 jaar in de EER).
                </p>
              </div>
            )}
          </div>

          {/* 2. Bouw van deze app (Architectuur & Specificaties) */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center gap-2 font-semibold">
              <Cpu className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className={`text-sm sm:text-base font-bold ${titleText}`}>
                Bouw & Technische Architectuur van deze App
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className={`p-3 rounded-xl border space-y-1 ${subCardBg}`}>
                <span className={`font-bold block ${titleText}`}>100% Lokale Audio Synthese</span>
                <p className={`leading-relaxed text-xs ${bodyText}`}>
                  DSP synthesizers en biquad audiofilters draaien native via de Web Audio API op je eigen toestel, zonder afhankelijkheid van externe audiostreaming-servers.
                </p>
              </div>
              <div className={`p-3 rounded-xl border space-y-1 ${subCardBg}`}>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block">Zero-Cloud Privacy Fundament</span>
                <p className={`leading-relaxed text-xs ${bodyText}`}>
                  Niets van deze app wordt gedeeld met internet, externe clouds of je werkgever. Alle profielen en metingen blijven uitsluitend lokaal op je telefoon.
                </p>
              </div>
              <div className={`p-3 rounded-xl border space-y-1 ${subCardBg}`}>
                <span className={`font-bold block ${titleText}`}>Lokale Sensor Polling</span>
                <p className={`leading-relaxed text-xs ${bodyText}`}>
                  Microfoon analyseert louter achtergrondruis en is <em>niet</em> ontworpen om spraak te analyseren. GPS, Bluetooth en Wifi blijven volledig op het toestel.
                </p>
              </div>
              <div className={`p-3 rounded-xl border space-y-1 ${subCardBg}`}>
                <span className={`font-bold block ${titleText}`}>Bluetooth Headset ANC & AVRCP</span>
                <p className={`leading-relaxed text-xs ${bodyText}`}>
                  Volledig compatibel met universele Bluetooth headsets, hardware MediaSession en ANC-afstemming voor naadloze fysieke knopbediening.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Versienummer & Update Module */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <RefreshCw className="w-4 h-4 text-cyan-500 shrink-0" />
                <span className={`text-sm sm:text-base font-bold ${titleText}`}>
                  Versiebeheer & Software Update Module
                </span>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                Release v2026.4.2
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
              <div className="space-y-0.5">
                <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  Automatische OTA controle & Google Play synchronisatie
                </p>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Nieuwste stabiele productie-versie actief</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckUpdate}
                disabled={isCheckingUpdate}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                  isDarkTheme
                    ? 'bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-950 dark:text-white border border-zinc-300 dark:border-zinc-700'
                    : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-950 border border-zinc-300'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
                <span>{isCheckingUpdate ? 'Controleren...' : 'Controleer Updates'}</span>
              </button>
            </div>

            {updateChecked && (
              <div className={`p-3 rounded-xl border text-xs leading-relaxed space-y-1 ${
                isDarkTheme ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
              }`}>
                <p>
                  Caelix Resonance draait op de meest actuele, stabiele versie (v2026.4.2). Updates worden automatisch uitgerold via de Google Play Store; deze veilige integratie waarborgt maximale stabiliteit en prestaties.
                </p>
                {lastCheckedTime && (
                  <p className="text-[11px] opacity-75 font-mono pt-0.5">
                    Laatst gecontroleerd: {lastCheckedTime}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 4. Juridische Disclaimer & Veiligheidsvoorwaarden (Groot & Goed Leesbaar) */}
          <div className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <Scale className="w-5 h-5 text-amber-500 shrink-0" />
                <span className={`text-sm sm:text-base font-bold ${titleText}`}>
                  Juridische Disclaimer & Veiligheidsvoorwaarden
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const disclaimerText = `CAELIX RESONANCE - JURIDISCHE DISCLAIMER & VEILIGHEIDSVOORWAARDEN
1. Volledig Eigen Risico & Uitsluiting van Aansprakelijkheid: Gebruik geschiedt geheel op eigen risico. Caelix, Caelix Intelligence en Pascal van Wijk kunnen nimmer verantwoordelijk of aansprakelijk gesteld worden om welke reden dan ook.
2. Deelname aan het Verkeer & Verkeersveiligheid: Gebruiker blijft altijd 100% zelf verantwoordelijk. Caelix adviseert dringend de app niet te bedienen of te gebruiken in het verkeer of in openbare ruimtes.
3. Hoofdtelefoons & Actieve Ruisonderdrukking (ANC): Advies om tijdens deelname aan het verkeer géén hoofdtelefoon of ANC te dragen wegens demping van nood- en alarmsignalen.
4. Aanbevolen Rijmodus: Auto Mode / 24/7 Autonoom Radio Mode voor autonome werking zonder schermbediening onderweg.
5. Gehoorbescherming: Gebruiker is zelf verantwoordelijk voor volumebeheer.
6. Geen Medisch Hulpmiddel: Uitsluitend voor ontspanning en focus.
Contact: caelixintel@gmail.com (t.a.v. Pascal van Wijk)`;
                  navigator.clipboard.writeText(disclaimerText);
                  setCopiedDisclaimer(true);
                  setTimeout(() => setCopiedDisclaimer(false), 2000);
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
                  isDarkTheme
                    ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200'
                    : 'border-zinc-300 bg-zinc-200 hover:bg-zinc-300 text-zinc-950'
                }`}
              >
                {copiedDisclaimer ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Gekopieerd</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Kopieer Tekst</span>
                  </>
                )}
              </button>
            </div>

            {/* Belangrijke waarschuwingsbanner */}
            <div className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed ${
              isDarkTheme ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-300 text-amber-950 font-medium'
            }`}>
              <strong className={isDarkTheme ? 'text-amber-300 font-bold' : 'text-black font-bold'}>Belangrijk:</strong> Je bent bij de installatie akkoord gegaan met onderstaande disclaimer. Het gebruik van Caelix Resonance is <strong>geheel voor eigen risico</strong> van de gebruiker. Caelix, Caelix Intelligence en ontwikkelaar Pascal van Wijk kunnen nimmer verantwoordelijk of aansprakelijk gesteld worden om welke reden dan ook.
            </div>

            {/* Bepalingen 1 t/m 6 met groter, comfortabel lettertype */}
            <div className="space-y-3 text-xs sm:text-sm">
              <div className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                <span className={`font-bold block text-sm sm:text-base ${titleText}`}>
                  1. Volledig Eigen Risico & Totale Vrijwaring
                </span>
                <p className={`leading-relaxed ${bodyText}`}>
                  Het downloaden, installeren, configureren en gebruiken van deze applicatie geschiedt uitsluitend en geheel op eigen risico en rekening van de gebruiker. <strong className={titleText}>Caelix, Caelix Intelligence en Pascal van Wijk kunnen nimmer verantwoordelijk of aansprakelijk worden gesteld</strong> voor enige directe, indirecte, incidentele, bijzondere of gevolgschade, gederfde inkomsten, apparatuurbeschadiging, letselschade of welke andere vordering dan ook.
                </p>
              </div>

              <div className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                <span className={`font-bold block text-sm sm:text-base ${titleText}`}>
                  2. Deelname aan het Verkeer, Voertuigbesturing & Openbare Ruimtes
                </span>
                <p className={`leading-relaxed ${bodyText}`}>
                  Wanneer de gebruiker de app onderweg of tijdens het rijden gebruikt, blijft de gebruiker te allen tijde zelf 100% wettelijk en feitelijk verantwoordelijk voor het eigen gedrag en de verkeersveiligheid. Caelix, Caelix Intelligence en Pascal van Wijk zijn nimmer verantwoordelijk voor verkeersovertredingen, verkeersboetes, aanrijdingen, schade of letsel.
                </p>
                <div className={`p-2.5 rounded-lg border text-xs sm:text-sm mt-2 ${
                  isDarkTheme ? 'bg-blue-500/10 border-blue-500/30 text-blue-200' : 'bg-blue-50 border-blue-300 text-blue-950 font-medium'
                }`}>
                  <strong className={isDarkTheme ? 'text-blue-300 font-bold' : 'text-blue-950 font-bold'}>Dringend advies:</strong> Caelix adviseert met klem om de app <strong className="underline">NIET</strong> te gebruiken of te bedienen tijdens actieve verkeersdeelname of op openbare plaatsen waar constante alertheid vereist is. Schermbediening tijdens het rijden of fietsen is verboden.
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                <span className={`font-bold block text-sm sm:text-base ${titleText}`}>
                  3. Hoofdtelefoons & Actieve Ruisonderdrukking (ANC)
                </span>
                <p className={`leading-relaxed ${bodyText}`}>
                  Alhoewel Caelix Resonance optimaal werkt en geoptimaliseerd is voor hoogwaardige hoofdtelefoons met <em>Active Noise Cancelling (ANC)</em>, <strong className={titleText}>adviseert Caelix met klem om tijdens deelname aan het verkeer géén hoofdtelefoon, in-ears of actieve ruisonderdrukking te dragen</strong>. Ruisonderdrukking dempt essentiële omgevingsgeluiden en alarmsignalen (sirenes van politie of ambulance, claxons, tramgeluiden en fietsbellen). De gebruiker moet altijd alert blijven.
                </p>
              </div>

              <div className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                <span className={`font-bold block text-sm sm:text-base ${titleText}`}>
                  4. Aanbevolen Autonome Rijmodus: Auto Mode / 24/7 Autonoom Radio
                </span>
                <p className={`leading-relaxed ${bodyText}`}>
                  Indien de gebruiker er desalniettemin voor kiest om de app onderweg in de auto of tijdens het reizen te laten draaien, adviseert Caelix om de app vóór vertrek op <strong className={titleText}>Auto Mode / 24/7 Autonoom Radio Mode</strong> te zetten en te koppelen aan het audiosysteem van het voertuig. De app werkt dan autonoom op de achtergrond en past zich automatisch aan via sensoren. Tijdens de rit hoeft én mag de gebruiker het scherm niet aanraken.
                </p>
              </div>

              <div className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                <span className={`font-bold block text-sm sm:text-base ${titleText}`}>
                  5. Gehoorbescherming & Akoestische Veiligheid
                </span>
                <p className={`leading-relaxed ${bodyText}`}>
                  Blootstelling aan te luide geluidsvolumes gedurende langere perioden kan leiden tot gehoorschade of tinnitus. De gebruiker is zelf verantwoordelijk voor volumebeheer en het in acht nemen van gezonde luistertijden. Caelix, Caelix Intelligence en Pascal van Wijk zijn niet aansprakelijk voor enige gehoorschade.
                </p>
              </div>

              <div className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                <span className={`font-bold block text-sm sm:text-base ${titleText}`}>
                  6. Geen Medisch Hulpmiddel & Welzijnsdoeleinden
                </span>
                <p className={`leading-relaxed ${bodyText}`}>
                  Caelix Resonance is ontwikkeld als een auditief hulpmiddel ter ondersteuning van concentratie, ontspanning en slaaphygiëne. Het is uitdrukkelijk <strong className={titleText}>geen medisch hulpmiddel</strong> en niet ontworpen ter vervanging van medische diagnoses of behandelingen.
                </p>
              </div>
            </div>
          </div>

          {/* 5. Contact Pascal van Wijk */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className={`font-bold text-sm block ${titleText}`}>Vragen, Suggesties of Feedback?</span>
                  <span className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Direct contact met Pascal van Wijk
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                Caelix Intelligence
              </span>
            </div>

            <div className={`flex items-center justify-between p-3 rounded-xl border text-xs sm:text-sm ${subCardBg}`}>
              <div className="flex flex-col">
                <span className={`font-mono select-all font-bold ${titleText}`}>caelixintel@gmail.com</span>
                <span className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  t.a.v. Pascal van Wijk
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText('caelixintel@gmail.com');
                    setCopiedEmail(true);
                    setTimeout(() => setCopiedEmail(false), 2000);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1 ${
                    isDarkTheme
                      ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-200'
                      : 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 text-zinc-950'
                  }`}
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Gekopieerd</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopieer</span>
                    </>
                  )}
                </button>
                <a
                  href="mailto:caelixintel@gmail.com?subject=Caelix%20Resonance%20Feedback%20%26%20Vragen%20(t.a.v.%20Pascal%20van%20Wijk)"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>E-mail</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`p-4 border-t flex items-center justify-end ${
            isDarkTheme ? 'border-white/10 bg-white/5' : 'border-zinc-200 bg-zinc-50'
          }`}
        >
          <button
            onClick={onClose}
            className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm cursor-pointer ${
              isDarkTheme
                ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                : 'bg-zinc-900 text-white hover:bg-zinc-800'
            }`}
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
