import { OrganizationInfo, SoundscapeId, UserProfile } from '../types';
import { calculateDistanceMeters } from './tussenvoorzieningLocations';
import { workLocationDiscoveryService } from '../services/workLocationDiscoveryService';

export interface OrganizationWorkZone {
  id: string;
  name: string;
  shortName: string;
  typeLabel: string;
  address: string;
  city: string;
  decibelEst: number;
  recommendedSoundscape: SoundscapeId;
  recommendedTuning: {
    binauralHz: number;
    natureVolume: number;
    noiseMaskingVolume: number;
    harmonicDroneVolume: number;
    sonyAncMode: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
  };
  coordinates?: { lat: number; lon: number };
  currentDistanceMeters?: number;
  isSpecialMode?: boolean;
  acousticBiomeTitle: string;
  description: string;
  calmingPointsOfInterest?: string[];
}

function getBaseOrganizationWorkZones(
  org: OrganizationInfo | null,
  profile?: UserProfile
): OrganizationWorkZone[] {
  if (!org) {
    // Independent / Particulier default workplace zones
    const city = profile?.workRegion?.city || 'Nederland';
    return [
      {
        id: 'indep_home',
        name: 'Mijn Vaste Thuiswerkplek',
        shortName: 'Thuiswerk',
        typeLabel: 'Thuisbasis',
        address: profile?.workRegion?.neighborhood || 'Eigen woning',
        city,
        decibelEst: 38,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 10.0,
          natureVolume: 0.6,
          noiseMaskingVolume: 0.35,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_voice',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Thuiswerk & Diepe Concentratie',
        description: 'Lage omgevingsruis, subtiele spraakmaskering en constante alfagolf voor langdurige flow.',
        calmingPointsOfInterest: ['Balkon / Tuin', 'Wandeling in de buurt', 'Koffiehoek'],
      },
      {
        id: 'indep_transit',
        name: 'Onderweg & Reizen',
        shortName: 'Onderweg',
        typeLabel: 'Mobiliteit',
        address: 'Reizen, trein & forensenroute',
        city,
        decibelEst: 72,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 12.0,
          natureVolume: 0.35,
          noiseMaskingVolume: 0.8,
          harmonicDroneVolume: 0.75,
          sonyAncMode: 'cancelling',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Mobiliteit & Sensorische Filter',
        description: 'Sterke actieve ruisonderdrukking ter bescherming tegen piekprikkels tijdens reizen.',
        calmingPointsOfInterest: ['Parkje onderweg', 'Stiltecoupé', 'Rustige wandelroute'],
      },
      {
        id: 'indep_coworking',
        name: 'Flexplek & Co-Working',
        shortName: 'Co-Working',
        typeLabel: 'Kantoor',
        address: 'Gedeelde kantoorruimte / bibliotheek',
        city,
        decibelEst: 54,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 14.0,
          natureVolume: 0.45,
          noiseMaskingVolume: 0.65,
          harmonicDroneVolume: 0.6,
          sonyAncMode: 'cancelling',
        },
        acousticBiomeTitle: 'Co-Working & Spraakmaskering',
        description: 'Maskeert geroezemoes en toetsenbordaanslagen zodat je niet afgeleid raakt.',
        calmingPointsOfInterest: ['Stilteruimte', 'Binnentuin', 'Pauzehoek'],
      },
      {
        id: 'indep_recovery',
        name: 'Avondontspanning & Decompressie',
        shortName: 'Decompressie',
        typeLabel: 'Herstel',
        address: 'Eigen rustzone',
        city,
        decibelEst: 32,
        recommendedSoundscape: 'relax',
        recommendedTuning: {
          binauralHz: 7.83,
          natureVolume: 0.75,
          noiseMaskingVolume: 0.2,
          harmonicDroneVolume: 0.45,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Avondontspanning & Hartslagdaling',
        description: 'Schumann resonantie (7.83 Hz) en zachte natuurgeluiden voor afschakelen na een werkdag.',
        calmingPointsOfInterest: ['Zithoek', 'Avondwandeling in park'],
      },
    ];
  }

  const baseLat = org.defaultGps?.lat ?? profile?.workRegion?.customGps?.lat ?? 52.09;
  const baseLng = org.defaultGps?.lng ?? profile?.workRegion?.customGps?.lng ?? 5.12;
  const city = org.city || profile?.workRegion?.city || 'Utrecht';

  // 1. POLITIE & HANDHAVING
  if (org.sector === 'emergency_police') {
    return [
      {
        id: `${org.id}_bureau`,
        name: `Hoofdbureau & Politiebureaus (${org.shortName || 'Politie'})`,
        shortName: 'Politiebureau',
        typeLabel: 'Bureau / Post',
        address: `Centrale Politiepost & Districtsbureaus ${city}`,
        city,
        decibelEst: 52,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 10.0,
          natureVolume: 0.5,
          noiseMaskingVolume: 0.55,
          harmonicDroneVolume: 0.6,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: { lat: baseLat, lon: baseLng },
        acousticBiomeTitle: `${org.shortName || 'Politie'} • Bureau & Briefing`,
        description: 'Geoptimaliseerd voor dossieropbouw, briefing, administratie en heldere communicatie met collega’s.',
        calmingPointsOfInterest: ['Personeelsruimte', 'Binnentuin bureau', 'Koffiecorner briefing'],
      },
      {
        id: `${org.id}_patrouille`,
        name: 'Noodhulp Patrouille & Dienstvoertuig',
        shortName: 'Dienstvoertuig',
        typeLabel: 'Operationeel Voertuig',
        address: 'Onderweg in surveillancegebied & noodhulpsector',
        city,
        decibelEst: 68,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 12.0,
          natureVolume: 0.35,
          noiseMaskingVolume: 0.75,
          harmonicDroneVolume: 0.7,
          sonyAncMode: 'cancelling',
        },
        coordinates: { lat: baseLat + 0.005, lon: baseLng - 0.005 },
        acousticBiomeTitle: `${org.shortName || 'Politie'} • Patrouille & Noodhulp`,
        description: 'Beheerst rij- en straatrumoer, behoudt scherpe situationele alertheid tijdens surveillanceritten.',
        calmingPointsOfInterest: ['Rustige aanrijdroute', 'Wijkparkje stand-by'],
      },
      {
        id: `${org.id}_meldkamer`,
        name: 'Meldkamer & Operationeel Centrum (OC)',
        shortName: 'Meldkamer OC',
        typeLabel: 'Meldkamer',
        address: `Operationeel Centrum Eenheid ${city}`,
        city,
        decibelEst: 60,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 14.0,
          natureVolume: 0.4,
          noiseMaskingVolume: 0.7,
          harmonicDroneVolume: 0.65,
          sonyAncMode: 'cancelling',
        },
        coordinates: { lat: baseLat + 0.002, lon: baseLng + 0.004 },
        acousticBiomeTitle: `${org.shortName || 'Politie'} • Meldkamer Focus`,
        description: 'Spraakmaskering filtert overlappende portofoon- en telefoongesprekken voor continue cognitieve helderheid.',
        calmingPointsOfInterest: ['Stilteruimte OC', 'Buitenlucht dakterras'],
      },
      {
        id: `${org.id}_verhoor`,
        name: 'Verhoorruimte & Aangiftebalie',
        shortName: 'Verhoor & Balie',
        typeLabel: 'Onderzoek',
        address: 'Afgeschermde spreek- en verhoorafdeling',
        city,
        decibelEst: 42,
        recommendedSoundscape: 'relax',
        recommendedTuning: {
          binauralHz: 7.83,
          natureVolume: 0.6,
          noiseMaskingVolume: 0.35,
          harmonicDroneVolume: 0.45,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: { lat: baseLat - 0.003, lon: baseLng + 0.002 },
        acousticBiomeTitle: `${org.shortName || 'Politie'} • Verhoor & De-escalatie`,
        description: 'Schumann resonantie kalmeert het zenuwstelsel bij getuige- en verdachtenverhoren ter bevordering van rust en objectiviteit.',
        calmingPointsOfInterest: ['Beveiligde rusthoek', 'Frisse-lucht binnenplaats'],
      },
      {
        id: `${org.id}_cooldown`,
        name: 'Adrenaline Cooldown & Trauma Decompressie',
        shortName: 'Adrenaline Cooldown',
        typeLabel: 'Herstel na Inzet',
        address: 'Rust- en debriefingzone',
        city,
        decibelEst: 34,
        recommendedSoundscape: 'recovery',
        recommendedTuning: {
          binauralHz: 5.0,
          natureVolume: 0.75,
          noiseMaskingVolume: 0.25,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: `${org.shortName || 'Politie'} • Post-Melding Cooldown`,
        description: 'Theta-golven (5 Hz) versnellen de fysiologische adrenaline-afbouw en verlagen de hartslag direct na zware of gewelddadige meldingen.',
        calmingPointsOfInterest: ['Rustruimte met gedimd licht', 'Luchtplaats kazerne'],
      },
      {
        id: `${org.id}_thuis`,
        name: 'Mijn Thuiswerkplek & Rustbasis',
        shortName: 'Thuiswerk & Rust',
        typeLabel: 'Thuisbasis',
        address: 'Eigen woning (Administratie & Rust tussen wisseldiensten)',
        city,
        decibelEst: 40,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 9.0,
          natureVolume: 0.6,
          noiseMaskingVolume: 0.35,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_voice',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Thuiswerkplek & Dienstherstel',
        description: 'Rustige sfeer voor verslaglegging thuis, studie en diep herstel tussen dag-, avond- en nachtdiensten.',
        calmingPointsOfInterest: ['Woonkamer rusthoek', 'Lokale wandelzone'],
      },
    ];
  }

  // 2. AMBULANCEZORG & SPOEDZORG
  if (org.sector === 'emergency_ambulance') {
    return [
      {
        id: `${org.id}_post`,
        name: `Ambulancepost & Standplaats (${org.shortName || 'Ambulance'})`,
        shortName: 'Ambulancepost',
        typeLabel: 'Standplaats',
        address: `Centrale Post ${city}`,
        city,
        decibelEst: 50,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 10.0,
          natureVolume: 0.55,
          noiseMaskingVolume: 0.5,
          harmonicDroneVolume: 0.55,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: { lat: baseLat, lon: baseLng },
        acousticBiomeTitle: `${org.shortName || 'Ambulance'} • Standplaats & Standby`,
        description: 'Gefocuste stand-by modus ter voorbereiding op uitrukken en materiaalcheck.',
        calmingPointsOfInterest: ['Kantine rusthoek', 'Buitenzit'],
      },
      {
        id: `${org.id}_rit`,
        name: 'Ambulancevoertuig (A1/A2 Spoedritten)',
        shortName: 'A1/A2 Ritten',
        typeLabel: 'Voertuig',
        address: 'Onderweg spoedvervoer regio',
        city,
        decibelEst: 76,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 12.0,
          natureVolume: 0.3,
          noiseMaskingVolume: 0.8,
          harmonicDroneVolume: 0.7,
          sonyAncMode: 'cancelling',
        },
        coordinates: { lat: baseLat + 0.004, lon: baseLng - 0.003 },
        acousticBiomeTitle: `${org.shortName || 'Ambulance'} • Spoedvervoer`,
        description: 'Gehoorbescherming en concentratieondersteuning tegen hoge toeren en sirenegeluid.',
        calmingPointsOfInterest: ['Aanrijroute'],
      },
      {
        id: `${org.id}_seh`,
        name: 'SEH Overdracht & Spoedeisende Hulp',
        shortName: 'SEH Overdracht',
        typeLabel: 'Ziekenhuis SEH',
        address: `Spoedeisende Hulp Centraal ${city}`,
        city,
        decibelEst: 64,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 14.0,
          natureVolume: 0.4,
          noiseMaskingVolume: 0.65,
          harmonicDroneVolume: 0.6,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: { lat: baseLat - 0.003, lon: baseLng + 0.005 },
        acousticBiomeTitle: `${org.shortName || 'Ambulance'} • SEH Overdracht`,
        description: 'Voice focus garandeert perfecte auditieve verstaanbaarheid bij de patiëntenoverdracht.',
        calmingPointsOfInterest: ['Ambulance-sluis', 'Personeelscorridor'],
      },
      {
        id: `${org.id}_cooldown`,
        name: 'Post-Rit Decompressie & Hartslagvertraging',
        shortName: 'Post-Rit Cooldown',
        typeLabel: 'Herstel',
        address: 'Rust- en debriefingruimte',
        city,
        decibelEst: 36,
        recommendedSoundscape: 'recovery',
        recommendedTuning: {
          binauralHz: 5.5,
          natureVolume: 0.8,
          noiseMaskingVolume: 0.2,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: `${org.shortName || 'Ambulance'} • Ritontlading`,
        description: 'Snelle hartslag- en cortisolreductie na reanimaties of traumatische ritten.',
        calmingPointsOfInterest: ['Debriefingkamer', 'Buitenbank standplaats'],
      },
      {
        id: `${org.id}_thuis`,
        name: 'Mijn Thuiswerkplek & Slaapvoorbereiding',
        shortName: 'Thuis & Slaap',
        typeLabel: 'Thuisbasis',
        address: 'Eigen woning (Herstel na 12-uurs diensten)',
        city,
        decibelEst: 38,
        recommendedSoundscape: 'relax',
        recommendedTuning: {
          binauralHz: 6.0,
          natureVolume: 0.7,
          noiseMaskingVolume: 0.3,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Thuisbasis & Regeneratie',
        description: 'Herstelt het circadiane evenwicht na onregelmatige dag- en nachtdiensten.',
        calmingPointsOfInterest: ['Slaapvertrek', 'Tuin'],
      },
    ];
  }

  // 3. BRANDWEER & VEILIGHEIDSREGIO
  if (org.sector === 'emergency_fire') {
    return [
      {
        id: `${org.id}_kazerne`,
        name: `Brandweerkazerne & Remise (${org.shortName || 'Brandweer'})`,
        shortName: 'Kazerne',
        typeLabel: 'Kazerne',
        address: `Centrale Brandweerpost ${city}`,
        city,
        decibelEst: 56,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 10.0,
          natureVolume: 0.5,
          noiseMaskingVolume: 0.55,
          harmonicDroneVolume: 0.55,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: { lat: baseLat, lon: baseLng },
        acousticBiomeTitle: `${org.shortName || 'Brandweer'} • Kazerne Paraatheid`,
        description: 'Paraatheid, materiaalonderhoud en ontspannen briefing op de kazerne.',
        calmingPointsOfInterest: ['Kazerne binnentuin', 'Koffieruimte'],
      },
      {
        id: `${org.id}_inzet`,
        name: 'Uitrukvoertuig (TS / Tankautospuit)',
        shortName: 'Uitrukvoertuig',
        typeLabel: 'Incident Inzet',
        address: 'Aanrijroute incident & brandbestrijding',
        city,
        decibelEst: 78,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 12.0,
          natureVolume: 0.3,
          noiseMaskingVolume: 0.85,
          harmonicDroneVolume: 0.7,
          sonyAncMode: 'cancelling',
        },
        coordinates: { lat: baseLat + 0.003, lon: baseLng - 0.002 },
        acousticBiomeTitle: `${org.shortName || 'Brandweer'} • Incident Focus`,
        description: 'Maximale ruisonderdrukking bij zware dieselmotoren en sirenes.',
        calmingPointsOfInterest: ['Aanrijdroute'],
      },
      {
        id: `${org.id}_decon`,
        name: 'Herstel, Decontaminatie & Decompressie',
        shortName: 'Post-Inzet Herstel',
        typeLabel: 'Herstel',
        address: 'Schone kazernezone & douches',
        city,
        decibelEst: 38,
        recommendedSoundscape: 'recovery',
        recommendedTuning: {
          binauralHz: 5.0,
          natureVolume: 0.75,
          noiseMaskingVolume: 0.25,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: `${org.shortName || 'Brandweer'} • Post-Inzet Decompressie`,
        description: 'Fysiologische rust en mentale ontlading na langdurige brandinzetten of technische hulpverlening.',
        calmingPointsOfInterest: ['Kazerne rusthoek', 'Frisse luchtplaats'],
      },
      {
        id: `${org.id}_thuis`,
        name: 'Mijn Thuiswerkplek & Gezinsrust',
        shortName: 'Thuis & Verlof',
        typeLabel: 'Thuisbasis',
        address: 'Eigen woning (Verlof & herstel)',
        city,
        decibelEst: 40,
        recommendedSoundscape: 'relax',
        recommendedTuning: {
          binauralHz: 8.0,
          natureVolume: 0.7,
          noiseMaskingVolume: 0.3,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Thuisbasis & Verlof',
        description: 'Rustige akoestiek voor diepe regeneratie na 24-uurs kazernewachten.',
        calmingPointsOfInterest: ['Tuin', 'Woonkamer'],
      },
    ];
  }

  // 4. ZIEKENHUIS & MEDISCH
  if (org.sector === 'hospital_umc' || org.sector === 'hospital_general') {
    return [
      {
        id: `${org.id}_afdeling`,
        name: `Verpleegafdeling & Teampost (${org.shortName || 'Ziekenhuis'})`,
        shortName: 'Verpleegafdeling',
        typeLabel: 'Afdeling',
        address: `Kliniek ${city}`,
        city,
        decibelEst: 58,
        recommendedSoundscape: 'focus',
        recommendedTuning: {
          binauralHz: 12.0,
          natureVolume: 0.45,
          noiseMaskingVolume: 0.65,
          harmonicDroneVolume: 0.6,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: { lat: baseLat, lon: baseLng },
        acousticBiomeTitle: `${org.shortName || 'Ziekenhuis'} • Afdelingsfocus`,
        description: 'Maskeert continue monitoring-alarms, voetstappen en piepjes terwijl collega’s en patiënten helder verstaanbaar blijven.',
        calmingPointsOfInterest: ['Personeelskeuken', 'Binnentuin kliniek'],
      },
      {
        id: `${org.id}_ok`,
        name: 'OK & Chirurgische Focuszone',
        shortName: 'Operatiekamers',
        typeLabel: 'Steriele Focus',
        address: 'Operatiecomplex',
        city,
        decibelEst: 50,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 14.0,
          natureVolume: 0.4,
          noiseMaskingVolume: 0.6,
          harmonicDroneVolume: 0.65,
          sonyAncMode: 'cancelling',
        },
        coordinates: { lat: baseLat + 0.001, lon: baseLng + 0.001 },
        acousticBiomeTitle: `${org.shortName || 'Ziekenhuis'} • Chirurgische Precisie`,
        description: 'Diepe concentratie en filter voor luchtbehandelingsruis bij langdurige chirurgische procedures.',
        calmingPointsOfInterest: ['Artsenoverlegkamer', 'Koffiekamer OK'],
      },
      {
        id: `${org.id}_pauze`,
        name: 'Personeelsrustruimte & Powernap',
        shortName: 'Rustruimte',
        typeLabel: 'Herstel',
        address: 'Stilte- en rustvertrek medisch personeel',
        city,
        decibelEst: 36,
        recommendedSoundscape: 'recovery',
        recommendedTuning: {
          binauralHz: 6.0,
          natureVolume: 0.75,
          noiseMaskingVolume: 0.25,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_normal',
        },
        isSpecialMode: true,
        acousticBiomeTitle: `${org.shortName || 'Ziekenhuis'} • 15-Minuten Powernap`,
        description: 'Theta-golven voor snelle mentale ontlading en stressreset tijdens zware diensten.',
        calmingPointsOfInterest: ['Ligstoel rustruimte', 'Dakterras ziekenhuis'],
      },
      {
        id: `${org.id}_thuis`,
        name: 'Mijn Thuiswerkplek & Slaap na Nachtdienst',
        shortName: 'Thuis & Nachtdienst',
        typeLabel: 'Thuisbasis',
        address: 'Eigen woning (Omkering dag-nachtritme)',
        city,
        decibelEst: 32,
        recommendedSoundscape: 'sleep',
        recommendedTuning: {
          binauralHz: 2.5,
          natureVolume: 0.5,
          noiseMaskingVolume: 0.35,
          harmonicDroneVolume: 0.4,
          sonyAncMode: 'cancelling',
        },
        isSpecialMode: true,
        acousticBiomeTitle: 'Dagrust na Nachtdienst',
        description: 'Deltagolven en gedempte maskering helpen overdag in slaap te vallen na een nachtdienst.',
        calmingPointsOfInterest: ['Verduisterde slaapkamer'],
      },
    ];
  }

  // 5. SOCIALE OPVANG & GGZ (andere dan De Tussenvoorziening, bijv. Leger des Heils, HVO-Querido, IrisZorg)
  return [
    {
      id: `${org.id}_locatie`,
      name: `Opvang- & Woonlocatie (${org.shortName || org.name})`,
      shortName: 'Opvanglocatie',
      typeLabel: 'Opvang & Wonen',
      address: `Hoofdvestiging ${city}`,
      city,
      decibelEst: 54,
      recommendedSoundscape: 'relax',
      recommendedTuning: {
        binauralHz: 8.5,
        natureVolume: 0.6,
        noiseMaskingVolume: 0.45,
        harmonicDroneVolume: 0.55,
        sonyAncMode: 'ambient_voice',
      },
      coordinates: { lat: baseLat, lon: baseLng },
      acousticBiomeTitle: `${org.shortName || org.name} • Zorg & Begeleiding`,
      description: 'Empathische kalmte en zintuiglijke stabiliteit in open woon- en opvangruimtes.',
      calmingPointsOfInterest: ['Huiskamer rusthoek', 'Binnentuin'],
    },
    {
      id: `${org.id}_ambulant`,
      name: 'Ambulant Huisbezoek & Onderweg',
      shortName: 'Ambulant Onderweg',
      typeLabel: 'Ambulant',
      address: `Ambulante routes & cliëntbezoeken ${city}`,
      city,
      decibelEst: 70,
      recommendedSoundscape: 'focus',
      recommendedTuning: {
        binauralHz: 10.0,
        natureVolume: 0.4,
        noiseMaskingVolume: 0.75,
        harmonicDroneVolume: 0.65,
        sonyAncMode: 'cancelling',
      },
      coordinates: { lat: baseLat + 0.002, lon: baseLng - 0.002 },
      acousticBiomeTitle: `${org.shortName || org.name} • Onderweg naar Cliënt`,
      description: 'Reisdecompressie en voorbereiding tussen verschillende huisbezoeken.',
      calmingPointsOfInterest: ['Wijkparkje', 'Singelbankje'],
    },
    {
      id: `${org.id}_spreekkamer`,
      name: 'Spreekkamer & Intake',
      shortName: 'Spreekkamer',
      typeLabel: 'Begeleiding',
      address: 'Afgeschermde gespreksruimte',
      city,
      decibelEst: 42,
      recommendedSoundscape: 'relax',
      recommendedTuning: {
        binauralHz: 7.83,
        natureVolume: 0.65,
        noiseMaskingVolume: 0.35,
        harmonicDroneVolume: 0.45,
        sonyAncMode: 'ambient_voice',
      },
      coordinates: { lat: baseLat - 0.002, lon: baseLng + 0.002 },
      acousticBiomeTitle: `${org.shortName || org.name} • Rust & Vertrouwen`,
      description: 'Schumann-resonantie helpt spanning te verminderen tijdens emotioneel beladen gesprekken.',
      calmingPointsOfInterest: ['Spreekkamer rusthoek'],
    },
    {
      id: `${org.id}_thuis`,
      name: 'Mijn Thuiswerkplek & Rapportage',
      shortName: 'Thuiswerkplek',
      typeLabel: 'Thuisbasis',
      address: 'Eigen woning (Rapportage & dossieropbouw)',
      city,
      decibelEst: 40,
      recommendedSoundscape: 'focus_timer',
      recommendedTuning: {
        binauralHz: 9.5,
        natureVolume: 0.6,
        noiseMaskingVolume: 0.35,
        harmonicDroneVolume: 0.5,
        sonyAncMode: 'ambient_voice',
      },
      isSpecialMode: true,
      acousticBiomeTitle: 'Thuiswerk & Zorgrapportage',
      description: 'Stille thuisomgeving voor zorgplannen, administratie en persoonlijke rust.',
      calmingPointsOfInterest: ['Woonkamer', 'Balkon'],
    },
  ];
}

export function getOrganizationWorkZones(
  org: OrganizationInfo | null,
  profile?: UserProfile
): OrganizationWorkZone[] {
  const baseZones = getBaseOrganizationWorkZones(org, profile);
  const result: OrganizationWorkZone[] = [];

  // 1. If user has a specific city/locality configured in profile workRegion (e.g. Zeist)
  const profileCity = profile?.workRegion?.city?.trim();
  if (profileCity) {
    const coords = profile.workRegion?.customGps
      ? { lat: profile.workRegion.customGps.lat, lon: profile.workRegion.customGps.lng }
      : { lat: 52.0893, lon: 5.2276 };
    const dynamicZones = workLocationDiscoveryService.generateDynamicWorkZonesForLocation(
      profileCity,
      coords,
      org,
      profile
    );

    // If profile has a custom workZoneAddress, update the primary zone
    if (profile.workRegion?.workZoneAddress && dynamicZones[0]) {
      dynamicZones[0].address = profile.workRegion.workZoneAddress;
    }
    if (profile.workRegion?.workZoneName && dynamicZones[0]) {
      dynamicZones[0].name = profile.workRegion.workZoneName;
    }

    result.push(...dynamicZones);
  }

  // 2. Include saved custom workzones from discovery service
  const savedCustom = workLocationDiscoveryService.getSavedCustomWorkZones();
  for (const cz of savedCustom) {
    if (!result.some((r) => r.id === cz.id)) {
      result.unshift(cz);
    }
  }

  // 3. Append base organization zones
  for (const bz of baseZones) {
    if (!result.some((r) => r.id === bz.id)) {
      result.push(bz);
    }
  }

  return result;
}

export interface GenericGpsDetectionResult {
  isMatch: boolean;
  matchedZone: OrganizationWorkZone;
  distanceMeters: number;
  isHomeOfficeFallback: boolean;
  explanation: string;
}

export function detectOrganizationZoneFromGps(
  userLat: number,
  userLon: number,
  org: OrganizationInfo | null,
  profile: UserProfile | undefined,
  savedHomeCoords?: { lat: number; lon: number } | null
): GenericGpsDetectionResult {
  const zones = getOrganizationWorkZones(org, profile);
  const homeZone = zones.find((z) => z.isSpecialMode && z.id.includes('thuis')) || zones[0];
  const physicalZones = zones.filter((z) => !z.isSpecialMode && z.coordinates);

  // 1. Is user near savedHomeCoords (< 350m)?
  if (savedHomeCoords) {
    const distHome = calculateDistanceMeters(userLat, userLon, savedHomeCoords.lat, savedHomeCoords.lon);
    if (distHome <= 350) {
      return {
        isMatch: true,
        matchedZone: homeZone,
        distanceMeters: Math.round(distHome),
        isHomeOfficeFallback: true,
        explanation: `Je bevindt je direct op jouw geregistreerde Vaste Thuiswerkplek (${Math.round(distHome)} meter afstand). Akoestiek & spraakmaskering staan direct actief.`,
      };
    }
  }

  // 2. Is user near a physical workplace zone (< 450m)?
  if (physicalZones.length > 0) {
    let closest = physicalZones[0];
    let minDistance = Infinity;

    for (const z of physicalZones) {
      if (z.coordinates) {
        const d = calculateDistanceMeters(userLat, userLon, z.coordinates.lat, z.coordinates.lon);
        if (d < minDistance) {
          minDistance = d;
          closest = z;
        }
      }
    }

    if (minDistance <= 450) {
      return {
        isMatch: true,
        matchedZone: closest,
        distanceMeters: Math.round(minDistance),
        isHomeOfficeFallback: false,
        explanation: `Je bevindt je direct op werklocatie: ${closest.name} (ongeveer ${Math.round(minDistance)} meter afstand). Akoestiek en hoofdtelefoon-ANC zijn automatisch geoptimaliseerd.`,
      };
    }

    // Outside 450m: Fallback to Home Office
    const distKm = (minDistance / 1000).toFixed(1);
    const orgLabel = org ? (org.shortName || org.name) : 'werklocatie';
    return {
      isMatch: false,
      matchedZone: homeZone,
      distanceMeters: Math.round(minDistance),
      isHomeOfficeFallback: true,
      explanation: `Geen fysieke ${orgLabel} vestiging binnen 450 meter gedetecteerd (dichtstbijzijnde is ${closest.shortName} op ${distKm} km). Automatisch teruggevallen op de Thuiswerkplek & Rustbasis.`,
    };
  }

  // Default fallback for independent / no coordinates
  return {
    isMatch: true,
    matchedZone: homeZone,
    distanceMeters: 0,
    isHomeOfficeFallback: true,
    explanation: `GPS-positie gelokaliseerd (${userLat.toFixed(3)}°, ${userLon.toFixed(3)}°). Omgevingsakoestiek afgestemd op jouw persoonlijke werkbasis.`,
  };
}
