import {
  EmploymentType,
  OrganizationInfo,
  SupportedLanguage,
  TussenvoorzieningRole,
  TussenvoorzieningShift,
  UserProfile,
  WorkRegionConfig,
} from '../types';
import { POPULAR_ORGANIZATIONS } from '../data/organizationsData';

const PROFILES_STORAGE_KEY = 'caelix_user_profiles_v2';
const ACTIVE_PROFILE_ID_KEY = 'caelix_active_profile_id_v2';

export const DEFAULT_PROFILE: UserProfile = {
  id: 'profile_default',
  name: 'Gebruiker',
  age: null,
  language: 'nl',
  country: 'Nederland',
  isIndependent: true,
  employmentType: 'independent',
  isTussenvoorzieningUser: false,
  tussenvoorzieningRole: undefined,
  tussenvoorzieningShifts: ['dagdienst'],
  organizations: [],
  activeOrganizationId: undefined,
  workRegion: {
    scope: 'national',
    province: 'Utrecht',
    city: 'Utrecht',
    customGps: { lat: 52.0907, lng: 5.1214 },
  },
  shiftScheduleType: 'standard',
  createdAt: new Date().toISOString(),
  isCompletedOnboarding: false,
  notes: 'Persoonlijk welzijn en akoestische balans',
  avatarIcon: 'user',
};

export class ProfileService {
  private static instance: ProfileService;
  private subscribers: Set<(profile: UserProfile) => void> = new Set();

  private constructor() {}

  public static getInstance(): ProfileService {
    if (!ProfileService.instance) {
      ProfileService.instance = new ProfileService();
    }
    return ProfileService.instance;
  }

  public subscribe(callback: (profile: UserProfile) => void): () => void {
    this.subscribers.add(callback);
    callback(this.getActiveProfile());
    return () => {
      this.subscribers.delete(callback);
    };
  }

  private notifySubscribers() {
    const active = this.getActiveProfile();
    this.subscribers.forEach((cb) => {
      try {
        cb(active);
      } catch (e) {
        console.error('Profile subscriber error:', e);
      }
    });
  }

  private normalizeProfile(p: any): UserProfile {
    if (!p) return { ...DEFAULT_PROFILE };
    const isIndependent = p.isIndependent ?? (!p.organizations || p.organizations.length === 0);
    const orgs = Array.isArray(p.organizations) ? p.organizations : [];
    const activeOrgId = p.activeOrganizationId || (orgs.length > 0 ? orgs[0].id : undefined);
    const isTv = !isIndependent && (activeOrgId === 'org_tussenvoorziening' || orgs.some((o: OrganizationInfo) => o.id === 'org_tussenvoorziening'));

    return {
      id: p.id || 'profile_' + Date.now(),
      name: p.name || 'Gebruiker',
      age: p.age ?? null,
      language: p.language || 'nl',
      country: p.country || 'Nederland',
      isIndependent,
      employmentType: p.employmentType || (isIndependent ? 'independent' : 'employee'),
      isTussenvoorzieningUser: isTv,
      tussenvoorzieningRole: isTv ? p.tussenvoorzieningRole : undefined,
      tussenvoorzieningShifts: isTv ? p.tussenvoorzieningShifts || ['dagdienst'] : undefined,
      organizations: orgs,
      activeOrganizationId: activeOrgId,
      workRegion: p.workRegion || {
        scope: 'national',
        province: 'Utrecht',
        city: 'Utrecht',
        customGps: { lat: 52.0907, lng: 5.1214 },
      },
      customEmployerName: p.customEmployerName,
      shiftScheduleType: p.shiftScheduleType || 'standard',
      createdAt: p.createdAt || new Date().toISOString(),
      isCompletedOnboarding: p.isCompletedOnboarding ?? false,
      notes: p.notes || '',
      avatarIcon: p.avatarIcon,
    };
  }

