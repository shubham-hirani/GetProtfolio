"use client";

import { useEffect, useRef } from "react";
import { createSupabaseClient } from "@/lib/supabase";

interface ViewTrackerProps {
    slug: string;
    ownerId?: string | null;
}

export function ViewTracker({ slug, ownerId }: ViewTrackerProps) {
    const supabase = createSupabaseClient();
    const tracked = useRef(false);

    useEffect(() => {
        if (tracked.current) return;
        tracked.current = true;

        const trackView = async () => {
            // Prevent counting the same user multiple times in a session
            const sessionKey = `viewed_${slug}`;
            if (typeof window !== "undefined" && sessionStorage.getItem(sessionKey)) {
                return;
            }

            // Check if logged-in user is the owner - don't count their own views
            const { data: { session } } = await supabase.auth.getSession();
            const currentUserId = session?.user?.id;

            if (currentUserId && ownerId && currentUserId === ownerId) {
                // Owner viewing their own portfolio - don't track
                return;
            }

            try {
                const res = await fetch("/api/analytics/view", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ slug }),
                });

                if (res.ok && typeof window !== "undefined") {
                    sessionStorage.setItem(sessionKey, "true");
                }
            } catch (err) {
                console.error("Failed to track view:", err);
            }
        };

        trackView();
    }, [slug, ownerId]);

    return null;
}
