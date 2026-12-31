import React from 'react';
import { Crown } from 'lucide-react';

interface ProBadgeProps {
  size?: 'xs' | 'sm';
  className?: string;
  showIcon?: boolean;
}

/**
 * ProBadge Component
 * Exquisite minuscule gold-yellow badge with gold crown icon and italicized text: "Pro".
 * Placed on all items falling outside the Basis tier.
 */
export const ProBadge: React.FC<ProBadgeProps> = ({
  size = 'xs',
  className = '',
  showIcon = true,
}) => {
  const isXs = size === 'xs';

  return (
    <span
      className={`inline-flex items-center gap-1 select-none shrink-0 rounded-md border font-sans uppercase ${
        isXs
          ? 'px-1.5 py-0.5 text-[9px] sm:text-[10px]'
          : 'px-2 py-0.5 text-[10px] sm:text-[11px]'
      } bg-gradient-to-r from-amber-500/20 via-yellow-400/25 to-amber-500/20 border-amber-400/60 dark:border-amber-400/40 text-amber-500 dark:text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.2)] backdrop-blur-xs ${className}`}
      title="Pro Functionaliteit — Inbegrepen in Professional (Tijdens Beta voor iedereen gratis)"
    >
      {showIcon && (
        <Crown
          className={`${
            isXs ? 'w-2.5 h-2.5' : 'w-3 h-3'
          } text-amber-400 fill-amber-400/40 shrink-0`}
        />
      )}
      <span className="italic font-black tracking-wider leading-none">Pro</span>
    </span>
  );
};
