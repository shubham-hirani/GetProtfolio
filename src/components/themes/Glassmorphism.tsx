"use client";

import { PortfolioData } from "@/lib/supabase";
import {
    Mail,
    Linkedin,
    Github,
    ExternalLink,
    Briefcase,
    Sparkles,
    FolderKanban,
} from "lucide-react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function Glassmorphism({ data, slug }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen text-white relative overflow-hidden">
            {/* Animated gradient background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900" />
                <div className="absolute top-0 -left-40 w-[600px] h-[600px] bg-purple-500/30 rounded-full blur-[128px] animate-pulse" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-pink-500/30 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: "1s" }} />
                <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-blue-500/20 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: "2s" }} />
            </div>

            {/* Main content */}
            <main className="max-w-4xl mx-auto px-6 py-20 relative">
                {/* Glass Hero Card */}
                <header className="mb-12 p-8 rounded-3xl backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        {/* Avatar */}
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm flex items-center justify-center text-3xl font-bold border border-white/30 shadow-lg">
                            {data.full_name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                        </div>

                        <div className="flex-1">
                            {/* Name */}
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2">
                                {data.full_name}
                            </h1>

                            {/* Headline */}
                            <p className="text-xl text-white/80 font-medium mb-4">
                                {data.headline}
                            </p>

                            {/* Bio */}
                            {data.bio && (
                                <p className="text-white/60 leading-relaxed">
                                    {data.bio}
                                </p>
                            )}

                            {/* Contact Pills */}
                            {isVisible('contact') && (
                                <div className="flex flex-wrap gap-3 mt-6">
                                    {data.contact.email && (
                                        <a
                                            href={`mailto:${data.contact.email}`}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all text-sm"
                                        >
                                            <Mail className="w-4 h-4" />
                                            {data.contact.email}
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
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all text-sm"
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
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all text-sm"
                                        >
                                            <Github className="w-4 h-4" />
                                            GitHub
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Skills Glass Card */}
                {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                    <section className="mb-8 p-6 rounded-2xl backdrop-blur-xl bg-white/10 border border-white/20">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400/30 to-teal-400/30 flex items-center justify-center">
                                <Sparkles className="w-5 h-5 text-emerald-300" />
                            </div>
                            <h2 className="text-xl font-semibold">Skills</h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {[...data.skills.languages, ...data.skills.tools].map((skill, index) => (
                                <span
                                    key={index}
                                    className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-medium hover:bg-white/20 transition-all cursor-default"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                {/* Experience Glass Cards */}
                {isVisible('experience') && data.experience.length > 0 && (
                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6 px-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400/30 to-indigo-400/30 flex items-center justify-center">
                                <Briefcase className="w-5 h-5 text-blue-300" />
                            </div>
                            <h2 className="text-xl font-semibold">Experience</h2>
                        </div>

                        <div className="space-y-4">
                            {data.experience.map((exp, index) => (
                                <div
                                    key={index}
                                    className="p-6 rounded-2xl backdrop-blur-xl bg-white/10 border border-white/20 hover:bg-white/15 transition-all"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                                        <div>
                                            <h3 className="text-lg font-semibold">{exp.role}</h3>
                                            <p className="text-white/70">{exp.company}</p>
                                        </div>
                                        <span className="text-sm text-white/50 bg-white/10 px-3 py-1 rounded-full">
                                            {exp.duration}
                                        </span>
                                    </div>

                                    {exp.bullets.length > 0 && (
                                        <ul className="space-y-2 mt-4">
                                            {exp.bullets.map((bullet, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-2 text-white/70 text-sm"
                                                >
                                                    <span className="w-1.5 h-1.5 rounded-full bg-white/50 mt-2 flex-shrink-0" />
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

                {/* Projects Glass Cards */}
                {isVisible('projects') && data.projects.length > 0 && (
                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6 px-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400/30 to-rose-400/30 flex items-center justify-center">
                                <FolderKanban className="w-5 h-5 text-pink-300" />
                            </div>
                            <h2 className="text-xl font-semibold">Projects</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            {data.projects.map((project, index) => (
                                <div
                                    key={index}
                                    className="group p-6 rounded-2xl backdrop-blur-xl bg-white/10 border border-white/20 hover:bg-white/15 transition-all"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-semibold group-hover:text-pink-300 transition-colors">
                                            {project.name}
                                        </h3>
                                        {project.link && (
                                            <a
                                                href={project.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </a>
                                        )}
                                    </div>
                                    <p className="text-white/60 text-sm leading-relaxed">
                                        {project.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Footer */}
                <footer className="mt-12 text-center">
                    <p className="text-sm text-white/40">
                        Built with{" "}
                        <a href="/" className="text-white/60 hover:text-white transition-colors">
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
