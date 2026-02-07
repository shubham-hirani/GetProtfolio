"use client";

import { Crown, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSubscription } from "@/contexts/SubscriptionContext";

interface PremiumBadgeProps {
    variant?: "crown" | "lock";
    size?: "sm" | "md" | "lg";
    showTooltip?: boolean;
    className?: string;
    onClick?: () => void;
}

export function PremiumBadge({
    variant = "crown",
    size = "md",
    showTooltip = true,
    className = "",
    onClick,
}: PremiumBadgeProps) {
    const router = useRouter();
    const { isProUser } = useSubscription();

    // Don't show badge for pro users
    if (isProUser) return null;

    const sizeClasses = {
        sm: "w-4 h-4",
        md: "w-5 h-5",
        lg: "w-6 h-6",
    };

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        if (onClick) {
            onClick();
        } else {
            router.push("/pricing");
        }
    };

    const Icon = variant === "crown" ? Crown : Lock;

    return (
        <button
            onClick={handleClick}
            className={`group relative inline-flex items-center justify-center p-1 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg hover:scale-110 transition-transform cursor-pointer ${className}`}
            title="Pro Feature - Click to upgrade"
        >
            <Icon className={sizeClasses[size]} />
            {showTooltip && (
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                    Pro Feature - Click to upgrade
                </span>
            )}
        </button>
    );
}

// Wrapper component for premium-only features
interface PremiumGateProps {
    children: React.ReactNode;
    fallback?: React.ReactNode;
    feature: "publish" | "theme" | "visibility";
    themeId?: string;
}

export function PremiumGate({ children, fallback, feature, themeId }: PremiumGateProps) {
    const { isProUser, canUseTheme, canPublish, canUseVisibilityControls } = useSubscription();

    let hasAccess = false;

    switch (feature) {
        case "publish":
            hasAccess = canPublish;
            break;
        case "theme":
            hasAccess = themeId ? canUseTheme(themeId) : isProUser;
            break;
        case "visibility":
            hasAccess = canUseVisibilityControls;
            break;
    }

    if (hasAccess) {
        return <>{children}</>;
    }

    return fallback ? <>{fallback}</> : null;
}

// Premium overlay for locked content
interface PremiumOverlayProps {
    children: React.ReactNode;
    isLocked: boolean;
}

export function PremiumOverlay({ children, isLocked }: PremiumOverlayProps) {
    const router = useRouter();

    if (!isLocked) {
        return <>{children}</>;
    }

    return (
        <div className="relative">
            <div className="opacity-50 pointer-events-none blur-[1px]">{children}</div>
            <div
                onClick={() => router.push("/pricing")}
                className="absolute inset-0 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm cursor-pointer group rounded-lg"
            >
                <div className="flex flex-col items-center gap-2 text-center p-4">
                    <div className="p-3 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 group-hover:scale-110 transition-transform">
                        <Crown className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-sm font-medium text-white">Pro Feature</span>
                    <span className="text-xs text-zinc-400">Click to upgrade</span>
                </div>
            </div>
        </div>
    );
}
