"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { createSupabaseClient } from "@/lib/supabase";
import { SUBSCRIPTION_TIERS, SubscriptionTier, PREMIUM_THEMES, FREE_THEMES } from "@/lib/theme";

interface SubscriptionContextType {
    tier: SubscriptionTier;
    isProUser: boolean;
    isLoading: boolean;
    canPublish: boolean;
    canUseTheme: (themeId: string) => boolean;
    canUseVisibilityControls: boolean;
    subscriptionEndDate: Date | null;
    refreshSubscription: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
    const supabase = createSupabaseClient();
    const { user } = useAuth();
    const [tier, setTier] = useState<SubscriptionTier>(SUBSCRIPTION_TIERS.FREE);
    const [isLoading, setIsLoading] = useState(true);
    const [subscriptionEndDate, setSubscriptionEndDate] = useState<Date | null>(null);

    const fetchSubscription = async () => {
        if (!user) {
            setTier(SUBSCRIPTION_TIERS.FREE);
            setIsLoading(false);
            return;
        }

        try {
            const { data, error } = await supabase
                .from("subscriptions")
                .select("*")
                .eq("user_id", user.id)
                .eq("status", "active")
                .single();

            if (error || !data) {
                setTier(SUBSCRIPTION_TIERS.FREE);
                setSubscriptionEndDate(null);
            } else {
                setTier(data.tier as SubscriptionTier);
                setSubscriptionEndDate(data.current_period_end ? new Date(data.current_period_end) : null);
            }
        } catch {
            setTier(SUBSCRIPTION_TIERS.FREE);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscription();
    }, [user]);

    const isProUser = tier === SUBSCRIPTION_TIERS.PRO;
    const canPublish = isProUser;
    const canUseVisibilityControls = isProUser;

    const canUseTheme = (themeId: string): boolean => {
        if (isProUser) return true;
        return (FREE_THEMES as readonly string[]).includes(themeId);
    };

    return (
        <SubscriptionContext.Provider
            value={{
                tier,
                isProUser,
                isLoading,
                canPublish,
                canUseTheme,
                canUseVisibilityControls,
                subscriptionEndDate,
                refreshSubscription: fetchSubscription,
            }}
        >
            {children}
        </SubscriptionContext.Provider>
    );
}

export function useSubscription() {
    const context = useContext(SubscriptionContext);
    if (!context) {
        throw new Error("useSubscription must be used within a SubscriptionProvider");
    }
    return context;
}
