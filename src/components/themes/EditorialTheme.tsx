"use client";

import { PortfolioData } from "@/lib/supabase";
import { motion, useScroll, useTransform } from "framer-motion";
import { Mail, Linkedin, Github, ArrowUpRight, Copy, Check } from "lucide-react";
import { useState, useRef } from "react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

// Fluid typography using clamp - Editorial scale
const fluidType = {
    caption: "clamp(0.625rem, 0.5rem + 0.5vw, 0.75rem)",
    body: "clamp(1rem, 0.9rem + 0.4vw, 1.125rem)",
    h4: "clamp(1.125rem, 1rem + 0.5vw, 1.5rem)",
    h3: "clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem)",
    h2: "clamp(2.5rem, 2rem + 2.5vw, 5rem)",
    h1: "clamp(3.5rem, 3rem + 3vw, 8rem)",
    display: "clamp(5rem, 4rem + 5vw, 12rem)",
};

export default function EditorialTheme({ data, slug }: ThemeProps) {
    const [copiedEmail, setCopiedEmail] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: containerRef });

    // Parallax effects
    const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, -50]);
    const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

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

    // Split name for dramatic effect
    const nameParts = data.full_name.split(" ");

    return (
        <div ref={containerRef} className="min-h-screen bg-stone-50 text-stone-900 overflow-hidden">
            {/* Reading Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-0.5 bg-stone-900 origin-left z-50"
                style={{ scaleX: scrollYProgress }}
            />

            {/* Hero Section - Full viewport with dramatic typography */}
            <section className="min-h-screen relative flex items-end pb-24 px-8 md:px-16 lg:px-24">
                {/* Large decorative letter */}
                <motion.div
                    style={{ y: y1, opacity }}
                    className="absolute top-1/4 right-8 md:right-16 lg:right-24 select-none pointer-events-none"
                >
                    <span
                        className="font-serif text-stone-200"
                        style={{ fontSize: "clamp(15rem, 20vw, 40rem)", lineHeight: 0.8 }}
                    >
                        {data.full_name.charAt(0)}
                    </span>
                </motion.div>

                {/* Main content */}
                <div className="relative z-10 max-w-4xl">
                    {/* Name - Split dramatically */}
                    <h1 className="font-serif font-normal tracking-tight leading-[0.85]">
                        {nameParts.map((part, i) => (
                            <motion.span
                                key={i}
                                initial={{ opacity: 0, y: 50 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.15, duration: 0.8 }}
                                className="block"
                                style={{ fontSize: fluidType.display }}
                            >
                                {part}
                            </motion.span>
                        ))}
                    </h1>

                    {/* Headline - Overlapping */}
                    <motion.p
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="font-serif italic text-stone-500 -mt-4 md:-mt-8 ml-4 md:ml-12"
                        style={{ fontSize: fluidType.h3 }}
                    >
                        {data.headline}
                    </motion.p>
                </div>

                {/* Scroll indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="absolute bottom-12 left-1/2 -translate-x-1/2"
                >
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-6 h-10 rounded-full border-2 border-stone-400 flex items-start justify-center p-1"
                    >
                        <div className="w-1.5 h-3 rounded-full bg-stone-400" />
                    </motion.div>
                </motion.div>
            </section>

            {/* Bio Section - Asymmetric layout */}
            {data.bio && (
                <section className="py-32 px-8 md:px-16 lg:px-24">
                    <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8">
                        <div className="col-span-12 md:col-span-3">
                            <p
                                className="font-mono uppercase tracking-[0.3em] text-stone-400"
                                style={{ fontSize: fluidType.caption }}
                            >
                                About
                            </p>
                        </div>
                        <div className="col-span-12 md:col-span-7 md:col-start-5">
                            <motion.p
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                                className="font-serif leading-relaxed text-stone-700"
                                style={{ fontSize: fluidType.h4 }}
                            >
                                {data.bio}
                            </motion.p>

                            {/* Contact Links */}
                            {isVisible('contact') && (
                                <div className="flex flex-wrap gap-6 mt-12">
                                    {data.contact.email && (
                                        <button
                                            onClick={copyEmail}
                                            className="group flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors"
                                        >
                                            <Mail className="w-4 h-4" />
                                            <span className="text-sm font-mono">{data.contact.email}</span>
                                            {copiedEmail ? (
                                                <Check className="w-3 h-3 text-emerald-600" />
                                            ) : (
                                                <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            )}
                                        </button>
                                    )}
                                    {data.contact.linkedin && (
                                        <a
                                            href={data.contact.linkedin.startsWith("http") ? data.contact.linkedin : `https://linkedin.com/in/${data.contact.linkedin}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors"
                                        >
                                            <Linkedin className="w-4 h-4" />
                                            <span className="text-sm font-mono">LinkedIn</span>
                                        </a>
                                    )}
                                    {data.contact.github && (
                                        <a
                                            href={data.contact.github.startsWith("http") ? data.contact.github : `https://github.com/${data.contact.github}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors"
                                        >
                                            <Github className="w-4 h-4" />
                                            <span className="text-sm font-mono">GitHub</span>
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Experience Section */}
            {isVisible('experience') && data.experience.length > 0 && (
                <section className="py-32 px-8 md:px-16 lg:px-24 bg-stone-100">
                    <div className="max-w-7xl mx-auto">
                        <div className="grid grid-cols-12 gap-8 mb-16">
                            <div className="col-span-12 md:col-span-6">
                                <motion.h2
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className="font-serif"
                                    style={{ fontSize: fluidType.h2 }}
                                >
                                    Experience
                                </motion.h2>
                            </div>
                        </div>

                        <div className="space-y-24">
                            {data.experience.map((exp, index) => (
                                <motion.article
                                    key={index}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="grid grid-cols-12 gap-8"
                                >
                                    <div className="col-span-12 md:col-span-3">
                                        <p className="font-mono text-sm text-stone-400 tracking-wide">
                                            {exp.duration}
                                        </p>
                                    </div>
                                    <div className="col-span-12 md:col-span-7 md:col-start-5">
                                        <h3
                                            className="font-serif mb-2"
                                            style={{ fontSize: fluidType.h3 }}
                                        >
                                            {exp.role}
                                        </h3>
                                        <p className="text-stone-500 mb-6" style={{ fontSize: fluidType.body }}>
                                            {exp.company}
                                        </p>
                                        {exp.bullets.length > 0 && (
                                            <ul className="space-y-3">
                                                {exp.bullets.map((bullet, i) => (
                                                    <li
                                                        key={i}
                                                        className="text-stone-600 pl-6 border-l-2 border-stone-300"
                                                        style={{ fontSize: fluidType.body }}
                                                    >
                                                        {bullet}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Skills Section */}
            {isVisible('skills') && (data.skills.languages.length > 0 || data.skills.tools.length > 0) && (
                <section className="py-32 px-8 md:px-16 lg:px-24">
                    <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8">
                        <div className="col-span-12 md:col-span-3">
                            <p
                                className="font-mono uppercase tracking-[0.3em] text-stone-400 sticky top-24"
                                style={{ fontSize: fluidType.caption }}
                            >
                                Expertise
                            </p>
                        </div>
                        <div className="col-span-12 md:col-span-7 md:col-start-5">
                            {data.skills.languages.length > 0 && (
                                <div className="mb-12">
                                    <h4 className="font-mono text-sm text-stone-400 mb-4">Languages</h4>
                                    <p className="font-serif text-stone-700" style={{ fontSize: fluidType.h4 }}>
                                        {data.skills.languages.join(" · ")}
                                    </p>
                                </div>
                            )}
                            {data.skills.tools.length > 0 && (
                                <div>
                                    <h4 className="font-mono text-sm text-stone-400 mb-4">Tools & Frameworks</h4>
                                    <p className="font-serif text-stone-700" style={{ fontSize: fluidType.h4 }}>
                                        {data.skills.tools.join(" · ")}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Projects Section */}
            {isVisible('projects') && data.projects.length > 0 && (
                <section className="py-32 px-8 md:px-16 lg:px-24 bg-stone-900 text-stone-100">
                    <div className="max-w-7xl mx-auto">
                        <motion.h2
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="font-serif mb-24"
                            style={{ fontSize: fluidType.h2 }}
                        >
                            Selected Work
                        </motion.h2>

                        <div className="space-y-16">
                            {data.projects.map((project, index) => (
                                <motion.article
                                    key={index}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="group grid grid-cols-12 gap-8 py-8 border-b border-stone-800"
                                >
                                    <div className="col-span-12 md:col-span-1 flex items-start">
                                        <span className="font-mono text-sm text-stone-500">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </div>
                                    <div className="col-span-12 md:col-span-8 md:col-start-3">
                                        <h3
                                            className="font-serif group-hover:text-amber-400 transition-colors"
                                            style={{ fontSize: fluidType.h3 }}
                                        >
                                            {project.name}
                                        </h3>
                                        <p
                                            className="text-stone-400 mt-4"
                                            style={{ fontSize: fluidType.body }}
                                        >
                                            {project.description}
                                        </p>
                                    </div>
                                    <div className="col-span-12 md:col-span-2 md:col-start-11 flex items-start justify-end">
                                        {project.link && (
                                            <a
                                                href={project.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 text-stone-400 hover:text-white transition-colors"
                                            >
                                                <span className="text-sm font-mono">View</span>
                                                <ArrowUpRight className="w-4 h-4" />
                                            </a>
                                        )}
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Footer */}
            <footer className="py-16 px-8 md:px-16 lg:px-24 bg-stone-900 text-stone-400 border-t border-stone-800">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <p className="text-sm font-mono">
                        © {new Date().getFullYear()} {data.full_name}
                    </p>
                    <p className="text-sm font-mono">
                        Built with{" "}
                        <a href="/" className="text-stone-200 hover:text-white transition-colors">
                            GetPortfolio
                        </a>
                    </p>
                </div>
            </footer>
        </div>
    );
}
