"use client";

import { PortfolioData } from "@/lib/supabase";
import {
    Mail,
    Linkedin,
    Github,
    ExternalLink,
    ArrowUpRight,
} from "lucide-react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function Minimalist({ data, slug }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900">
            {/* Subtle paper texture */}
            <div
                className="fixed inset-0 -z-10 opacity-50"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                }}
            />

            {/* Main content */}
            <main className="max-w-2xl mx-auto px-6 py-24">
                {/* Header */}
                <header className="mb-16">
                    <h1 className="text-4xl md:text-5xl font-serif font-normal tracking-tight mb-4 text-stone-800">
                        {data.full_name}
                    </h1>

                    <p className="text-lg text-stone-600 font-light mb-6 italic">
                        {data.headline}
                    </p>

                    {data.bio && (
                        <p className="text-stone-600 leading-relaxed max-w-xl font-light">
                            {data.bio}
                        </p>
                    )}

                    {/* Minimal contact links */}
                    {isVisible('contact') && (
                        <div className="flex items-center gap-6 mt-8 text-sm">
                            {data.contact.email && (
                                <a
                                    href={`mailto:${data.contact.email}`}
                                    className="flex items-center gap-1.5 text-stone-500 hover:text-stone-900 transition-colors underline underline-offset-4 decoration-stone-300"
                                >
                                    <Mail className="w-4 h-4" />
                                    Email
                                </a>
                            )}
                            {data.contact.linkedin && (
                                <a
                                    href={
                                        data.contact.linkedin.startsWith("http")
                                            ? data.contact.linkedin
                                            : `https://linkedin.com/in/${data.contact.linkedin}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-stone-500 hover:text-stone-900 transition-colors underline underline-offset-4 decoration-stone-300"
                                >
                                    <Linkedin className="w-4 h-4" />
                                    LinkedIn
                                </a>
                            )}
                            {data.contact.github && (
                                <a
                                    href={
                                        data.contact.github.startsWith("http")
                                            ? data.contact.github
                                            : `https://github.com/${data.contact.github}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-stone-500 hover:text-stone-900 transition-colors underline underline-offset-4 decoration-stone-300"
                                >
                                    <Github className="w-4 h-4" />
                                    GitHub
                                </a>
                            )}
                        </div>
                    )}
                </header>

                {/* Divider */}
                <hr className="border-stone-200 mb-16" />

                {/* Experience */}
                {isVisible('experience') && data.experience.length > 0 && (
                    <section className="mb-16">
                        <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-stone-400 mb-8">
                            Experience
                        </h2>

                        <div className="space-y-10">
                            {data.experience.map((exp, index) => (
                                <div key={index} className="group">
                                    <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-1 mb-3">
                                        <div>
                                            <h3 className="text-lg font-medium text-stone-800">
                                                {exp.role}
                                            </h3>
                                            <p className="text-stone-500">{exp.company}</p>
                                        </div>
                                        <span className="text-sm text-stone-400 font-light">
                                            {exp.duration}
                                        </span>
                                    </div>

                                    {exp.bullets.length > 0 && (
                                        <ul className="space-y-2 mt-4">
                                            {exp.bullets.map((bullet, idx) => (
                                                <li
                                                    key={idx}
                                                    className="text-stone-600 font-light pl-4 border-l-2 border-stone-200"
                                                >
                                                    {bullet}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Skills */}
                {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                    <section className="mb-16">
                        <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-stone-400 mb-8">
                            Skills
                        </h2>

                        <div className="space-y-6">
                            {data.skills.languages.length > 0 && (
                                <div>
                                    <h3 className="text-sm text-stone-500 mb-3">Languages</h3>
                                    <p className="text-stone-700 font-light">
                                        {data.skills.languages.join(" · ")}
                                    </p>
                                </div>
                            )}

                            {data.skills.tools.length > 0 && (
                                <div>
                                    <h3 className="text-sm text-stone-500 mb-3">Tools & Frameworks</h3>
                                    <p className="text-stone-700 font-light">
                                        {data.skills.tools.join(" · ")}
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Projects */}
                {isVisible('projects') && data.projects.length > 0 && (
                    <section className="mb-16">
                        <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-stone-400 mb-8">
                            Projects
                        </h2>

                        <div className="space-y-8">
                            {data.projects.map((project, index) => (
                                <div key={index} className="group">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <h3 className="text-lg font-medium text-stone-800 group-hover:text-stone-600 transition-colors">
                                                {project.name}
                                            </h3>
                                            <p className="text-stone-600 font-light mt-2">
                                                {project.description}
                                            </p>
                                        </div>
                                        {project.link && (
                                            <a
                                                href={project.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex-shrink-0 p-2 text-stone-400 hover:text-stone-600 transition-colors"
                                            >
                                                <ArrowUpRight className="w-5 h-5" />
                                            </a>
                                        )}
                                    </div>
                                    {project.link && (
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm text-stone-400 hover:text-stone-600 mt-2 underline underline-offset-4 decoration-stone-300"
                                        >
                                            <ExternalLink className="w-3 h-3" />
                                            View Project
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Footer */}
                <footer className="pt-12 border-t border-stone-200">
                    <p className="text-xs text-stone-400 text-center">
                        Built with{" "}
                        <a href="/" className="underline hover:text-stone-600">
                            GetPortfolio
                        </a>
                        {slug && <span className="mx-2">·</span>}
                        {slug && <span>getportfolio.io/p/{slug}</span>}
                    </p>
                </footer>
            </main>
        </div>
    );
}
