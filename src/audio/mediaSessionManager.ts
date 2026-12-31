import { Soundscape, UserProfile } from '../types';

export function setupMediaSession(
  soundscape: Soundscape,
  isPlaying: boolean,
  handlers: {
    onPlay: () => void;
    onPause: () => void;
    onNext: () => void;
    onPrev: () => void;
  },
  activeProfile?: UserProfile
) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
    return;
  }

  try {
    const orgName = activeProfile?.organizations?.[0]?.name || activeProfile?.customEmployerName;
    const artistName = activeProfile?.isTussenvoorzieningUser
      ? `De Tussenvoorziening • Caelix Intelligence`
      : orgName
      ? `${orgName} • Caelix Resonance`
      : 'Caelix Intelligence';

    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${soundscape.name} — ${soundscape.binauralType.toUpperCase()} (${soundscape.targetFrequency} Hz)`,
      artist: artistName,
      album: 'Caelix Resonance: Adaptive Neuro-Soundscapes',
      artwork: [
        {
          src: `${import.meta.env.BASE_URL}icon.svg`,
          sizes: '512x512',
          type: 'image/svg+xml',
        },
      ],
    });

    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

    navigator.mediaSession.setActionHandler('play', () => {
      handlers.onPlay();
    });

    navigator.mediaSession.setActionHandler('pause', () => {
      handlers.onPause();
    });

    navigator.mediaSession.setActionHandler('nexttrack', () => {
      handlers.onNext();
    });

    navigator.mediaSession.setActionHandler('previoustrack', () => {
      handlers.onPrev();
    });
  } catch (e) {
    console.debug('MediaSession registration notice:', e);
  }
}

