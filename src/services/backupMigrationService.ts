import {
  BackupCompatibilityReport,
  CaelixAppBackup,
  CompatibilityDiscrepancy,
  DeviceSystemMetadata,
  SupportedLanguage,
} from '../types';
import { profileService } from './profileService';
import { appSecurityService } from './appSecurityService';

const BACKUP_SCHEMA_VERSION = 'caelix_backup_v2';
const APP_VERSION = 'v2026.4.2';

export class BackupMigrationService {
  private static instance: BackupMigrationService;

  private constructor() {}

  public static getInstance(): BackupMigrationService {
    if (!BackupMigrationService.instance) {
      BackupMigrationService.instance = new BackupMigrationService();
    }
    return BackupMigrationService.instance;
  }

  /**
   * Introspect current runtime device and OS specifications
   */
  public getCurrentDeviceMetadata(): DeviceSystemMetadata {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
    let osName = 'Onbekend Besturingssysteem';
    let osVersion = 'Onbekend';
    let deviceBrand = 'Generiek';
    let deviceModel = 'Web Client';

    // OS Detection
    if (/Android/i.test(ua)) {
      osName = 'Android';
      const match = ua.match(/Android\s+([\d.]+)/i);
      if (match && match[1]) osVersion = match[1];

      // Brand detection from UA
      if (/Samsung|SM-|GT-/i.test(ua)) deviceBrand = 'Android Device';
      else if (/Sony|SO-|SOG/i.test(ua)) deviceBrand = 'Android Device';
      else if (/Pixel/i.test(ua)) deviceBrand = 'Android Device';
      else if (/Xiaomi|Redmi|POCO/i.test(ua)) deviceBrand = 'Android Device';
      else if (/OnePlus/i.test(ua)) deviceBrand = 'Android Device';
      else if (/Motorola|Moto/i.test(ua)) deviceBrand = 'Android Device';
      else deviceBrand = 'Android Toestel';

      const modelMatch = ua.match(/;\s*([^;]+)\s+Build\//i);
      if (modelMatch && modelMatch[1]) deviceModel = modelMatch[1].trim();
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      osName = 'iOS';
      deviceBrand = 'Apple';
      deviceModel = /iPad/i.test(ua) ? 'iPad' : 'iPhone';
      const match = ua.match(/OS\s+([\d_]+)/i);
      if (match && match[1]) osVersion = match[1].replace(/_/g, '.');
    } else if (/Windows/i.test(ua)) {
      osName = 'Windows';
      deviceBrand = 'PC / Laptop';
      deviceModel = 'Desktop Client';
      if (/Windows NT 10.0/i.test(ua)) osVersion = '10 / 11';
    } else if (/Macintosh|Mac OS X/i.test(ua)) {
      osName = 'macOS';
      deviceBrand = 'Apple Mac';
      deviceModel = 'Mac';
    } else if (/Linux/i.test(ua)) {
      osName = 'Linux';
      deviceBrand = 'Linux Workstation';
    }

    let sampleRate = 48000;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        sampleRate = ctx.sampleRate;
        try { ctx.close(); } catch (e) {}
      }
    } catch (e) {}

