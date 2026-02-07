"use client";

import { PortfolioData } from "@/lib/supabase";
import { motion } from "framer-motion";
import {
    Mail,
    Linkedin,
    Github,
    ExternalLink,
    Copy,
    Check,
    ChevronRight,
} from "lucide-react";
import { useState } from "react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

// Fluid typography using clamp
const fluidType = {
    xs: "clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)",
    sm: "clamp(0.875rem, 0.8rem + 0.35vw, 1rem)",
    base: "clamp(1rem, 0.9rem + 0.5vw, 1.125rem)",
    lg: "clamp(1.125rem, 1rem + 0.65vw, 1.5rem)",
    xl: "clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem)",
    "2xl": "clamp(2rem, 1.5rem + 2.5vw, 4rem)",
    "3xl": "clamp(2.5rem, 2rem + 3vw, 5rem)",
};

export default function BentoTheme({ data, slug }: ThemeProps) {
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [expandedCard, setExpandedCard] = useState<string | null>(null);

    const copyEmail = async () => {
        if (data.contact.email) {
            await navigator.clipboard.writeText(data.contact.email);
            setCopiedEmail(true);
            setTimeout(() => setCopiedEmail(false), 2000);
        }
    };

    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    const cardVariants = {
        initial: { scale: 1 },
        hover: { scale: 1.02, transition: { duration: 0.2 } },
        tap: { scale: 0.98 },
    };

    const expandVariants = {
        collapsed: { height: "auto" },
        expanded: { height: "auto" },
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
            {/* Subtle gradient background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950" />
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto">
                {/* Bento Grid Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-min">

                    {/* Hero Card - Large */}
                    <motion.div
                        className="col-span-1 md:col-span-2 lg:col-span-2 row-span-2 p-8 rounded-3xl bg-gradient-to-br from-zinc-900 to-zinc-800 border border-zinc-700/50 cursor-pointer overflow-hidden relative group"
                        variants={cardVariants}
                        initial="initial"
                        whileHover="hover"
                        whileTap="tap"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        {/* Avatar */}
                        <motion.div
                            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center text-2xl font-bold mb-6 relative z-10"
                            whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.5 } }}
                        >
                            {data.full_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                        </motion.div>

                        <h1
                            className="font-bold tracking-tight mb-2 relative z-10"
                            style={{ fontSize: fluidType["2xl"] }}
                        >
                            {data.full_name}
                        </h1>

                        <p
                            className="text-violet-400 font-medium mb-4 relative z-10"
                            style={{ fontSize: fluidType.lg }}
                        >
                            {data.headline}
                        </p>

                        {data.bio && (
                            <p
                                className="text-zinc-400 leading-relaxed relative z-10"
                                style={{ fontSize: fluidType.base }}
                            >
                                {data.bio}
                            </p>
                        )}
                    </motion.div>

                    {/* Contact Card */}
                    {isVisible('contact') && (
                        <motion.div
                            className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors"
                            variants={cardVariants}
                            initial="initial"
                            whileHover="hover"
                            whileTap="tap"
                        >
                            <h3 className="text-xs font-semibold text-zinc-500 tracking-wider mb-4">CONNECT</h3>
                            <div className="space-y-3">
                                {data.contact.email && (
                                    <button
                                        onClick={copyEmail}
                                        className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors group"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4 text-zinc-400" />
                                            <span className="text-sm truncate max-w-[120px]">{data.contact.email}</span>
                                        </div>
                                        {copiedEmail ? (
                                            <Check className="w-4 h-4 text-emerald-400" />
                                        ) : (
                                            <Copy className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                                        )}
                                    </button>
                                )}
                                {data.contact.linkedin && (
                                    <a
                                        href={data.contact.linkedin.startsWith("http") ? data.contact.linkedin : `https://linkedin.com/in/${data.contact.linkedin}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-3 rounded-xl bg-zinc-800 hover:bg-blue-500/20 hover:text-blue-400 transition-colors"
                                    >
                                        <Linkedin className="w-4 h-4" />
                                        <span className="text-sm">LinkedIn</span>
                                    </a>
                                )}
                                {data.contact.github && (
                                    <a
                                        href={data.contact.github.startsWith("http") ? data.contact.github : `https://github.com/${data.contact.github}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors"
                                    >
                                        <Github className="w-4 h-4" />
                                        <span className="text-sm">GitHub</span>
                                    </a>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Skills Card */}
                    {isVisible('skills') && (
                        <motion.div
                            className={`p-6 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 transition-colors cursor-pointer overflow-hidden ${expandedCard === "skills" ? "row-span-2" : ""
                                }`}
                            variants={cardVariants}
                            initial="initial"
                            whileHover="hover"
                            onClick={() => setExpandedCard(expandedCard === "skills" ? null : "skills")}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-semibold text-zinc-500 tracking-wider">SKILLS</h3>
                                <motion.div
                                    animate={{ rotate: expandedCard === "skills" ? 90 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronRight className="w-4 h-4 text-zinc-500" />
                                </motion.div>
                            </div>

                            <motion.div
                                variants={expandVariants}
                                animate={expandedCard === "skills" ? "expanded" : "collapsed"}
                                className="space-y-4"
                            >
                                {data.skills.languages.length > 0 && (
                                    <div>
                                        <p className="text-xs text-zinc-500 mb-2">Languages</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {data.skills.languages.slice(0, expandedCard === "skills" ? undefined : 4).map((skill, i) => (
                                                <motion.span
                                                    key={i}
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: i * 0.05 }}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium"
                                                >
                                                    {skill}
                                                </motion.span>
                                            ))}
                                            {!expandedCard && data.skills.languages.length > 4 && (
                                                <span className="text-xs text-zinc-500">+{data.skills.languages.length - 4}</span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {data.skills.tools.length > 0 && (
                                    <div>
                                        <p className="text-xs text-zinc-500 mb-2">Tools</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {data.skills.tools.slice(0, expandedCard === "skills" ? undefined : 4).map((tool, i) => (
                                                <motion.span
                                                    key={i}
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: i * 0.05 }}
                                                    className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-medium"
                                                >
                                                    {tool}
                                                </motion.span>
                                            ))}
                                            {!expandedCard && data.skills.tools.length > 4 && (
                                                <span className="text-xs text-zinc-500">+{data.skills.tools.length - 4}</span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </motion.div>
                    )}

                    {/* Experience Cards */}
                    {isVisible('experience') && data.experience.slice(0, 3).map((exp, index) => (
                        <motion.div
                            key={index}
                            className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/30 transition-colors cursor-pointer"
                            variants={cardVariants}
                            initial="initial"
                            whileHover="hover"
                            whileTap="tap"
                            onClick={() => setExpandedCard(expandedCard === `exp-${index}` ? null : `exp-${index}`)}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs text-zinc-500">{exp.duration}</span>
                                <motion.div
                                    animate={{ rotate: expandedCard === `exp-${index}` ? 90 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronRight className="w-4 h-4 text-zinc-500" />
                                </motion.div>
                            </div>

                            <h4 className="font-semibold text-white mb-1" style={{ fontSize: fluidType.base }}>
                                {exp.role}
                            </h4>
                            <p className="text-zinc-400 text-sm mb-3">{exp.company}</p>

                            {expandedCard === `exp-${index}` && exp.bullets.length > 0 && (
                                <motion.ul
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-2 mt-4 pt-4 border-t border-zinc-800"
                                >
                                    {exp.bullets.map((bullet, i) => (
                                        <motion.li
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="text-sm text-zinc-400 flex items-start gap-2"
                                        >
                                            <span className="w-1 h-1 rounded-full bg-violet-500 mt-2 flex-shrink-0" />
                                            {bullet}
                                        </motion.li>
                                    ))}
                                </motion.ul>
                            )}
                        </motion.div>
                    ))}

                    {/* Projects - Large Card */}
                    {isVisible('projects') && data.projects.length > 0 && (
                        <motion.div
                            className="col-span-1 md:col-span-2 p-6 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-pink-500/30 transition-colors"
                            variants={cardVariants}
                            initial="initial"
                            whileHover="hover"
                        >
                            <h3 className="text-xs font-semibold text-zinc-500 tracking-wider mb-4">FEATURED PROJECTS</h3>

                            <div className="grid gap-4">
                                {data.projects.slice(0, 3).map((project, index) => (
                                    <motion.div
                                        key={index}
                                        className="p-4 rounded-xl bg-zinc-800/50 hover:bg-zinc-800 transition-colors group"
                                        whileHover={{ x: 4 }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h4 className="font-semibold text-white group-hover:text-pink-400 transition-colors">
                                                    {project.name}
                                                </h4>
                                                <p className="text-sm text-zinc-400 mt-1">{project.description}</p>
                                            </div>
                                            {project.link && (
                                                <a
                                                    href={project.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="p-2 rounded-lg hover:bg-zinc-700 transition-colors"
                                                >
                                                    <ExternalLink className="w-4 h-4 text-zinc-400" />
                                                </a>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Footer */}
                <footer className="mt-12 text-center">
                    <p className="text-sm text-zinc-500">
                        Built with <a href="/" className="text-violet-400 hover:text-violet-300">GetPortfolio</a>
                        {slug && <span className="mx-2">·</span>}
                        {slug && <span>getportfolio.io/p/{slug}</span>}
                    </p>
                </footer>
            </div>
        </div>
    );
}
