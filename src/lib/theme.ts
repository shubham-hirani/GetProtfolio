// Brand Colors and Theme Configuration
// Change these values to update the entire app's color scheme

export const BRAND_COLORS = {
    // Primary brand color (Violet by default)
    primary: {
        50: "#f5f3ff",
        100: "#ede9fe",
        200: "#ddd6fe",
        300: "#c4b5fd",
        400: "#a78bfa",
        500: "#8b5cf6", // Main brand color
        600: "#7c3aed",
        700: "#6d28d9",
        800: "#5b21b6",
        900: "#4c1d95",
        950: "#2e1065",
    },
    // Secondary accent color
    accent: {
        50: "#ecfdf5",
        100: "#d1fae5",
        200: "#a7f3d0",
        300: "#6ee7b7",
        400: "#34d399",
        500: "#10b981", // Emerald accent
        600: "#059669",
        700: "#047857",
        800: "#065f46",
        900: "#064e3b",
        950: "#022c22",
    },
} as const;

// CSS Custom Properties for brand colors
// These will be injected into the :root element
export const CSS_VARIABLES = {
    light: {
        "--brand-primary": BRAND_COLORS.primary[600],
        "--brand-primary-hover": BRAND_COLORS.primary[700],
        "--brand-primary-light": BRAND_COLORS.primary[100],
        "--brand-primary-dark": BRAND_COLORS.primary[800],
        "--brand-accent": BRAND_COLORS.accent[500],
        "--brand-accent-hover": BRAND_COLORS.accent[600],
        "--background": "#ffffff",
        "--foreground": "#09090b",
        "--card": "#ffffff",
        "--card-foreground": "#09090b",
        "--popover": "#ffffff",
        "--popover-foreground": "#09090b",
        "--muted": "#f4f4f5",
        "--muted-foreground": "#71717a",
        "--border": "#e4e4e7",
        "--input": "#e4e4e7",
        "--ring": BRAND_COLORS.primary[500],
    },
    dark: {
        "--brand-primary": BRAND_COLORS.primary[500],
        "--brand-primary-hover": BRAND_COLORS.primary[400],
        "--brand-primary-light": BRAND_COLORS.primary[900],
        "--brand-primary-dark": BRAND_COLORS.primary[300],
        "--brand-accent": BRAND_COLORS.accent[400],
        "--brand-accent-hover": BRAND_COLORS.accent[300],
        "--background": "#09090b",
        "--foreground": "#fafafa",
        "--card": "#18181b",
        "--card-foreground": "#fafafa",
        "--popover": "#18181b",
        "--popover-foreground": "#fafafa",
        "--muted": "#27272a",
        "--muted-foreground": "#a1a1aa",
        "--border": "#27272a",
        "--input": "#27272a",
        "--ring": BRAND_COLORS.primary[500],
    },
} as const;

// Tailwind class mappings for brand colors
export const BRAND_CLASSES = {
    // Backgrounds
    bgPrimary: "bg-violet-600 dark:bg-violet-500",
    bgPrimaryHover: "hover:bg-violet-700 dark:hover:bg-violet-400",
    bgPrimaryLight: "bg-violet-100 dark:bg-violet-900",
    // Text
    textPrimary: "text-violet-600 dark:text-violet-400",
    textPrimaryHover: "hover:text-violet-700 dark:hover:text-violet-300",
    // Borders
    borderPrimary: "border-violet-600 dark:border-violet-500",
    borderPrimaryHover: "hover:border-violet-700 dark:hover:border-violet-400",
    // Gradients
    gradientPrimary: "from-violet-600 to-purple-600 dark:from-violet-500 dark:to-purple-500",
    gradientAccent: "from-violet-600 via-purple-600 to-pink-500",
} as const;

// Subscription tiers
export const SUBSCRIPTION_TIERS = {
    FREE: "free",
    PRO: "pro",
} as const;

export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[keyof typeof SUBSCRIPTION_TIERS];

// Pricing configuration
export const PRICING = {
    pro: {
        monthlyPrice: 2,
        currency: "USD",
        stripePriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID || "",
        features: [
            "Publish your portfolio to a custom URL",
            "Access to all 16 premium themes",
            "Section visibility controls",
            "Analytics and view tracking",
            "Priority support",
            "Remove OwnFolio branding",
        ],
    },
    free: {
        features: [
            "Preview your portfolio",
            "Access to 3 basic themes",
            "Basic portfolio editing",
        ],
        limitations: [
            "Cannot publish portfolio",
            "Limited theme selection",
            "No visibility controls",
            "OwnFolio branding included",
        ],
    },
} as const;

// Premium themes list (IDs of themes that require subscription)
export const PREMIUM_THEMES = [
    "bento",
    "glassmorphism",
    "neo-brutalism",
    "cyber-grid",
    "hightype",
    "sawad",
    "scandi-minimal",
    "the-sidebar",
    "the-split",
    "the-story",
    "asad",
    "editorial",
    "card-stack",
] as const;

// Free themes (available to all users)
export const FREE_THEMES = [
    "modern-dark",
    "minimalist",
    "terminal",
] as const;
