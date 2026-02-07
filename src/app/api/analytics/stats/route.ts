import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
        return NextResponse.json({ error: "Slug required" }, { status: 400 });
    }

    try {
        const supabase = getSupabaseClient();

        const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("slug", slug)
            .single();

        if (!profile) {
            return NextResponse.json({ count: 0 });
        }

        const { count, error } = await supabase
            .from("views")
            .select("*", { count: 'exact', head: true })
            .eq("profile_id", profile.id);

        if (error) {
            console.error("Stats error:", error);
            return NextResponse.json({ count: 0 });
        }

        return NextResponse.json({ count: count || 0 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
