import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Service role client for admin operations
// Service role client for admin operations
function getSupabaseAdmin() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

// Create Supabase client with user's access token
function createAuthenticatedClient(accessToken: string) {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            },
        }
    );
}

// Extract access token from Authorization header
function getAccessToken(request: NextRequest): string | null {
    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
        return authHeader.substring(7);
    }
    return null;
}

// GET - Fetch profile by slug (public) or user's own profiles (authenticated)
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const myProfiles = searchParams.get("my"); // Get user's own profiles

    // If requesting own profiles, require authentication
    if (myProfiles === "true") {
        const accessToken = getAccessToken(request);

        if (!accessToken) {
            return NextResponse.json(
                { error: "Authentication required" },
                { status: 401 }
            );
        }

        const supabase = createAuthenticatedClient(accessToken);
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Invalid or expired token" },
                { status: 401 }
            );
        }

        // Fetch all profiles belonging to this user
        const supabaseAdmin = getSupabaseAdmin();
        const { data, error } = await supabaseAdmin
            .from("profiles")
            .select("*")
            .eq("user_id", user.id)
            .order("updated_at", { ascending: false });

        if (error) {
            console.error("Fetch profiles error:", error);
            return NextResponse.json(
                { error: "Failed to fetch profiles" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, profiles: data || [] });
    }

    // Public profile fetch by slug (for viewing published portfolios)
    if (slug) {
        const supabaseAdmin = getSupabaseAdmin();
        const { data, error } = await supabaseAdmin
            .from("profiles")
            .select("*")
            .eq("slug", slug)
            .single();

        if (error || !data) {
            return NextResponse.json(
                { error: "Profile not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, profile: data });
    }

    return NextResponse.json(
        { error: "Either slug or my=true is required" },
        { status: 400 }
    );
}

// PUT - Update profile (requires authentication + ownership)
export async function PUT(request: NextRequest) {
    try {
        const accessToken = getAccessToken(request);

        if (!accessToken) {
            return NextResponse.json(
                { error: "Authentication required" },
                { status: 401 }
            );
        }

        // Verify authentication
        const supabase = createAuthenticatedClient(accessToken);
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Invalid or expired token" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { id, slug, raw_json, theme_id, is_published } = body;

        if (!id && !slug) {
            return NextResponse.json(
                { error: "Either id or slug is required" },
                { status: 400 }
            );
        }

        // Verify ownership - the profile must belong to the authenticated user
        const supabaseAdmin = getSupabaseAdmin();
        let profileQuery = supabaseAdmin.from("profiles").select("id, user_id");
        if (id) {
            profileQuery = profileQuery.eq("id", id);
        } else {
            profileQuery = profileQuery.eq("slug", slug);
        }

        const { data: existingProfile, error: fetchError } = await profileQuery.single();

        if (fetchError || !existingProfile) {
            return NextResponse.json(
                { error: "Profile not found" },
                { status: 404 }
            );
        }

        // Check ownership
        if (existingProfile.user_id !== user.id) {
            return NextResponse.json(
                { error: "You can only update your own profiles" },
                { status: 403 }
            );
        }

        // Proceed with update
        const updateData: Record<string, unknown> = {};
        if (raw_json !== undefined) updateData.raw_json = raw_json;
        if (theme_id !== undefined) updateData.theme_id = theme_id;
        if (is_published !== undefined) updateData.is_published = is_published;
        if (slug !== undefined) updateData.slug = slug;
        updateData.updated_at = new Date().toISOString();

        const { data, error } = await supabaseAdmin
            .from("profiles")
            .update(updateData)
            .eq("id", existingProfile.id)
            .select()
            .single();

        if (error) {
            console.error("Update error:", error);
            return NextResponse.json(
                { error: "Failed to update profile" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, profile: data });
    } catch (error) {
        console.error("Error updating profile:", error);
        return NextResponse.json(
            { error: "Invalid request body" },
            { status: 400 }
        );
    }
}

// DELETE - Delete profile (requires authentication + ownership)
export async function DELETE(request: NextRequest) {
    const accessToken = getAccessToken(request);

    if (!accessToken) {
        return NextResponse.json(
            { error: "Authentication required" },
            { status: 401 }
        );
    }

    // Verify authentication
    const supabase = createAuthenticatedClient(accessToken);
    const {
        data: { user },
        error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
        return NextResponse.json(
            { error: "Invalid or expired token" },
            { status: 401 }
        );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const slug = searchParams.get("slug");

    if (!id && !slug) {
        return NextResponse.json(
            { error: "Either id or slug is required" },
            { status: 400 }
        );
    }

    // Verify ownership
    const supabaseAdmin = getSupabaseAdmin();
    let profileQuery = supabaseAdmin.from("profiles").select("id, user_id");
    if (id) {
        profileQuery = profileQuery.eq("id", id);
    } else {
        profileQuery = profileQuery.eq("slug", slug!);
    }

    const { data: existingProfile, error: fetchError } = await profileQuery.single();

    if (fetchError || !existingProfile) {
        return NextResponse.json(
            { error: "Profile not found" },
            { status: 404 }
        );
    }

    // Check ownership
    if (existingProfile.user_id !== user.id) {
        return NextResponse.json(
            { error: "You can only delete your own profiles" },
            { status: 403 }
        );
    }

    // Proceed with delete
    const { error } = await supabaseAdmin
        .from("profiles")
        .delete()
        .eq("id", existingProfile.id);

    if (error) {
        return NextResponse.json(
            { error: "Failed to delete profile" },
            { status: 500 }
        );
    }

    return NextResponse.json({ success: true });
}
