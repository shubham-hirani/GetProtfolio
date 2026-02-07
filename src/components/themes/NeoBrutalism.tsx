"use client";

import { PortfolioData } from "@/lib/supabase";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function NeoBrutalism({ data }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-[#fffdf5] font-mono p-8">
            <div className="max-w-5xl mx-auto border-4 border-black bg-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                {/* Header */}
                <header className="border-b-4 border-black p-12 bg-[#ccf381]">
                    <h1 className="text-6xl font-black mb-4 uppercase leading-none">{data.full_name}</h1>
                    <p className="text-xl font-bold border-2 border-black inline-block px-4 py-2 bg-white transform -rotate-1">
                        {data.headline}
                    </p>
                </header>

                <div className="grid md:grid-cols-12">
                    {/* Sidebar */}
                    <aside className="md:col-span-4 border-r-4 border-black p-8 bg-[#f0f0f0]">
                        <div className="mb-8">
                            <h2 className="font-black text-2xl mb-4 underline decoration-4">BIO</h2>
                            <p className="text-sm font-medium">{data.bio}</p>
                        </div>

                        {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                            <div>
                                <h2 className="font-black text-2xl mb-4 underline decoration-4">SKILLS</h2>
                                <ul className="list-square pl-5 font-bold">
                                    {[...data.skills.languages, ...data.skills.tools].slice(0, 8).map((s, i) => (
                                        <li key={i} className="mb-1">{s}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </aside>

                    {/* Main */}
                    <main className="md:col-span-8 p-8">
                        {isVisible('experience') && data.experience.length > 0 && (
                            <section className="mb-12">
                                <h2 className="font-black text-4xl mb-8 bg-black text-white inline-block px-4 py-2 transform rotate-1">EXPERIENCE</h2>
                                <div className="space-y-8">
                                    {data.experience.map((exp, i) => (
                                        <div key={i} className="border-2 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer bg-white">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-black text-xl">{exp.role}</h3>
                                                <span className="font-bold bg-yellow-300 px-2 border border-black text-xs">{exp.duration}</span>
                                            </div>
                                            <p className="font-bold mb-4">{exp.company}</p>
                                            <ul className="list-disc pl-4 text-sm font-medium">
                                                {exp.bullets.slice(0, 2).map((b, j) => <li key={j}>{b}</li>)}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {isVisible('projects') && data.projects.length > 0 && (
                            <section>
                                <h2 className="font-black text-4xl mb-8 bg-blue-500 text-white inline-block px-4 py-2 transform -rotate-1">PROJECTS</h2>
                                <div className="grid gap-6">
                                    {data.projects.map((proj, i) => (
                                        <div key={i} className="border-2 border-black p-4 bg-[#ff9900] text-black">
                                            <h3 className="font-black text-lg">{proj.name}</h3>
                                            <p className="font-medium text-sm border-t-2 border-black pt-2 mt-2">{proj.description}</p>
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
