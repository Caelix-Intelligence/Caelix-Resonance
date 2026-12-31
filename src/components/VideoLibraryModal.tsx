import React, { useState, useEffect, useRef } from 'react';
import {
  Film,
  Play,
  Pause,
  Square,
  Maximize2,
  Youtube,
  ExternalLink,
  Plus,
  Search,
  X,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import {
  VideoItem,
  VideoCategory,
  getVideoCategories,
  videoLibraryService,
  OFFICIAL_PLAYLIST_URL,
  OFFICIAL_PLAYLIST_ID,
} from '../services/videoLibraryService';
import { useTranslation } from '../i18n/LanguageContext';

interface VideoLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkTheme?: boolean;
}

export const VideoLibraryModal: React.FC<VideoLibraryModalProps> = ({
  isOpen,
  onClose,
  isDarkTheme = true,
}) => {
  const { t, language } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<VideoCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const categories = getVideoCategories(language);

  // Per-video playing states map: videoId -> 'idle' | 'playing' | 'paused'
  const [playingStates, setPlayingStates] = useState<Record<string, 'idle' | 'playing' | 'paused'>>({});
  
  // Custom video add modal/panel
  const [showAddVideoForm, setShowAddVideoForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newYtUrl, setNewYtUrl] = useState('');
  const [newCategory, setNewCategory] = useState<'introductie' | 'werking' | 'handleiding' | 'toekomstig'>('toekomstig');
  const [newDurationMin, setNewDurationMin] = useState('5');
  const [newDesc, setNewDesc] = useState('');

  // Refs for video card containers to enable full screen
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Reload & sync videos function
  const loadAndSyncVideos = async () => {
    setIsSyncing(true);
    try {
      const res = await videoLibraryService.syncPlaylist();
      setSyncNotice(res.message);
      setTimeout(() => setSyncNotice(null), 4500);
    } catch {
      setSyncNotice('Playlist cache active');
      setTimeout(() => setSyncNotice(null), 3500);
    } finally {
      // Get all videos sorted ALPHABETICALLY A-Z by localized title
      const list = videoLibraryService.getVideosByCategory(activeCategory, searchQuery, language);
      setVideos(list);
      setIsSyncing(false);
    }
  };

  // Sync on open or when category/search/language changes
  useEffect(() => {
    if (isOpen) {
      loadAndSyncVideos();
    }
  }, [isOpen, activeCategory, searchQuery, language]);

  // Listen for YouTube state changes in modal to force disable captions across all playing iframes
  useEffect(() => {
    if (!isOpen) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        let payload = event.data;
        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch {
            return;
          }
        }
        if (
          payload &&
          (payload.event === 'onStateChange' || payload.info?.playerState !== undefined)
        ) {
          const iframes = document.querySelectorAll('iframe');
          iframes.forEach((frame) => {
            try {
              frame.contentWindow?.postMessage(
                JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }),
                '*'
              );
              frame.contentWindow?.postMessage(
                JSON.stringify({ event: 'command', func: 'unloadModule', args: ['cc'] }),
                '*'
              );
              frame.contentWindow?.postMessage(
                JSON.stringify({ event: 'command', func: 'setOption', args: ['captions', 'track', {}] }),
                '*'
              );
              frame.contentWindow?.postMessage(
                JSON.stringify({ event: 'command', func: 'setOption', args: ['cc', 'track', {}] }),
                '*'
              );
            } catch (err) {}
          });
        }
      } catch (err) {}
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isOpen]);

  if (!isOpen) return null;

  // Video playback controls
  const handlePlay = (videoId: string) => {
    setPlayingStates((prev) => {
      const updated: Record<string, 'idle' | 'playing' | 'paused'> = {};
      // Pause all other videos and set target video to playing
      Object.keys(prev).forEach((id) => {
        updated[id] = 'paused';
      });
      updated[videoId] = 'playing';
      return updated;
    });
  };

  const handlePause = (videoId: string) => {
    setPlayingStates((prev) => ({
      ...prev,
      [videoId]: 'paused',
    }));
  };

  const handleStop = (videoId: string) => {
    setPlayingStates((prev) => ({
      ...prev,
      [videoId]: 'idle',
    }));
  };

  const handleFullscreen = (videoId: string) => {
    const el = cardRefs.current[videoId];
    if (el) {
      if (el.requestFullscreen) {
        el.requestFullscreen();
      } else if ((el as any).webkitRequestFullscreen) {
        (el as any).webkitRequestFullscreen();
      } else if ((el as any).msRequestFullscreen) {
        (el as any).msRequestFullscreen();
      }
    }
  };

  const handleAddCustomVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newYtUrl.trim()) return;

    videoLibraryService.addCustomVideo({
      title: newTitle.trim() || 'New Video',
      subtitle: newSubtitle.trim() || 'Custom Video',
      youtubeUrlOrId: newYtUrl,
      category: newCategory,
      durationSeconds: (parseFloat(newDurationMin) || 5) * 60,
      description: newDesc,
    });

    setNewTitle('');
    setNewSubtitle('');
    setNewYtUrl('');
    setNewDesc('');
    setShowAddVideoForm(false);
    loadAndSyncVideos();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div
        className={`w-full max-w-5xl h-[92vh] rounded-3xl border flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-zinc-300 text-slate-900'
        }`}
      >
        {/* --- HEADER BAR WITH REFRESH & SLUITKNOP (X) --- */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between gap-3 shrink-0 ${
          isDarkTheme ? 'border-zinc-800/80 bg-zinc-900/60' : 'border-zinc-200 bg-white'
        }`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500 shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base sm:text-lg truncate">
                  {t.videoLibrary?.modalTitle || 'Videomodule & YouTube Playlist'}
                </h2>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-[10px] font-mono text-red-400 font-bold uppercase tracking-wider">
                  {t.videoLibrary?.alphabeticalAZ || 'A-Z'}
                </span>
              </div>
              <p className="text-xs opacity-60 truncate">
                {t.videoLibrary?.modalSubtitle || 'Officiële afspeellijst'}:{' '}
                <a
                  href={`${OFFICIAL_PLAYLIST_URL}&hl=${encodeURIComponent(language)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-red-400 font-mono"
                >
                  {OFFICIAL_PLAYLIST_ID}
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Vernieuwen / Sync Refresh Knop */}
            <button
              onClick={loadAndSyncVideos}
              disabled={isSyncing}
              title={t.videoLibrary?.refresh || 'Vernieuwen'}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                isDarkTheme
                  ? 'bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200'
                  : 'bg-slate-100 hover:bg-slate-200 border-zinc-300 text-slate-800'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-red-400' : 'text-zinc-600 dark:text-zinc-400'}`} />
              <span className="hidden sm:inline">
                {isSyncing ? t.videoLibrary?.syncing || 'Synchroniseren...' : t.videoLibrary?.refresh || 'Vernieuwen'}
              </span>
            </button>

            {/* External Playlist Link */}
            <a
              href={`${OFFICIAL_PLAYLIST_URL}&hl=${encodeURIComponent(language)}`}
              target="_blank"
              rel="noreferrer"
              title={t.videoLibrary?.openYoutube || 'Open YouTube'}
              className={`p-2 rounded-xl border transition ${
                isDarkTheme ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-300' : 'bg-slate-100 hover:bg-slate-200 border-zinc-300 text-slate-700'
              }`}
            >
              <ExternalLink className="w-4 h-4" />
            </a>

            {/* Sluitknop (X) */}
            <button
              onClick={onClose}
              title={t.common?.close || 'Sluiten'}
              className="w-9 h-9 rounded-full border border-zinc-300 dark:border-zinc-700/80 bg-zinc-100 dark:bg-zinc-900/80 hover:bg-red-600 hover:border-red-500 text-zinc-900 dark:text-white hover:text-white flex items-center justify-center transition-all shadow-md ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sync Notification Banner */}
        {syncNotice && (
          <div className="px-4 py-2 bg-red-600/20 border-b border-red-500/30 text-red-800 dark:text-red-300 text-xs flex items-center justify-between animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span>{syncNotice}</span>
            </div>
            <span className="text-[10px] opacity-70 font-mono">
              {t.videoLibrary?.calibrated || 'A-Z Gekalibreerd'}
            </span>
          </div>
        )}

        {/* --- CATEGORIE FILTER & ZOEKEN BAR --- */}
        <div className={`p-3.5 border-b flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shrink-0 ${
          isDarkTheme ? 'border-zinc-800/80 bg-zinc-900/30' : 'border-zinc-200 bg-slate-100/80'
        }`}>
          {/* Categorie Knoppen */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-red-600 border-red-500 text-white shadow'
                      : isDarkTheme
                      ? 'bg-zinc-100 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-700'
                      : 'bg-white border-zinc-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Zoekbalk & Toevoegen Knop */}
          <div className="flex items-center gap-2 shrink-0">
            <div className={`relative flex-1 md:w-64 rounded-xl border flex items-center px-3 py-1.5 ${
              isDarkTheme ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-300 text-slate-900'
            }`}>
              <Search className="w-3.5 h-3.5 opacity-50 mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.videoLibrary?.searchPlaceholder || 'Zoek op titel...'}
                className="bg-transparent text-xs w-full outline-none placeholder:opacity-50"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="opacity-50 hover:opacity-100">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowAddVideoForm(!showAddVideoForm)}
              className="px-3 py-1.5 rounded-xl bg-red-600/20 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-zinc-950 dark:hover:text-white transition text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.videoLibrary?.addVideo || 'Video Toevoegen'}</span>
            </button>
          </div>
        </div>

        {/* Custom Video Add Form (Expandable) */}
        {showAddVideoForm && (
          <form
            onSubmit={handleAddCustomVideo}
            className={`p-4 border-b space-y-3 shrink-0 ${
              isDarkTheme ? 'bg-zinc-900/90 border-zinc-800 text-white' : 'bg-white border-zinc-300 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                <Plus className="w-4 h-4" /> {t.videoLibrary?.addCustomTitle || 'Video Toevoegen'}
              </h4>
              <button type="button" onClick={() => setShowAddVideoForm(false)} className="opacity-60 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newYtUrl}
                onChange={(e) => setNewYtUrl(e.target.value)}
                placeholder={t.videoLibrary?.urlPlaceholder || 'YouTube URL'}
                className={`p-2.5 rounded-xl border text-xs outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-zinc-300'
                }`}
              />
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t.videoLibrary?.titlePlaceholder || 'Titel'}
                className={`p-2.5 rounded-xl border text-xs outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-zinc-300'
                }`}
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className={`p-2.5 rounded-xl border text-xs outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-zinc-300'
                }`}
              >
                <option value="toekomstig">Toekomstig</option>
                <option value="introductie">Introductie</option>
                <option value="werking">Werking</option>
                <option value="handleiding">Handleiding</option>
              </select>
              <input
                type="number"
                min="1"
                max="180"
                value={newDurationMin}
                onChange={(e) => setNewDurationMin(e.target.value)}
                placeholder="Duur in minuten (bijv. 5)"
                className={`p-2.5 rounded-xl border text-xs outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-zinc-300'
                }`}
              />
            </div>
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Korte beschrijving van de video..."
              rows={2}
              className={`w-full p-2.5 rounded-xl border text-xs outline-none ${
                isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-zinc-300'
              }`}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddVideoForm(false)}
                className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                {t.videoLibrary?.cancel || 'Annuleren'}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition"
              >
                {t.videoLibrary?.saveAndAdd || 'Opslaan'}
              </button>
            </div>
          </form>
        )}

        {/* --- VERTICAL STACKED VIDEO LIST (ALLE VIDEO'S ONDER ELKAAR, ALFABETISCH A-Z) --- */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {videos.length === 0 ? (
            <div className="text-center py-16 opacity-60 space-y-3">
              <Film className="w-12 h-12 mx-auto text-zinc-500" />
              <p className="text-sm">
                {t.videoLibrary?.noVideosFound || "Geen video's gevonden die voldoen aan de zoekopdracht."}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                {t.videoLibrary?.resetFilters || 'Reset Filters'}
              </button>
            </div>
          ) : (
            videos.map((video, index) => {
              const playingState = playingStates[video.id] || 'idle';
              const isPlaying = playingState === 'playing';

              return (
                <div
                  key={video.id}
                  ref={(el) => (cardRefs.current[video.id] = el)}
                  className={`rounded-2xl border flex flex-col overflow-hidden transition-all duration-300 shadow-xl ${
                    isPlaying
                      ? isDarkTheme
                        ? 'border-red-500/80 bg-zinc-100 dark:bg-zinc-900/90 shadow-red-950/20'
                        : 'border-red-500 bg-white shadow-red-100'
                      : isDarkTheme
                      ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:border-zinc-400 dark:hover:border-zinc-700'
                      : 'border-zinc-300 bg-white hover:border-zinc-400'
                  }`}
                >
                  {/* --- CARD HEADER: TITEL VAN DE VIDEO BOVENAAN --- */}
                  <div className={`p-4 border-b flex items-start justify-between gap-3 ${
                    isDarkTheme ? 'border-zinc-800/80 bg-zinc-900/80' : 'border-zinc-200 bg-slate-100/60'
                  }`}>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 font-bold">
                          #{index + 1}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300">
                          {video.categoryLabel}
                        </span>
                        <span className="text-[11px] font-mono opacity-60">
                          {video.durationFormatted} {t.videoLibrary?.minutes || 'min'}
                        </span>
                      </div>
                      {/* TITEL PROMINENT BOVENAAN HET VENSTER */}
                      <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-inherit">
                        {video.title}
                      </h3>
                      <p className="text-xs opacity-75 font-medium mt-0.5">{video.subtitle}</p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="text-[10px] font-mono opacity-50 block">{video.author}</span>
                      {isPlaying && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider mt-1 animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-white" /> {t.videoLibrary?.playing || 'Afspelen'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* --- VIDEO PLAYER / SCREENSHOT THUMBNAIL FALLBACK --- */}
                  <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
                    {isPlaying ? (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&cc_load_policy=0`}
                        title={video.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        onLoad={(e) => {
                          const frame = e.currentTarget;
                          const sendDisable = () => {
                            try {
                              frame.contentWindow?.postMessage(
                                JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }),
                                '*'
                              );
                              frame.contentWindow?.postMessage(
                                JSON.stringify({ event: 'command', func: 'unloadModule', args: ['cc'] }),
                                '*'
                              );
                              frame.contentWindow?.postMessage(
                                JSON.stringify({ event: 'command', func: 'setOption', args: ['captions', 'track', {}] }),
                                '*'
                              );
                              frame.contentWindow?.postMessage(
                                JSON.stringify({ event: 'command', func: 'setOption', args: ['cc', 'track', {}] }),
                                '*'
                              );
                            } catch (err) {}
                          };
                          sendDisable();
                          setTimeout(sendDisable, 300);
                          setTimeout(sendDisable, 900);
                          setTimeout(sendDisable, 2000);
                        }}
                      />
                    ) : (
                      <div className="relative w-full h-full group cursor-pointer" onClick={() => handlePlay(video.id)}>
                        {/* High quality thumbnail screenshot fallback (works offline or online) */}
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition duration-300 group-hover:scale-105"
                          onError={(e) => {
                            // Fallback if thumbnail fails
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Central Play Badge Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-600/90 text-zinc-950 dark:text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition duration-300 border-2 border-zinc-200 dark:border-white/30 backdrop-blur-sm">
                            <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current ml-1" />
                          </div>
                        </div>

                        {/* Offline screenshot badge */}
                        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-black/60 backdrop-blur-md text-[11px] font-mono text-zinc-950 dark:text-white/80 border border-zinc-200 dark:border-white/10 flex items-center gap-1.5">
                          <Film className="w-3 h-3 text-red-400" />
                          <span>{t.videoLibrary?.clickToPlay || 'Klik om af te spelen'}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Video Description */}
                  <div className={`p-3.5 px-4 text-xs leading-relaxed border-t ${
                    isDarkTheme ? 'border-zinc-800/60 bg-zinc-900/30 text-zinc-300' : 'border-zinc-200 bg-slate-50 text-slate-700'
                  }`}>
                    {video.description}
                  </div>

                  {/* --- CARD CONTROLS BAR: PLAY, PAUZE, STOP, FULLSCREEN --- */}
                  <div className={`p-3 border-t flex flex-wrap items-center justify-between gap-2.5 ${
                    isDarkTheme ? 'border-zinc-800 bg-zinc-900/90' : 'border-zinc-200 bg-slate-100'
                  }`}>
                    <div className="flex items-center gap-2">
                      {/* Play Button */}
                      <button
                        onClick={() => handlePlay(video.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm ${
                          isPlaying
                            ? 'bg-red-600 text-white shadow-red-900/30'
                            : isDarkTheme
                            ? 'bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-950 dark:text-white border border-zinc-300 dark:border-zinc-700'
                            : 'bg-white hover:bg-slate-50 text-slate-900 border border-zinc-300'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{t.videoLibrary?.playing || 'Play'}</span>
                      </button>

                      {/* Pauze Button */}
                      <button
                        onClick={() => handlePause(video.id)}
                        disabled={!isPlaying}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                          playingState === 'paused'
                            ? 'bg-amber-600 text-white font-bold'
                            : isDarkTheme
                            ? 'bg-zinc-200 dark:bg-zinc-800/80 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 disabled:opacity-40'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border border-zinc-300 disabled:opacity-40'
                        }`}
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>{t.videoLibrary?.pause || 'Pauze'}</span>
                      </button>

                      {/* Stop Button */}
                      <button
                        onClick={() => handleStop(video.id)}
                        disabled={playingState === 'idle'}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                          isDarkTheme
                            ? 'bg-zinc-200 dark:bg-zinc-800/80 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 disabled:opacity-40'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border border-zinc-300 disabled:opacity-40'
                        }`}
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>{t.videoLibrary?.stop || 'Stop'}</span>
                      </button>
                    </div>

                    {/* Fullscreen Button */}
                    <button
                      onClick={() => handleFullscreen(video.id)}
                      title={t.videoLibrary?.fullscreen || 'Volledig scherm'}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                        isDarkTheme
                          ? 'bg-zinc-200 dark:bg-zinc-800/80 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700'
                          : 'bg-white hover:bg-slate-50 text-slate-800 border border-zinc-300'
                      }`}
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.videoLibrary?.fullscreen || 'Fullscreen'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* --- FOOTER INFO --- */}
        <div className={`p-3 px-5 border-t flex items-center justify-between text-xs opacity-60 shrink-0 ${
          isDarkTheme ? 'border-zinc-800 bg-zinc-900/60' : 'border-zinc-200 bg-white'
        }`}>
          <div className="flex items-center gap-2">
            <Youtube className="w-4 h-4 text-red-500" />
            <span>
              {videos.length} {t.videoLibrary?.modalSubtitle || "video's"} (A-Z)
            </span>
          </div>
          <button onClick={onClose} className="hover:underline font-bold">
            {t.common?.close || 'Sluiten'}
          </button>
        </div>
      </div>
    </div>
  );
};

