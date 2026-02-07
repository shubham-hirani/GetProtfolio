import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
}

export async function POST(request: NextRequest) {
    try {
        const { slug } = await request.json();

        if (!slug) {
            return NextResponse.json({ error: "Slug required" }, { status: 400 });
        }

        const supabase = getSupabaseClient();

        // Get profile id
        const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("slug", slug)
            .single();

        if (!profile) {
            return NextResponse.json({ error: "Profile not found" }, { status: 404 });
        }

        // Insert view
        const { error } = await supabase.from("views").insert({
            profile_id: profile.id
        });

        if (error) {
            console.error("View tracking error:", error);
            // Don't fail the request for the user, just log it
            return NextResponse.json({ error: "Failed to track view" }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Analytics error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
