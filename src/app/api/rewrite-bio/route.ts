import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { bio, action } = await request.json();

        if (!bio) {
            return NextResponse.json(
                { error: "No bio provided" },
                { status: 400 }
            );
        }

        let prompt = "";

        if (action === "rewrite") {
            prompt = `Rewrite the following professional bio to be more punchy, engaging, and impactful. Keep it to 2-3 sentences maximum. Maintain a professional tone but make it memorable. Return ONLY the rewritten bio text, no explanations or quotes.

Current bio:
${bio}`;
        } else if (action === "expand") {
            prompt = `Expand the following professional bio to be more detailed while keeping it concise (3-4 sentences max). Add more personality and highlight key strengths. Return ONLY the expanded bio text, no explanations or quotes.

Current bio:
${bio}`;
        } else if (action === "shorten") {
            prompt = `Condense the following professional bio into a single powerful sentence that captures the essence. Return ONLY the shortened bio text, no explanations or quotes.

Current bio:
${bio}`;
        } else {
            prompt = `Improve the following professional bio to be more engaging and impactful and most iportatly ATS friendly. Return ONLY the improved bio text, no explanations or quotes.

Current bio:
${bio}`;
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
                "X-Title": "GetPortfolio",
            },
            body: JSON.stringify({
                model: process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-001",
                messages: [
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                max_tokens: 500,
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("OpenRouter error:", error);
            return NextResponse.json(
                { error: "Failed to rewrite bio. Please try again." },
                { status: 500 }
            );
        }

        const data = await response.json();
        const rewrittenBio = data.choices[0].message.content.trim();

        return NextResponse.json({
            success: true,
            bio: rewrittenBio,
        });

    } catch (error) {
        console.error("Error rewriting bio:", error);
        return NextResponse.json(
            { error: "Failed to rewrite bio. Please try again." },
            { status: 500 }
        );
    }
}
