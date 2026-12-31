import { GenerativePack, Soundscape, SoundscapeCategory } from '../types';
import { GENERATIVE_CACHE_LIBRARY } from '../data/generativeCacheLibrary';

const INSTALLED_KEY = 'caelix_installed_pack_ids';
const PURGED_CACHE_KEY = 'caelix_purged_cache_pack_ids';

class GenerativePackService {
  private installedSet: Set<string>;
  private purgedCacheSet: Set<string>;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.installedSet = this.loadSet(INSTALLED_KEY, this.getDefaultInstalledIds());
    this.purgedCacheSet = this.loadSet(PURGED_CACHE_KEY, []);
  }

  private getDefaultInstalledIds(): string[] {
    // By default, seed ~12 popular packs into installed app view
    return GENERATIVE_CACHE_LIBRARY.filter((p) => p.installedInApp).map((p) => p.id);
  }

  private loadSet(key: string, fallback: string[]): Set<string> {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        return new Set(JSON.parse(raw));
      }
    } catch (e) {
      console.warn('Failed to parse localStorage for key', key, e);
    }
    return new Set(fallback);
  }

  private save() {
    try {
      localStorage.setItem(INSTALLED_KEY, JSON.stringify(Array.from(this.installedSet)));
      localStorage.setItem(PURGED_CACHE_KEY, JSON.stringify(Array.from(this.purgedCacheSet)));
    } catch (e) {
      console.warn('Failed to write to localStorage', e);
    }
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('caelix-packs-updated'));
    }
  }

  public getPacks(): GenerativePack[] {
    return GENERATIVE_CACHE_LIBRARY.map((pack) => {
      const isPurged = this.purgedCacheSet.has(pack.id);
      const isInstalled = !isPurged && this.installedSet.has(pack.id);
      return {
        ...pack,
        inCache: !isPurged,
        installedInApp: isInstalled,
      };
    });
  }

  public installToApp(packId: string) {
    this.purgedCacheSet.delete(packId);
    this.installedSet.add(packId);
    this.save();
  }

  public uninstallFromApp(packId: string) {
    // "het verwijderen betekend dus verwijderen uit de zichtbare app maar absoluut niet uit de cache"
    this.installedSet.delete(packId);
    // Keep in cache (ensure not in purged set)
    this.purgedCacheSet.delete(packId);
    this.save();
  }

  public deleteFromCache(packId: string) {
    this.installedSet.delete(packId);
    this.purgedCacheSet.add(packId);
    this.save();
  }

  public restoreToCache(packId: string) {
    this.purgedCacheSet.delete(packId);
    this.save();
  }

  public bulkInstallToApp(packIds: string[]) {
    packIds.forEach((id) => {
      this.purgedCacheSet.delete(id);
      this.installedSet.add(id);
    });
    this.save();
  }

  public bulkUninstallFromApp(packIds: string[]) {
    packIds.forEach((id) => {
      this.installedSet.delete(id);
    });
    this.save();
  }

  public bulkRestoreToCache(packIds: string[]) {
    packIds.forEach((id) => {
      this.purgedCacheSet.delete(id);
    });
    this.save();
  }

  public resetAllToDefault() {
    this.installedSet = new Set(this.getDefaultInstalledIds());
    this.purgedCacheSet = new Set();
    this.save();
  }

  public packToSoundscape(p: GenerativePack): Soundscape {
    let soundCategory: SoundscapeCategory = 'relax';
    const cat = (p.category || '').toLowerCase();
    const tags = (p.tags || []).map((t) => t.toLowerCase());

    if (cat === 'sleep' || tags.some((t) => t.includes('slaap') || t.includes('sleep') || t.includes('nacht') || t.includes('droom') || t.includes('lullaby'))) {
      soundCategory = 'sleep';
    } else if (cat === 'focus' || tags.some((t) => t.includes('focus') || t.includes('stud') || t.includes('werk') || t.includes('concentr'))) {
      soundCategory = 'focus';
    } else if (cat === 'nature' || tags.some((t) => t.includes('natuur') || t.includes('bos') || t.includes('regen') || t.includes('zee') || t.includes('water') || t.includes('wind') || t.includes('oceaan'))) {
      soundCategory = 'nature';
    } else if (cat === 'activity' || tags.some((t) => t.includes('energie') || t.includes('wand') || t.includes('loop') || t.includes('workout') || t.includes('beweeg'))) {
      soundCategory = 'activity';
    } else if (cat === 'solfeggio' || tags.some((t) => t.includes('solfeggio') || t.includes('hz') || t.includes('frequentie') || t.includes('chakra'))) {
      soundCategory = 'solfeggio';
    } else {
      soundCategory = 'relax';
    }

    return {
      id: p.id,
      name: p.name,
      subtitle: p.subtitle,
      description: p.description,
      category: soundCategory,
      isPro: true,
      binauralType: p.binauralType,
      targetFrequency: p.targetFrequency,
      baseCarrierFrequency: p.baseCarrierFrequency,
      tempo: p.tempo,
      noiseType: p.noiseType,
      sonyRecommendedANC: 'cancelling',
      defaultDurationMin: 30,
      tags: p.tags,
    };
  }

  public getInstalledSoundscapes(): Soundscape[] {
    const packs = this.getPacks().filter((p) => p.installedInApp && p.inCache);
    return packs.map((p) => this.packToSoundscape(p));
  }

  public getTotalCacheSizeMB(): number {
    return this.getPacks()
      .filter((p) => p.inCache)
      .reduce((acc, p) => acc + p.sizeMB, 0);
  }

  public getInstalledCacheSizeMB(): number {
    return this.getPacks()
      .filter((p) => p.installedInApp && p.inCache)
      .reduce((acc, p) => acc + p.sizeMB, 0);
  }
}

export const generativePackService = new GenerativePackService();
