"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    FileText,
    Save,
    Eye,
    ExternalLink,
    Plus,
    Trash2,
    Loader2,
    CheckCircle2,
    ArrowLeft,
    Copy,
    Check,
    Sparkles,
    Palette,
    Globe,
    BarChart3,
    Share2,
    Linkedin,
    Settings,
    EyeOff,
    User,
    LogOut,
    UserCircle,
    Sun,
    Moon,
    Monitor,
    Crown,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { PortfolioData, emptyPortfolioData, createSupabaseClient, SectionVisibility } from "@/lib/supabase";
import { THEMES, getThemeComponent, type ThemeId } from "@/components/themes";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "next-themes";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { PremiumBadge } from "@/components/PremiumBadge";

export default function DashboardContent() {
    const supabase = createSupabaseClient();
    const searchParams = useSearchParams();
    const router = useRouter();
    const slug = searchParams.get("slug");
    const { user, signOut } = useAuth();
    const { theme, setTheme } = useTheme();
    const { isProUser, canPublish, canUseTheme, canUseVisibilityControls } = useSubscription();

    const [portfolioData, setPortfolioData] =
        useState<PortfolioData>(emptyPortfolioData);
    const [originalData, setOriginalData] =
        useState<PortfolioData>(emptyPortfolioData);
    const [profileId, setProfileId] = useState<string | null>(null);
    const [themeId, setThemeId] = useState<ThemeId>("modern-dark");
    const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(null);
    const [currentSlug, setCurrentSlug] = useState(slug || "");
    const [isPublished, setIsPublished] = useState(false);
    const [viewCount, setViewCount] = useState(0);

    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
        "idle"
    );
    const [copied, setCopied] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [isRewritingBio, setIsRewritingBio] = useState(false);
    const [activeSection, setActiveSection] = useState<"profile" | "theme" | "settings" | "publish" | "account">("profile");

    // Handle logout
    const handleLogout = async () => {
        await signOut();
        router.push("/");
    };

    // Load data from sessionStorage or API (authenticated)
    useEffect(() => {
        const loadData = async () => {
            // First try sessionStorage (for just-generated portfolios)
            const storedData = sessionStorage.getItem("portfolioData");
            const storedSlug = sessionStorage.getItem("portfolioSlug");
            const storedId = sessionStorage.getItem("portfolioId");

            if (storedData && storedSlug === slug) {
                const parsed = JSON.parse(storedData);
                setPortfolioData(parsed);
                setOriginalData(parsed);
                if (storedId) setProfileId(storedId);
                setCurrentSlug(storedSlug || "");
                // Clear sessionStorage after loading
                sessionStorage.removeItem("portfolioData");
                sessionStorage.removeItem("portfolioSlug");
                sessionStorage.removeItem("portfolioId");
                return;
            }

            // Get current session for access token
            const { data: { session } } = await supabase.auth.getSession();

            if (!session?.access_token) {
                // Not authenticated, redirect to login
                router.push("/");
                return;
            }

            // Fetch user's own profiles using authenticated API
            try {
                const response = await fetch("/api/profile?my=true", {
                    headers: {
                        Authorization: `Bearer ${session.access_token}`,
                    },
                });

                if (response.status === 401) {
                    // Not authenticated, redirect to login
                    router.push("/");
                    return;
                }

                if (response.ok) {
                    const { profiles } = await response.json();

                    if (profiles && profiles.length > 0) {
                        // If slug is provided in URL, find that specific profile
                        // Otherwise use the first profile
                        const targetProfile = slug
                            ? profiles.find((p: { slug: string }) => p.slug === slug)
                            : profiles[0];

                        if (targetProfile) {
                            setPortfolioData(targetProfile.raw_json);
                            setOriginalData(targetProfile.raw_json);
                            setProfileId(targetProfile.id);
                            setThemeId(targetProfile.theme_id || "modern-dark");
                            setIsPublished(targetProfile.is_published || false);
                            setCurrentSlug(targetProfile.slug);

                            // Fetch stats for the profile
                            fetch(`/api/analytics/stats?slug=${targetProfile.slug}`)
                                .then(res => res.json())
                                .then(data => setViewCount(data.count))
                                .catch(console.error);

                            // Update URL if no slug was provided
                            if (!slug) {
                                router.replace(`/dashboard?slug=${targetProfile.slug}`);
                            }
                        } else if (slug) {
                            // Slug provided but not found in user's profiles - security check failed
                            console.error("Profile not found or access denied");
                            router.push("/dashboard");
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to load profile:", error);
            }
        };

        loadData();
    }, [slug, router]);

    // Track changes
    useEffect(() => {
        setHasChanges(
            JSON.stringify(portfolioData) !== JSON.stringify(originalData)
        );
    }, [portfolioData, originalData]);

    // Update a top-level field
    const updateField = useCallback(
        (
            field: keyof PortfolioData,
            value: string | Record<string, unknown> | unknown[]
        ) => {
            setPortfolioData((prev) => ({ ...prev, [field]: value }));
        },
        []
    );

    // Update contact field
    const updateContact = useCallback(
        (field: keyof PortfolioData["contact"], value: string) => {
            setPortfolioData((prev) => ({
                ...prev,
                contact: { ...prev.contact, [field]: value },
            }));
        },
        []
    );

    // Update skills
    const updateSkills = useCallback(
        (type: "languages" | "tools", value: string) => {
            const skills = value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            setPortfolioData((prev) => ({
                ...prev,
                skills: { ...prev.skills, [type]: skills },
            }));
        },
        []
    );

    // Experience CRUD
    const addExperience = useCallback(() => {
        setPortfolioData((prev) => ({
            ...prev,
            experience: [
                ...prev.experience,
                { company: "", role: "", duration: "", bullets: [] },
            ],
        }));
    }, []);

    const updateExperience = useCallback(
        (
            index: number,
            field: keyof PortfolioData["experience"][0],
            value: string | string[]
        ) => {
            setPortfolioData((prev) => ({
                ...prev,
                experience: prev.experience.map((exp, i) =>
                    i === index ? { ...exp, [field]: value } : exp
                ),
            }));
        },
        []
    );

    const removeExperience = useCallback((index: number) => {
        setPortfolioData((prev) => ({
            ...prev,
            experience: prev.experience.filter((_, i) => i !== index),
        }));
    }, []);

    // Projects CRUD
    const addProject = useCallback(() => {
        setPortfolioData((prev) => ({
            ...prev,
            projects: [...prev.projects, { name: "", description: "", link: "" }],
        }));
    }, []);

    const updateProject = useCallback(
        (
            index: number,
            field: keyof PortfolioData["projects"][0],
            value: string
        ) => {
            setPortfolioData((prev) => ({
                ...prev,
                projects: prev.projects.map((proj, i) =>
                    i === index ? { ...proj, [field]: value } : proj
                ),
            }));
        },
        []
    );

    const removeProject = useCallback((index: number) => {
        setPortfolioData((prev) => ({
            ...prev,
            projects: prev.projects.filter((_, i) => i !== index),
        }));
    }, []);

    // Theme preview handler (doesn't save to database)
    const handleThemePreview = (newThemeId: ThemeId) => {
        setPreviewThemeId(newThemeId);
    };

    // Apply theme handler (saves to database)
    const handleApplyTheme = async () => {
        if (!previewThemeId || previewThemeId === themeId) return;

        const newThemeId = previewThemeId;
        setThemeId(newThemeId);
        setPreviewThemeId(null);

        // Save theme to database
        if (slug || profileId) {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.access_token) return;

            try {
                await fetch("/api/profile", {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.access_token}`,
                    },
                    body: JSON.stringify({
                        slug,
                        id: profileId,
                        theme_id: newThemeId,
                    }),
                });
            } catch (error) {
                console.error("Failed to save theme:", error);
            }
        }
    };

    // Cancel theme preview
    const handleCancelPreview = () => {
        setPreviewThemeId(null);
    };

    // Get the active theme for preview (preview takes priority)
    const activePreviewTheme = previewThemeId || themeId;

    const handlePublishToggle = () => {
        setIsPublished(!isPublished);
        setHasChanges(true);
    };

    const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentSlug(e.target.value);
        setHasChanges(true);
    };

    // Toggle section visibility
    const toggleVisibility = (section: keyof SectionVisibility) => {
        setPortfolioData((prev) => ({
            ...prev,
            visibility: {
                experience: prev.visibility?.experience ?? true,
                skills: prev.visibility?.skills ?? true,
                projects: prev.visibility?.projects ?? true,
                contact: prev.visibility?.contact ?? true,
                [section]: !(prev.visibility?.[section] ?? true),
            },
        }));
        setHasChanges(true);
    };

    // Get visibility status with default true
    const isVisible = (section: keyof SectionVisibility): boolean => {
        return portfolioData.visibility?.[section] ?? true;
    };

    // AI Bio Rewrite
    const handleRewriteBio = async () => {
        if (!portfolioData.bio) return;

        setIsRewritingBio(true);
        try {
            const response = await fetch("/api/rewrite-bio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bio: portfolioData.bio,
                    action: "rewrite",
                }),
            });

            if (response.ok) {
                const { bio } = await response.json();
                updateField("bio", bio);
            }
        } catch (error) {
            console.error("Failed to rewrite bio:", error);
        } finally {
            setIsRewritingBio(false);
        }
    };

    // Save to database
    const handleSave = async () => {
        if (!slug) return;

        setIsSaving(true);
        setSaveStatus("saving");

        // Get current session for access token
        const { data: { session } } = await supabase.auth.getSession();

        if (!session?.access_token) {
            console.error("Not authenticated");
            setSaveStatus("idle");
            setIsSaving(false);
            return;
        }

        // Optimistic update - save the current state first
        const previousData = originalData;
        setOriginalData(portfolioData);

        try {
            const response = await fetch("/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                    id: profileId, // Use ID to identify 
                    slug: currentSlug, // Update slug if changed
                    raw_json: portfolioData,
                    theme_id: themeId,
                    is_published: isPublished,
                }),
            });

            if (response.ok) {
                setSaveStatus("saved");
                setTimeout(() => setSaveStatus("idle"), 2000);

                // If slug changed, update URL
                if (slug !== currentSlug) {
                    router.push(`/dashboard?slug=${currentSlug}`);
                }
            } else {
                // Revert on error
                setOriginalData(previousData);
                throw new Error("Failed to save");
            }
        } catch (error) {
            console.error("Save error:", error);
            setSaveStatus("idle");
        } finally {
            setIsSaving(false);
        }
    };

    const copyPortfolioUrl = async () => {
        const url = `${window.location.origin}/p/${currentSlug}`;
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Get the current theme component for preview (uses preview theme if set)
    const ThemePreview = getThemeComponent(activePreviewTheme);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800">
                <div className="max-w-[1800px] mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="text-sm">Back</span>
                        </Link>
                        <Separator orientation="vertical" className="h-6 bg-zinc-800" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
                                <FileText className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-semibold">Dashboard</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {slug && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={copyPortfolioUrl}
                                className="border-zinc-700 hover:bg-zinc-800"
                            >
                                {copied ? (
                                    <>
                                        <Check className="w-4 h-4 mr-2 text-emerald-400" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-4 h-4 mr-2" />
                                        Copy URL
                                    </>
                                )}
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="border-zinc-700 hover:bg-zinc-800"
                        >
                            <Link href={`/p/${currentSlug}`} target="_blank">
                                <Eye className="w-4 h-4 mr-2" />
                                View Live
                                <ExternalLink className="w-3 h-3 ml-2" />
                            </Link>
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={isSaving || !hasChanges}
                            className={`min-w-[100px] ${saveStatus === "saved"
                                ? "bg-emerald-600 hover:bg-emerald-500"
                                : "bg-violet-600 hover:bg-violet-500"
                                }`}
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving
                                </>
                            ) : saveStatus === "saved" ? (
                                <>
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    Saved!
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Save
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main content - Split View with Vertical Sidebar */}
            <div className="flex h-[calc(100vh-65px)]">
                {/* Vertical Icon Sidebar */}
                <div className="w-16 bg-zinc-900 border-r border-zinc-800 flex flex-col items-center py-4 justify-between">
                    {/* Top Section - Main Navigation */}
                    <div className="flex flex-col items-center gap-2">
                        {/* Profile Section */}
                        <button
                            onClick={() => setActiveSection("profile")}
                            className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${activeSection === "profile"
                                ? "bg-violet-600 text-white"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                }`}
                        >
                            <User className="w-5 h-5" />
                            <span className="absolute left-14 px-2 py-1 bg-zinc-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                                Profile
                            </span>
                        </button>

                        {/* Theme Section */}
                        <button
                            onClick={() => setActiveSection("theme")}
                            className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${activeSection === "theme"
                                ? "bg-violet-600 text-white"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                }`}
                        >
                            <Palette className="w-5 h-5" />
                            <span className="absolute left-14 px-2 py-1 bg-zinc-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                                Theme
                            </span>
                        </button>

                        {/* Settings Section */}
                        <button
                            onClick={() => setActiveSection("settings")}
                            className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${activeSection === "settings"
                                ? "bg-violet-600 text-white"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                }`}
                        >
                            <Settings className="w-5 h-5" />
                            <span className="absolute left-14 px-2 py-1 bg-zinc-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                                Settings
                            </span>
                        </button>

                        {/* Publish Section */}
                        <button
                            onClick={() => setActiveSection("publish")}
                            className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${activeSection === "publish"
                                ? "bg-violet-600 text-white"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                }`}
                        >
                            <Globe className="w-5 h-5" />
                            <span className="absolute left-14 px-2 py-1 bg-zinc-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                                Publish
                            </span>
                        </button>
                    </div>

                    {/* Bottom Section - Account & Logout */}
                    <div className="flex flex-col items-center gap-2">
                        {/* Account Section */}
                        <button
                            onClick={() => setActiveSection("account")}
                            className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${activeSection === "account"
                                ? "bg-violet-600 text-white"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                }`}
                        >
                            <UserCircle className="w-5 h-5" />
                            <span className="absolute left-14 px-2 py-1 bg-zinc-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                                Account
                            </span>
                        </button>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 text-zinc-400 hover:bg-red-500/20 hover:text-red-400"
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="absolute left-14 px-2 py-1 bg-zinc-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-50 border border-zinc-700">
                                Logout
                            </span>
                        </button>
                    </div>
                </div>

                {/* Left Column - Editor Content */}
                <div className="flex-1 max-w-[calc(50%-32px)] border-r border-zinc-800 overflow-y-auto">
                    <div className="p-6 space-y-8">
                        {/* Profile Section Content */}
                        {activeSection === "profile" && (
                            <Tabs defaultValue="basic" className="w-full">
                                <TabsList className="grid w-full grid-cols-4 bg-zinc-900">
                                    <TabsTrigger value="basic">Basic</TabsTrigger>
                                    <TabsTrigger value="experience">Experience</TabsTrigger>
                                    <TabsTrigger value="skills">Skills</TabsTrigger>
                                    <TabsTrigger value="projects">Projects</TabsTrigger>
                                </TabsList>

                                {/* Basic Info Tab */}
                                <TabsContent value="basic" className="space-y-6 mt-6">
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold">Personal Information</h3>

                                        <div className="space-y-2">
                                            <Label htmlFor="full_name">Full Name</Label>
                                            <Input
                                                id="full_name"
                                                value={portfolioData.full_name}
                                                onChange={(e) => updateField("full_name", e.target.value)}
                                                placeholder="John Doe"
                                                className="bg-zinc-900 border-zinc-800"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="headline">Headline</Label>
                                            <Input
                                                id="headline"
                                                value={portfolioData.headline}
                                                onChange={(e) => updateField("headline", e.target.value)}
                                                placeholder="Senior Full Stack Developer"
                                                className="bg-zinc-900 border-zinc-800"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Label htmlFor="bio">Bio</Label>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleRewriteBio}
                                                    disabled={isRewritingBio || !portfolioData.bio}
                                                    className="text-violet-400 hover:text-violet-300 hover:bg-violet-500/10"
                                                >
                                                    {isRewritingBio ? (
                                                        <>
                                                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                                            Rewriting...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Sparkles className="w-3 h-3 mr-1" />
                                                            Rewrite with AI
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                            <Textarea
                                                id="bio"
                                                value={portfolioData.bio}
                                                onChange={(e) => updateField("bio", e.target.value)}
                                                placeholder="A brief professional summary..."
                                                rows={4}
                                                className="bg-zinc-900 border-zinc-800 resize-none"
                                            />
                                        </div>
                                    </div>

                                    <Separator className="bg-zinc-800" />

                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold">Contact</h3>

                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={portfolioData.contact.email}
                                                onChange={(e) => updateContact("email", e.target.value)}
                                                placeholder="john@example.com"
                                                className="bg-zinc-900 border-zinc-800"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="linkedin">LinkedIn</Label>
                                            <Input
                                                id="linkedin"
                                                value={portfolioData.contact.linkedin}
                                                onChange={(e) => updateContact("linkedin", e.target.value)}
                                                placeholder="https://linkedin.com/in/johndoe"
                                                className="bg-zinc-900 border-zinc-800"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="github">GitHub</Label>
                                            <Input
                                                id="github"
                                                value={portfolioData.contact.github}
                                                onChange={(e) => updateContact("github", e.target.value)}
                                                placeholder="https://github.com/johndoe"
                                                className="bg-zinc-900 border-zinc-800"
                                            />
                                        </div>
                                    </div>
                                </TabsContent>

                                {/* Experience Tab */}
                                <TabsContent value="experience" className="space-y-6 mt-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-semibold">Work Experience</h3>
                                        <Button onClick={addExperience} size="sm" variant="outline">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Experience
                                        </Button>
                                    </div>

                                    {portfolioData.experience.length === 0 ? (
                                        <div className="text-center py-12 text-zinc-500">
                                            <p>No experience added yet.</p>
                                            <p className="text-sm">
                                                Click &quot;Add Experience&quot; to get started.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {portfolioData.experience.map((exp, index) => (
                                                <div
                                                    key={index}
                                                    className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-4"
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <Badge variant="secondary">
                                                            Experience #{index + 1}
                                                        </Badge>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeExperience(index)}
                                                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label>Company</Label>
                                                            <Input
                                                                value={exp.company}
                                                                onChange={(e) =>
                                                                    updateExperience(index, "company", e.target.value)
                                                                }
                                                                placeholder="Company Name"
                                                                className="bg-zinc-800 border-zinc-700"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Role</Label>
                                                            <Input
                                                                value={exp.role}
                                                                onChange={(e) =>
                                                                    updateExperience(index, "role", e.target.value)
                                                                }
                                                                placeholder="Software Engineer"
                                                                className="bg-zinc-800 border-zinc-700"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Duration</Label>
                                                        <Input
                                                            value={exp.duration}
                                                            onChange={(e) =>
                                                                updateExperience(index, "duration", e.target.value)
                                                            }
                                                            placeholder="Jan 2020 - Present"
                                                            className="bg-zinc-800 border-zinc-700"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Achievements (one per line)</Label>
                                                        <Textarea
                                                            value={exp.bullets.join("\n")}
                                                            onChange={(e) =>
                                                                updateExperience(
                                                                    index,
                                                                    "bullets",
                                                                    e.target.value.split("\n").filter(Boolean)
                                                                )
                                                            }
                                                            placeholder="• Led development of...&#10;• Improved performance by..."
                                                            rows={4}
                                                            className="bg-zinc-800 border-zinc-700 resize-none"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </TabsContent>

                                {/* Skills Tab */}
                                <TabsContent value="skills" className="space-y-6 mt-6">
                                    <h3 className="text-lg font-semibold">Skills & Technologies</h3>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="languages">Programming Languages</Label>
                                            <Textarea
                                                id="languages"
                                                value={portfolioData.skills.languages.join(", ")}
                                                onChange={(e) => updateSkills("languages", e.target.value)}
                                                placeholder="JavaScript, Python, TypeScript, Go"
                                                rows={3}
                                                className="bg-zinc-900 border-zinc-800 resize-none"
                                            />
                                            <p className="text-xs text-zinc-500">
                                                Separate skills with commas
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tools">Frameworks & Tools</Label>
                                            <Textarea
                                                id="tools"
                                                value={portfolioData.skills.tools.join(", ")}
                                                onChange={(e) => updateSkills("tools", e.target.value)}
                                                placeholder="React, Next.js, Node.js, Docker, AWS"
                                                rows={3}
                                                className="bg-zinc-900 border-zinc-800 resize-none"
                                            />
                                            <p className="text-xs text-zinc-500">
                                                Separate tools with commas
                                            </p>
                                        </div>
                                    </div>

                                    {/* Preview of skills */}
                                    <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800">
                                        <p className="text-sm text-zinc-400 mb-3">Preview:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {[
                                                ...portfolioData.skills.languages,
                                                ...portfolioData.skills.tools,
                                            ].map((skill, i) => (
                                                <Badge
                                                    key={i}
                                                    variant="secondary"
                                                    className="bg-zinc-800 text-zinc-200"
                                                >
                                                    {skill}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </TabsContent>

                                {/* Projects Tab */}
                                <TabsContent value="projects" className="space-y-6 mt-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-semibold">Projects</h3>
                                        <Button onClick={addProject} size="sm" variant="outline">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Project
                                        </Button>
                                    </div>

                                    {portfolioData.projects.length === 0 ? (
                                        <div className="text-center py-12 text-zinc-500">
                                            <p>No projects added yet.</p>
                                            <p className="text-sm">
                                                Click &quot;Add Project&quot; to showcase your work.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {portfolioData.projects.map((project, index) => (
                                                <div
                                                    key={index}
                                                    className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-4"
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <Badge variant="secondary">Project #{index + 1}</Badge>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeProject(index)}
                                                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Project Name</Label>
                                                        <Input
                                                            value={project.name}
                                                            onChange={(e) =>
                                                                updateProject(index, "name", e.target.value)
                                                            }
                                                            placeholder="My Awesome Project"
                                                            className="bg-zinc-800 border-zinc-700"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Description</Label>
                                                        <Textarea
                                                            value={project.description}
                                                            onChange={(e) =>
                                                                updateProject(index, "description", e.target.value)
                                                            }
                                                            placeholder="A brief description of what the project does..."
                                                            rows={3}
                                                            className="bg-zinc-800 border-zinc-700 resize-none"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Link (optional)</Label>
                                                        <Input
                                                            value={project.link}
                                                            onChange={(e) =>
                                                                updateProject(index, "link", e.target.value)
                                                            }
                                                            placeholder="https://github.com/user/project"
                                                            className="bg-zinc-800 border-zinc-700"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        )}

                        {/* Theme Section Content */}
                        {activeSection === "theme" && (
                            <div className="space-y-6">
                                <div className="sticky top-0 z-10 bg-zinc-950/95 backdrop-blur-sm py-4 -mx-1 px-1 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold mb-1">Portfolio Theme</h3>
                                        <p className="text-sm text-zinc-400">
                                            {previewThemeId && previewThemeId !== themeId
                                                ? "Previewing theme - click 'Apply Theme' to save"
                                                : "Choose how your portfolio looks to visitors"}
                                        </p>
                                    </div>

                                    {/* Apply/Cancel buttons */}
                                    {previewThemeId && previewThemeId !== themeId && (
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleCancelPreview}
                                                className="border-zinc-700 hover:bg-zinc-800"
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={handleApplyTheme}
                                                className="bg-violet-600 hover:bg-violet-500"
                                            >
                                                Apply Theme
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                    {THEMES.filter(
                                        (t) => !t.hidden || t.id === themeId
                                    ).map((theme) => {
                                        const isActive = themeId === theme.id;
                                        const isPreviewing = previewThemeId === theme.id && previewThemeId !== themeId;

                                        return (
                                            <button
                                                key={theme.id}
                                                onClick={() => handleThemePreview(theme.id)}
                                                className={`group relative p-4 rounded-xl border-2 transition-all text-left flex flex-col h-full ${isPreviewing
                                                    ? "border-blue-500 bg-blue-500/10"
                                                    : isActive
                                                        ? "border-violet-500 bg-violet-500/10"
                                                        : "border-zinc-800 hover:border-zinc-700 bg-zinc-900"
                                                    }`}
                                            >
                                                <div className="flex items-start gap-4 mb-2">
                                                    {/* Theme preview swatch */}
                                                    <div
                                                        className={`w-12 h-12 shrink-0 rounded-lg ${theme.preview} flex items-center justify-center overflow-hidden`}
                                                    >
                                                        <div
                                                            className={`w-6 h-6 rounded ${theme.accent}`}
                                                        />
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <h4 className="font-semibold truncate text-sm">
                                                                {theme.name}
                                                            </h4>
                                                            {isActive && (
                                                                <Badge className="bg-violet-500 text-white text-[10px] px-1.5 py-0">
                                                                    Live
                                                                </Badge>
                                                            )}
                                                            {isPreviewing && (
                                                                <Badge className="bg-blue-500 text-white text-[10px] px-1.5 py-0">
                                                                    Previewing
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-zinc-400 line-clamp-2">
                                                    {theme.description}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Settings Section Content */}
                        {activeSection === "settings" && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Section Visibility</h3>
                                    <p className="text-sm text-zinc-400 mb-6">
                                        Control which sections are visible on your public portfolio.
                                        Hidden sections will not appear to visitors.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    {/* Experience Toggle */}
                                    <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isVisible("experience") ? "bg-violet-500/20" : "bg-zinc-800"}`}>
                                                {isVisible("experience") ? (
                                                    <Eye className="w-5 h-5 text-violet-400" />
                                                ) : (
                                                    <EyeOff className="w-5 h-5 text-zinc-500" />
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Experience</h4>
                                                <p className="text-sm text-zinc-400">Work history and job roles</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleVisibility("experience")}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${isVisible("experience") ? 'bg-violet-600' : 'bg-zinc-700'}`}
                                        >
                                            <span className={`${isVisible("experience") ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                                        </button>
                                    </div>

                                    {/* Skills Toggle */}
                                    <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isVisible("skills") ? "bg-blue-500/20" : "bg-zinc-800"}`}>
                                                {isVisible("skills") ? (
                                                    <Eye className="w-5 h-5 text-blue-400" />
                                                ) : (
                                                    <EyeOff className="w-5 h-5 text-zinc-500" />
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Skills</h4>
                                                <p className="text-sm text-zinc-400">Languages and tools</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleVisibility("skills")}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${isVisible("skills") ? 'bg-violet-600' : 'bg-zinc-700'}`}
                                        >
                                            <span className={`${isVisible("skills") ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                                        </button>
                                    </div>

                                    {/* Projects Toggle */}
                                    <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isVisible("projects") ? "bg-emerald-500/20" : "bg-zinc-800"}`}>
                                                {isVisible("projects") ? (
                                                    <Eye className="w-5 h-5 text-emerald-400" />
                                                ) : (
                                                    <EyeOff className="w-5 h-5 text-zinc-500" />
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Projects</h4>
                                                <p className="text-sm text-zinc-400">Portfolio projects and links</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleVisibility("projects")}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${isVisible("projects") ? 'bg-violet-600' : 'bg-zinc-700'}`}
                                        >
                                            <span className={`${isVisible("projects") ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                                        </button>
                                    </div>

                                    {/* Contact Toggle */}
                                    <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isVisible("contact") ? "bg-orange-500/20" : "bg-zinc-800"}`}>
                                                {isVisible("contact") ? (
                                                    <Eye className="w-5 h-5 text-orange-400" />
                                                ) : (
                                                    <EyeOff className="w-5 h-5 text-zinc-500" />
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Contact</h4>
                                                <p className="text-sm text-zinc-400">Email, LinkedIn, GitHub links</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleVisibility("contact")}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${isVisible("contact") ? 'bg-violet-600' : 'bg-zinc-700'}`}
                                        >
                                            <span className={`${isVisible("contact") ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                                        </button>
                                    </div>
                                </div>

                                <p className="text-xs text-zinc-500">
                                    💡 Tip: Hiding sections doesn&apos;t delete your data. You can show them again anytime.
                                </p>
                            </div>
                        )}

                        {/* Publish Section Content */}
                        {activeSection === "publish" && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Publish Settings</h3>
                                    <p className="text-sm text-zinc-400 mb-6">
                                        Manage your portfolio&apos;s public visibility and URL.
                                    </p>
                                </div>

                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <Label className="text-base">Public Visibility</Label>
                                            <p className="text-sm text-zinc-400">
                                                {isPublished
                                                    ? "Your portfolio is live and visible to the world."
                                                    : "Your portfolio is private only to you."}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={handlePublishToggle}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${isPublished ? 'bg-violet-600' : 'bg-zinc-700'
                                                    }`}
                                            >
                                                <span
                                                    className={`${isPublished ? 'translate-x-6' : 'translate-x-1'
                                                        } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                                                />
                                            </button>
                                            <span className="text-sm font-medium ml-2">
                                                {isPublished ? "Public" : "Private"}
                                            </span>
                                        </div>
                                    </div>

                                    <Separator className="bg-zinc-800" />

                                    <div className="space-y-2">
                                        <Label htmlFor="slug">Portfolio URL</Label>
                                        <div className="flex items-center gap-2">
                                            <span className="text-zinc-500 text-sm bg-zinc-950 px-3 py-2 rounded-md border border-zinc-800">
                                                ownfolio.com/p/
                                            </span>
                                            <Input
                                                id="slug"
                                                value={currentSlug}
                                                onChange={handleSlugChange}
                                                className="bg-zinc-950 border-zinc-800 flex-1"
                                                placeholder="your-name"
                                            />
                                        </div>
                                        <p className="text-xs text-zinc-500">
                                            This is the unique link to your portfolio.
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <Label>Share Your Portfolio</Label>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                className="flex-1 border-zinc-700 hover:bg-zinc-800"
                                                onClick={copyPortfolioUrl}
                                            >
                                                {copied ? <Check className="w-4 h-4 mr-2 text-emerald-500" /> : <Copy className="w-4 h-4 mr-2" />}
                                                {copied ? "Copied!" : "Copy Link"}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="flex-1 border-zinc-700 hover:bg-[#0077b5] hover:text-white hover:border-[#0077b5] transition-colors"
                                                onClick={() => {
                                                    const url = `${window.location.origin}/p/${currentSlug}`;
                                                    const text = encodeURIComponent(`I just turned my resume into a live portfolio using OwnFolio! 🚀\n\nCheck it out:`);
                                                    window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(`${portfolioData.full_name}'s Portfolio`)}&summary=${text}`, '_blank', 'width=600,height=600');
                                                }}
                                            >
                                                <Linkedin className="w-4 h-4 mr-2" />
                                                Post to LinkedIn
                                            </Button>
                                        </div>
                                        <p className="text-xs text-zinc-500">
                                            Share your portfolio and let recruiters discover you!
                                        </p>
                                    </div>
                                </div>

                                {/* Analytics Card */}
                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                                    <div className="flex items-center gap-2 text-zinc-100">
                                        <BarChart3 className="w-5 h-5 text-violet-500" />
                                        <h3 className="text-lg font-semibold">Analytics</h3>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <span className="text-4xl font-bold">{viewCount}</span>
                                        <span className="text-zinc-500 mb-1">Total Views</span>
                                    </div>
                                    <p className="text-sm text-zinc-400">
                                        Number of times your portfolio has been visited.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Account Section Content */}
                        {activeSection === "account" && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Account Settings</h3>
                                    <p className="text-sm text-zinc-400 mb-6">
                                        View your account details and manage your session.
                                    </p>
                                </div>

                                {/* User Info Card */}
                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                                            {user?.email?.charAt(0).toUpperCase() || "U"}
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="text-lg font-semibold text-white">
                                                {user?.user_metadata?.full_name || "OwnFolio User"}
                                            </h4>
                                            <p className="text-sm text-zinc-400">{user?.email}</p>
                                        </div>
                                    </div>

                                    <Separator className="bg-zinc-800" />

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-sm font-medium">Email Address</Label>
                                                <p className="text-sm text-zinc-400">{user?.email}</p>
                                            </div>
                                            <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/50">
                                                Verified
                                            </Badge>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-sm font-medium">Account ID</Label>
                                                <p className="text-xs text-zinc-500 font-mono">{user?.id?.slice(0, 8)}...</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-sm font-medium">Member Since</Label>
                                                <p className="text-sm text-zinc-400">
                                                    {user?.created_at
                                                        ? new Date(user.created_at).toLocaleDateString("en-US", {
                                                            month: "long",
                                                            day: "numeric",
                                                            year: "numeric",
                                                        })
                                                        : "Unknown"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Logout Card */}
                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                                    <div className="flex items-center gap-2 text-zinc-100">
                                        <LogOut className="w-5 h-5 text-red-400" />
                                        <h3 className="text-lg font-semibold">Sign Out</h3>
                                    </div>
                                    <p className="text-sm text-zinc-400">
                                        Sign out of your account. You can sign back in anytime with your email.
                                    </p>
                                    <Button
                                        onClick={handleLogout}
                                        variant="outline"
                                        className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                                    >
                                        <LogOut className="w-4 h-4 mr-2" />
                                        Sign Out
                                    </Button>
                                </div>

                                {/* Portfolio Stats */}
                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                                    <div className="flex items-center gap-2 text-zinc-100">
                                        <BarChart3 className="w-5 h-5 text-violet-500" />
                                        <h3 className="text-lg font-semibold">Portfolio Stats</h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-lg bg-zinc-800/50 text-center">
                                            <div className="text-2xl font-bold text-violet-400">{viewCount}</div>
                                            <div className="text-xs text-zinc-400">Total Views</div>
                                        </div>
                                        <div className="p-4 rounded-lg bg-zinc-800/50 text-center">
                                            <div className="text-2xl font-bold text-emerald-400">
                                                {isPublished ? "Live" : "Draft"}
                                            </div>
                                            <div className="text-xs text-zinc-400">Status</div>
                                        </div>
                                    </div>
                                </div>

                                {/* App Theme Card */}
                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                                    <div className="flex items-center gap-2 text-zinc-100">
                                        <Palette className="w-5 h-5 text-blue-400" />
                                        <h3 className="text-lg font-semibold">App Theme</h3>
                                    </div>
                                    <p className="text-sm text-zinc-400">
                                        Choose your preferred app appearance. This affects the dashboard only.
                                    </p>
                                    <div className="grid grid-cols-3 gap-3">
                                        <button
                                            onClick={() => setTheme("light")}
                                            className={`p-4 rounded-lg border transition-all flex flex-col items-center gap-2 ${theme === "light"
                                                ? "border-violet-500 bg-violet-500/10"
                                                : "border-zinc-700 hover:border-zinc-600"
                                                }`}
                                        >
                                            <Sun className="w-5 h-5" />
                                            <span className="text-sm">Light</span>
                                        </button>
                                        <button
                                            onClick={() => setTheme("dark")}
                                            className={`p-4 rounded-lg border transition-all flex flex-col items-center gap-2 ${theme === "dark"
                                                ? "border-violet-500 bg-violet-500/10"
                                                : "border-zinc-700 hover:border-zinc-600"
                                                }`}
                                        >
                                            <Moon className="w-5 h-5" />
                                            <span className="text-sm">Dark</span>
                                        </button>
                                        <button
                                            onClick={() => setTheme("system")}
                                            className={`p-4 rounded-lg border transition-all flex flex-col items-center gap-2 ${theme === "system"
                                                ? "border-violet-500 bg-violet-500/10"
                                                : "border-zinc-700 hover:border-zinc-600"
                                                }`}
                                        >
                                            <Monitor className="w-5 h-5" />
                                            <span className="text-sm">System</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Subscription Status Card */}
                                <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-zinc-100">
                                            <Crown className={`w-5 h-5 ${isProUser ? "text-amber-400" : "text-zinc-400"}`} />
                                            <h3 className="text-lg font-semibold">Subscription</h3>
                                        </div>
                                        {isProUser && (
                                            <Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0">
                                                Pro
                                            </Badge>
                                        )}
                                    </div>
                                    {isProUser ? (
                                        <div className="space-y-3">
                                            <p className="text-sm text-zinc-400">
                                                You have access to all premium features including publishing, premium themes, and visibility controls.
                                            </p>
                                            <Button
                                                variant="outline"
                                                className="w-full border-zinc-700"
                                                onClick={() => router.push("/pricing")}
                                            >
                                                Manage Subscription
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <p className="text-sm text-zinc-400">
                                                Upgrade to Pro to publish your portfolio, access premium themes, and unlock all features.
                                            </p>
                                            <Button
                                                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white"
                                                onClick={() => router.push("/pricing")}
                                            >
                                                <Crown className="w-4 h-4 mr-2" />
                                                Upgrade to Pro - $2/month
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Live Preview */}
                <div className="flex-1 bg-zinc-900 overflow-hidden flex flex-col">
                    <div className="sticky top-0 bg-zinc-900 border-b border-zinc-800 p-3 flex items-center justify-between z-10">
                        <div className="flex items-center gap-2">
                            <Eye className="w-4 h-4 text-zinc-400" />
                            <span className="text-sm text-zinc-400">Live Preview</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                            {THEMES.find((t) => t.id === themeId)?.name || "Modern Dark"}
                        </Badge>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <div className="transform scale-[0.7] origin-top min-h-[140%]">
                            <ThemePreview data={portfolioData} slug={slug || undefined} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

