import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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

// Section visibility settings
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
