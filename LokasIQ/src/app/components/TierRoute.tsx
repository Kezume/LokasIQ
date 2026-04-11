import React from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Loader2, MapPin } from 'lucide-react';

interface TierRouteProps {
  children: React.ReactNode;
  /** Minimum tier required: 'basic' | 'pro' | 'enterprise' */
  requiredTier: 'basic' | 'pro' | 'enterprise';
}

const TIER_RANK: Record<string, number> = {
  'free trial': 0,
  freetrial: 0,
  basic: 1,
  pro: 2,
  enterprise: 3,
};

/**
 * TierRoute guards a page behind a minimum subscription tier.
 * If the user does not meet the required tier, they are redirected
 * to /app/billing with a state message explaining why.
 */
const TierRoute: React.FC<TierRouteProps> = ({ children, requiredTier }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 animate-pulse">
          <MapPin className="w-6 h-6 text-white" />
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Memuat...</span>
        </div>
      </div>
    );
  }

  const userTierRaw = user?.subscriptionTier?.toLowerCase().trim() || 'free trial';
  const userRank = TIER_RANK[userTierRaw] ?? 0;
  const requiredRank = TIER_RANK[requiredTier] ?? 1;

  if (userRank < requiredRank) {
    return (
      <Navigate
        to="/app/billing"
        replace
        state={{ locked: true, requiredTier, currentTier: userTierRaw }}
      />
    );
  }

  return <>{children}</>;
};

export default TierRoute;
