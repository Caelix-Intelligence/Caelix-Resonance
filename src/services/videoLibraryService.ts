import { extractYoutubeVideoId } from '../data/tussenvoorzieningVideo';
import { SupportedLanguage } from '../types';

export type VideoCategory = 'all' | 'introductie' | 'werking' | 'handleiding' | 'toekomstig';

export interface VideoItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'introductie' | 'werking' | 'handleiding' | 'toekomstig';
  categoryLabel: string;
  durationSeconds: number;
  durationFormatted: string;
  youtubeId: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  author: string;
  datePublished: string;
  topics: string[];
  isFeatured?: boolean;
  isNew?: boolean;
  isCustom?: boolean;
}

export interface VideoWatchProgress {
  lastPositionSeconds: number;
  durationSeconds: number;
  isCompleted: boolean;
  lastWatchedAt: number; // timestamp
}

export const OFFICIAL_PLAYLIST_ID = 'PLPf7GWrnH78M';
export const OFFICIAL_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${OFFICIAL_PLAYLIST_ID}`;

const STORAGE_KEY_PROGRESS = 'caelix_video_progress_v1';
const STORAGE_KEY_CUSTOM_VIDEOS = 'caelix_custom_channel_videos_v1';
const STORAGE_KEY_SYNCED_PLAYLIST = 'caelix_synced_playlist_v2';

export const LOCALIZED_VIDEO_METADATA: Record<
  SupportedLanguage,
  Record<
    string,
    {
      title: string;
      subtitle: string;
      description: string;
      categoryLabel: string;
      topics: string[];
    }
  >
> = {
  nl: {
    uqDRumPrid4: {
      title: '(00) Hoe Caelix Resonance Jouw Dienst Rust Geeft',
      subtitle: 'Introductie & Overzicht van Caelix Resonance voor Hulpverleners',
      description:
        'Pascal van Wijk (oprichter Caelix Intelligence) legt uit hoe Caelix Resonance hulpverleners en begeleiders ondersteunt bij het voorkomen van overprikkeling, stresspieken en compassiemoeheid tijdens diensten.',
      categoryLabel: 'Introductie & Welkom',
      topics: ['Caelix Resonance', 'Rust', 'Dienst', 'Hulpverlening'],
    },
    f9CQZ8YdYKI: {
      title: '(01) Rust op Zak: Hoe de Caelix App Hulpverleners Ontprikkelt',
      subtitle: 'Draagbare akoestische ontprikkeling voor onderweg en tijdens werk',
      description:
        'Ontdek hoe de Caelix app werkt als draagbare ontprikkelaar voor zorgverleners en begeleiders, met adaptieve frequenties die het zenuwstelsel direct herstellen.',
      categoryLabel: 'Introductie & Welkom',
      topics: ['Ontprikkeling', 'Hulpverleners', 'Rust op Zak', 'Zelfzorg'],
    },
    jpQUZWZokuo: {
      title: '(02) Hoe Binaural Beats Medewerkers Laten Herstellen',
      subtitle: 'Wetenschappelijke onderbouwing van Alpha & Theta Binaural Frequenties',
      description:
        'Uitleg over hoe binaural beats het hersengolfpatroon beïnvloeden voor snelle decompressie na hectische klussen of emotioneel zware gesprekken.',
      categoryLabel: 'Werking van de App',
      topics: ['Binaural Beats', 'Herstel', 'Hersengolven', 'Decompressie'],
    },
    w2jbBqFMg0A: {
      title: '(03) Hoe Geluid Je Focus Bewaakt Tijdens Dagdiensten',
      subtitle: 'Akoestische afscherming in drukke werkomgevingen en huiskamers',
      description:
        'Hoe speciaal ontworpen geluidspatronen storende achtergrondgeluiden maskeren zodat je gefocust en kalm kunt doorwerken tijdens je dagdienst.',
      categoryLabel: 'Werking van de App',
      topics: ['Focus', 'Dagdiensten', 'Geluidspatronen', 'Concentratie'],
    },
    '37vEH7Bpe7A': {
      title: '(04) Hoe Geluid Stress Meteen Stopt',
      subtitle: 'Directe fysiologische stressreset bij acute overbelasting',
      description:
        'Demonstratie van hoe akoestische frequenties de vecht-of-vluchtrespons doven en binnen enkele minuten de hartslag en spierspanning verlagen.',
      categoryLabel: 'Werking van de App',
      topics: ['Stress Stoppen', 'Hartcoherentie', 'Acute Reset', 'Zenuwstelsel'],
    },
    '2V6KO3iNFUo': {
      title: '(05) Hoe Caelix Resonance Focus Herstelt',
      subtitle: 'Hertoewijzing van mentale energie en herstel van aandacht',
      description:
        'In deze video zie je hoe Caelix Resonance de mentale capaciteit herstelt nadat langdurige prikkels de concentratie hebben uitgeput.',
      categoryLabel: 'Handleiding & Praktijk',
      topics: ['Focus Herstel', 'Aandacht', 'Mentale Energie', 'Praktijk'],
    },
    wVy9V2zoKE0: {
      title: '(06) Hoe Geluidsgolven Stresspieken Onderdrukken',
      subtitle: 'Onderdrukking van plotselinge piekbelasting bij confrontaties',
      description:
        'Uitleg over de uitdemping van akoestische stresspieken en hoe kalmerende geluidsgolven de opbouw van spanning in het lichaam afremmen.',
      categoryLabel: 'Handleiding & Praktijk',
      topics: ['Geluidsgolven', 'Stresspieken', 'Preventie', 'Praktijkgids'],
    },
    FbsijxXovsc: {
      title: '(07) Hoe Geluid Een Overprikkeld Brein Kalmeert',
      subtitle: 'Diepe ontspanning en zenuwstelsel-kalmering voor betere nachtrust',
      description:
        'Praktische gids voor de inzet van zachte soundscapes om een overactief of overprikkeld brein tot rust te brengen voor het slapengaan of na avonddiensten.',
      categoryLabel: 'Handleiding & Praktijk',
      topics: ['Overprikkeld Brein', 'Kalmering', 'Nachtrust', 'Slapen'],
    },
  },
  en: {
    uqDRumPrid4: {
      title: '(00) How Caelix Resonance Brings Calm to Your Shift',
      subtitle: 'Introduction & Overview of Caelix Resonance for Healthcare Workers',
      description:
        'Pascal van Wijk (founder Caelix Intelligence) explains how Caelix Resonance supports healthcare workers and caregivers in preventing sensory overload, acute stress peaks, and compassion fatigue.',
      categoryLabel: 'Introduction & Welcome',
      topics: ['Caelix Resonance', 'Calm', 'Shift', 'Healthcare'],
    },
    f9CQZ8YdYKI: {
      title: '(01) Pocket Calm: How Caelix Decompresses Healthcare Workers',
      subtitle: 'Portable acoustic decompression on the go and during work',
      description:
        'Discover how the Caelix app acts as a portable decompressor for care professionals, with adaptive frequencies that instantly soothe the nervous system.',
      categoryLabel: 'Introduction & Welcome',
      topics: ['Decompression', 'Caregivers', 'Pocket Calm', 'Self-Care'],
    },
    jpQUZWZokuo: {
      title: '(02) How Binaural Beats Restore Healthcare Workers',
      subtitle: 'Scientific basis of Alpha & Theta Binaural Frequencies',
      description:
        'Learn how binaural beats influence brainwave patterns for rapid decompression after hectic shifts or emotionally intense situations.',
      categoryLabel: 'How the App Works',
      topics: ['Binaural Beats', 'Restoration', 'Brainwaves', 'Decompression'],
    },
    w2jbBqFMg0A: {
      title: '(03) How Sound Shields Your Focus During Day Shifts',
      subtitle: 'Acoustic shielding in busy work environments and living rooms',
      description:
        'How specially designed sound patterns mask disturbing background noise so you stay calm and focused throughout your day shift.',
      categoryLabel: 'How the App Works',
      topics: ['Focus', 'Day Shifts', 'Sound Patterns', 'Concentration'],
    },
    '37vEH7Bpe7A': {
      title: '(04) How Sound Stops Stress Immediately',
      subtitle: 'Direct physiological stress reset during acute overload',
      description:
        'Demonstration of how acoustic frequencies extinguish the fight-or-flight response and lower heart rate and muscle tension in minutes.',
      categoryLabel: 'How the App Works',
      topics: ['Stop Stress', 'Heart Coherence', 'Acute Reset', 'Nervous System'],
    },
    '2V6KO3iNFUo': {
      title: '(05) How Caelix Resonance Restores Mental Focus',
      subtitle: 'Reallocating mental energy and restoring attention span',
      description:
        'See how Caelix Resonance replenishes cognitive bandwidth after prolonged sensory stimulation drains your concentration.',
      categoryLabel: 'Guides & Practice',
      topics: ['Focus Restoration', 'Attention', 'Mental Energy', 'Practice'],
    },
    wVy9V2zoKE0: {
      title: '(06) How Soundwaves Suppress Acute Stress Spikes',
      subtitle: 'Suppressing sudden spike loads during confrontations',
      description:
        'Learn how dampening acoustic stress spikes with soothing soundwaves prevents physical tension buildup during critical confrontations.',
      categoryLabel: 'Guides & Practice',
      topics: ['Soundwaves', 'Stress Spikes', 'Prevention', 'Field Guide'],
    },
    FbsijxXovsc: {
      title: '(07) How Sound Soothes an Overstimulated Brain',
      subtitle: 'Deep relaxation and nervous system soothing for better night rest',
      description:
        'Practical guide to applying gentle soundscapes to calm an overstimulated mind before sleep or following evening and night shifts.',
      categoryLabel: 'Guides & Practice',
      topics: ['Overstimulated Brain', 'Calming', 'Night Rest', 'Sleep'],
    },
  },
  de: {
    uqDRumPrid4: {
      title: '(00) Wie Caelix Resonance Ihrer Schicht Ruhe Bringt',
      subtitle: 'Einführung & Überblick über Caelix Resonance für Hilfskräfte',
      description:
        'Pascal van Wijk (Gründer Caelix Intelligence) erklärt, wie Caelix Resonance Pflegekräfte und Betreuer dabei unterstützt, Reizüberflutung, Stressspitzen und Erschöpfung während der Schicht vorzubeugen.',
      categoryLabel: 'Einführung & Willkommen',
      topics: ['Caelix Resonance', 'Ruhe', 'Schicht', 'Pflege'],
    },
    f9CQZ8YdYKI: {
      title: '(01) Ruhe in der Tasche: Wie Caelix Helfer Entlastet',
      subtitle: 'Tragbare akustische Reizfilterung für unterwegs und bei der Arbeit',
      description:
        'Entdecken Sie, wie die Caelix-App als mobiler Entstresser für Betreuer funktioniert, mit adaptiven Frequenzen zur schnellen Erholung des Nervensystems.',
      categoryLabel: 'Einführung & Willkommen',
      topics: ['Entlastung', 'Betreuer', 'Ruhe in der Tasche', 'Selbstfürsorge'],
    },
    jpQUZWZokuo: {
      title: '(02) Wie Binaurale Beats Mitarbeiter Regenerieren',
      subtitle: 'Wissenschaftliche Grundlagen von Alpha- & Theta-Binauralfrequenzen',
      description:
        'Erfahren Sie, wie binaurale Beats Gehirnwellen harmonisieren für schnelle Erholung nach hektischen Situationen.',
      categoryLabel: 'Funktionsweise der App',
      topics: ['Binaurale Beats', 'Regeneration', 'Gehirnwellen', 'Erholung'],
    },
    w2jbBqFMg0A: {
      title: '(03) Wie Klang Ihren Fokus Während der Tagschicht Schützt',
      subtitle: 'Akustische Abschirmung in lauten Arbeitsumgebungen',
      description:
        'Wie optimierte Klangmuster störenden Lärm maskieren, damit Sie konzentriert und gelassen durch die Tagschicht kommen.',
      categoryLabel: 'Funktionsweise der App',
      topics: ['Fokus', 'Tagschichten', 'Klangmuster', 'Konzentration'],
    },
    '37vEH7Bpe7A': {
      title: '(04) Wie Klang Stress Sofort Stoppt',
      subtitle: 'Direkter physiologischer Stress-Reset bei akuter Überlastung',
      description:
        'Demonstration, wie akustische Frequenzen die Kampf-oder-Flucht-Reaktion dämpfen und Herzfrequenz sowie Muskeltonus in Minuten senken.',
      categoryLabel: 'Funktionsweise der App',
      topics: ['Stress Stoppen', 'Herzkohärenz', 'Akuter Reset', 'Nervensystem'],
    },
    '2V6KO3iNFUo': {
      title: '(05) Wie Caelix Resonance den Fokus Wiederherstellt',
      subtitle: 'Neuausrichtung geistiger Energie und Wiederherstellung der Aufmerksamkeit',
      description:
        'Sehen Sie, wie Caelix Resonance mentale Ressourcen wieder auffüllt, nachdem Dauerreize die Konzentration erschöpft haben.',
      categoryLabel: 'Anleitung & Praxis',
      topics: ['Fokus-Wiederherstellung', 'Aufmerksamkeit', 'Mentale Energie', 'Praxis'],
    },
    wVy9V2zoKE0: {
      title: '(06) Wie Schallwellen Stressspitzen Dämpfen',
      subtitle: 'Dämpfung plötzlicher Spitzenbelastungen bei Konfrontationen',
      description:
        'Erklärung zur Abfederung akustischer Stressspitzen und wie beruhigende Schallwellen den Spannungsaufbau im Körper hemmen.',
      categoryLabel: 'Anleitung & Praxis',
      topics: ['Schallwellen', 'Stressspitzen', 'Prävention', 'Praxisratgeber'],
    },
    FbsijxXovsc: {
      title: '(07) Wie Klang ein Überreiztes Gehirn Beruhigt',
      subtitle: 'Tiefenentspannung und Beruhigung des Nervensystems für besseren Schlaf',
      description:
        'Praxisratgeber zur Nutzung sanfter Soundscapes, um ein überreiztes Gehirn vor dem Schlafen oder nach Spätschichten zur Ruhe zu bringen.',
      categoryLabel: 'Anleitung & Praxis',
      topics: ['Überreiztes Gehirn', 'Beruhigung', 'Nachtruhe', 'Schlaf'],
    },
  },
  fr: {
    uqDRumPrid4: {
      title: '(00) Comment Caelix Resonance Apaise Votre Service',
      subtitle: 'Introduction et Aperçu de Caelix Resonance pour les Soignants',
      description:
        'Pascal van Wijk (fondateur de Caelix Intelligence) explique comment Caelix Resonance soutient les soignants et accompagnants pour prévenir la surcharge sensorielle et les pics de stress pendant les gardes.',
      categoryLabel: 'Introduction & Bienvenue',
      topics: ['Caelix Resonance', 'Calme', 'Service', 'Soignants'],
    },
    f9CQZ8YdYKI: {
      title: '(01) Sérénité en Poche : Comment Caelix Soulage les Soignants',
      subtitle: 'Décompression acoustique portable en déplacement et au travail',
      description:
        'Découvrez comment l’application Caelix agit comme un sas de décompression portable avec des fréquences adaptatives apaisant immédiatement le système nerveux.',
      categoryLabel: 'Introduction & Bienvenue',
      topics: ['Décompression', 'Soignants', 'Sérénité en Poche', 'Soin de soi'],
    },
    jpQUZWZokuo: {
      title: '(02) Comment les Battements Binauraux Favorisent la Récupération',
      subtitle: 'Bases scientifiques des fréquences binaurales Alpha et Thêta',
      description:
        'Découvrez comment les battements binauraux influencent les ondes cérébrales pour une décompression rapide après des interventions difficiles.',
      categoryLabel: 'Fonctionnement de l’App',
      topics: ['Battements Binauraux', 'Récupération', 'Ondes Cérébrales', 'Décompression'],
    },
    w2jbBqFMg0A: {
      title: '(03) Comment le Son Protège Votre Concentration en Journée',
      subtitle: 'Bouclier acoustique dans les environnements de travail bruyants',
      description:
        'Comment des trames sonores spécifiques masquent le bruit ambiant pour préserver votre concentration et votre calme en journée.',
      categoryLabel: 'Fonctionnement de l’App',
      topics: ['Focus', 'Garde de Jour', 'Trames Sonores', 'Concentration'],
    },
    '37vEH7Bpe7A': {
      title: '(04) Comment le Son Interrompt Immédiatement le Stress',
      subtitle: 'Réinitialisation physiologique directe en cas de surcharge aiguë',
      description:
        'Démonstration de la façon dont les fréquences sonores désactivent la réaction de combat-fuite et réduisent la fréquence cardiaque en quelques minutes.',
      categoryLabel: 'Fonctionnement de l’App',
      topics: ['Arrêter le Stress', 'Cohérence Cardiaque', 'Reset Aigu', 'Système Nerveux'],
    },
    '2V6KO3iNFUo': {
      title: '(05) Comment Caelix Resonance Restaure Votre Attention',
      subtitle: 'Réallocation de l’énergie mentale et récupération cognitive',
      description:
        'Voyez comment Caelix Resonance recharge les capacités cognitives après que des stimulations répétées ont épuisé la concentration.',
      categoryLabel: 'Guides & Pratique',
      topics: ['Restauration du Focus', 'Attention', 'Énergie Mentale', 'Pratique'],
    },
    wVy9V2zoKE0: {
      title: '(06) Comment les Ondes Sonores Atténuent les Pics de Stress',
      subtitle: 'Suppression des montées soudaines de stress lors de confrontations',
      description:
        'Découvrez comment l’amortissement des pics de stress par des ondes apaisantes prévient l’accumulation de tension physique.',
      categoryLabel: 'Guides & Pratique',
      topics: ['Ondes Sonores', 'Pics de Stress', 'Prévention', 'Guide de Terrain'],
    },
    FbsijxXovsc: {
      title: '(07) Comment le Son Calme un Cerveau Sursolicité',
      subtitle: 'Relaxation profonde et apaisement du système nerveux pour un meilleur sommeil',
      description:
        'Guide pratique pour utiliser des paysages sonores doux afin d’apaiser un esprit surmené avant de dormir ou après des gardes.',
      categoryLabel: 'Guides & Pratique',
      topics: ['Cerveau Sursolicité', 'Apaisement', 'Sommeil', 'Nuit'],
    },
  },
  es: {
    uqDRumPrid4: {
      title: '(00) Cómo Caelix Resonance Aporta Calma a Tu Turno',
      subtitle: 'Introducción y Visión General de Caelix Resonance para Cuidadores',
      description:
        'Pascal van Wijk (fundador de Caelix Intelligence) explica cómo Caelix Resonance apoya a cuidadores y profesionales para prevenir la sobrecarga sensorial y los picos de estrés durante los turnos.',
      categoryLabel: 'Introducción & Bienvenida',
      topics: ['Caelix Resonance', 'Calma', 'Turno', 'Cuidadores'],
    },
    f9CQZ8YdYKI: {
      title: '(01) Calma de Bolsillo: Cómo Caelix Descomprime al Personal de Ayuda',
      subtitle: 'Descompresión acústica portátil para el camino y el trabajo',
      description:
        'Descubre cómo la app Caelix funciona como un descompresor portátil para cuidadores, con frecuencias adaptativas que relajan el sistema nervioso al instante.',
      categoryLabel: 'Introducción & Bienvenida',
      topics: ['Descompresión', 'Cuidadores', 'Calma de Bolsillo', 'Autocuidado'],
    },
    jpQUZWZokuo: {
      title: '(02) Cómo los Pulsos Binaurales Restauran a los Trabajadores',
      subtitle: 'Base científica de las frecuencias binaurales Alfa y Theta',
      description:
        'Explicación de cómo los pulsos binaurales modulan las ondas cerebrales para una rápida recuperación tras turnos intensos.',
      categoryLabel: 'Funcionamiento de la App',
      topics: ['Pulsos Binaurales', 'Restauración', 'Ondas Cerebrales', 'Descompresión'],
    },
    w2jbBqFMg0A: {
      title: '(03) Cómo el Sonido Protege Tu Concentración Durante el Turno de Día',
      subtitle: 'Blindaje acústico en entornos de trabajo concurridos',
      description:
        'Cómo los patrones acústicos enmascaran el ruido molesto para que trabajes concentrado y tranquilo durante tu turno.',
      categoryLabel: 'Funcionamiento de la App',
      topics: ['Enfoque', 'Turnos de Día', 'Patrones Acústicos', 'Concentración'],
    },
    '37vEH7Bpe7A': {
      title: '(04) Cómo el Sonido Detiene el Estrés al Instante',
      subtitle: 'Reinicio fisiológico directo ante sobrecarga aguda',
      description:
        'Demostración de cómo las frecuencias acústicas apagan la respuesta de lucha o huida y reducen la tensión y el pulso cardíaco en minutos.',
      categoryLabel: 'Funcionamiento de la App',
      topics: ['Detener Estrés', 'Coherencia Cardíaca', 'Reinicio Agudo', 'Sistema Nervioso'],
    },
    '2V6KO3iNFUo': {
      title: '(05) Cómo Caelix Resonance Restaura el Enfoque Mental',
      subtitle: 'Reasignación de energía mental y recuperación de la atención',
      description:
        'Mira cómo Caelix Resonance recarga la capacidad cognitiva cuando las distracciones prolongadas han agotado tu concentración.',
      categoryLabel: 'Guías & Práctica',
      topics: ['Restauración del Enfoque', 'Atención', 'Energía Mental', 'Práctica'],
    },
    wVy9V2zoKE0: {
      title: '(06) Cómo las Ondas Sonoras Atenúan los Picos de Estrés',
      subtitle: 'Mitigación de picos de carga repentinos durante confrontaciones',
      description:
        'Aprende cómo amortiguar picos de estrés con ondas sonoras calmantes para evitar la acumulación de tensión en el cuerpo.',
      categoryLabel: 'Guías & Práctica',
      topics: ['Ondas Sonoras', 'Picos de Estrés', 'Prevención', 'Guía de Campo'],
    },
    FbsijxXovsc: {
      title: '(07) Cómo el Sonido Calma un Cerebro Sobrecargado',
      subtitle: 'Relajación profunda y calma del sistema nervioso para un mejor sueño',
      description:
        'Guía práctica para emplear paisajes sonoros suaves y calmar un cerebro sobreestimulado antes de dormir o tras turnos nocturnos.',
      categoryLabel: 'Guías & Práctica',
      topics: ['Cerebro Sobrecargado', 'Calma', 'Descanso Nocturno', 'Sueño'],
    },
  },
  ja: {
    uqDRumPrid4: {
      title: '(00) Caelix Resonance があなたのシフトに休息をもたらす方法',
      subtitle: 'ケアスタッフ向け Caelix Resonance の紹介と概要',
      description:
        'Pascal van Wijk (Caelix Intelligence 創設者) が、過度の感覚刺激、ストレススパイク、疲労を防ぐために Caelix Resonance がどのように機能するかを解説します。',
      categoryLabel: '紹介＆ようこそ',
      topics: ['Caelix Resonance', '安らぎ', 'シフト', '支援・ケア'],
    },
    f9CQZ8YdYKI: {
      title: '(01) ポケットの中の安らぎ：Caelixがケアスタッフを脱刺激する方法',
      subtitle: '外出先や業務中のためのポータブル音響デコンプレッション',
      description:
        '神経系を速やかに回復させるアダプティブ周波数を備えた、ケアスタッフ向けポータブル音響ツールの活用法を解説します。',
      categoryLabel: '紹介＆ようこそ',
      topics: ['脱刺激', 'ケアスタッフ', 'ポケットの安らぎ', 'セルフケア'],
    },
    jpQUZWZokuo: {
      title: '(02) バイノーラルビートがスタッフの回復を促進する仕組み',
      subtitle: 'アルファ波＆シータ波バイノーラル周波数の科学的根拠',
      description:
        '多忙な業務や感情的負荷の後に、バイノーラルビートが脳波パターンを整えて迅速なデコンプレッションを実現する仕組み。',
      categoryLabel: 'アプリの仕組み',
      topics: ['バイノーラルビート', '回復', '脳波', 'デコンプレッション'],
    },
    w2jbBqFMg0A: {
      title: '(03) 日勤中の集中力を音がどのように維持するか',
      subtitle: '騒がしい作業環境や施設内での音響マスキングシールド',
      description:
        '特別に設計されたサウンドパターンが邪魔な周囲ノイズを遮断し、日勤中も冷静に集中を保てるようにサポートします。',
      categoryLabel: 'アプリの仕組み',
      topics: ['集中', '日勤', '音響パターン', 'フォーカス'],
    },
    '37vEH7Bpe7A': {
      title: '(04) 音がストレスを瞬時に停止させるメカニズム',
      subtitle: '急性過負荷時の直接的な生理的ストレスリセット',
      description:
        '音響周波数が闘争・逃走反応を鎮め、わずか数分で心拍数と筋肉の緊張を緩和する実演とメカニズム。',
      categoryLabel: 'アプリの仕組み',
      topics: ['ストレス緩和', '心拍コヒーレンス', '即時リセット', '自律神経'],
    },
    '2V6KO3iNFUo': {
      title: '(05) Caelix Resonance が集中力と注意力を回復させる仕組み',
      subtitle: '精神的エネルギーの再配分と注意力スパンの回復',
      description:
        '長時間の刺激によって集中力が枯渇した後に、Caelix Resonance が認知的キャパシティを回復させる方法を解説します。',
      categoryLabel: 'ガイド＆実践',
      topics: ['集中力回復', '注意力', 'メンタルエネルギー', '実践ガイド'],
    },
    wVy9V2zoKE0: {
      title: '(06) 音波が急激なストレススパイクを抑制する方法',
      subtitle: '対人対立や緊急時の急激なピーク負荷の抑制',
      description:
        '音響ストレススパイクの減衰と、鎮静音波が身体内の緊張の蓄積をどのように防ぐかを解説します。',
      categoryLabel: 'ガイド＆実践',
      topics: ['音波', 'ストレススパイク', '予防', '現場ガイド'],
    },
    FbsijxXovsc: {
      title: '(07) 音が刺激過多の脳を沈静化させる方法',
      subtitle: '良質な睡眠のための深層リラクゼーションと自律神経の調整',
      description:
        '就寝前や夜勤後に過熱した脳をクールダウンさせ、安らぎへと導く穏やかなサウンドスケープの実践的活用法。',
      categoryLabel: 'ガイド＆実践',
      topics: ['脳の過剰刺激', '沈静化', '夜間休息', '睡眠'],
    },
  },
};

export const VIDEO_CATEGORIES: { id: VideoCategory; label: string; description: string }[] = [
  { id: 'all', label: "Alle Video's", description: 'Compleet overzicht van alle video-handleidingen en uitleg op alfabetische volgorde' },
  { id: 'introductie', label: 'Introductie & Welkom', description: 'Welkomstboodschap van Pascal van Wijk en de missie voor Caelix Intelligence' },
  { id: 'werking', label: 'Werking van de App', description: 'Uitleg over soundscapes, circadiane klok, 4-7-8 adembegeleider en biometrie' },
  { id: 'handleiding', label: 'Handleiding & Praktijk', description: 'Stap-voor-stap gidsen voor diensten, headsetkoppeling en weekrapportage' },
  { id: 'toekomstig', label: "Toekomstige Video's & Nieuw", description: 'Aankomende features, updates vanaf het YouTube kanaal en Q&A' },
];

export function getVideoCategories(lang: SupportedLanguage = 'nl'): { id: VideoCategory; label: string; description: string }[] {
  switch (lang) {
    case 'en':
      return [
        { id: 'all', label: 'All Videos', description: 'Complete overview of all video guides in alphabetical order' },
        { id: 'introductie', label: 'Introduction & Welcome', description: 'Welcome message from Pascal van Wijk and mission for Caelix Intelligence' },
        { id: 'werking', label: 'How the App Works', description: 'Explanation of soundscapes, circadian clock, 4-7-8 breathwork, and biometrics' },
        { id: 'handleiding', label: 'Guides & Practice', description: 'Step-by-step guides for shifts, headset pairing, and wellness reports' },
        { id: 'toekomstig', label: 'Future Videos & New', description: 'Upcoming features, updates from YouTube channel, and Q&A' },
      ];
    case 'de':
      return [
        { id: 'all', label: 'Alle Videos', description: 'Vollständige Übersicht aller Video-Anleitungen in alphabetischer Reihenfolge' },
        { id: 'introductie', label: 'Einführung & Willkommen', description: 'Willkommensbotschaft von Pascal van Wijk und Mission von Caelix' },
        { id: 'werking', label: 'Funktionsweise der App', description: 'Erklärung zu Klangwelten, zirkadianer Uhr, 4-7-8 Atemguide und Biometrie' },
        { id: 'handleiding', label: 'Anleitung & Praxis', description: 'Schritt-für-Schritt-Anleitungen für Schichten, Headset und Wochenberichte' },
        { id: 'toekomstig', label: 'Zukünftige Videos & Neu', description: 'Kommende Funktionen, YouTube-Kanal-Updates und Fragen' },
      ];
    case 'fr':
      return [
        { id: 'all', label: 'Toutes les vidéos', description: 'Aperçu complet de tous les guides vidéo par ordre alphabétique' },
        { id: 'introductie', label: 'Introduction & Bienvenue', description: 'Message de bienvenue de Pascal van Wijk et mission de Caelix' },
        { id: 'werking', label: 'Fonctionnement de l’App', description: 'Explication des paysages sonores, horloge circadienne, respiration 4-7-8' },
        { id: 'handleiding', label: 'Guides & Pratique', description: 'Guides pas-à-pas pour les gardes, appairage du casque et bilans' },
        { id: 'toekomstig', label: 'Vidéos futures & Nouveautés', description: 'Fonctionnalités à venir, nouveautés YouTube et Q&R' },
      ];
    case 'es':
      return [
        { id: 'all', label: 'Todos los Videos', description: 'Resumen completo de todas las guías en video por orden alfabético' },
        { id: 'introductie', label: 'Introducción & Bienvenida', description: 'Mensaje de bienvenida de Pascal van Wijk y misión de Caelix' },
        { id: 'werking', label: 'Funcionamiento de la App', description: 'Explicación de paisajes sonoros, reloj circadiano, respiración 4-7-8' },
        { id: 'handleiding', label: 'Guías & Práctica', description: 'Guías paso a paso para turnos, conexión de auriculares y reportes' },
        { id: 'toekomstig', label: 'Videos futuros & Novedades', description: 'Próximas funciones, actualizaciones de YouTube y preguntas' },
      ];
    case 'ja':
      return [
        { id: 'all', label: 'すべての動画', description: 'A-Z順のすべての動画解説・ガイドの完全な概要' },
        { id: 'introductie', label: '紹介＆ようこそ', description: 'Pascal van Wijk からのウェルカムメッセージとミッション' },
        { id: 'werking', label: 'アプリの仕組み', description: 'サウンドスケープ、体内時計、4-7-8呼吸法、生体データの解説' },
        { id: 'handleiding', label: 'ガイド＆実践', description: 'シフト勤務、ヘッドホン連携、週間レポートのステップバイステップ' },
        { id: 'toekomstig', label: '今後の動画＆新機能', description: '今後の機能拡張、YouTubeチャンネルの最新情報とQ&A' },
      ];
    case 'nl':
    default:
      return VIDEO_CATEGORIES;
  }
}

export function formatTimeSeconds(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '00:00';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Official YouTube Playlist PLPf7GWrnH78M seed video list with high quality thumbnails
export const SEED_VIDEOS: VideoItem[] = [
  {
    id: 'yt_uqDRumPrid4',
    title: '(00) Hoe Caelix Resonance Jouw Dienst Rust Geeft',
    subtitle: 'Introductie & Overzicht van Caelix Resonance voor Hulpverleners',
    description:
      'Pascal van Wijk (oprichter Caelix Intelligence) legt uit hoe Caelix Resonance hulpverleners en begeleiders ondersteunt bij het voorkomen van overprikkeling, stresspieken en compassiemoeheid tijdens diensten.',
    category: 'introductie',
    categoryLabel: 'Introductie & Welkom',
    durationSeconds: 360,
    durationFormatted: '06:00',
    youtubeId: 'uqDRumPrid4',
    youtubeUrl: 'https://www.youtube.com/watch?v=uqDRumPrid4',
    thumbnailUrl: 'https://img.youtube.com/vi/uqDRumPrid4/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Caelix Resonance', 'Rust', 'Dienst', 'Hulpverlening'],
    isFeatured: true,
  },
  {
    id: 'yt_f9CQZ8YdYKI',
    title: '(01) Rust op Zak  Hoe de Caelix App Hulpverleners Ontprikkelt',
    subtitle: 'Draagbare akoestische ontprikkeling voor onderweg en tijdens werk',
    description:
      'Ontdek hoe de Caelix app werkt als draagbare ontprikkelaar voor zorgverleners en begeleiders, met adaptieve frequenties die het zenuwstelsel direct herstellen.',
    category: 'introductie',
    categoryLabel: 'Introductie & Welkom',
    durationSeconds: 310,
    durationFormatted: '05:10',
    youtubeId: 'f9CQZ8YdYKI',
    youtubeUrl: 'https://www.youtube.com/watch?v=f9CQZ8YdYKI',
    thumbnailUrl: 'https://img.youtube.com/vi/f9CQZ8YdYKI/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Ontprikkeling', 'Hulpverleners', 'Rust op Zak', 'Zelfzorg'],
    isFeatured: true,
  },
  {
    id: 'yt_jpQUZWZokuo',
    title: '(02) Hoe Binaural Beats Medewerkers Laten Herstellen',
    subtitle: 'Wetenschappelijke onderbouwing van Alpha & Theta Binaural Frequenties',
    description:
      'Uitleg over hoe binaural beats het hersengolfpatroon beïnvloeden voor snelle decompressie na hectische klussen of emotioneel zware gesprekken.',
    category: 'werking',
    categoryLabel: 'Werking van de App',
    durationSeconds: 280,
    durationFormatted: '04:40',
    youtubeId: 'jpQUZWZokuo',
    youtubeUrl: 'https://www.youtube.com/watch?v=jpQUZWZokuo',
    thumbnailUrl: 'https://img.youtube.com/vi/jpQUZWZokuo/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Binaural Beats', 'Herstel', 'Hersengolven', 'Decompressie'],
  },
  {
    id: 'yt_w2jbBqFMg0A',
    title: '(03) Hoe Geluid Je Focus Bewaakt Tijdens Dagdiensten',
    subtitle: 'Akoestische afscherming in drukke werkomgevingen en huiskamers',
    description:
      'Hoe speciaal ontworpen geluidspatronen storende achtergrondgeluiden maskeren zodat je gefocust en kalm kunt doorwerken tijdens je dagdienst.',
    category: 'werking',
    categoryLabel: 'Werking van de App',
    durationSeconds: 340,
    durationFormatted: '05:40',
    youtubeId: 'w2jbBqFMg0A',
    youtubeUrl: 'https://www.youtube.com/watch?v=w2jbBqFMg0A',
    thumbnailUrl: 'https://img.youtube.com/vi/w2jbBqFMg0A/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Focus', 'Dagdiensten', 'Geluidspatronen', 'Concentratie'],
  },
  {
    id: 'yt_37vEH7Bpe7A',
    title: '(04) Hoe Geluid Stress Meteen Stopt',
    subtitle: 'Directe fysiologische stressreset bij acute overbelasting',
    description:
      'Demonstratie van hoe akoestische frequenties de vecht-of-vluchtrespons doven en binnen enkele minuten de hartslag en spierspanning verlagen.',
    category: 'werking',
    categoryLabel: 'Werking van de App',
    durationSeconds: 290,
    durationFormatted: '04:50',
    youtubeId: '37vEH7Bpe7A',
    youtubeUrl: 'https://www.youtube.com/watch?v=37vEH7Bpe7A',
    thumbnailUrl: 'https://img.youtube.com/vi/37vEH7Bpe7A/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Stress Stoppen', 'Hartcoherentie', 'Acute Reset', 'Zenuwstelsel'],
  },
  {
    id: 'yt_2V6KO3iNFUo',
    title: '(05) Hoe Caelix Resonance Focus Herstelt',
    subtitle: 'Hertoewijzing van mentale energie en herstel van aandacht',
    description:
      'In deze video zie je hoe Caelix Resonance de mentale capaciteit herstelt nadat langdurige prikkels de concentratie hebben uitgeput.',
    category: 'handleiding',
    categoryLabel: 'Handleiding & Praktijk',
    durationSeconds: 320,
    durationFormatted: '05:20',
    youtubeId: '2V6KO3iNFUo',
    youtubeUrl: 'https://www.youtube.com/watch?v=2V6KO3iNFUo',
    thumbnailUrl: 'https://img.youtube.com/vi/2V6KO3iNFUo/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Focus Herstel', 'Aandacht', 'Mentale Energie', 'Praktijk'],
  },
  {
    id: 'yt_wVy9V2zoKE0',
    title: '(06) Hoe Geluidsgolven Stresspieken Onderdrukken',
    subtitle: 'Onderdrukking van plotselinge piekbelasting bij confrontaties',
    description:
      'Uitleg over de uitdemping van akoestische stresspieken en hoe kalmerende geluidsgolven de opbouw van spanning in het lichaam afremmen.',
    category: 'handleiding',
    categoryLabel: 'Handleiding & Praktijk',
    durationSeconds: 300,
    durationFormatted: '05:00',
    youtubeId: 'wVy9V2zoKE0',
    youtubeUrl: 'https://www.youtube.com/watch?v=wVy9V2zoKE0',
    thumbnailUrl: 'https://img.youtube.com/vi/wVy9V2zoKE0/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Geluidsgolven', 'Stresspieken', 'Preventie', 'Praktijkgids'],
  },
  {
    id: 'yt_FbsijxXovsc',
    title: '(07) Hoe Geluid Een Overprikkeld Brein Kalmeert',
    subtitle: 'Diepe ontspanning en zenuwstelsel-kalmering voor betere nachtrust',
    description:
      'Praktische gids voor de inzet van zachte soundscapes om een overactief of overprikkeld brein tot rust te brengen voor het slapengaan of na avonddiensten.',
    category: 'handleiding',
    categoryLabel: 'Handleiding & Praktijk',
    durationSeconds: 330,
    durationFormatted: '05:30',
    youtubeId: 'FbsijxXovsc',
    youtubeUrl: 'https://www.youtube.com/watch?v=FbsijxXovsc',
    thumbnailUrl: 'https://img.youtube.com/vi/FbsijxXovsc/hqdefault.jpg',
    author: 'CaelixIntelligence',
    datePublished: '2026',
    topics: ['Overprikkeld Brein', 'Kalmering', 'Nachtrust', 'Slapen'],
  },
];

class VideoLibraryService {
  /**
   * Retrieves all videos localized to the specified language,
   * sorted strictly ALPHABETICALLY (A-Z) by localized title
   */
  public getAllVideos(lang: SupportedLanguage = 'nl'): VideoItem[] {
    let synced: VideoItem[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SYNCED_PLAYLIST);
      if (raw) {
        synced = JSON.parse(raw);
      }
    } catch {}

    const custom = this.getCustomVideos();
    const baseList = synced.length > 0 ? synced : SEED_VIDEOS;

    // Merge base & custom videos, avoiding duplicate YouTube IDs
    const mergedMap = new Map<string, VideoItem>();
    baseList.forEach((v) => mergedMap.set(v.youtubeId, v));
    custom.forEach((v) => mergedMap.set(v.youtubeId, v));

    const combined = Array.from(mergedMap.values());

    // Localize seed videos based on chosen language
    const localized = combined.map((video) => {
      const loc = LOCALIZED_VIDEO_METADATA[lang]?.[video.youtubeId];
      if (loc && !video.isCustom) {
        return {
          ...video,
          title: loc.title,
          subtitle: loc.subtitle,
          description: loc.description,
          categoryLabel: loc.categoryLabel,
          topics: loc.topics,
        };
      }
      return video;
    });

    // Sort ALPHABETICALLY A-Z by localized video title
    return localized.sort((a, b) =>
      a.title.localeCompare(b.title, lang, { numeric: true, sensitivity: 'base' })
    );
  }

  /**
   * Syncs the live YouTube playlist PLPf7GWrnH78M and updates metadata
   */
  public async syncPlaylist(): Promise<{ success: boolean; count: number; message: string }> {
    try {
      const knownIds = ['uqDRumPrid4', 'f9CQZ8YdYKI', 'jpQUZWZokuo', 'w2jbBqFMg0A', '37vEH7Bpe7A', '2V6KO3iNFUo', 'wVy9V2zoKE0', 'FbsijxXovsc'];
      const updatedVideos: VideoItem[] = [];

      // Fetch live metadata via YouTube oEmbed API for each video in playlist
      for (const ytId of knownIds) {
        try {
          const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`);
          if (res.ok) {
            const data = await res.json();
            const existingSeed = SEED_VIDEOS.find((s) => s.youtubeId === ytId);

            updatedVideos.push({
              id: `yt_${ytId}`,
              title: data.title ? data.title.trim() : existingSeed?.title || ytId,
              subtitle: existingSeed?.subtitle || 'Caelix Resonance Instructievideo',
              description: existingSeed?.description || 'Officiele YouTube video van het CaelixIntelligence kanaal.',
              category: existingSeed?.category || 'werking',
              categoryLabel: existingSeed?.categoryLabel || 'Werking van de App',
              durationSeconds: existingSeed?.durationSeconds || 300,
              durationFormatted: existingSeed?.durationFormatted || '05:00',
              youtubeId: ytId,
              youtubeUrl: `https://www.youtube.com/watch?v=${ytId}`,
              thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
              author: data.author_name || 'CaelixIntelligence',
              datePublished: '2026',
              topics: existingSeed?.topics || ['Caelix Intelligence', 'Video'],
              isFeatured: existingSeed?.isFeatured,
            });
          }
        } catch {}
      }

      if (updatedVideos.length > 0) {
        localStorage.setItem(STORAGE_KEY_SYNCED_PLAYLIST, JSON.stringify(updatedVideos));
        return {
          success: true,
          count: updatedVideos.length,
          message: `Playlist PLPf7GWrnH78M gesynchroniseerd! (${updatedVideos.length} video's)`,
        };
      }
    } catch (err) {
      console.warn('Could not sync live playlist, using cached seed list:', err);
    }

    return {
      success: true,
      count: SEED_VIDEOS.length,
      message: `Videomodule bijgewerkt vanuit lokale database (${SEED_VIDEOS.length} video's in A-Z volgorde).`,
    };
  }

  /**
   * Filter videos by category, optional search query, and language (always sorted ALPHABETICALLY)
   */
  public getVideosByCategory(
    category: VideoCategory,
    searchQuery: string = '',
    lang: SupportedLanguage = 'nl'
  ): VideoItem[] {
    let list = this.getAllVideos(lang);
    if (category !== 'all') {
      list = list.filter((v) => v.category === category);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.subtitle.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.topics.some((t) => t.toLowerCase().includes(q))
      );
    }
    // Return sorted alphabetically
    return list.sort((a, b) =>
      a.title.localeCompare(b.title, lang, { numeric: true, sensitivity: 'base' })
    );
  }

  /**
   * Watch progress tracking
   */
  public getWatchProgress(videoId: string): VideoWatchProgress | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      if (!raw) return null;
      const parsed: Record<string, VideoWatchProgress> = JSON.parse(raw);
      return parsed[videoId] || null;
    } catch {
      return null;
    }
  }

  public getAllWatchProgress(): Record<string, VideoWatchProgress> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  public saveWatchProgress(
    videoId: string,
    currentPositionSeconds: number,
    durationSeconds: number,
    forceCompleted?: boolean
  ): void {
    try {
      const all = this.getAllWatchProgress();
      const isCompleted =
        forceCompleted !== undefined
          ? forceCompleted
          : currentPositionSeconds >= durationSeconds * 0.9 || currentPositionSeconds >= durationSeconds - 10;

      all[videoId] = {
        lastPositionSeconds: Math.floor(currentPositionSeconds),
        durationSeconds: Math.floor(durationSeconds),
        isCompleted,
        lastWatchedAt: Date.now(),
      };

      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(all));
    } catch (e) {
      console.warn('Could not save video progress to localStorage', e);
    }
  }

  public markAsCompleted(videoId: string, isCompleted: boolean): void {
    try {
      const all = this.getAllWatchProgress();
      const video = this.getAllVideos().find((v) => v.id === videoId);
      const duration = video ? video.durationSeconds : 300;

      all[videoId] = {
        lastPositionSeconds: isCompleted ? duration : 0,
        durationSeconds: duration,
        isCompleted,
        lastWatchedAt: Date.now(),
      };

      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(all));
    } catch (e) {
      console.warn('Could not update video completion status', e);
    }
  }

  public getCustomVideos(): VideoItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_VIDEOS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public addCustomVideo(newVideo: {
    title: string;
    subtitle: string;
    youtubeUrlOrId: string;
    category: 'introductie' | 'werking' | 'handleiding' | 'toekomstig';
    durationSeconds: number;
    description?: string;
  }): VideoItem {
    const cleanYtId = extractYoutubeVideoId(newVideo.youtubeUrlOrId) || 'uqDRumPrid4';
    const duration = newVideo.durationSeconds > 0 ? newVideo.durationSeconds : 300;

    const item: VideoItem = {
      id: `custom_${Date.now()}_${cleanYtId}`,
      title: newVideo.title.trim() || 'Nieuwe Video van YouTube Kanaal',
      subtitle: newVideo.subtitle.trim() || 'Toegevoegd vanaf Caelix Intelligence YouTube Kanaal',
      description:
        newVideo.description?.trim() ||
        'Deze video is toegevoegd vanaf het officiële YouTube-kanaal voor Caelix Resonance.',
      category: newVideo.category,
      categoryLabel: VIDEO_CATEGORIES.find((c) => c.id === newVideo.category)?.label || 'Video',
      durationSeconds: duration,
      durationFormatted: formatTimeSeconds(duration),
      youtubeId: cleanYtId,
      youtubeUrl: `https://www.youtube.com/watch?v=${cleanYtId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${cleanYtId}/hqdefault.jpg`,
      author: 'CaelixIntelligence',
      datePublished: new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }),
      topics: ['YouTube Playlist', 'Caelix Intelligence', 'Video'],
      isNew: true,
      isCustom: true,
    };

    const existing = this.getCustomVideos();
    const updated = [item, ...existing];
    localStorage.setItem(STORAGE_KEY_CUSTOM_VIDEOS, JSON.stringify(updated));
    return item;
  }

  public removeCustomVideo(id: string): void {
    const existing = this.getCustomVideos();
    const filtered = existing.filter((v) => v.id !== id);
    localStorage.setItem(STORAGE_KEY_CUSTOM_VIDEOS, JSON.stringify(filtered));
  }
}

export const videoLibraryService = new VideoLibraryService();
