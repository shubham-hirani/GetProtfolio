"use client";

import { PortfolioData } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function CardStack({ data }: ThemeProps) {
    const [index, setIndex] = useState(0);

    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    const cards = [
        { type: "intro", content: data },
        ...(isVisible('experience') ? data.experience.map(e => ({ type: "experience", content: e })) : []),
        ...(isVisible('projects') ? data.projects.map(p => ({ type: "project", content: p })) : []),
        ...(isVisible('skills') ? [{ type: "skills", content: data.skills }] : [])
    ];

    const next = () => setIndex((i) => (i + 1) % cards.length);
    const prev = () => setIndex((i) => (i - 1 + cards.length) % cards.length);

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 overflow-hidden">
            <div className="w-full max-w-md h-[600px] relative">
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={index}
                        initial={{ x: 300, opacity: 0, rotate: 10 }}
                        animate={{ x: 0, opacity: 1, rotate: 0 }}
                        exit={{ x: -300, opacity: 0, rotate: -10 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="absolute inset-0 bg-white rounded-3xl shadow-2xl p-8 flex flex-col justify-center border border-gray-100"
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        onDragEnd={(e, { offset, velocity }) => {
                            if (offset.x > 100) prev();
                            if (offset.x < -100) next();
                        }}
                    >
                        {/* Render content based on card type */}
                        {cards[index].type === "intro" && (
                            <div className="text-center">
                                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center text-3xl">🙂</div>
                                <h1 className="text-3xl font-bold mb-2">{(cards[index].content as any).full_name}</h1>
                                <p className="text-gray-500 mb-6">{(cards[index].content as any).headline}</p>
                                <p className="text-gray-600">{(cards[index].content as any).bio}</p>
                                <p className="mt-8 text-xs text-gray-400 uppercase tracking-widest">Swipe for more →</p>
                            </div>
                        )}

                        {cards[index].type === "experience" && (
                            <div>
                                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded mb-4 inline-block">EXPERIENCE</span>
                                <h2 className="text-2xl font-bold mb-1">{(cards[index].content as any).role}</h2>
                                <p className="text-gray-500 mb-6">{(cards[index].content as any).company}</p>
                                <ul className="list-disc pl-5 space-y-2 text-gray-600 text-sm">
                                    {(cards[index].content as any).bullets.slice(0, 4).map((b: string, i: number) => (
                                        <li key={i}>{b}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {cards[index].type === "project" && (
                            <div>
                                <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded mb-4 inline-block">PROJECT</span>
                                <h2 className="text-2xl font-bold mb-4">{(cards[index].content as any).name}</h2>
                                <p className="text-gray-600 text-lg leading-relaxed">{(cards[index].content as any).description}</p>
                            </div>
                        )}

                        {cards[index].type === "skills" && (
                            <div>
                                <h2 className="text-2xl font-bold mb-8">Skill Stack</h2>
                                <div className="flex flex-wrap gap-2">
                                    {[...(cards[index].content as any).languages, ...(cards[index].content as any).tools].map((s: string) => (
                                        <span key={s} className="px-3 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="absolute bottom-6 left-0 right-0 text-center text-xs text-gray-300 font-mono">
                            CARD {index + 1} / {cards.length}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="fixed bottom-8 flex gap-4">
                <button onClick={prev} className="p-4 bg-white rounded-full shadow-lg hover:bg-gray-50"><ArrowLeft /></button>
                <button onClick={next} className="p-4 bg-white rounded-full shadow-lg hover:bg-gray-50"><ArrowRight /></button>
            </div>
        </div>
    );
}
