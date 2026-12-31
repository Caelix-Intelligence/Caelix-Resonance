import { TussenvoorzieningScenarioAdvice } from '../types';

export const TUSSENVOORZIENING_ADVICE_DATABASE: TussenvoorzieningScenarioAdvice[] = [
  // --- ONDERSTEUNEND BEGELEIDER: ACUUT & WERKVLOER ---
  {
    id: 'tv-de-escalatie-acute',
    title: 'Acute De-escalatie in de Huiskamer / Inloop',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Oplopende verbale spanning tussen cliënten in de centrale ontmoetingsruimte of tijdens de soepronde.',
    recommendedSoundscapeId: 'relax',
    frequencyHz: 10.0,
    noiseType: 'Roze ruis met gedempte harmonische boventonen',
    durationMin: 20,
    psychologicalMechanism:
      'Alpha-golven (10 Hz) stimuleren neurotransmitters zoals GABA, wat de fysiologische reactie op stressprikkels en auditieve overstimulatie dempt bij zowel cliënt als begeleider.',
    operationalTip:
      'Zet het geluid zachtjes op de centrale Bluetooth speaker of draag één oortje met HearThrough zodat je alert blijft op de ruimte.',
  },
  {
    id: 'tv-micro-aarding-tussen-bezoeken',
    title: '5-Minuten Micro-Aarding Tussen Huisbezoeken',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['dagdienst'],
    situationContext: 'Onderweg op de fiets of in het openbaar vervoer tussen twee intensieve ambulante woonbegeleidingen in Utrecht.',
    recommendedSoundscapeId: 'recovery',
    frequencyHz: 7.83,
    noiseType: 'Schumann resonantie + boswind',
    durationMin: 10,
    psychologicalMechanism:
      'Theta-frequenties (7.83 Hz) ondersteunen snelle cognitieve clearing en aarding, waardoor overgedragen stress van het vorige cliëntgesprek niet meegenomen wordt naar het volgende huisbezoek.',
    operationalTip:
      'Zet je koptelefoon op transparantiemodus (spraakfocus) en loop of fiets 5 minuten met een bewuste, langzame neusademhaling. Voel je voeten op de pedalen of stoep.',
  },
  {
    id: 'tv-incident-ontlading',
    title: 'Post-Incident Decompressie & Emotionele Reset',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['dagdienst', 'avonddienst', 'nachtdienst'],
    situationContext: 'Direct na een verbaal incident, medische noodsituatie of agressieve escalatie op de opvang.',
    recommendedSoundscapeId: 'breathing_pacer',
    frequencyHz: 6.0,
    noiseType: 'Zachte harmonische oceaanadem',
    durationMin: 15,
    psychologicalMechanism:
      'Vaguszenuw-stimulatie via het 4-7-8 adempatroon synchroon met 6 Hz theta-golven verlaagt acuut de cortisol- en adrenalinepiek in het bloed van de begeleider.',
    operationalTip:
      'Trek je 10 minuten terug in het kantoor of de rustruimte. Doe je ogen dicht en volg de ademhaling van de Caelix visualizer. Deel daarna pas je ervaring in het team.',
  },
  {
    id: 'tv-rapportage-flow',
    title: 'Rapportage & Overdracht Focus',
    targetRole: 'beide',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Het laatste uur van de dienst: nauwkeurige verslaglegging in het cliëntvolgsysteem onder tijdsdruk.',
    recommendedSoundscapeId: 'focus',
    frequencyHz: 18.0,
    noiseType: 'Bruine ruis + 432Hz focuspuls',
    durationMin: 35,
    psychologicalMechanism:
      'Beta-golven (18 Hz) activeren de prefrontale cortex voor werkgeheugen, concentratie en snelle synthese van gebeurtenissen, terwijl de bruine ruis afleidende praatgeluiden van collega\'s blokkeert.',
    operationalTip:
      'Zet actieve ruisonderdrukking (ANC) op maximaal. Schakel je meldingen tijdelijk uit en rond alle rapportages in één ononderbroken flow af.',
  },

  // --- LEIDINGGEVENDE / TEAMLEIDER: OVERZICHT & VEERKRACHT ---
  {
    id: 'tv-leiding-crisisevaluatie',
    title: 'Helderheid & Kalmte bij Complexe Zorgescalaties',
    targetRole: 'leidinggevende',
    shifts: ['dagdienst'],
    situationContext: 'Crisisoverleg met politie, GGZ crisisdienst, gemeente of wijkteam over een ontwrichte opvangsituatie.',
    recommendedSoundscapeId: 'clear_wave',
    frequencyHz: 12.0,
    noiseType: 'Gestructureerde harmonische resonantie',
    durationMin: 20,
    psychologicalMechanism:
      'SMR (Sensorimotor Rhythms, 12-15 Hz) verhoogt emotionele beheersing en executive decision-making. Het voorkomt dat je meegaat in de paniek van de situatie.',
    operationalTip:
      'Luister 5 minuten vóór het tripartite- of casusoverleg. Noteer de 3 kernprioriteiten: veiligheid bewoners, bescherming team, wettelijke kaders.',
  },
  {
    id: 'tv-leiding-team-intervisie',
    title: 'Empathische Aanwezigheid bij Intervisie & Coaching',
    targetRole: 'leidinggevende',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Eén-op-één reflectiegesprek met een begeleider die dreigt uit te vallen door compassie-moeheid.',
    recommendedSoundscapeId: 'relax',
    frequencyHz: 9.0,
    noiseType: 'Warme organische akoestiek',
    durationMin: 15,
    operationalTip:
      'Gebruik deze soundscape als subtiele achtergrond in je werkkamer om een veilige, onthaaste sfeer te creëren waarin de medewerker zich echt durft uit te spreken.',
    psychologicalMechanism:
      'Laag-alpha akoestiek stimuleert oxytocine-aanmaak en wederzijds vertrouwen bij interpersoonlijke coaching en evaluatie.',
  },
  {
    id: 'tv-leiding-werk-prive-afsluiting',
    title: 'Werk-Privé Transitie & Mentale Decharge',
    targetRole: 'leidinggevende',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Na een werkdag vol telefoontjes over bezetting, incidenten en budgetten de knop omzetten voor thuis.',
    recommendedSoundscapeId: 'hibernation',
    frequencyHz: 5.5,
    noiseType: 'Nachtbos & zachte regen',
    durationMin: 20,
    psychologicalMechanism:
      'Theta-frequenties stimuleren de overgang van analytisch probleemoplossen naar ontspannen zijn, waardoor je de verantwoordelijkheid van De Tussenvoorziening op de werkvloer laat.',
    operationalTip:
      'Start deze soundscape in de auto of trein naar huis. Leg je werktelefoon in je tas en kijk bewust naar buiten.',
  },

  // --- NACHTDIENST: WAKKERE WACHT & SLAAPWACHT HERSTEL ---
  {
    id: 'tv-nacht-circadian-dip',
    title: 'Wakkere Wacht: 03:00 Bioritme Dip Doorbreken',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['nachtdienst'],
    situationContext: 'Tussen 02:30 en 05:00 wanneer de lichaamstemperatuur daalt en de biologische vermoeidheid piekt.',
    recommendedSoundscapeId: 'study',
    frequencyHz: 40.0,
    noiseType: 'Heldere binaural puls met lichte hoge frequenties',
    durationMin: 30,
    psychologicalMechanism:
      'Gamma-golven (40 Hz) stimuleren neurale synchronie en verhogen waakzaamheid en reactiesnelheid zonder dat je hartslag onrustig wordt door overmatige cafeïne-inname.',
    operationalTip:
      'Combineer deze soundscape met een ronde door het pand, drink een glas koud water en doe een korte rekoefening in het teamkantoor.',
  },
  {
    id: 'tv-nacht-slaapwacht-transitie',
    title: 'Slaapwacht: Snelle Delta-Diepeslaap Transitie',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['nachtdienst'],
    situationContext: 'Als slaapwacht op locatie mag je slapen, maar je moet snel in diepe slaap raken ondanks verhoogde alertheid.',
    recommendedSoundscapeId: 'deeper_sleep',
    frequencyHz: 1.8,
    noiseType: 'Zware diepe bruine ruis',
    durationMin: 45,
    psychologicalMechanism:
      'Diepe Delta-binaural beats (1.5 - 2 Hz) forceren slow-wave sleep (N3 stadium), waardoor je lichaam maximaal herstelt zelfs in kortere slaapblokken.',
    operationalTip:
      'Zet de slaaptimer van de app op 45 minuten met Smart Fade-out. Draag comfortabele slaap-oordopjes of zet de telefoon op nachtkastje.',
  },
  {
    id: 'tv-post-nacht-dagslaap',
    title: 'Post-Nachtdienst Dagslaap & Omgevingsmaskering',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['nachtdienst'],
    situationContext: 'Overdag slapen om 09:00 na de ochtendoverdracht, terwijl buiten straat- en verkeersgeluid klinkt.',
    recommendedSoundscapeId: 'sleep',
    frequencyHz: 2.2,
    noiseType: 'Continue regen & bruine ruis akoestisch gordijn',
    durationMin: 90,
    psychologicalMechanism:
      'De continue spectrum-bruine ruis maskeert onverwachte stadsgeluiden (bouwvakkers, fietsers, vuilniswagens) waardoor de slaaparchitectuur niet wordt onderbroken door arousal-reacties.',
    operationalTip:
      'Verduister je slaapkamer 100%, zet je telefoon in vliegtuigstand en laat de soundscape continu draaien op de achtergrond.',
  },

  // --- AVONDDIENST: AVONDETEN & BEDTIJD RUST ---
  {
    id: 'tv-avond-eten-inloop',
    title: 'Rustige Ambiance tijdens Avondmaaltijd / Smulhuis',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['avonddienst'],
    situationContext: 'Rond 17:30 - 19:00 wanneer bewoners samenkomen om te eten; verhoogd risico op prikkels en wrijving.',
    recommendedSoundscapeId: 'rainy_walk',
    frequencyHz: 9.5,
    noiseType: 'Zachte akoestische regendruppels & warmte',
    durationMin: 60,
    psychologicalMechanism:
      'Natuurlijke hydrofiele geluiden (regen, kabbelend water) activeren het parasympathische spijsverteringssysteem (rest and digest) en reduceren vocale competitie aan tafel.',
    operationalTip:
      'Draai deze preset op zacht niveau in de eetruimte. Bewoners ervaren het onbewust als een warme, veilige schuilplaats.',
  },
  {
    id: 'tv-avond-bedtijd-ontprikkeling',
    title: 'Nachtrust Voorbereiding voor Bewoners (21:00 - 23:00)',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['avonddienst'],
    situationContext: 'Overgang naar de nacht op de woonvoorziening; spanningen over slapen of medicatie-inname.',
    recommendedSoundscapeId: 'sleep',
    frequencyHz: 3.5,
    noiseType: 'Theta-delta grens ruis met zachte harp-chimes',
    durationMin: 45,
    psychologicalMechanism:
      'De geleidelijke vertraging van het tempo van 70 naar 52 BPM synchroniseert fysiologisch de ademhaling en hartslag van onrustige bewoners naar beneden.',
    operationalTip:
      'Zet de verlichting in de gangen en huiskamer alvast op warm gedimd licht en schakel deze soundscape in vóór de formele bedtijd.',
  },
];

