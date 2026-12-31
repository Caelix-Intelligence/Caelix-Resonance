import { profileService } from './profileService';
import { workLocationDiscoveryService } from './workLocationDiscoveryService';
import { calculateDistanceMeters } from '../data/tussenvoorzieningLocations';
import { OrganizationWorkZone } from '../data/organizationWorkZones';
import { OrganizationInfo, UserProfile } from '../types';

export interface GpsSyncState {
  isSupported: boolean;
  isTracking: boolean;
  isAutoSyncEnabled: boolean;
  coords: { lat: number; lon: number } | null;
  accuracy: number | null;
  lastSyncTime: string | null;
  currentMunicipality: string | null;
  currentNeighborhood: string | null;
  currentAddress: string | null;
  matchedWorkZone: OrganizationWorkZone | null;
  distanceMeters: number | null;
  statusMessage: string;
  isSyncing: boolean;
}

type GpsSyncSubscriber = (state: GpsSyncState) => void;

const GPS_AUTO_SYNC_STORAGE_KEY = 'caelix_gps_auto_sync_enabled_v1';

export class GpsWorkplaceSyncService {
  private static instance: GpsWorkplaceSyncService;
  private subscribers: Set<GpsSyncSubscriber> = new Set();
  private watchId: number | null = null;
  private pollIntervalId: any = null;

  private state: GpsSyncState = {
    isSupported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    isTracking: false,
    isAutoSyncEnabled: true,
    coords: null,
    accuracy: null,
    lastSyncTime: null,
    currentMunicipality: null,
    currentNeighborhood: null,
    currentAddress: null,
    matchedWorkZone: null,
    distanceMeters: null,
    statusMessage: 'GPS-synchronisatie gereed voor live peiling.',
    isSyncing: false,
  };

  private constructor() {
    try {
      const stored = localStorage.getItem(GPS_AUTO_SYNC_STORAGE_KEY);
      if (stored !== null) {
        this.state.isAutoSyncEnabled = stored === 'true';
      }
    } catch {}

    // Auto-start tracking if supported
    if (this.state.isSupported) {
      this.startTracking();
    }
  }

  public static getInstance(): GpsWorkplaceSyncService {
    if (!GpsWorkplaceSyncService.instance) {
      GpsWorkplaceSyncService.instance = new GpsWorkplaceSyncService();
    }
    return GpsWorkplaceSyncService.instance;
  }

  public getState(): GpsSyncState {
    return { ...this.state };
  }

  public subscribe(cb: GpsSyncSubscriber): () => void {
    this.subscribers.add(cb);
    cb(this.getState());
    return () => {
      this.subscribers.delete(cb);
    };
  }

  private notify() {
    const currentState = this.getState();
    this.subscribers.forEach((cb) => {
      try {
        cb(currentState);
      } catch (err) {
        console.error('Error notifying GPS subscriber:', err);
      }
    });
  }

  public setAutoSyncEnabled(enabled: boolean) {
    this.state.isAutoSyncEnabled = enabled;
    try {
      localStorage.setItem(GPS_AUTO_SYNC_STORAGE_KEY, enabled ? 'true' : 'false');
    } catch {}
    this.notify();

    if (enabled && !this.state.isTracking) {
      this.startTracking();
    }
  }

