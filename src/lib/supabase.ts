import { createClient } from "@supabase/supabase-js";

// Database types
export interface Profile {
    id: string;
    user_id: string | null;
    slug: string;
    raw_json: PortfolioData;
    theme_id: string;
    is_published: boolean;
    created_at: string;
    updated_at: string;
}

export interface Experience {
    company: string;
    role: string;
    duration: string;
    bullets: string[];
}

export interface Project {
    name: string;
    description: string;
    link: string;
}

export interface Contact {
    email: string;
    linkedin: string;
    github: string;
}

export interface Skills {
    languages: string[];
    tools: string[];
}

export interface SectionVisibility {
    experience: boolean;
    skills: boolean;
    projects: boolean;
    contact: boolean;
}

export interface PortfolioData {
    full_name: string;
    headline: string;
    bio: string;
    contact: Contact;
    experience: Experience[];
    skills: Skills;
    projects: Project[];
    visibility?: SectionVisibility;
}

// Default empty portfolio data
export const emptyPortfolioData: PortfolioData = {
    full_name: "",
    headline: "",
    bio: "",
    contact: {
        email: "",
        linkedin: "",
        github: "",
    },
    experience: [],
    skills: {
        languages: [],
        tools: [],
    },
    projects: [],
    visibility: {
        experience: true,
        skills: true,
        projects: true,
        contact: true,
    },
};

// Analytics
export interface View {
    id: string;
    profile_id: string;
    created_at: string;
}

// Helper to create client with validation
export const createSupabaseClient = () => {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
};

// Safe defaults for build time if envs are missing
const safeCreate = () => {
    try {
        if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
            return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
        }
    } catch (e) {
        // ignore
    }
    // Return a dummy object to prevent ReferenceError/crash on module load
    const dummyMock: any = {
        select: () => dummyMock,
        insert: () => dummyMock,
        update: () => dummyMock,
        delete: () => dummyMock,
        upsert: () => dummyMock,
        eq: () => dummyMock,
        neq: () => dummyMock,
        gt: () => dummyMock,
        lt: () => dummyMock,
        gte: () => dummyMock,
        lte: () => dummyMock,
        like: () => dummyMock,
        ilike: () => dummyMock,
        is: () => dummyMock,
        in: () => dummyMock,
        contains: () => dummyMock,
        order: () => dummyMock,
        limit: () => dummyMock,
        single: () => Promise.resolve({ data: null, error: null }),
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        then: (resolve: any) => resolve({ data: null, error: null }),
    };

    return {
        from: () => dummyMock,
        auth: {
            getUser: () => Promise.resolve({ data: { user: null }, error: null }),
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
            signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
            signUp: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
            signOut: () => Promise.resolve({ error: null }),
            signInWithOAuth: () => Promise.resolve({ data: { url: null }, error: null }),
        },
        storage: {
            from: () => ({
                upload: () => Promise.resolve({ data: null, error: null }),
                getPublicUrl: () => ({ data: { publicUrl: "" } }),
            }),
        },
    } as any;
}

// Re-export supabase for backward compatibility/weird build issues
export const supabase = safeCreate();