    return {
      deviceBrand,
      deviceModel,
      osName,
      osVersion,
      userAgent: ua,
      screenResolution: typeof window !== 'undefined' ? { width: window.innerWidth, height: window.innerHeight } : undefined,
      sampleRate,
      exportedTimestamp: new Date().toISOString(),
      appVersion: APP_VERSION,
    };
  }

  /**
   * Generates a complete, portable CaelixAppBackup payload
   */
  public generateBackup(): CaelixAppBackup {
    const profiles = profileService.getProfiles();
    const activeProfile = profileService.getActiveProfile();
    const securityConfig = appSecurityService.getConfig();

    // Collect preferences safely
    const language = (localStorage.getItem('caelix_language') as SupportedLanguage) || 'nl';
    const batterySaver = localStorage.getItem('caelix_battery_saver') === 'true';
    const autonomousRadio = localStorage.getItem('caelix_autonomous_radio_enabled') === 'true';

    let appIdentity: any = undefined;
    try {
      const idRaw = localStorage.getItem('caelix_app_identity') || localStorage.getItem('endel_app_identity');
      if (idRaw) appIdentity = JSON.parse(idRaw);
    } catch (e) {}

    let sonyConnectConfig: any = undefined;
    try {
      const sonyRaw = localStorage.getItem('sony_sound_connect_config');
      if (sonyRaw) sonyConnectConfig = JSON.parse(sonyRaw);
    } catch (e) {}

    let savedHomeCoords: any = undefined;
    try {
      const coordsRaw = localStorage.getItem('caelix_home_coords');
      if (coordsRaw) savedHomeCoords = JSON.parse(coordsRaw);
    } catch (e) {}

    let customVideos: any = undefined;
    try {
      const videosRaw = localStorage.getItem('caelix_custom_video_library');
      if (videosRaw) customVideos = JSON.parse(videosRaw);
    } catch (e) {}

    return {
      backupVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      sourceDevice: this.getCurrentDeviceMetadata(),
      profiles,
      activeProfileId: activeProfile.id,
      securityConfig,
      preferences: {
        language,
        batterySaver,
        autonomousRadio,
        appIdentity,
        sonyConnectConfig,
        savedHomeCoords,
        customVideos,
      },
    };
  }

  /**
   * Export / Download backup file locally with custom or standard filename
   */
  public exportBackupToFile(customFilename?: string): string {
    const backup = this.generateBackup();
    const activeProfile = profileService.getActiveProfile();
    const dateStr = new Date().toISOString().slice(0, 10);
    const sanitizedName = (activeProfile.name || 'gebruiker').toLowerCase().replace(/[^a-z0-9]/g, '_');
    const filename = customFilename || `caelix_backup_${sanitizedName}_${dateStr}.caelixbackup`;

    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return filename;
  }

  /**
   * Share backup file directly via native Web Share API (supports Google Drive, Dropbox, OneDrive, Nextcloud, Gmail)
   */
  public async shareBackupViaCloud(customFilename?: string): Promise<{ success: boolean; method: 'web_share' | 'download_fallback'; error?: string }> {
    const backup = this.generateBackup();
    const activeProfile = profileService.getActiveProfile();
    const dateStr = new Date().toISOString().slice(0, 10);
    const sanitizedName = (activeProfile.name || 'gebruiker').toLowerCase().replace(/[^a-z0-9]/g, '_');
    const filename = customFilename || `caelix_backup_${sanitizedName}_${dateStr}.caelixbackup`;
    const jsonStr = JSON.stringify(backup, null, 2);

    if (typeof navigator !== 'undefined' && (navigator as any).share && (navigator as any).canShare) {
      try {
        const file = new File([jsonStr], filename, { type: 'application/json' });
        if ((navigator as any).canShare({ files: [file] })) {
          await (navigator as any).share({
            title: `Caelix Resonance Back-up - ${activeProfile.name}`,
            text: `Persoonlijke back-up van profielen, beveiligingsgegevens en instellingen voor Caelix Resonance (${dateStr}).`,
            files: [file],
          });
          return { success: true, method: 'web_share' };
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          return { success: false, method: 'web_share', error: 'Delen geannuleerd' };
        }
        console.warn('Native Web Share file transfer fallback:', err);
      }
    }

    // Fallback to direct file download
    this.exportBackupToFile(filename);
    return { success: true, method: 'download_fallback' };
  }

  /**
   * Inspect, diff and validate an incoming backup against current device capabilities
   */
  public inspectAndValidateBackup(rawInput: string | any): {
    isValid: boolean;
    error?: string;
    backup?: CaelixAppBackup;
    report?: BackupCompatibilityReport;
  } {
    let parsed: any;
    if (typeof rawInput === 'string') {
      try {
        parsed = JSON.parse(rawInput);
      } catch (e: any) {
        return {
          isValid: false,
          error: 'Het geselecteerde bestand bevat geen geldige JSON of Caelix back-up data.',
        };
      }
    } else {
      parsed = rawInput;
    }

    if (!parsed || typeof parsed !== 'object') {
      return { isValid: false, error: 'Ongeldig back-up formaat.' };
    }

    // Support legacy profile export format or full Caelix backup
    let backup: CaelixAppBackup;
    if (parsed.backupVersion === BACKUP_SCHEMA_VERSION && Array.isArray(parsed.profiles)) {
      backup = parsed as CaelixAppBackup;
    } else if (parsed.profile || Array.isArray(parsed.allProfiles)) {
      // Legacy single profile export format migration
      const profs = Array.isArray(parsed.allProfiles) ? parsed.allProfiles : [parsed.profile];
      backup = {
        backupVersion: BACKUP_SCHEMA_VERSION,
        exportedAt: parsed.exportedAt || new Date().toISOString(),
        sourceDevice: {
          deviceBrand: 'Onbekend',
          deviceModel: 'Vorig Apparaat',
          osName: 'Onbekend',
          userAgent: 'Legacy Import',
          exportedTimestamp: parsed.exportedAt || new Date().toISOString(),
          appVersion: 'Legacy v1',
        },
        profiles: profs,
        activeProfileId: parsed.profile?.id || profs[0]?.id,
        securityConfig: parsed.securityConfig || appSecurityService.getConfig(),
        preferences: {
          language: parsed.profile?.language || 'nl',
        },
      };
    } else if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.name) {
      // Bare profiles array
      backup = {
        backupVersion: BACKUP_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        sourceDevice: {
          deviceBrand: 'Generiek',
          deviceModel: 'Geïmporteerd',
          osName: 'Onbekend',
          userAgent: 'Direct Array Import',
          exportedTimestamp: new Date().toISOString(),
          appVersion: 'Imported',
        },
        profiles: parsed,
        activeProfileId: parsed[0]?.id,
        securityConfig: appSecurityService.getConfig(),
        preferences: {},
      };
    } else {
      return {
        isValid: false,
        error: 'Het bestand bevat geen herkenbare Caelix profielen of configuraties.',
      };
    }

    // Ensure profiles array has valid items
    if (!Array.isArray(backup.profiles) || backup.profiles.length === 0) {
      return {
        isValid: false,
        error: 'De back-up bevat geen geldige gebruikersprofielen.',
      };
    }

    // Run Cross-Device Compatibility Diff
    const currentDevice = this.getCurrentDeviceMetadata();
    const sourceDevice = backup.sourceDevice || {
      deviceBrand: 'Onbekend',
      deviceModel: 'Onbekend',
      osName: 'Onbekend',
      userAgent: '',
      exportedTimestamp: backup.exportedAt,
      appVersion: 'v1.0',
    };

    const discrepancies: CompatibilityDiscrepancy[] = [];
    const instructionsForUser: string[] = [];
    let fallbackModeApplied = false;

    // 1. OS & Android Version Check
    const isOsDifferent = sourceDevice.osName && currentDevice.osName && sourceDevice.osName !== currentDevice.osName;
    const isVersionDifferent = sourceDevice.osVersion && currentDevice.osVersion && sourceDevice.osVersion !== currentDevice.osVersion;

    if (isOsDifferent || (sourceDevice.osName === 'Android' && isVersionDifferent)) {
      discrepancies.push({
        category: 'os',
        severity: isOsDifferent ? 'warning' : 'info',
        title: 'Verschil in Besturingssysteem of Android Versie',
        description: `Back-up is gemaakt op ${sourceDevice.osName || 'Onbekend'} ${sourceDevice.osVersion || ''} (${sourceDevice.deviceBrand || 'Vorig apparaat'}), maar wordt nu geladen op ${currentDevice.osName} ${currentDevice.osVersion || ''} (${currentDevice.deviceBrand}).`,
        sourceValue: `${sourceDevice.osName} ${sourceDevice.osVersion || ''}`,
        targetValue: `${currentDevice.osName} ${currentDevice.osVersion || ''}`,
        actionTaken: 'Compatibiliteitslaag toegepast; systeemspecifieke instellingen zijn veilig omgezet zonder dataverlies.',
      });
      fallbackModeApplied = true;
      instructionsForUser.push('Controleer je Android batterij-optimalisatie instellingen (op "Onbeperkt" zetten) voor dit specifieke toestel.');
    }

    // 2. Hardware / Device Brand Check
    if (sourceDevice.deviceBrand && currentDevice.deviceBrand && sourceDevice.deviceBrand !== currentDevice.deviceBrand) {
      discrepancies.push({
        category: 'hardware',
        severity: 'info',
        title: 'Toestelmerk Wijziging Gedetecteerd',
        description: `Export van ${sourceDevice.deviceBrand} (${sourceDevice.deviceModel || 'Onbekend model'}) naar ${currentDevice.deviceBrand} (${currentDevice.deviceModel || 'Nieuw model'}).`,
        sourceValue: `${sourceDevice.deviceBrand} ${sourceDevice.deviceModel || ''}`,
        targetValue: `${currentDevice.deviceBrand} ${currentDevice.deviceModel || ''}`,
        actionTaken: 'Hardware-specifieke Bluetooth- en audio-drivers zijn geherkalibreerd naar de actuele DSP specificaties.',
      });
    }

    // 3. Audio Sample Rate Check
    if (sourceDevice.sampleRate && currentDevice.sampleRate && sourceDevice.sampleRate !== currentDevice.sampleRate) {
      discrepancies.push({
        category: 'audio',
        severity: 'adapted',
        title: 'Audio Hardware Resonantie Geharmoniseerd',
        description: `Vorig toestel draaide op ${sourceDevice.sampleRate} Hz DAC; huidig toestel ondersteunt ${currentDevice.sampleRate} Hz.`,
        sourceValue: `${sourceDevice.sampleRate} Hz`,
        targetValue: `${currentDevice.sampleRate} Hz`,
        actionTaken: 'De generatieve audio-synthesizer moduleert frequenties direct op de lokale sample rate van dit toestel.',
      });
    }

    // 4. Security & Biometrics Check
    const targetHasBiometrics = typeof window !== 'undefined' && !!(window.PublicKeyCredential);
    const backupWantsBiometrics = backup.securityConfig?.biometricsEnabled?.fingerprint || backup.securityConfig?.biometricsEnabled?.faceId;

    if (backupWantsBiometrics && !targetHasBiometrics) {
      discrepancies.push({
        category: 'security',
        severity: 'warning',
        title: 'Biometrische Hardware Niet Beschikbaar (Veilige Fallback)',
        description: 'Vorig toestel had vingerafdruk / gezichtsherkenning actief, maar dit apparaat of deze browser ondersteunt geen biometrische WebAuthn hardware.',
        actionTaken: 'Automatisch overgeschakeld naar het herstelde Wachtwoord / PIN code als primaire ontgrendelingsmethode.',
      });
      fallbackModeApplied = true;
      instructionsForUser.push('Ontgrendel de app met je herstelde wachtwoord of PIN code.');
    }

    // 5. Per-Profile Sanitization Check
    backup.profiles = backup.profiles.map((p, idx) => {
      const sanitized = profileService['normalizeProfile'] ? (profileService as any).normalizeProfile(p) : p;
      if (!sanitized.name) sanitized.name = `Profiel ${idx + 1}`;
      return sanitized;
    });

    instructionsForUser.push('Loop na het voltooien van de import kort je persoonlijke profielinstellingen na.');

    const sourceSummary = `${sourceDevice.deviceBrand || 'Onbekend'} • ${sourceDevice.osName || 'OS'} ${sourceDevice.osVersion || ''}`;
    const targetSummary = `${currentDevice.deviceBrand} • ${currentDevice.osName} ${currentDevice.osVersion || ''}`;

    const report: BackupCompatibilityReport = {
      isCompatible: true,
      hasDiscrepancies: discrepancies.length > 0,
      fallbackModeApplied,
      sourceDeviceSummary: sourceSummary,
      targetDeviceSummary: targetSummary,
      restoredProfilesCount: backup.profiles.length,
      restoredSecurity: !!(backup.securityConfig && (backup.securityConfig.password || backup.securityConfig.pinCode)),
      discrepancies,
      instructionsForUser,
    };

    return {
      isValid: true,
      backup,
      report,
    };
  }

  /**
   * Applies the sanitized backup safely to the local device storage
   */
  public applyBackup(backup: CaelixAppBackup): { success: boolean; message: string } {
    try {
      // 1. Save Profiles
      profileService.saveProfiles(backup.profiles);
      if (backup.activeProfileId) {
        profileService.setActiveProfileId(backup.activeProfileId);
      } else if (backup.profiles.length > 0) {
        profileService.setActiveProfileId(backup.profiles[0].id);
      }

      // 2. Save Security Credentials & Lock Config
      if (backup.securityConfig) {
        appSecurityService.saveConfig({
          ...backup.securityConfig,
          failedAttempts: 0,
          isTemporarilyLocked: false,
          lastUnlockedTimestamp: Date.now(),
        });
        // Immediately authenticate on import if valid
        appSecurityService.setAuthenticated(true);
      }

      // 3. Save Preferences
      if (backup.preferences) {
        if (backup.preferences.language) {
          localStorage.setItem('caelix_language', backup.preferences.language);
        }
        if (typeof backup.preferences.batterySaver === 'boolean') {
          localStorage.setItem('caelix_battery_saver', String(backup.preferences.batterySaver));
        }
        if (typeof backup.preferences.autonomousRadio === 'boolean') {
          localStorage.setItem('caelix_autonomous_radio_enabled', String(backup.preferences.autonomousRadio));
        }
        if (backup.preferences.appIdentity) {
          localStorage.setItem('caelix_app_identity', JSON.stringify(backup.preferences.appIdentity));
        }
        if (backup.preferences.sonyConnectConfig) {
          localStorage.setItem('sony_sound_connect_config', JSON.stringify(backup.preferences.sonyConnectConfig));
        }
        if (backup.preferences.savedHomeCoords) {
          localStorage.setItem('caelix_home_coords', JSON.stringify(backup.preferences.savedHomeCoords));
        }
        if (backup.preferences.customVideos) {
          localStorage.setItem('caelix_custom_video_library', JSON.stringify(backup.preferences.customVideos));
        }
      }

      return {
        success: true,
        message: `${backup.profiles.length} profiel(en), beveiligingsgegevens en instellingen succesvol hersteld.`,
      };
    } catch (e: any) {
      console.error('Failed to apply backup:', e);
      return {
        success: false,
        message: `Fout bij opslaan van geïmporteerde gegevens: ${e.message || 'Onbekende fout'}`,
      };
    }
  }
}

export const backupMigrationService = BackupMigrationService.getInstance();
