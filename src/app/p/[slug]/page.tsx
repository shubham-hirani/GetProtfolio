import { createSupabaseClient } from "@/lib/supabase";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getThemeComponent, DEFAULT_THEME, type ThemeId } from "@/components/themes";
import { ViewTracker } from "./ViewTracker";

export const revalidate = 3600;
export const dynamicParams = true;

interface PageProps {
    params: Promise<{ slug: string }>;
}

// Pre-render top 100 most viewed portfolios at build time
export async function generateStaticParams() {
    try {
        const supabase = createSupabaseClient();
        // Fetch top 100 published profiles ordered by view count
        const { data: topProfiles } = await supabase
            .from("profiles")
            .select(`
                slug,
                views:views(count)
            `)
            .eq("is_published", true)
            .limit(100);

        if (!topProfiles) return [];

        // Sort by view count and return slugs
        return topProfiles
            .sort((a, b) => {
                const aCount = (a.views as unknown as { count: number }[])?.[0]?.count || 0;
                const bCount = (b.views as unknown as { count: number }[])?.[0]?.count || 0;
                return bCount - aCount;
            })
            .map((profile) => ({
                slug: profile.slug,
            }));
    } catch (error) {
        console.error("Error generating static params:", error);
        return [];
    }
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const supabase = createSupabaseClient();

    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("slug", slug)
        .single();

    if (!profile || !profile.is_published) {
        return {
            title: "Portfolio Not Found | OwnFolio",
        };
    }

    const portfolioData = profile.raw_json;
    const { full_name, headline, bio } = portfolioData;

    return {
        title: `${full_name} | ${headline} - OwnFolio`,
        description: bio,
        openGraph: {
            title: `${full_name} | ${headline}`,
            description: bio,
            type: "profile",
            images: [
                {
                    url: `/p/${slug}/opengraph-image`,
                    width: 1200,
                    height: 630,
                    alt: `${full_name}'s Portfolio`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: `${full_name} | ${headline}`,
            description: bio,
            images: [`/p/${slug}/opengraph-image`],
        },
    };
}

export default async function PortfolioPage({ params }: PageProps) {
    const { slug } = await params;
    const supabase = createSupabaseClient();

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("slug", slug)
        .single();

    if (error || !profile) {
        notFound();
    }

    // Check if portfolio is published
    // For ISR, we return 404 if unpublished to avoid caching a "private" page
    if (!profile.is_published) {
        notFound();
    }

    const portfolioData = profile.raw_json;
    const themeId = (profile.theme_id as ThemeId) || DEFAULT_THEME;

    // Get the appropriate theme component
    const ThemeComponent = getThemeComponent(themeId);

    return (
        <>
            <ViewTracker slug={slug} ownerId={profile.user_id} />
            <ThemeComponent data={portfolioData} slug={slug} />
        </>
    );
}