  public startTracking() {
    if (!this.state.isSupported || typeof navigator === 'undefined' || !navigator.geolocation) {
      this.state.statusMessage = 'GPS is niet beschikbaar in deze browser / omgeving.';
      this.notify();
      return;
    }

    if (this.state.isTracking) return;

    this.state.isTracking = true;
    this.state.statusMessage = 'Live GPS-tracking geactiveerd. Werkzones worden automatisch gemonitord.';
    this.notify();

    // 1. Initial quick position
    this.forceSyncNow();

    // 2. Continuous watchPosition
    try {
      this.watchId = navigator.geolocation.watchPosition(
        (pos) => this.handlePositionUpdate(pos),
        (err) => {
          console.debug('watchPosition notice:', err.message);
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
      );
    } catch {}

    // 3. Periodic fallback poll every 35 seconds to ensure active profile is up-to-date
    if (!this.pollIntervalId) {
      this.pollIntervalId = setInterval(() => {
        if (this.state.isTracking) {
          navigator.geolocation.getCurrentPosition(
            (pos) => this.handlePositionUpdate(pos),
            () => {},
            { enableHighAccuracy: false, maximumAge: 30000, timeout: 8000 }
          );
        }
      }, 35000);
    }
  }

  public stopTracking() {
    if (this.watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    if (this.pollIntervalId) {
      clearInterval(this.pollIntervalId);
      this.pollIntervalId = null;
    }
    this.state.isTracking = false;
    this.state.statusMessage = 'GPS-tracking gepauzeerd.';
    this.notify();
  }

  private async handlePositionUpdate(pos: GeolocationPosition) {
    const { latitude, longitude, accuracy } = pos.coords;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    this.state.coords = { lat: latitude, lon: longitude };
    this.state.accuracy = Math.round(accuracy);
    this.state.lastSyncTime = nowStr;

    try {
      // Reverse geocode to find Dutch municipality & neighborhood
      const geo = await workLocationDiscoveryService.reverseGeocode(latitude, longitude);
      this.state.currentMunicipality = geo.municipality;
      this.state.currentNeighborhood = geo.neighborhood;
      this.state.currentAddress = geo.fullAddress;

      // Find closest workzone for active profile
      const activeProf = profileService.getActiveProfile();
      const activeOrg: OrganizationInfo | null = activeProf.organizations?.[0] || null;

      const dynamicZones = await workLocationDiscoveryService.searchWorkZones(
        geo.municipality,
        activeOrg,
        activeProf,
        { lat: latitude, lon: longitude }
      );

      if (dynamicZones.length > 0) {
        // Find closest physical zone
        const physical = dynamicZones.filter((z) => !z.isSpecialMode && z.coordinates);
        let closest = physical[0] || dynamicZones[0];
        let minDist = Infinity;

        for (const z of physical) {
          if (z.coordinates) {
            const d = calculateDistanceMeters(latitude, longitude, z.coordinates.lat, z.coordinates.lon);
            if (d < minDist) {
              minDist = d;
              closest = z;
            }
          }
        }

        this.state.matchedWorkZone = closest;
        this.state.distanceMeters = Math.round(minDist === Infinity ? 0 : minDist);

        const distLabel =
          minDist < 500
            ? `${Math.round(minDist)}m (op locatie)`
            : minDist < 2000
            ? `${Math.round(minDist)}m afstand`
            : `${(minDist / 1000).toFixed(1)} km afstand`;

        this.state.statusMessage = `GPS Actueel: ${geo.municipality} • Dichtstbijzijnde werkzone: ${closest.name} (${distLabel}) [Sync: ${nowStr}]`;

        // If Auto-Sync is enabled, keep profile workRegion up to date without manual work
        if (this.state.isAutoSyncEnabled) {
          this.syncProfileWithDetectedWorkplace(activeProf, geo.municipality, geo.fullAddress, closest, {
            lat: latitude,
            lng: longitude,
          });
        }
      } else {
        this.state.statusMessage = `GPS Actueel: ${geo.municipality} (${geo.neighborhood}) [Sync: ${nowStr}]`;
      }
    } catch (err) {
      console.warn('GPS update handling note:', err);
      this.state.statusMessage = `GPS Gekoppeld: [${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°] • Sync: ${nowStr}`;
    }

    this.notify();
  }

  private syncProfileWithDetectedWorkplace(
    prof: UserProfile,
    municipality: string,
    address: string,
    zone: OrganizationWorkZone,
    coords: { lat: number; lng: number }
  ) {
    if (prof.isIndependent) return;

    // Only update if changed or coordinates changed significantly (> 200m)
    const currentRegion = prof.workRegion;
    const oldLat = currentRegion?.customGps?.lat;
    const oldLng = currentRegion?.customGps?.lng;
    const distChange =
      oldLat && oldLng ? calculateDistanceMeters(oldLat, oldLng, coords.lat, coords.lng) : 99999;

    if (distChange > 200 || currentRegion?.city !== municipality) {
      profileService.updateProfile({
        id: prof.id,
        workRegion: {
          ...currentRegion,
          city: municipality,
          customGps: coords,
          workZoneId: zone.id,
          workZoneName: zone.name,
          workZoneAddress: zone.address,
          detectedAddress: address,
          lastGpsSyncTime: new Date().toISOString(),
          isGpsAutoSyncEnabled: true,
        },
      });
    }
  }

  /**
   * Forces an immediate high-precision GPS sync & workplace actualization
   */
  public async forceSyncNow(): Promise<GpsSyncState> {
    if (!this.state.isSupported || typeof navigator === 'undefined' || !navigator.geolocation) {
      this.state.statusMessage = 'GPS is niet beschikbaar.';
      this.notify();
      return this.getState();
    }

    this.state.isSyncing = true;
    this.state.statusMessage = 'GPS-satellieten peilen en actuele werkzones actualiseren...';
    this.notify();

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          this.state.isSyncing = false;
          await this.handlePositionUpdate(pos);
          resolve(this.getState());
        },
        (err) => {
          this.state.isSyncing = false;
          this.state.statusMessage = `GPS-peiling niet mogelijk (${err.message}). Controleer browser-locatietoegang.`;
          this.notify();
          resolve(this.getState());
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 }
      );
    });
  }

  /**
   * Relocates a workplace to the user's current GPS position (or specified coordinates)
   * if an office moves or address updates
   */
  public async relocateWorkZoneToCurrentGps(
    zoneId: string,
    customAddress?: string,
    customName?: string
  ): Promise<OrganizationWorkZone | null> {
    const coords = this.state.coords;
    if (!coords) {
      // Trigger sync first
      const syncResult = await this.forceSyncNow();
      if (!syncResult.coords) {
        throw new Error('Geen actuele GPS-coördinaten beschikbaar om de werklocatie aan te koppelen.');
      }
    }

    const currentCoords = this.state.coords!;
    let addressToUse = customAddress?.trim();

    if (!addressToUse) {
      const geo = await workLocationDiscoveryService.reverseGeocode(currentCoords.lat, currentCoords.lon);
      addressToUse = geo.fullAddress;
    }

    const updatedZone = workLocationDiscoveryService.relocateWorkZone(
      zoneId,
      addressToUse,
      currentCoords,
      customName
    );

    // Update active profile
    const prof = profileService.getActiveProfile();
    profileService.updateProfile({
      id: prof.id,
      workRegion: {
        ...prof.workRegion,
        city: updatedZone.city,
        customGps: { lat: currentCoords.lat, lng: currentCoords.lon },
        workZoneId: updatedZone.id,
        workZoneName: updatedZone.name,
        workZoneAddress: updatedZone.address,
        lastGpsSyncTime: new Date().toISOString(),
      },
    });

    this.state.matchedWorkZone = updatedZone;
    this.state.statusMessage = `Werklocatie succesvol verhuisd & geüpdatet via GPS naar: ${addressToUse}`;
    this.notify();

    return updatedZone;
  }
}

export const gpsWorkplaceSyncService = GpsWorkplaceSyncService.getInstance();
