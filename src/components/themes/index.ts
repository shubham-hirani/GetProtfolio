import dynamic from "next/dynamic";
import { PortfolioData } from "@/lib/supabase";

// Theme metadata for the UI
export interface ThemeMetadata {
    id: string;
    name: string;
    description: string;
    preview: string;
    accent: string;
    hidden?: boolean;
}

export const THEMES: ThemeMetadata[] = [
    // High Detail Themes
    {
        id: "bento",
        name: "Bento Box",
        description: "Apple-style modular grid with expandable cards.",
        preview: "bg-zinc-900",
        accent: "bg-violet-500",
    },
    {
        id: "terminal",
        name: "The Terminal",
        description: "IDE-inspired for developers. VS Code vibes.",
        preview: "bg-[#0d1117]",
        accent: "bg-[#7ee787]",
    },
    {
        id: "editorial",
        name: "Editorial",
        description: "Magazine layout with distinct typography.",
        preview: "bg-[#f5f5f4]",
        accent: "bg-[#78716c]",
    },

    // Standard Themes
    {
        id: "glassmorphism",
        name: "Glassmorphism",
        description: "Frosted glass on mesh gradients.",
        preview: "bg-gradient-to-br from-indigo-900 to-purple-900",
        accent: "bg-white/20",
    },
    {
        id: "split",
        name: "The Split",
        description: "50/50 split with sticky bio and scrolling work.",
        preview: "bg-zinc-100",
        accent: "bg-zinc-900",
    },
    {
        id: "scandi",
        name: "Scandi-Minimal",
        description: "Clean, muted tones. Nordic industrial design.",
        preview: "bg-[#f1f0ea]",
        accent: "bg-[#333]",
    },
    {
        id: "neobrutalism",
        name: "Neo-Brutalism",
        description: "Raw, bold borders, and vibrant contrast.",
        preview: "bg-[#fffdf5]",
        accent: "bg-[#ccf381]",
    },
    {
        id: "story",
        name: "The Story",
        description: "Vertical timeline flow focused on storytelling.",
        preview: "bg-zinc-50",
        accent: "bg-red-500",
    },
    {
        id: "cyber",
        name: "Cyber-Grid",
        description: "Futuristic blueprint with technical lines.",
        preview: "bg-black",
        accent: "bg-[#00ff41]",
    },
    {
        id: "cardstack",
        name: "Card Stack",
        description: "Mobile-first interactive swipeable deck.",
        preview: "bg-gray-100",
        accent: "bg-blue-500",
    },
    {
        id: "hightype",
        name: "High-Type",
        description: "Massive typography, zero images.",
        preview: "bg-white",
        accent: "bg-black",
    },
    {
        id: "sidebar",
        name: "The Sidebar",
        description: "Classic documentation style with sticky nav.",
        preview: "bg-slate-50",
        accent: "bg-indigo-600",
    },
    {
        id: "sawad",
        name: "Sawad",
        description: "Sleek modern portfolio with sticky profile and vibrant accents.",
        preview: "bg-[#151312]",
        accent: "bg-[#c5ff41]",
    },
    {
        id: "asad",
        name: "Asad",
        description: "Modern dark portfolio with animated hero and vibrant blue accents.",
        preview: "bg-[#0a0a0a]",
        accent: "bg-[#3b82f6]",
    },

    // Legacy/Fallback
    {
        id: "modern-dark",
        name: "Modern Dark (Legacy)",
        description: "Original dark theme",
        preview: "bg-zinc-950",
        accent: "bg-violet-500",
        hidden: true,
    },
    {
        id: "minimalist",
        name: "Minimalist (Legacy)",
        description: "Original simple theme",
        preview: "bg-stone-50",
        accent: "bg-stone-800",
        hidden: true,
    },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

// Dynamic imports
const BentoTheme = dynamic(() => import("./BentoTheme"));
const TerminalTheme = dynamic(() => import("./TerminalTheme"));
const EditorialTheme = dynamic(() => import("./EditorialTheme"));
const Glassmorphism = dynamic(() => import("./Glassmorphism"));
const TheSplit = dynamic(() => import("./TheSplit"));
const ScandiMinimal = dynamic(() => import("./ScandiMinimal"));
const NeoBrutalism = dynamic(() => import("./NeoBrutalism"));
const TheStory = dynamic(() => import("./TheStory"));
const CyberGrid = dynamic(() => import("./CyberGrid"));
const CardStack = dynamic(() => import("./CardStack"));
const HighType = dynamic(() => import("./HighType"));
const TheSidebar = dynamic(() => import("./TheSidebar"));
const SawadTheme = dynamic(() => import("./SawadTheme"));
const AsadTheme = dynamic(() => import("./AsadTheme"));

const ModernDark = dynamic(() => import("./ModernDark"));
const Minimalist = dynamic(() => import("./Minimalist"));

// Component Map
export const ThemeComponents: Record<
    string,
    React.ComponentType<{ data: PortfolioData; slug?: string }>
> = {
    "bento": BentoTheme,
    "terminal": TerminalTheme,
    "editorial": EditorialTheme,
    "glassmorphism": Glassmorphism,
    "split": TheSplit,
    "scandi": ScandiMinimal,
    "neobrutalism": NeoBrutalism,
    "story": TheStory,
    "cyber": CyberGrid,
    "cardstack": CardStack,
    "hightype": HighType,
    "sidebar": TheSidebar,
    "sawad": SawadTheme,
    "asad": AsadTheme,
    "modern-dark": ModernDark,
    "minimalist": Minimalist,
};

// Fallback logic for getThemeComponent
export function getThemeComponent(themeId: string) {
    return ThemeComponents[themeId] || BentoTheme; // Default to Bento now as it is the flagship
}

export const DEFAULT_THEME = "bento";
