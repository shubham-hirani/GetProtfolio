"use client";

import { PortfolioData } from "@/lib/supabase";
import { useScroll, motion } from "framer-motion";
import { useRef } from "react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function TheStory({ data }: ThemeProps) {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: containerRef });

    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    return (
        <div ref={containerRef} className="min-h-screen bg-zinc-50 text-zinc-800">
            <motion.div
                className="fixed left-0 top-0 bottom-0 w-1 bg-red-500 origin-top"
                style={{ scaleY: scrollYProgress }}
            />

            <div className="max-w-xl mx-auto py-24 px-6 border-l border-zinc-200 ml-8 md:ml-auto">
                {/* Intro */}
                <div className="mb-32">
                    <h1 className="text-4xl font-serif font-bold mb-6 text-zinc-900 leading-tight">
                        It started with {data.full_name},<br />
                        <span className="text-zinc-400 font-normal">a {data.headline}.</span>
                    </h1>
                    <p className="text-xl leading-relaxed text-zinc-600 font-serif">
                        {data.bio}
                    </p>
                </div>

                {/* Career Timeline */}
                {isVisible('experience') && data.experience.length > 0 && (
                    <div className="space-y-48">
                        {data.experience.map((exp, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ margin: "-20%" }}
                                transition={{ duration: 0.8 }}
                            >
                                <span className="inline-block px-3 py-1 mb-4 bg-zinc-100 rounded-full text-xs font-bold tracking-wide text-zinc-500">
                                    {exp.duration}
                                </span>
                                <h2 className="text-3xl font-bold mb-2">{exp.role}</h2>
                                <h3 className="text-xl text-zinc-500 mb-6 italic">at {exp.company}</h3>
                                <div className="prose prose-zinc">
                                    {exp.bullets.map((b, j) => (
                                        <p key={j} className="text-lg leading-relaxed">{b}</p>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Projects */}
                {isVisible('projects') && data.projects.length > 0 && (
                    <div className="mt-48">
                        <h2 className="text-2xl font-bold mb-12 border-b border-zinc-200 pb-4">Selected Works</h2>
                        <div className="space-y-24">
                            {data.projects.map((proj, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                >
                                    <h3 className="text-4xl font-black text-zinc-200 mb-2">{proj.name}</h3>
                                    <p className="text-lg">{proj.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
