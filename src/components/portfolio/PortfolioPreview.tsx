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
} from "lucide-react";

interface PortfolioPreviewProps {
    data: PortfolioData;
}

export default function PortfolioPreview({ data }: PortfolioPreviewProps) {
    const hasContent =
        data.full_name ||
        data.headline ||
        data.bio ||
        data.experience.length > 0 ||
        data.skills.languages.length > 0 ||
        data.skills.tools.length > 0 ||
        data.projects.length > 0;

    if (!hasContent) {
        return (
            <div className="flex items-center justify-center h-full text-zinc-500">
                <div className="text-center">
                    <p className="text-lg">Your portfolio preview will appear here</p>
                    <p className="text-sm mt-2">Start editing on the left panel</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-zinc-950 text-zinc-100 p-8">
            {/* Hero Section - "Main Character" Layout */}
            <header className="mb-12">
                {/* Avatar */}
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center text-2xl font-bold text-white shadow-2xl shadow-violet-500/20 mb-6">
                    {data.full_name
                        ? data.full_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()
                        : "?"}
                </div>

                {/* Name - Big Bold */}
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3 bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                    {data.full_name || "Your Name"}
                </h1>

                {/* Headline */}
                <p className="text-xl text-violet-400 font-medium mb-4">
                    {data.headline || "Your Professional Headline"}
                </p>

                {/* Bio */}
                {data.bio && (
                    <p className="text-zinc-400 leading-relaxed max-w-2xl text-lg">
                        {data.bio}
                    </p>
                )}

                {/* Contact Links */}
                <div className="flex flex-wrap gap-3 mt-6">
                    {data.contact.email && (
                        <a
                            href={`mailto:${data.contact.email}`}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 transition-all text-sm"
                        >
                            <Mail className="w-4 h-4 text-zinc-400" />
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
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all text-sm"
                        >
                            <Linkedin className="w-4 h-4 text-blue-400" />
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
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800 transition-all text-sm"
                        >
                            <Github className="w-4 h-4" />
                            GitHub
                        </a>
                    )}
                </div>
            </header>

            {/* Skills Section - Clean Grid */}
            {(data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                <section className="mb-12">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-emerald-400" />
                        Skills
                    </h2>

                    <div className="grid grid-cols-2 gap-4">
                        {data.skills.languages.length > 0 && (
                            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                                <h3 className="text-xs font-medium text-zinc-500 mb-3 flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5" />
                                    LANGUAGES
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {data.skills.languages.map((skill, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1.5 rounded-lg bg-zinc-800 text-sm font-medium text-zinc-200"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {data.skills.tools.length > 0 && (
                            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                                <h3 className="text-xs font-medium text-zinc-500 mb-3 flex items-center gap-1.5">
                                    <Wrench className="w-3.5 h-3.5" />
                                    TOOLS & FRAMEWORKS
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {data.skills.tools.map((tool, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1.5 rounded-lg bg-zinc-800 text-sm font-medium text-zinc-200"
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
                <section className="mb-12">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-blue-400" />
                        Experience
                    </h2>

                    <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-[7px] top-3 bottom-3 w-[2px] bg-zinc-800" />

                        <div className="space-y-6">
                            {data.experience.map((exp, index) => (
                                <div key={index} className="relative pl-8">
                                    {/* Timeline dot */}
                                    <div className="absolute left-0 top-2 w-4 h-4 rounded-full bg-zinc-800 border-2 border-violet-500" />

                                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                                        <div className="flex items-start justify-between gap-4 mb-2">
                                            <div>
                                                <h3 className="font-semibold text-white">
                                                    {exp.role || "Role"}
                                                </h3>
                                                <p className="text-zinc-400 text-sm">
                                                    {exp.company || "Company"}
                                                </p>
                                            </div>
                                            <span className="text-xs text-zinc-500 whitespace-nowrap">
                                                {exp.duration || "Duration"}
                                            </span>
                                        </div>

                                        {exp.bullets.length > 0 && (
                                            <ul className="space-y-1.5 mt-3">
                                                {exp.bullets.map((bullet, idx) => (
                                                    <li
                                                        key={idx}
                                                        className="flex items-start gap-2 text-sm text-zinc-400"
                                                    >
                                                        <span className="w-1 h-1 rounded-full bg-zinc-600 mt-2 flex-shrink-0" />
                                                        {bullet}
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

            {/* Projects Section */}
            {data.projects.length > 0 && (
                <section className="mb-12">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <FolderGit2 className="w-5 h-5 text-violet-400" />
                        Projects
                    </h2>

                    <div className="grid grid-cols-2 gap-4">
                        {data.projects.map((project, index) => (
                            <div
                                key={index}
                                className="group p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-semibold text-white group-hover:text-violet-400 transition-colors">
                                        {project.name || "Project Name"}
                                    </h3>
                                    {project.link && (
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    )}
                                </div>
                                <p className="text-sm text-zinc-400 line-clamp-3">
                                    {project.description || "Project description"}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Footer */}
            <footer className="pt-6 border-t border-zinc-800 text-center">
                <p className="text-xs text-zinc-600">
                    Built with GetPortfolio
                </p>
            </footer>
        </div>
    );
}
