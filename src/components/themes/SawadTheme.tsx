"use client";

import { PortfolioData } from "@/lib/supabase";
import {
    Mail,
    Linkedin,
    Github,
    ExternalLink,
    ArrowUpRight,
    MapPin,
    Briefcase,
    Code2,
    Folder,
} from "lucide-react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function SawadTheme({ data, slug }: ThemeProps) {
    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div className="min-h-screen bg-[#151312] text-white font-sans">
            {/* Google Fonts */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
                
                .sawad-theme {
                    font-family: 'Poppins', 'Inter', system-ui, sans-serif;
                }
            `}</style>

            <main className="sawad-theme max-w-[1140px] mx-auto px-6 lg:px-0 py-20 lg:py-40">
                <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
                    {/* Left Sticky Section - Profile Card */}
                    <div className="lg:sticky lg:top-10 lg:self-start w-full lg:w-[344px] flex-shrink-0">
                        <div className="relative">
                            {/* Profile Image with Gradient Border */}
                            <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-gradient-to-br from-[#f46c38] via-[#c5ff41] to-[#f46c38] p-[3px]">
                                <div className="w-full h-full rounded-2xl overflow-hidden bg-[#1a1918]">
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#f46c38]/20 to-[#c5ff41]/20">
                                        <span className="text-8xl font-bold text-[#c5ff41]">
                                            {data.full_name.charAt(0)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Badge */}
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#c5ff41] text-[#151312] px-6 py-2 rounded-full font-semibold text-sm shadow-lg shadow-[#c5ff41]/20">
                                Available for hire
                            </div>
                        </div>

                        {/* Social Links */}
                        {isVisible('contact') && (
                            <div className="flex justify-center gap-4 mt-10">
                                {data.contact.email && (
                                    <a
                                        href={`mailto:${data.contact.email}`}
                                        className="w-12 h-12 rounded-full bg-white/5 hover:bg-[#f46c38] flex items-center justify-center transition-all duration-300 hover:scale-110"
                                        aria-label="Email"
                                    >
                                        <Mail className="w-5 h-5" />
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
                                        className="w-12 h-12 rounded-full bg-white/5 hover:bg-[#0A66C2] flex items-center justify-center transition-all duration-300 hover:scale-110"
                                        aria-label="LinkedIn"
                                    >
                                        <Linkedin className="w-5 h-5" />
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
                                        className="w-12 h-12 rounded-full bg-white/5 hover:bg-white hover:text-[#151312] flex items-center justify-center transition-all duration-300 hover:scale-110"
                                        aria-label="GitHub"
                                    >
                                        <Github className="w-5 h-5" />
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Content Section */}
                    <div className="flex-1 space-y-16">
                        {/* Hero Section */}
                        <section className="space-y-6">
                            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-tight">
                                {data.full_name.split(' ').map((word, i) => (
                                    <span key={i} className="block">
                                        {word}
                                    </span>
                                ))}
                            </h1>

                            <p className="text-xl md:text-2xl text-[#998f8f] max-w-lg leading-relaxed">
                                {data.headline}
                            </p>

                            {/* Quick Stats */}
                            <div className="flex flex-wrap gap-6 pt-4">
                                {data.experience.length > 0 && (
                                    <span className="text-[#998f8f]">
                                        {data.experience.length}+ Years Experience
                                    </span>
                                )}
                                {data.projects.length > 0 && (
                                    <span className="text-[#998f8f]">
                                        {data.projects.length}+ Projects
                                    </span>
                                )}
                                <span className="text-[#998f8f]">
                                    Open to Remote
                                </span>
                            </div>
                        </section>

                        {/* Feature Cards */}
                        <section className="flex flex-col sm:flex-row gap-4">
                            {/* Card 1 - Featured Skill */}
                            <div className="relative flex-1 bg-[#f46c38] rounded-xl p-6 min-h-[200px] overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                                <div className="relative z-10">
                                    <Code2 className="w-10 h-10 mb-4 text-white/80" />
                                    <h3 className="text-xl font-bold mb-2">Core Skills</h3>
                                    <p className="text-white/80 text-sm">
                                        {data.skills.languages.slice(0, 3).join(", ")}
                                    </p>
                                </div>
                                {/* Decorative Circle */}
                                <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500" />
                                <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full" />
                            </div>

                            {/* Card 2 - Projects Count */}
                            <div className="relative flex-1 bg-[#c5ff41] rounded-xl p-6 min-h-[200px] overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                                <div className="relative z-10 text-[#151312]">
                                    <Folder className="w-10 h-10 mb-4 opacity-80" />
                                    <h3 className="text-xl font-bold mb-2">Projects</h3>
                                    <p className="text-[#151312]/80 text-sm">
                                        {data.projects.length} Featured Works
                                    </p>
                                </div>
                                {/* Decorative Elements */}
                                <div className="absolute -top-12 -right-12 w-40 h-40 bg-black/5 rounded-full group-hover:scale-125 transition-transform duration-500" />
                                <div className="absolute bottom-4 right-4">
                                    <ArrowUpRight className="w-8 h-8 text-[#151312]/30" />
                                </div>
                            </div>
                        </section>

                        {/* Experience Section */}
                        {isVisible('experience') && data.experience.length > 0 && (
                            <section className="pt-8">
                                <div className="flex items-center gap-3 mb-8">
                                    <Briefcase className="w-5 h-5 text-[#c5ff41]" />
                                    <h2 className="text-3xl md:text-4xl font-bold">Experience</h2>
                                </div>

                                <div className="space-y-0">
                                    {data.experience.map((exp, index) => (
                                        <div
                                            key={index}
                                            className="group relative border-l-2 border-[#2a2827] pl-8 pb-12 last:pb-0 hover:border-[#c5ff41] transition-colors"
                                        >
                                            {/* Timeline Dot */}
                                            <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-[#2a2827] group-hover:bg-[#c5ff41] transition-colors" />

                                            <div className="space-y-2">
                                                <span className="text-sm font-medium text-[#c5ff41] bg-[#c5ff41]/10 px-3 py-1 rounded-full inline-block">
                                                    {exp.duration}
                                                </span>
                                                <h3 className="text-xl md:text-2xl font-semibold pt-2">
                                                    {exp.role}
                                                </h3>
                                                <p className="text-[#998f8f] font-medium">{exp.company}</p>

                                                {exp.bullets.length > 0 && (
                                                    <ul className="space-y-2 pt-4">
                                                        {exp.bullets.map((bullet, idx) => (
                                                            <li
                                                                key={idx}
                                                                className="text-[#998f8f] text-sm leading-relaxed flex gap-3"
                                                            >
                                                                <span className="text-[#f46c38] mt-1">•</span>
                                                                {bullet}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Skills Section */}
                        {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                            <section className="pt-8">
                                <div className="flex items-center gap-3 mb-8">
                                    <Code2 className="w-5 h-5 text-[#f46c38]" />
                                    <h2 className="text-3xl md:text-4xl font-bold">Skills & Tech</h2>
                                </div>

                                <div className="space-y-8">
                                    {data.skills.languages.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-[#998f8f] uppercase tracking-wider mb-4">
                                                Languages
                                            </h3>
                                            <div className="flex flex-wrap gap-3">
                                                {data.skills.languages.map((skill, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-4 py-2 bg-white/5 hover:bg-[#c5ff41] hover:text-[#151312] rounded-lg text-sm font-medium transition-all duration-300 cursor-default"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {data.skills.tools.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-[#998f8f] uppercase tracking-wider mb-4">
                                                Tools & Frameworks
                                            </h3>
                                            <div className="flex flex-wrap gap-3">
                                                {data.skills.tools.map((tool, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-4 py-2 bg-white/5 hover:bg-[#f46c38] rounded-lg text-sm font-medium transition-all duration-300 cursor-default"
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

                        {/* Projects Section */}
                        {isVisible('projects') && data.projects.length > 0 && (
                            <section className="pt-8">
                                <div className="flex items-center gap-3 mb-8">
                                    <Folder className="w-5 h-5 text-[#c5ff41]" />
                                    <h2 className="text-3xl md:text-4xl font-bold">Featured Projects</h2>
                                </div>

                                <div className="grid gap-6">
                                    {data.projects.map((project, index) => (
                                        <div
                                            key={index}
                                            className="group relative bg-gradient-to-br from-white/5 to-transparent rounded-2xl p-6 border border-white/5 hover:border-[#c5ff41]/30 transition-all duration-300"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <h3 className="text-xl font-semibold mb-2 group-hover:text-[#c5ff41] transition-colors">
                                                        {project.name}
                                                    </h3>
                                                    <p className="text-[#998f8f] leading-relaxed">
                                                        {project.description}
                                                    </p>
                                                </div>

                                                {project.link && (
                                                    <a
                                                        href={project.link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex-shrink-0 w-12 h-12 rounded-full bg-white/5 group-hover:bg-[#c5ff41] group-hover:text-[#151312] flex items-center justify-center transition-all duration-300"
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
                                                    className="inline-flex items-center gap-2 mt-4 text-sm text-[#c5ff41] hover:underline"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                    View Project
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Bio Section */}
                        {data.bio && (
                            <section className="pt-8">
                                <div className="bg-gradient-to-r from-[#f46c38]/20 via-[#c5ff41]/10 to-transparent rounded-2xl p-8 border border-white/5">
                                    <h2 className="text-lg font-medium text-[#c5ff41] mb-4">About Me</h2>
                                    <p className="text-[#998f8f] leading-relaxed text-lg">
                                        {data.bio}
                                    </p>
                                </div>
                            </section>
                        )}

                        {/* Footer */}
                        <footer className="pt-16 border-t border-white/10">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <p className="text-sm text-[#998f8f]">
                                    Built with{" "}
                                    <a
                                        href="/"
                                        className="text-[#c5ff41] hover:underline"
                                    >
                                        GetPortfolio
                                    </a>
                                </p>
                                {slug && (
                                    <p className="text-sm text-[#998f8f]">
                                        getportfolio.io/p/{slug}
                                    </p>
                                )}
                            </div>
                        </footer>
                    </div>
                </div>
            </main>
        </div>
    );
}
