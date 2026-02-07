"use client";

import { PortfolioData } from "@/lib/supabase";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function HighType({ data }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-white text-black p-4 md:p-12 overflow-x-hidden">
            {/* Giant Header */}
            <header className="mb-32">
                <h1 className="text-[12vw] leading-[0.8] font-black tracking-tighter mix-blend-difference break-words">
                    {data.full_name}
                </h1>
                <div className="mt-8 flex justify-between items-end border-t border-black pt-4">
                    <p className="text-xl font-bold max-w-md uppercase">{data.headline}</p>
                    <p className="text-sm font-medium hidden md:block">(SCROLL FOR MORE)</p>
                </div>
            </header>

            {/* Text-focused Bio */}
            <section className="mb-48 max-w-5xl mx-auto">
                <p className="text-4xl md:text-6xl font-medium leading-tight indent-24">
                    {data.bio}
                </p>
            </section>

            {/* Experience - Big List */}
            {isVisible('experience') && data.experience.length > 0 && (
                <section className="mb-48">
                    <h2 className="text-xs font-black uppercase mb-8 border-b border-black pb-2">Experience Log</h2>
                    {data.experience.map((exp, i) => (
                        <div key={i} className="group py-12 border-b border-black hover:bg-black hover:text-white transition-colors cursor-default px-4 -mx-4">
                            <div className="flex flex-col md:flex-row md:items-baseline justify-between">
                                <h3 className="text-5xl md:text-7xl font-light tracking-tight mb-2 group-hover:italic transition-all">{exp.company}</h3>
                                <span className="text-lg font-mono">{exp.duration}</span>
                            </div>
                            <div className="flex flex-col md:flex-row md:items-baseline justify-between mt-4">
                                <p className="text-2xl">{exp.role}</p>
                                <p className="text-sm max-w-md text-right opacity-60 md:opacity-100">{exp.bullets[0]}</p>
                            </div>
                        </div>
                    ))}
                </section>
            )}

            {/* Project List */}
            {isVisible('projects') && data.projects.length > 0 && (
                <section>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black border-2 border-black">
                        {data.projects.map((proj, i) => (
                            <div key={i} className="bg-white p-12 h-96 flex flex-col justify-between hover:invert transition-all">
                                <h3 className="text-4xl font-bold">{proj.name}</h3>
                                <div>
                                    <p className="text-xl leading-tight mb-4">{proj.description}</p>
                                    {proj.link && <span className="text-sm font-mono underline">VISIT LINK {`->`}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
