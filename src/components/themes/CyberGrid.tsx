"use client";

import { PortfolioData } from "@/lib/supabase";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function CyberGrid({ data }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-black text-[#00ff41] font-mono p-4 overflow-hidden relative">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,65,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,65,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />

            <div className="max-w-6xl mx-auto relative z-10 border border-[#00ff41]/30 h-[calc(100vh-2rem)] flex flex-col">
                {/* Top Bar */}
                <div className="flex justify-between p-2 border-b border-[#00ff41]/30 text-xs">
                    <span>SYS.STATUS: ONLINE</span>
                    <span>{new Date().toISOString().split('T')[0]}</span>
                    <span>ID: {data.full_name.toUpperCase().replace(/ /g, '_')}</span>
                </div>

                <div className="flex-1 grid grid-cols-12">
                    {/* Sidebar */}
                    <div className="col-span-3 border-r border-[#00ff41]/30 p-4">
                        <div className="mb-8">
                            <div className="w-24 h-24 border border-[#00ff41] mb-4 flex items-center justify-center bg-[#00ff41]/10">
                                IMG_NOT_FOUND
                            </div>
                            <h1 className="text-xl font-bold mb-1">{data.full_name}</h1>
                            <p className="text-xs opacity-70">{data.headline}</p>
                        </div>

                        <div className="text-xs space-y-2 opacity-80">
                            <p>{`>>`} BIO_DATA Loading...</p>
                            <p>{data.bio?.slice(0, 100)}...</p>
                        </div>

                        {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                            <div className="mt-8 border-t border-[#00ff41]/30 pt-4">
                                <h3 className="text-xs underline mb-2">MODULES (SKILLS)</h3>
                                <div className="flex flex-wrap gap-1">
                                    {[...data.skills.languages, ...data.skills.tools].map(s => (
                                        <span key={s} className="px-1 border border-[#00ff41]/50 text-[10px]">{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Main Display */}
                    <div className="col-span-9 p-8 overflow-y-auto">
                        {isVisible('experience') && data.experience.length > 0 && (
                            <div className="mb-12">
                                <h2 className="text-lg bg-[#00ff41] text-black inline-block px-2 font-bold mb-6">Logs (EXPERIENCE)</h2>
                                <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b border-[#00ff41]/30 opacity-60">
                                            <th className="py-2">TIMESTAMP</th>
                                            <th className="py-2">ENTITY</th>
                                            <th className="py-2">ROLE</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.experience.map((exp, i) => (
                                            <tr key={i} className="border-b border-[#00ff41]/10 hover:bg-[#00ff41]/5 cursor-crosshair">
                                                <td className="py-3 font-bold opacity-70">{exp.duration}</td>
                                                <td className="py-3">{exp.company}</td>
                                                <td className="py-3 text-[#00ff41]">{exp.role}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {isVisible('projects') && data.projects.length > 0 && (
                            <div>
                                <h2 className="text-lg bg-[#00ff41] text-black inline-block px-2 font-bold mb-6">Executables (PROJECTS)</h2>
                                <div className="grid grid-cols-2 gap-4">
                                    {data.projects.map((proj, i) => (
                                        <div key={i} className="border border-[#00ff41]/50 p-3 hover:bg-[#00ff41]/10 transition-colors">
                                            <h3 className="font-bold mb-1">{`> ${proj.name}`}</h3>
                                            <p className="text-xs opacity-70">{proj.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
