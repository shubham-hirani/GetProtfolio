"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { CSS_VARIABLES } from "@/lib/theme";

type Theme = "light" | "dark" | "system";

interface ThemeContextType {
    theme: Theme;
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>("system");
    const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");

    // Load theme from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem("ownfolio-theme") as Theme | null;
        if (stored) {
            setThemeState(stored);
        }
    }, []);

    // Resolve system theme and apply CSS variables
    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

        const updateResolvedTheme = () => {
            let resolved: "light" | "dark";
            if (theme === "system") {
                resolved = mediaQuery.matches ? "dark" : "light";
            } else {
                resolved = theme;
            }
            setResolvedTheme(resolved);

            // Apply CSS variables to document root
            const root = document.documentElement;
            const variables = CSS_VARIABLES[resolved];
            Object.entries(variables).forEach(([key, value]) => {
                root.style.setProperty(key, value);
            });

            // Add/remove dark class for Tailwind
            if (resolved === "dark") {
                root.classList.add("dark");
            } else {
                root.classList.remove("dark");
            }
        };

        updateResolvedTheme();
        mediaQuery.addEventListener("change", updateResolvedTheme);
        return () => mediaQuery.removeEventListener("change", updateResolvedTheme);
    }, [theme]);

    const setTheme = (newTheme: Theme) => {
        setThemeState(newTheme);
        localStorage.setItem("ownfolio-theme", newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
