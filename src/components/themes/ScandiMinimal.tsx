"use client";

import { PortfolioData } from "@/lib/supabase";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function ScandiMinimal({ data }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-[#f1f0ea] text-[#333] font-sans p-8 md:p-24 selection:bg-[#d4d3cd]">
            <div className="max-w-3xl mx-auto">
                <header className="mb-24">
                    <h1 className="text-3xl font-light mb-2">{data.full_name}</h1>
                    <p className="text-[#888] font-light">{data.headline}</p>
                </header>

                <div className="grid md:grid-cols-[1fr,2fr] gap-16">
                    <aside>
                        {isVisible('contact') && (
                            <div className="mb-12">
                                <h3 className="text-xs uppercase font-bold tracking-widest mb-4 text-[#888]">Contact</h3>
                                <div className="flex flex-col gap-2 text-sm">
                                    {data.contact.email && <span className="hover:underline cursor-pointer">{data.contact.email}</span>}
                                    {data.contact.linkedin && <span className="hover:underline cursor-pointer">LinkedIn</span>}
                                </div>
                            </div>
                        )}

                        {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                            <div>
                                <h3 className="text-xs uppercase font-bold tracking-widest mb-4 text-[#888]">Skills</h3>
                                <div className="flex flex-wrap gap-2 text-sm text-[#555]">
                                    {[...data.skills.languages, ...data.skills.tools].map((s, i) => (
                                        <span key={i}>{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </aside>

                    <main>
                        {data.bio && <p className="text-xl font-light leading-relaxed mb-16 text-[#444]">{data.bio}</p>}

                        {isVisible('experience') && data.experience.length > 0 && (
                            <section className="mb-16">
                                <h3 className="text-xs uppercase font-bold tracking-widest mb-8 text-[#888]">Work</h3>
                                <div className="space-y-12">
                                    {data.experience.map((exp, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between items-baseline mb-2">
                                                <h4 className="font-medium">{exp.role}</h4>
                                                <span className="text-xs text-[#888]">{exp.duration}</span>
                                            </div>
                                            <p className="text-sm text-[#666] mb-3">{exp.company}</p>
                                            <div className="text-sm text-[#555] leading-relaxed">
                                                {exp.bullets[0]}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {isVisible('projects') && data.projects.length > 0 && (
                            <section>
                                <h3 className="text-xs uppercase font-bold tracking-widest mb-8 text-[#888]">Projects</h3>
                                <div className="space-y-8">
                                    {data.projects.map((proj, i) => (
                                        <div key={i} className="group cursor-pointer">
                                            <h4 className="font-medium group-hover:underline inline-flex items-center gap-2">
                                                {proj.name}
                                            </h4>
                                            <p className="text-sm text-[#666] mt-1">{proj.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