// --- POLITIE & HANDHAVING SCENARIO-ADVIES (NATIONALE POLITIE / VEILIGHEIDSREGIO) ---
export const POLICE_ADVICE_DATABASE: TussenvoorzieningScenarioAdvice[] = [
  {
    id: 'pol-p1-adrenaline-cooldown',
    title: 'Adrenaline Cooldown na Prioriteit 1 Spoedinzet',
    targetRole: 'ondersteunend_begeleider', // Operationeel / Noodhulp
    shifts: ['dagdienst', 'avonddienst', 'nachtdienst'],
    situationContext: 'Direct na een zware achtervolging, aanhouding met verzet, vuurwapeninzet of spoedrit met sirene.',
    recommendedSoundscapeId: 'recovery',
    frequencyHz: 5.0,
    noiseType: 'Diepe aarde resonantie & oceaanruis',
    durationMin: 10,
    psychologicalMechanism:
      '5 Hz theta-pulsen verlagen acuut de adrenaline- en cortisolspiegel na sympathische hyper-alertheid, waardoor de hartslag daalt en tunnelvisie verdwijnt.',
    operationalTip:
      'Neem na de melding 5 tot 10 minuten in het dienstvoertuig of op het bureau vóórdat je begint met de administratieve afhandeling.',
  },
  {
    id: 'pol-pv-rapportage-flow',
    title: 'Proces-Verbaal & Mutatie Focus (BVH / Meos)',
    targetRole: 'beide',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Nauwkeurige en juridisch sluitende verslaglegging in het politiesysteem onder tijdsdruk vóór einde dienst.',
    recommendedSoundscapeId: 'focus',
    frequencyHz: 18.0,
    noiseType: 'Bruine ruis + 432Hz focuspuls',
    durationMin: 35,
    psychologicalMechanism:
      'Beta-golven (18 Hz) activeren het werkgeheugen en feitenreconstructie, terwijl de diepe bruine ruis het rumoer op het wijkbureau effectief dempt.',
    operationalTip:
      'Zet de koptelefoon op actieve ruisonderdrukking (ANC) en werk in één ononderbroken flow je proces-verbaal uit.',
  },
  {
    id: 'pol-wakkere-surveillance-0330',
    title: 'Nachtdienst: 03:30 Alertheid & Surveillance Focus',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['nachtdienst'],
    situationContext: 'Tussen 03:00 en 05:00 uur tijdens nachtelijke surveillance wanneer de natuurlijke waakzaamheid en lichaamstemperatuur dippen.',
    recommendedSoundscapeId: 'study',
    frequencyHz: 40.0,
    noiseType: 'Heldere binaural gamma-puls met lichte hoge frequenties',
    durationMin: 25,
    psychologicalMechanism:
      'Gamma-golven (40 Hz) verhogen auditieve en visuele reactietijd en mentale helderheid zonder dat je hartslag onrustig wordt door overmatige cafeïne-inname.',
    operationalTip:
      'Schakel deze frequentie in tijdens de surveillance of pauze op het bureau en drink een glas koud water.',
  },
  {
    id: 'pol-post-nachtdienst-dagslaap',
    title: 'Post-Nachtdienst Dagslaap & Omgevingsmaskering',
    targetRole: 'ondersteunend_begeleider',
    shifts: ['nachtdienst'],
    situationContext: 'Overdag slapen na de ochtendbriefing en overdracht, terwijl buiten straat- en verkeersgeluid klinkt.',
    recommendedSoundscapeId: 'sleep',
    frequencyHz: 2.2,
    noiseType: 'Continue regen & bruine ruis akoestisch gordijn',
    durationMin: 90,
    psychologicalMechanism:
      'De continue spectrum-bruine ruis maskeert onverwachte buitengeluiden (verkeer, deurbel, bouwvakkers) waardoor slow-wave delta-slaap ongestoord blijft.',
    operationalTip:
      'Verduister je slaapkamer volledig, zet je telefoon op niet-storen en laat de soundscape zachtjes draaien.',
  },
  {
    id: 'pol-debriefing-heftig-incident',
    title: 'Debriefing & Emotionele Decompressie na Incident',
    targetRole: 'leidinggevende',
    shifts: ['dagdienst', 'avonddienst', 'nachtdienst'],
    situationContext: 'Gestructureerde nabespreking of collegiale ondersteuning (TBO / BOT) na een ingrijpende inzet.',
    recommendedSoundscapeId: 'breathing_pacer',
    frequencyHz: 6.0,
    noiseType: 'Warme organische akoestiek & 4-7-8 adembegeleiding',
    durationMin: 15,
    psychologicalMechanism:
      'Activeert de nervus vagus en stimuleert emotionele aarding en verwerking vóórdat de collega\'s van de noodhulp naar huis gaan.',
    operationalTip:
      'Zet de soundscape zachtjes aan in de debriefingruimte tijdens de decompressiefase.',
  },
  {
    id: 'pol-leiding-crisis-coordinatie',
    title: 'Crisiscoördinatie & Besluitvaardigheid (OvD / Coördinator)',
    targetRole: 'leidinggevende',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Grootschalige inzet, openbare orde handhaving of afstemming met burgemeester, brandweer en ambulance.',
    recommendedSoundscapeId: 'clear_wave',
    frequencyHz: 12.0,
    noiseType: 'Gestructureerde harmonische resonantie',
    durationMin: 20,
    psychologicalMechanism:
      'Sensorimotor Rhythms (12 Hz) versterken executive functies en stressresistentie bij complexe besluitvorming onder hoge operationele druk.',
    operationalTip:
      'Luister 5 minuten vóór de operationele briefing om met kalmte en overzicht de leiding te nemen.',
  },
  {
    id: 'pol-transitierit-naar-huis',
    title: 'Transitierit naar Huis & Mentale Decharge',
    targetRole: 'beide',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'In de auto of trein na een veeleisende dienst: de knop omzetten van waakzame politieman naar partner en gezin.',
    recommendedSoundscapeId: 'hibernation',
    frequencyHz: 5.5,
    noiseType: 'Nachtbos & rustgevende harmonische drones',
    durationMin: 20,
    psychologicalMechanism:
      'Helpt het autonome zenuwstelsel te ontladen van continue omgevingsscans en hyper-alertheid.',
    operationalTip:
      'Luister tijdens de rit naar huis en laat de professionele waakzaamheid bewust achter je.',
  },
];

