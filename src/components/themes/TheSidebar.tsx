"use client";

import { PortfolioData } from "@/lib/supabase";
import { Link as ScrollLink } from "react-scroll";
import { Mail, Github, Linkedin, ExternalLink } from "lucide-react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function TheSidebar({ data }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Sticky Sidebar */}
            <nav className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-white border-r border-slate-200 p-8">
                <div className="mb-12">
                    <div className="w-10 h-10 bg-indigo-600 rounded-lg mb-4" />
                    <h1 className="font-bold text-lg">{data.full_name}</h1>
                    <p className="text-slate-500 text-sm">{data.headline}</p>
                </div>

                <ul className="space-y-4 text-sm font-medium text-slate-600">
                    <li><a href="#about" className="hover:text-indigo-600">About</a></li>
                    <li><a href="#experience" className="hover:text-indigo-600">Experience</a></li>
                    <li><a href="#projects" className="hover:text-indigo-600">Projects</a></li>
                    <li><a href="#skills" className="hover:text-indigo-600">Skills</a></li>
                </ul>

                {isVisible('contact') && (
                    <div className="mt-auto pt-8 border-t border-slate-100">
                        <div className="flex gap-4">
                            {data.contact.email && <Mail className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-900" />}
                            {data.contact.github && <Github className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-900" />}
                            {data.contact.linkedin && <Linkedin className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-900" />}
                        </div>
                    </div>
                )}
            </nav>

            {/* Main Content */}
            <main className="flex-1 p-8 md:p-24 max-w-4xl mx-auto">
                <section id="about" className="mb-24 scroll-mt-24">
                    <h1 className="text-4xl font-bold mb-6 text-slate-900">{data.full_name}</h1>
                    <p className="text-xl text-slate-600 leading-relaxed mb-8">{data.bio}</p>
                    <div className="flex items-center gap-2 text-indigo-600 font-medium cursor-pointer">
                        Email me <Mail className="w-4 h-4" />
                    </div>
                </section>

                {isVisible('experience') && data.experience.length > 0 && (
                    <section id="experience" className="mb-24 scroll-mt-24">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-8">Experience</h2>
                        <div className="space-y-12">
                            {data.experience.map((exp, i) => (
                                <div key={i} className="group">
                                    <div className="flex justify-between items-baseline mb-2">
                                        <h3 className="font-bold text-lg text-slate-800">{exp.role}</h3>
                                        <span className="text-sm text-slate-500 font-mono bg-slate-100 px-2 rounded">{exp.duration}</span>
                                    </div>
                                    <p className="text-indigo-600 font-medium mb-4">{exp.company}</p>
                                    <ul className="list-disc pl-5 space-y-2 text-slate-600">
                                        {exp.bullets.map((b, j) => <li key={j}>{b}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {isVisible('projects') && data.projects.length > 0 && (
                    <section id="projects" className="mb-24 scroll-mt-24">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-8">Featured Projects</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {data.projects.map((proj, i) => (
                                <div key={i} className="border border-slate-200 rounded-xl p-6 hover:shadow-lg transition-shadow bg-white">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-lg">⚡</div>
                                        {proj.link && <ExternalLink className="w-4 h-4 text-slate-400" />}
                                    </div>
                                    <h3 className="font-bold mb-2">{proj.name}</h3>
                                    <p className="text-sm text-slate-500">{proj.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                    <section id="skills" className="scroll-mt-24">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-8">Skills & Tools</h2>
                        <div className="flex flex-wrap gap-2">
                            {[...data.skills.languages, ...data.skills.tools].map(s => (
                                <span key={s} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-sm font-medium text-slate-600 shadow-sm">
                                    {s}
                                </span>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
