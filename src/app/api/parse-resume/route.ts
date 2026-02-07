import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { extractText } from "unpdf";
import { log } from "console";

// Initialize Supabase client with service role key for server-side operations
function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
}

// System prompt for LLM - optimized for structured resume parsing
const SYSTEM_PROMPT = `You are a professional resume parser. Extract data from the provided resume text and return ONLY a valid JSON object. Do not include markdown formatting or explanations.

Fields required:
- full_name: The person's full name
- headline: Professional title/tagline (e.g., "Senior Full Stack Developer" or "Software Engineer | React & Node.js Expert")
- bio: A professional summary, maximum 3 sentences
- contact: An object with:
  - email: Email address
  - linkedin: LinkedIn URL or username
  - github: GitHub URL or username
- experience: An array of objects, each containing:
  - company: Company name
  - role: Job title
  - duration: Time period (e.g., "Jan 2020 - Present")
  - bullets: Array of achievement/responsibility bullet points
- skills: An object with:
  - languages: Array of programming languages
  - tools: Array of frameworks, tools, and technologies
- projects: An array of objects, each containing:
  - name: Project name
  - description: Brief description of the project
  - link: URL to project (if available)

If a field is missing from the resume, return an empty string or empty array as appropriate.

Return the JSON object directly with no additional text, markdown code blocks, or explanations.`;

// Generate a URL-friendly slug from the name
function generateSlug(name: string): string {
    const baseSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    // Add a random suffix for uniqueness
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    return `${baseSlug}-${randomSuffix}`;
}

// Call OpenRouter API for LLM processing
async function callOpenRouter(resumeText: string): Promise<string> {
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
                    role: "system",
                    content: SYSTEM_PROMPT,
                },
                {
                    role: "user",
                    content: `Parse the following resume and extract the data:\n\n${resumeText}`,
                },
            ],
            temperature: 0.1,
            max_tokens: 4000,
        }),
    });

    if (!response.ok) {
        const error = await response.text();
        console.error("OpenRouter error:", error);
        throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    console.log("LLM response:", data);
    return data.choices[0].message.content;
}

export async function POST(request: NextRequest) {
    try {
        const supabase = getSupabaseClient();
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const userId = formData.get("userId") as string | null;

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            );
        }

        if (file.type !== "application/pdf") {
            return NextResponse.json(
                { error: "File must be a PDF" },
                { status: 400 }
            );
        }

        // Check file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json(
                { error: "File size must be less than 10MB" },
                { status: 400 }
            );
        }

        // Read file content
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Upload to Supabase Storage (if configured)
        let storagePath: string | null = null;
        if (userId) {
            const fileName = `${userId}/${Date.now()}-${file.name}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from("resumes")
                .upload(fileName, buffer, {
                    contentType: "application/pdf",
                    upsert: false,
                });

            if (!uploadError && uploadData) {
                storagePath = uploadData.path;
            }
        }

        // Extract text from PDF using unpdf
        let resumeText: string;
        try {
            const { text } = await extractText(arrayBuffer);
            // text is string[] - join pages into single string
            resumeText = Array.isArray(text) ? text.join("\n") : text;
            log(resumeText);
            console.log("Extracted text length:", resumeText.length);
        } catch (pdfError) {
            console.error("PDF extraction error:", pdfError);
            return NextResponse.json(
                { error: "Could not read the PDF file. Please ensure it's a valid PDF." },
                { status: 400 }
            );
        }

        // Use OpenRouter to parse the extracted text
        let llmResponse: string;
        try {
            llmResponse = await callOpenRouter(resumeText);
        } catch (llmError) {
            console.error("LLM error:", llmError);
            return NextResponse.json(
                { error: "Failed to process resume with AI. Please try again." },
                { status: 500 }
            );
        }

        // Parse the JSON response
        let portfolioData;
        try {
            // Clean up the response - remove any markdown code blocks if present
            const cleanedText = llmResponse
                .replace(/```json\n?/g, "")
                .replace(/```\n?/g, "")
                .trim();
            portfolioData = JSON.parse(cleanedText);
        } catch (parseError) {
            console.error("Failed to parse LLM response:", llmResponse);
            return NextResponse.json(
                { error: "Failed to parse resume data. Please try again." },
                { status: 500 }
            );
        }

        // Ensure all required fields exist with defaults
        const normalizedData = {
            full_name: portfolioData.full_name || "",
            headline: portfolioData.headline || "",
            bio: portfolioData.bio || "",
            contact: {
                email: portfolioData.contact?.email || "",
                linkedin: portfolioData.contact?.linkedin || "",
                github: portfolioData.contact?.github || "",
            },
            experience: Array.isArray(portfolioData.experience)
                ? portfolioData.experience.map((exp: Record<string, unknown>) => ({
                    company: exp.company || "",
                    role: exp.role || "",
                    duration: exp.duration || "",
                    bullets: Array.isArray(exp.bullets) ? exp.bullets : [],
                }))
                : [],
            skills: {
                languages: Array.isArray(portfolioData.skills?.languages)
                    ? portfolioData.skills.languages
                    : [],
                tools: Array.isArray(portfolioData.skills?.tools)
                    ? portfolioData.skills.tools
                    : [],
            },
            projects: Array.isArray(portfolioData.projects)
                ? portfolioData.projects.map((proj: Record<string, unknown>) => ({
                    name: proj.name || "",
                    description: proj.description || "",
                    link: proj.link || "",
                }))
                : [],
        };

        // Generate unique slug
        const slug = generateSlug(normalizedData.full_name || "portfolio");

        // Save to Supabase
        const { data, error } = await supabase
            .from("profiles")
            .insert({
                user_id: userId || null,
                slug,
                raw_json: normalizedData,
                theme_id: "modern-dark",
                is_published: true,
                storage_path: storagePath,
            })
            .select()
            .single();

        if (error) {
            console.error("Supabase error:", error);
            // Return the data anyway for demo/preview mode
            return NextResponse.json({
                success: true,
                slug,
                id: null,
                data: normalizedData,
                demo: true,
                message: "Portfolio generated (demo mode - database not configured)",
            });
        }

        return NextResponse.json({
            success: true,
            slug: data.slug,
            id: data.id,
            data: normalizedData,
        });

    } catch (error) {
        console.error("Error processing resume:", error);
        return NextResponse.json(
            { error: "Failed to process resume. Please try again." },
            { status: 500 }
        );
    }
}