// --- ALGEMENE ORGANISATIES & ZELFSTANDIGEN SCENARIO-ADVIES ---
export const GENERAL_WELLNESS_ADVICE_DATABASE: TussenvoorzieningScenarioAdvice[] = [
  {
    id: 'gen-focus-diep',
    title: 'Diepe Focus & Complexe Taakuitvoering',
    targetRole: 'beide',
    shifts: ['dagdienst'],
    situationContext: 'Intensieve denkwerkzaamheden, data-analyse, rapportage of strategische planning zonder afleiding.',
    recommendedSoundscapeId: 'focus',
    frequencyHz: 16.0,
    noiseType: 'Bruine ruis met 432 Hz focuspuls',
    durationMin: 45,
    psychologicalMechanism:
      'Neurale synchronisatie in het bèta-spectrum versterkt het werkgeheugen en beschermt tegen notificatiedruk en kantoorgeluiden.',
    operationalTip:
      'Zet de soundscape aan met ruisonderdrukking op je headset en reserveer een 45-minuten blok in je agenda.',
  },
  {
    id: 'gen-stress-ontlading',
    title: 'Post-Meeting Decompressie & Stress-Ontlading',
    targetRole: 'beide',
    shifts: ['dagdienst', 'avonddienst'],
    situationContext: 'Direct na een beladen overleg, deadline-stress of conflictsituatie op de werkvloer.',
    recommendedSoundscapeId: 'recovery',
    frequencyHz: 7.83,
    noiseType: 'Zachte bosbries en natuurlijke boventonen',
    durationMin: 15,
    psychologicalMechanism:
      'Schumann resonantie herstelt het evenwicht tussen het sympathische en parasympathische zenuwstelsel.',
    operationalTip:
      'Neem 10 minuten pauze zonder beeldscherm. Sluit de ogen en adem rustig door de neus.',
  },
  {
    id: 'gen-circadian-dip',
    title: 'Middagdip Doorbreken & Alertheid Herstellen',
    targetRole: 'beide',
    shifts: ['dagdienst'],
    situationContext: 'Rond 14:00 - 15:30 uur wanneer het biologische energieniveau tijdelijk inzakt.',
    recommendedSoundscapeId: 'clear_wave',
    frequencyHz: 14.0,
    noiseType: 'Frisse akoestische golven',
    durationMin: 20,
    psychologicalMechanism:
      'Verhoogt de sensorische prikkelverwerking en cognitieve alertheid zonder hartkloppingen van cafeïne.',
    operationalTip:
      'Combineer met een korte wandeling of een glas koud water.',
  },
  {
    id: 'gen-werk-prive',
    title: 'Werk-Privé Decharge & Avondovergang',
    targetRole: 'beide',
    shifts: ['avonddienst', 'dagdienst'],
    situationContext: 'Onderweg naar huis of bij het afsluiten van de thuiswerkplek.',
    recommendedSoundscapeId: 'hibernation',
    frequencyHz: 5.5,
    noiseType: 'Kalme schemerakoestiek',
    durationMin: 20,
    psychologicalMechanism:
      'Theta-golven faciliteren het loslaten van actielijstjes en brengen het zenuwstelsel in een ontspannen thuismindset.',
    operationalTip:
      'Klap de laptop dicht, berg de werktelefoon op en luister tijdens de overgang naar de avond.',
  },
  {
    id: 'gen-nachtrust',
    title: 'Herstellende Nachtrust & Diepe Regeneratie',
    targetRole: 'beide',
    shifts: ['nachtdienst', 'avonddienst'],
    situationContext: 'Voorbereiding op de nacht in de slaapkamer na een veeleisende werkdag.',
    recommendedSoundscapeId: 'sleep',
    frequencyHz: 2.5,
    noiseType: 'Continu zacht regen- en windfilter',
    durationMin: 60,
    psychologicalMechanism:
      'Delta-frequenties stimuleren de natuurlijke aanmaak van melatonine en faciliteren de overgang naar diepe herstelslaap.',
    operationalTip:
      'Zet de timer op 45-60 minuten met smart fade-out en leg de telefoon buiten handbereik.',
  },
];

/**
 * Returns scenario advice dynamically tailored to the user's active organization / sector
 */
export function getScenarioAdviceForProfile(profile?: {
  isTussenvoorzieningUser?: boolean;
  isIndependent?: boolean;
  activeOrganizationId?: string;
  organizations?: Array<{ id: string; sector?: string; name: string }>;
}): TussenvoorzieningScenarioAdvice[] {
  if (!profile) return GENERAL_WELLNESS_ADVICE_DATABASE;

  if (profile.isIndependent) {
    return GENERAL_WELLNESS_ADVICE_DATABASE;
  }

  const activeOrg = profile.organizations?.find(
    (o) => o.id === profile.activeOrganizationId
  ) || profile.organizations?.[0];

  if (activeOrg?.sector === 'emergency_police') {
    return POLICE_ADVICE_DATABASE;
  }

  if (profile.isTussenvoorzieningUser || activeOrg?.id === 'org_tussenvoorziening' || activeOrg?.sector === 'care_social') {
    return TUSSENVOORZIENING_ADVICE_DATABASE;
  }

  return GENERAL_WELLNESS_ADVICE_DATABASE;
}
