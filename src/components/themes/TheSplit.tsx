"use client";

import { PortfolioData } from "@/lib/supabase";
import { Mail, Linkedin, Github, ExternalLink } from "lucide-react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function TheSplit({ data }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-white text-zinc-900 flex flex-col md:flex-row">
            {/* Left Column - Sticky Bio */}
            <div className="w-full md:w-1/2 p-12 md:h-screen md:sticky md:top-0 bg-zinc-50 flex flex-col justify-center">
                <h1 className="text-5xl font-bold mb-4">{data.full_name}</h1>
                <p className="text-xl text-zinc-500 mb-8">{data.headline}</p>
                <p className="text-lg leading-relaxed text-zinc-600 mb-8 max-w-md">
                    {data.bio}
                </p>
                {isVisible('contact') && (
                    <div className="flex gap-4">
                        {/* Contact Links Skeleton */}
                        {data.contact.email && <Mail className="w-5 h-5 text-zinc-400" />}
                        {data.contact.linkedin && <Linkedin className="w-5 h-5 text-zinc-400" />}
                        {data.contact.github && <Github className="w-5 h-5 text-zinc-400" />}
                    </div>
                )}
            </div>

            {/* Right Column - Scrollable Content */}
            <div className="w-full md:w-1/2 p-12 overflow-y-auto">
                {/* Experience */}
                {isVisible('experience') && data.experience.length > 0 && (
                    <section className="mb-16">
                        <h2 className="text-xs uppercase tracking-widest text-zinc-400 mb-8">Experience</h2>
                        <div className="space-y-12">
                            {data.experience.map((exp, i) => (
                                <div key={i}>
                                    <h3 className="text-xl font-semibold">{exp.role}</h3>
                                    <p className="text-zinc-500 mb-2">{exp.company} • {exp.duration}</p>
                                    <ul className="text-zinc-600 text-sm space-y-2 list-disc pl-4">
                                        {exp.bullets.map((b, j) => <li key={j}>{b}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Projects */}
                {isVisible('projects') && data.projects.length > 0 && (
                    <section>
                        <h2 className="text-xs uppercase tracking-widest text-zinc-400 mb-8">Projects</h2>
                        <div className="grid gap-8">
                            {data.projects.map((proj, i) => (
                                <div key={i} className="border border-zinc-200 p-6 rounded-lg hover:bg-zinc-50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold">{proj.name}</h3>
                                        {proj.link && <ExternalLink className="w-4 h-4 text-zinc-400" />}
                                    </div>
                                    <p className="text-zinc-600 text-sm">{proj.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
