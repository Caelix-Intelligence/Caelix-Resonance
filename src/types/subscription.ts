export type SubscriptionTier = 'basis' | 'standaard' | 'professional';

export type ActiveAppAccessMode = 'beta_all_access' | SubscriptionTier;

export interface LocalTrialStatus {
  hasStarted: boolean;
  isActive: boolean;
  isExpired: boolean;
  startedAt: number | null;
  endsAt: number | null;
  daysRemaining: number;
  hoursRemaining: number;
  percentRemaining: number;
  durationDays: number;
  registeredEmail: string | null;
  includesAllTiers: boolean;
}

export interface PartnerLicenseStatus {
  id: string;
  codePreview: string;
  email: string;
  holderName: string;
  organization: string;
  roleTitle: string;
  devicesUsed: number;
  maxDevices: number;
  tier: 'professional';
  activatedAt: number;
}

export interface SubscriptionTierDefinition {
  id: SubscriptionTier;
  name: string;
  tagline: string;
  badgeLabel: string;
  price: string;
  priceAmount: number;
  regularPrice?: string;
  regularPriceAmount?: number;
  promoLabel?: string;
  vatNotice: string;
  billingPeriod: string;
  trialInfo?: string;
  trialDays?: number;
  description: string;
  features: string[];
  excludedFeatures?: string[];
  soundscapesSummary: string;
  isPopular?: boolean;
}
