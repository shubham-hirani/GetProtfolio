"use client";

import { PortfolioData } from "@/lib/supabase";
import { motion } from "framer-motion";
import { Mail, Github, Linkedin, ExternalLink, Copy, Check } from "lucide-react";
import { useState, useEffect, useMemo } from "react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

// Syntax highlighting colors
const syntaxColors = {
    keyword: "#ff7b72",     // pink-red
    string: "#a5d6ff",      // light blue
    function: "#d2a8ff",    // purple
    variable: "#79c0ff",    // blue
    comment: "#8b949e",     // gray
    type: "#7ee787",        // green
    number: "#ffa657",      // orange
};

export default function TerminalTheme({ data, slug }: ThemeProps) {
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [typedText, setTypedText] = useState("");
    const [currentLine, setCurrentLine] = useState(0);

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

    // Typing animation for the intro
    const introLines = useMemo(() => [
        `> whoami`,
        `${data.full_name}`,
        `> cat bio.txt`,
        data.bio || "No bio available.",
    ], [data.full_name, data.bio]);

    useEffect(() => {
        if (currentLine < introLines.length) {
            const line = introLines[currentLine];
            let charIndex = 0;
            const interval = setInterval(() => {
                if (charIndex <= line.length) {
                    setTypedText((prev) => prev + line[charIndex - 1]);
                    charIndex++;
                } else {
                    clearInterval(interval);
                    setTimeout(() => {
                        setTypedText((prev) => prev + "\n");
                        setCurrentLine((prev) => prev + 1);
                    }, 300);
                }
            }, currentLine % 2 === 0 ? 50 : 20);
            return () => clearInterval(interval);
        }
    }, [currentLine, introLines]);

    // Format experience as git commits
    const formatAsCommit = (exp: PortfolioData["experience"][0], index: number) => {
        // Deterministic hash based on content to prevent hydration mismatch
        const str = exp.role + exp.company + exp.duration;
        let hashInt = 0;
        for (let i = 0; i < str.length; i++) {
            hashInt = ((hashInt << 5) - hashInt) + str.charCodeAt(i);
            hashInt |= 0;
        }
        const hash = Math.abs(hashInt).toString(16).substring(0, 7).padStart(7, '0');
        return {
            hash,
            message: `feat(career): ${exp.role} at ${exp.company}`,
            date: exp.duration,
            bullets: exp.bullets,
        };
    };

    return (
        <div
            className="min-h-screen text-zinc-100 font-mono"
            style={{ backgroundColor: "#0d1117" }}
        >
            {/* Terminal window chrome */}
            <div className="sticky top-0 z-50 bg-zinc-900 border-b border-zinc-800 px-4 py-3 flex items-center gap-2">
                <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 text-center">
                    <span className="text-xs text-zinc-500">
                        {data.full_name.toLowerCase().replace(/\s+/g, "-")}@portfolio ~ zsh
                    </span>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-6 py-8">
                {/* Header Section */}
                <section className="mb-12">
                    <div className="mb-6 text-sm leading-relaxed whitespace-pre-wrap" style={{ color: syntaxColors.comment }}>
                        {typedText}
                        <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ repeat: Infinity, duration: 0.8 }}
                            className="inline-block w-2 h-4 bg-emerald-400 ml-0.5 align-middle"
                        />
                    </div>

                    {/* Contact as env variables */}
                    {isVisible('contact') && (
                        <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50">
                            <p className="text-xs mb-3" style={{ color: syntaxColors.comment }}># Environment Variables</p>
                            <div className="space-y-1 text-sm">
                                {data.contact.email && (
                                    <div className="flex items-center gap-2 group">
                                        <span style={{ color: syntaxColors.keyword }}>export</span>
                                        <span style={{ color: syntaxColors.variable }}>EMAIL</span>
                                        <span className="text-zinc-500">=</span>
                                        <span style={{ color: syntaxColors.string }}>&quot;{data.contact.email}&quot;</span>
                                        <button
                                            onClick={copyEmail}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-zinc-800"
                                        >
                                            {copiedEmail ? (
                                                <Check className="w-3 h-3 text-emerald-400" />
                                            ) : (
                                                <Copy className="w-3 h-3 text-zinc-500" />
                                            )}
                                        </button>
                                    </div>
                                )}
                                {data.contact.github && (
                                    <a
                                        href={data.contact.github.startsWith("http") ? data.contact.github : `https://github.com/${data.contact.github}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 hover:underline"
                                    >
                                        <span style={{ color: syntaxColors.keyword }}>export</span>
                                        <span style={{ color: syntaxColors.variable }}>GITHUB</span>
                                        <span className="text-zinc-500">=</span>
                                        <span style={{ color: syntaxColors.string }}>&quot;{data.contact.github}&quot;</span>
                                        <Github className="w-3 h-3 text-zinc-500" />
                                    </a>
                                )}
                                {data.contact.linkedin && (
                                    <a
                                        href={data.contact.linkedin.startsWith("http") ? data.contact.linkedin : `https://linkedin.com/in/${data.contact.linkedin}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 hover:underline"
                                    >
                                        <span style={{ color: syntaxColors.keyword }}>export</span>
                                        <span style={{ color: syntaxColors.variable }}>LINKEDIN</span>
                                        <span className="text-zinc-500">=</span>
                                        <span style={{ color: syntaxColors.string }}>&quot;{data.contact.linkedin}&quot;</span>
                                        <Linkedin className="w-3 h-3 text-zinc-500" />
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </section>

                {/* Skills as syntax-highlighted code */}
                {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                    <section className="mb-12">
                        <p className="text-xs mb-4" style={{ color: syntaxColors.comment }}># skills.config.ts</p>
                        <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50 text-sm">
                            <div className="mb-4">
                                <span style={{ color: syntaxColors.keyword }}>const</span>{" "}
                                <span style={{ color: syntaxColors.variable }}>skills</span>
                                <span className="text-zinc-500">: </span>
                                <span style={{ color: syntaxColors.type }}>SkillSet</span>
                                <span className="text-zinc-500"> = {"{"}</span>
                            </div>

                            {data.skills.languages.length > 0 && (
                                <div className="ml-4 mb-2">
                                    <span style={{ color: syntaxColors.variable }}>languages</span>
                                    <span className="text-zinc-500">: [</span>
                                    {data.skills.languages.map((lang, i) => (
                                        <span key={i}>
                                            <span style={{ color: syntaxColors.string }}>&quot;{lang}&quot;</span>
                                            {i < data.skills.languages.length - 1 && <span className="text-zinc-500">, </span>}
                                        </span>
                                    ))}
                                    <span className="text-zinc-500">],</span>
                                </div>
                            )}

                            {data.skills.tools.length > 0 && (
                                <div className="ml-4 mb-2">
                                    <span style={{ color: syntaxColors.variable }}>tools</span>
                                    <span className="text-zinc-500">: [</span>
                                    {data.skills.tools.map((tool, i) => (
                                        <span key={i}>
                                            <span style={{ color: syntaxColors.string }}>&quot;{tool}&quot;</span>
                                            {i < data.skills.tools.length - 1 && <span className="text-zinc-500">, </span>}
                                        </span>
                                    ))}
                                    <span className="text-zinc-500">],</span>
                                </div>
                            )}

                            <span className="text-zinc-500">{"}"}</span>
                        </div>
                    </section>
                )}

                {/* Experience as Git Log */}
                {isVisible('experience') && data.experience.length > 0 && (
                    <section className="mb-12">
                        <p className="text-xs mb-4" style={{ color: syntaxColors.comment }}># git log --oneline</p>
                        <div className="space-y-4">
                            {data.experience.map((exp, index) => {
                                const commit = formatAsCommit(exp, index);
                                return (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50"
                                    >
                                        <div className="flex items-start gap-3 mb-2">
                                            <span
                                                className="font-mono text-sm px-2 py-0.5 rounded"
                                                style={{ color: syntaxColors.number, backgroundColor: "rgba(255, 166, 87, 0.1)" }}
                                            >
                                                {commit.hash}
                                            </span>
                                            <div className="flex-1">
                                                <p className="text-sm" style={{ color: syntaxColors.function }}>
                                                    {commit.message}
                                                </p>
                                                <p className="text-xs mt-1" style={{ color: syntaxColors.comment }}>
                                                    {commit.date}
                                                </p>
                                            </div>
                                        </div>

                                        {commit.bullets.length > 0 && (
                                            <div className="mt-3 pl-4 border-l-2 border-zinc-800">
                                                {commit.bullets.map((bullet, i) => (
                                                    <p key={i} className="text-sm text-zinc-400 py-1">
                                                        <span className="text-emerald-500">+</span> {bullet}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Projects as README files */}
                {isVisible('projects') && data.projects.length > 0 && (
                    <section className="mb-12">
                        <p className="text-xs mb-4" style={{ color: syntaxColors.comment }}># ls -la projects/</p>
                        <div className="grid gap-4">
                            {data.projects.map((project, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50 group"
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-blue-400">📁</span>
                                        <span style={{ color: syntaxColors.function }} className="font-semibold">
                                            {project.name}/
                                        </span>
                                        {project.link && (
                                            <a
                                                href={project.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <ExternalLink className="w-4 h-4 text-zinc-500 hover:text-white" />
                                            </a>
                                        )}
                                    </div>
                                    <div className="pl-6">
                                        <p className="text-xs mb-1" style={{ color: syntaxColors.comment }}>
                                            // README.md
                                        </p>
                                        <p className="text-sm text-zinc-300">{project.description}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Footer */}
                <footer className="pt-8 border-t border-zinc-800">
                    <p className="text-xs text-center" style={{ color: syntaxColors.comment }}>
                        # Built with GetPortfolio
                        {slug && ` | getportfolio.io/p/${slug}`}
                    </p>
                </footer>
            </main>
        </div>
    );
}
