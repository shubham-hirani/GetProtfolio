"use client";

import { PortfolioData } from "@/lib/supabase";
import {
    Mail,
    Linkedin,
    Github,
    ExternalLink,
    Briefcase,
    Code2,
    Wrench,
    FolderGit2,
    Share2,
    Copy,
    Check,
    Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface PortfolioRendererProps {
    data: PortfolioData;
    slug: string;
}

export default function PortfolioRenderer({
    data,
    slug,
}: PortfolioRendererProps) {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const url = typeof window !== "undefined" ? window.location.href : "";

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${data.full_name} - Portfolio`,
                    text: data.headline,
                    url,
                });
            } catch {
                // User cancelled sharing
            }
        } else {
            handleCopy();
        }
    };

    const handleCopy = async () => {
        const url = typeof window !== "undefined" ? window.location.href : "";
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
            {/* Animated gradient background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950" />
                <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/3 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-emerald-500/3 rounded-full blur-3xl" />
            </div>

            {/* Grid overlay */}
            <div
                className="fixed inset-0 -z-10 opacity-10"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
                    backgroundSize: "80px 80px",
                }}
            />

            {/* Floating action bar */}
            <div className="fixed top-6 right-6 z-50 flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    className="bg-zinc-900/80 backdrop-blur-xl border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600"
                    onClick={handleCopy}
                >
                    {copied ? (
                        <>
                            <Check className="w-4 h-4 mr-2 text-emerald-400" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy Link
                        </>
                    )}
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    className="bg-zinc-900/80 backdrop-blur-xl border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600"
                    onClick={handleShare}
                >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                </Button>
            </div>

            {/* Main content */}
            <main className="max-w-4xl mx-auto px-6 py-20">
                {/* Hero Section - "Main Character" Layout */}
                <header className="mb-20">
                    {/* Avatar - Gradient */}
                    <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-violet-500 via-purple-500 to-blue-600 flex items-center justify-center text-4xl font-bold text-white shadow-2xl shadow-violet-500/25 mb-8 relative">
                        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-violet-500 via-purple-500 to-blue-600 blur-xl opacity-50" />
                        <span className="relative">
                            {data.full_name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                        </span>
                    </div>

                    {/* Name - Big Bold with Gradient */}
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-100 to-zinc-400">
                            {data.full_name}
                        </span>
                    </h1>

                    {/* Headline - Accent Color */}
                    <p className="text-2xl md:text-3xl text-violet-400 font-semibold mb-6">
                        {data.headline}
                    </p>

                    {/* Bio - Professional Summary */}
                    {data.bio && (
                        <p className="text-lg md:text-xl text-zinc-400 leading-relaxed max-w-3xl">
                            {data.bio}
                        </p>
                    )}

                    {/* Contact Links - Horizontal Pills */}
                    <div className="flex flex-wrap gap-3 mt-8">
                        {data.contact.email && (
                            <a
                                href={`mailto:${data.contact.email}`}
                                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50 transition-all duration-300"
                            >
                                <Mail className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
                                <span className="text-sm font-medium">{data.contact.email}</span>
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
                                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all duration-300"
                            >
                                <Linkedin className="w-5 h-5 text-blue-400" />
                                <span className="text-sm font-medium">LinkedIn</span>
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
                                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800/50 transition-all duration-300"
                            >
                                <Github className="w-5 h-5 text-zinc-300" />
                                <span className="text-sm font-medium">GitHub</span>
                            </a>
                        )}
                    </div>
                </header>

                {/* Skills Section - Clean Grid */}
                {(data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                    <section className="mb-20">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                                <Wrench className="w-6 h-6 text-emerald-400" />
                            </div>
                            <h2 className="text-2xl font-bold">Skills & Technologies</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {data.skills.languages.length > 0 && (
                                <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all">
                                    <h3 className="text-xs font-semibold text-zinc-500 mb-4 flex items-center gap-2 tracking-wider">
                                        <Code2 className="w-4 h-4" />
                                        PROGRAMMING LANGUAGES
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {data.skills.languages.map((skill, index) => (
                                            <span
                                                key={index}
                                                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-200 transition-colors cursor-default"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {data.skills.tools.length > 0 && (
                                <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all">
                                    <h3 className="text-xs font-semibold text-zinc-500 mb-4 flex items-center gap-2 tracking-wider">
                                        <Wrench className="w-4 h-4" />
                                        FRAMEWORKS & TOOLS
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {data.skills.tools.map((tool, index) => (
                                            <span
                                                key={index}
                                                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-200 transition-colors cursor-default"
                                            >
                                                {tool}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Experience Section - Vertical Timeline */}
                {data.experience.length > 0 && (
                    <section className="mb-20">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                                <Briefcase className="w-6 h-6 text-blue-400" />
                            </div>
                            <h2 className="text-2xl font-bold">Work Experience</h2>
                        </div>

                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute left-[11px] top-4 bottom-4 w-[3px] bg-gradient-to-b from-violet-500 via-blue-500 to-emerald-500 rounded-full" />

                            <div className="space-y-8">
                                {data.experience.map((exp, index) => (
                                    <div key={index} className="relative pl-12">
                                        {/* Timeline dot */}
                                        <div className="absolute left-0 top-4 w-6 h-6 rounded-full bg-zinc-900 border-[3px] border-violet-500 shadow-lg shadow-violet-500/20" />

                                        <div className="group p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all duration-300">
                                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 mb-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-white group-hover:text-violet-400 transition-colors">
                                                        {exp.role}
                                                    </h3>
                                                    <p className="text-zinc-400 font-medium">
                                                        {exp.company}
                                                    </p>
                                                </div>
                                                <span className="inline-flex items-center gap-1.5 text-sm text-zinc-500 bg-zinc-800/50 px-3 py-1 rounded-lg">
                                                    {exp.duration}
                                                </span>
                                            </div>

                                            {exp.bullets.length > 0 && (
                                                <ul className="space-y-2">
                                                    {exp.bullets.map((bullet, idx) => (
                                                        <li
                                                            key={idx}
                                                            className="flex items-start gap-3 text-zinc-400"
                                                        >
                                                            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-2 flex-shrink-0" />
                                                            <span>{bullet}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* Projects Section - Card Grid */}
                {data.projects.length > 0 && (
                    <section className="mb-20">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-violet-500/20 flex items-center justify-center">
                                <FolderGit2 className="w-6 h-6 text-violet-400" />
                            </div>
                            <h2 className="text-2xl font-bold">Featured Projects</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {data.projects.map((project, index) => (
                                <div
                                    key={index}
                                    className="group relative p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-violet-500/50 transition-all duration-300 overflow-hidden"
                                >
                                    {/* Hover glow effect */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                                    <div className="relative">
                                        <div className="flex items-start justify-between mb-3">
                                            <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors">
                                                {project.name}
                                            </h3>
                                            {project.link && (
                                                <a
                                                    href={project.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
                                                >
                                                    <ExternalLink className="w-5 h-5" />
                                                </a>
                                            )}
                                        </div>

                                        <p className="text-zinc-400 leading-relaxed">
                                            {project.description}
                                        </p>

                                        {project.link && (
                                            <div className="flex items-center gap-2 mt-4 text-sm text-zinc-500">
                                                <Globe className="w-4 h-4" />
                                                <span className="truncate">{project.link}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Footer */}
                <footer className="pt-12 border-t border-zinc-800 text-center">
                    <p className="text-sm text-zinc-500">
                        Portfolio built with{" "}
                        <a
                            href="/"
                            className="text-violet-400 hover:text-violet-300 transition-colors"
                        >
                            GetPortfolio
                        </a>
                    </p>
                    <p className="text-xs text-zinc-600 mt-2">
                        getportfolio.io/p/{slug}
                    </p>
                </footer>
            </main>
        </div>
    );
}
