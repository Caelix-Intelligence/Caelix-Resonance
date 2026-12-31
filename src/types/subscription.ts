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
}

export interface SubscriptionTierDefinition {
  id: SubscriptionTier;
  name: string;
  tagline: string;
  badgeLabel: string;
  price: string;
  priceAmount: number;
  billingPeriod: string;
  trialInfo?: string;
  trialDays?: number;
  description: string;
  features: string[];
  excludedFeatures?: string[];
  soundscapesSummary: string;
  isPopular?: boolean;
}