  public getProfiles(): UserProfile[] {
    try {
      const stored = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p) => this.normalizeProfile(p));
        }
      }
    } catch (e) {
      console.warn('Could not read user profiles from localStorage:', e);
    }
    return [DEFAULT_PROFILE];
  }

  public saveProfiles(profiles: UserProfile[]): void {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch (e) {
      console.warn('Could not save user profiles to localStorage:', e);
    }
  }

  public getActiveProfile(): UserProfile {
    const profiles = this.getProfiles();
    const activeId = localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    const found = profiles.find((p) => p.id === activeId);
    return found || profiles[0] || DEFAULT_PROFILE;
  }

  public setActiveProfileId(id: string): UserProfile {
    const profiles = this.getProfiles();
    const found = profiles.find((p) => p.id === id);
    if (found) {
      localStorage.setItem(ACTIVE_PROFILE_ID_KEY, id);
      this.notifySubscribers();
      return found;
    }
    const fallback = profiles[0] || DEFAULT_PROFILE;
    this.notifySubscribers();
    return fallback;
  }

  public updateProfile(updated: Partial<UserProfile> & { id: string }): UserProfile {
    const profiles = this.getProfiles();
    const index = profiles.findIndex((p) => p.id === updated.id);
    if (index >= 0) {
      const merged = { ...profiles[index], ...updated };
      // auto-sync isTussenvoorzieningUser
      if (merged.organizations && Array.isArray(merged.organizations)) {
        merged.isTussenvoorzieningUser = merged.organizations.some((o) => o.id === 'org_tussenvoorziening');
      }
      profiles[index] = this.normalizeProfile(merged);
      this.saveProfiles(profiles);
      this.notifySubscribers();
      return profiles[index];
    }
    // If not found, add as new
    const newProfile = this.normalizeProfile({ ...DEFAULT_PROFILE, ...updated });
    profiles.push(newProfile);
    this.saveProfiles(profiles);
    this.setActiveProfileId(newProfile.id);
    this.notifySubscribers();
    return newProfile;
  }

  public createProfile(params: {
    name: string;
    age: number | null;
    language: SupportedLanguage;
    country: string;
    isIndependent?: boolean;
    employmentType?: EmploymentType;
    isTussenvoorzieningUser?: boolean;
    tussenvoorzieningRole?: TussenvoorzieningRole;
    tussenvoorzieningShifts?: TussenvoorzieningShift[];
    organizations?: OrganizationInfo[];
    activeOrganizationId?: string;
    workRegion?: WorkRegionConfig;
    customEmployerName?: string;
    notes?: string;
  }): UserProfile {
    const profiles = this.getProfiles();
    const isTv = params.isTussenvoorzieningUser ?? (params.organizations?.some((o) => o.id === 'org_tussenvoorziening') ?? false);
    const newProfile = this.normalizeProfile({
      id: 'profile_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      name: params.name.trim() || 'Nieuw Profiel',
      age: params.age,
      language: params.language || 'nl',
      country: params.country || 'Nederland',
      isIndependent: params.isIndependent ?? false,
      employmentType: params.employmentType || (params.isIndependent ? 'independent' : 'employee'),
      isTussenvoorzieningUser: isTv,
      tussenvoorzieningRole: params.tussenvoorzieningRole,
      tussenvoorzieningShifts: params.tussenvoorzieningShifts || ['dagdienst'],
      organizations: params.organizations || (isTv ? [POPULAR_ORGANIZATIONS[0]] : []),
      activeOrganizationId: params.activeOrganizationId || (params.organizations && params.organizations.length > 0 ? params.organizations[0].id : undefined),
      workRegion: params.workRegion || {
        scope: 'city',
        province: 'Utrecht',
        city: 'Utrecht',
      },
      customEmployerName: params.customEmployerName,
      createdAt: new Date().toISOString(),
      isCompletedOnboarding: true,
      notes: params.notes || '',
    });

    profiles.push(newProfile);
    this.saveProfiles(profiles);
    this.setActiveProfileId(newProfile.id);
    return newProfile;
  }

  public getActiveOrganization(profile?: UserProfile): OrganizationInfo | null {
    const p = profile || this.getActiveProfile();
    if (!p || p.isIndependent || !p.organizations || p.organizations.length === 0) {
      return null;
    }
    if (p.activeOrganizationId) {
      const found = p.organizations.find((o) => o.id === p.activeOrganizationId);
      if (found) return found;
    }
    return p.organizations[0] || null;
  }

  public deleteProfile(id: string): { remainingProfiles: UserProfile[]; newActiveProfile: UserProfile } {
    let profiles = this.getProfiles();
    profiles = profiles.filter((p) => p.id !== id);

    if (profiles.length === 0) {
      profiles = [{ ...DEFAULT_PROFILE, id: 'profile_' + Date.now(), isCompletedOnboarding: false }];
    }

    this.saveProfiles(profiles);
    const newActive = profiles[0];
    localStorage.setItem(ACTIVE_PROFILE_ID_KEY, newActive.id);
    return { remainingProfiles: profiles, newActiveProfile: newActive };
  }

  public resetAll(): void {
    localStorage.removeItem(PROFILES_STORAGE_KEY);
    localStorage.removeItem(ACTIVE_PROFILE_ID_KEY);
  }
}

export const profileService = ProfileService.getInstance();
