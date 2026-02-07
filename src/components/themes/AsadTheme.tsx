"use client";

import { PortfolioData } from "@/lib/supabase";
import {
    Mail,
    Linkedin,
    Github,
    ExternalLink,
    ArrowUpRight,
    Briefcase,
    Code2,
    Folder,
    ChevronDown,
    Monitor,
    Smartphone,
    Cpu,
    Palette,
} from "lucide-react";
import { useState } from "react";

interface ThemeProps {
    data: PortfolioData;
    slug?: string;
}

export default function AsadTheme({ data, slug }: ThemeProps) {
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    // Check section visibility (default to true if not set)
    const isVisible = (section: 'experience' | 'skills' | 'projects' | 'contact'): boolean => {
        return data.visibility?.[section] ?? true;
    };

    const services = [
        {
            icon: Monitor,
            title: "Full Stack Development",
            description:
                "Building modern Web Apps using Next.js, TailwindCSS, Supabase, and Node.js.",
        },
        {
            icon: Palette,
            title: "UI/UX Design",
            description:
                "Creating intuitive interfaces that are fast, secure, and easy to manage.",
        },
        {
            icon: Smartphone,
            title: "Single Page Applications",
            description:
                "Fast, dynamic SPAs providing seamless user experiences without reloading pages.",
        },
        {
            icon: Cpu,
            title: "AI Integration",
            description:
                "Integrating AI into web Apps to enhance user experience and improve performance.",
        },
    ];

    const faqs = [
        {
            question: "What types of projects do you take on?",
            answer:
                "Product strategy, MVP builds, marketing sites, dashboards, and AI-assisted experiences. I work end-to-end, from discovery to production readiness.",
        },
        {
            question: "Which technologies do you prefer?",
            answer:
                "TypeScript, Next.js, React, Tailwind, and Node form the core stack. I pair them with tools like Sanity, Supabase, or custom APIs depending on the brief.",
        },
        {
            question: "How quickly can we get started?",
            answer:
                "Most collaborations kick off within one to two weeks. I keep onboarding lightweight so we can align on goals, success metrics, and delivery milestones fast.",
        },
        {
            question: "What does your engagement model look like?",
            answer:
                "I offer project-based and fractional partnerships. Pricing depends on complexity, timelines, and ongoing support. Every quote includes roadmap and QA.",
        },
        {
            question: "Do you stay involved post-launch?",
            answer:
                "Yes. From observability to iterative UX and performance tuning, I stay available to make sure the product keeps evolving after go-live.",
        },
    ];

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans antialiased">
            {/* Google Fonts */}
            <style jsx global>{`
                @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap");

                .asad-theme {
                    font-family: "Inter", system-ui, sans-serif;
                }

                @keyframes fade-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .animate-fade-up {
                    animation: fade-up 0.6s ease-out forwards;
                }

                @keyframes marquee {
                    0% {
                        transform: translateX(0);
                    }
                    100% {
                        transform: translateX(-50%);
                    }
                }

                .animate-marquee {
                    animation: marquee 30s linear infinite;
                }
            `}</style>

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-md">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-widest hover:ring-2 hover:ring-[#3b82f6] px-4 rounded-lg duration-200">
                            {data.full_name.split(" ")[0].toUpperCase()}
                        </span>
                        {data.contact.email && (
                            <a
                                href={`mailto:${data.contact.email}`}
                                className="px-4 sm:px-6 py-2 bg-[#3b82f6] text-white rounded-md hover:bg-transparent hover:ring-2 hover:ring-[#3b82f6] duration-200 text-sm sm:text-base"
                            >
                                Let&apos;s Connect
                            </a>
                        )}
                    </div>
                </div>
            </header>

            <main className="asad-theme max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                {/* Hero Section */}
                <section className="relative flex min-h-[min(100vh,760px)] w-full items-center justify-center overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
                    <div className="relative flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-8">
                        <p
                            className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60 sm:text-sm animate-fade-up"
                            style={{ animationDelay: "0ms" }}
                        >
                            Hello, I&apos;m {data.full_name}
                        </p>
                        <h1
                            className="text-3xl font-semibold leading-tight text-white sm:text-4xl md:text-5xl animate-fade-up"
                            style={{ animationDelay: "120ms" }}
                        >
                            {data.headline ||
                                "Building scalable products that feel effortless to use."}
                        </h1>
                        {data.bio && (
                            <p
                                className="text-base text-white/70 sm:text-lg md:text-xl animate-fade-up"
                                style={{ animationDelay: "220ms" }}
                            >
                                {data.bio.slice(0, 150)}
                                {data.bio.length > 150 ? "..." : ""}
                            </p>
                        )}
                        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
                            {data.contact.linkedin && (
                                <a
                                    href={
                                        data.contact.linkedin.startsWith("http")
                                            ? data.contact.linkedin
                                            : `https://linkedin.com/in/${data.contact.linkedin}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="animate-fade-up inline-flex w-full max-w-xs items-center justify-center rounded-full border border-transparent bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/30 transition-all duration-300 hover:bg-transparent hover:text-white hover:ring-2 hover:ring-[#3b82f6] sm:w-auto sm:text-base"
                                    style={{ animationDelay: "420ms" }}
                                >
                                    Connect ↗
                                </a>
                            )}
                            <a
                                href="#projects"
                                className="animate-fade-up inline-flex w-full max-w-xs items-center justify-center rounded-full border border-white/40 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-[#0a0a0a] sm:w-auto sm:text-base"
                                style={{ animationDelay: "520ms" }}
                            >
                                Explore My Work →
                            </a>
                        </div>
                    </div>
                </section>

                {/* About Section */}
                {data.bio && (
                    <section className="py-12 lg:py-20">
                        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-center">
                            {/* Profile Image */}
                            <div className="relative w-48 h-48 lg:w-64 lg:h-64 flex-shrink-0">
                                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] p-1">
                                    <div className="w-full h-full rounded-full bg-[#0a0a0a] flex items-center justify-center">
                                        <span className="text-6xl lg:text-8xl font-bold text-[#3b82f6]">
                                            {data.full_name.charAt(0)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* About Text */}
                            <div className="text-center lg:text-left space-y-4">
                                <p className="text-xl font-semibold text-[#3b82f6]">
                                    WHO AM I?
                                </p>
                                <p className="text-sm lg:text-lg text-white/80 leading-relaxed">
                                    {data.bio}
                                </p>

                                {/* Stats */}
                                <div className="flex flex-wrap gap-6 pt-4 justify-center lg:justify-start">
                                    {data.experience.length > 0 && (
                                        <div className="text-center">
                                            <h4 className="text-2xl font-bold text-white">
                                                {data.experience.length}+
                                            </h4>
                                            <p className="text-sm text-white/60">
                                                Years Experience
                                            </p>
                                        </div>
                                    )}
                                    {data.projects.length > 0 && (
                                        <div className="text-center">
                                            <h4 className="text-2xl font-bold text-white">
                                                {data.projects.length}+
                                            </h4>
                                            <p className="text-sm text-white/60">
                                                Projects
                                            </p>
                                        </div>
                                    )}
                                    <div className="text-center">
                                        <h4 className="text-2xl font-bold text-white">
                                            100%
                                        </h4>
                                        <p className="text-sm text-white/60">
                                            On Time
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Projects Section */}
                {isVisible('projects') && data.projects.length > 0 && (
                    <section id="projects" className="py-12 lg:py-20">
                        <h2 className="text-center font-bold text-3xl lg:text-4xl text-white pb-10">
                            LATEST PROJECTS
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            {data.projects.map((project, index) => (
                                <div
                                    key={index}
                                    className="group relative bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-[#3b82f6]/50 transition-all duration-300"
                                >
                                    {/* Project Header */}
                                    <div className="flex items-start justify-between gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex items-center justify-center">
                                            <Folder className="w-6 h-6 text-white" />
                                        </div>
                                        {project.link && (
                                            <a
                                                href={project.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-[#3b82f6] flex items-center justify-center transition-all duration-300"
                                            >
                                                <ArrowUpRight className="w-5 h-5" />
                                            </a>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-semibold mb-2 group-hover:text-[#3b82f6] transition-colors">
                                        {project.name}
                                    </h3>
                                    <p className="text-white/60 leading-relaxed mb-4">
                                        {project.description}
                                    </p>

                                    {project.link && (
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm bg-[#3b82f6] px-4 py-2 rounded-full hover:bg-[#3b82f6]/80 transition-colors"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            Live Preview
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Experience Section */}
                {isVisible('experience') && data.experience.length > 0 && (
                    <section className="py-12 lg:py-20">
                        <div className="flex items-center gap-3 mb-8">
                            <Briefcase className="w-5 h-5 text-[#3b82f6]" />
                            <h2 className="text-3xl lg:text-4xl font-bold">
                                Experience
                            </h2>
                        </div>

                        <div className="space-y-0">
                            {data.experience.map((exp, index) => (
                                <div
                                    key={index}
                                    className="group relative border-l-2 border-white/20 pl-8 pb-12 last:pb-0 hover:border-[#3b82f6] transition-colors"
                                >
                                    {/* Timeline Dot */}
                                    <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-white/20 group-hover:bg-[#3b82f6] transition-colors" />

                                    <div className="space-y-2">
                                        <span className="text-sm font-medium text-[#3b82f6] bg-[#3b82f6]/10 px-3 py-1 rounded-full inline-block">
                                            {exp.duration}
                                        </span>
                                        <h3 className="text-xl md:text-2xl font-semibold pt-2">
                                            {exp.role}
                                        </h3>
                                        <p className="text-white/60 font-medium">
                                            {exp.company}
                                        </p>

                                        {exp.bullets.length > 0 && (
                                            <ul className="space-y-2 pt-4">
                                                {exp.bullets.map(
                                                    (bullet, idx) => (
                                                        <li
                                                            key={idx}
                                                            className="text-white/60 text-sm leading-relaxed flex gap-3"
                                                        >
                                                            <span className="text-[#3b82f6] mt-1">
                                                                •
                                                            </span>
                                                            {bullet}
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Skills Section */}
                {isVisible('skills') && (data.skills.languages.length > 0 ||
                    data.skills.tools.length > 0) && (
                        <section className="py-12 lg:py-20">
                            <h2 className="text-center text-3xl font-bold text-[#3b82f6] mb-10">
                                I WORK WITH
                            </h2>

                            {/* Marquee Effect */}
                            <div className="relative overflow-hidden py-8">
                                <div className="flex animate-marquee whitespace-nowrap">
                                    {[
                                        ...data.skills.languages,
                                        ...data.skills.tools,
                                        ...data.skills.languages,
                                        ...data.skills.tools,
                                    ].map((skill, index) => (
                                        <div
                                            key={index}
                                            className="flex flex-col items-center justify-center mx-6 hover:scale-110 transition-transform duration-300"
                                        >
                                            <div className="w-16 h-16 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 hover:border-[#3b82f6] transition-colors">
                                                <Code2 className="w-8 h-8 text-[#3b82f6]" />
                                            </div>
                                            <p className="mt-2 text-sm font-medium text-white/80">
                                                {skill}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}

                {/* Services Section */}
                <section className="py-12 lg:py-20">
                    <h2 className="text-2xl lg:text-3xl font-semibold text-center text-white mb-8">
                        EXPLORE MY SERVICES
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {services.map((service, index) => (
                            <div
                                key={index}
                                className="rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 hover:border-[#3b82f6]/50 transition-all duration-300"
                            >
                                <service.icon className="w-12 h-12 text-[#3b82f6] mb-4 hover:scale-110 transition-transform duration-300" />
                                <h3 className="text-lg font-bold mb-2">
                                    {service.title}
                                </h3>
                                <p className="text-sm text-white/60">
                                    {service.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-12 lg:py-20">
                    <div className="grid gap-8 md:grid-cols-[1fr,1fr] md:items-start">
                        <div className="flex flex-col gap-4">
                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-white/70">
                                FAQs
                            </span>
                            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">
                                Answers to the questions clients ask the most.
                            </h2>
                            <p className="text-sm leading-relaxed text-white/60 sm:text-base">
                                Transparent communication is part of the work.
                                Feel free to reach out if you don&apos;t find
                                what you&apos;re looking for.
                            </p>
                            {data.contact.email && (
                                <a
                                    href={`mailto:${data.contact.email}`}
                                    className="mt-5 inline-flex items-center justify-center rounded-full bg-[#3b82f6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3b82f6]/80 w-fit"
                                >
                                    Ask a question →
                                </a>
                            )}
                        </div>

                        <div className="w-full rounded-2xl border border-white/10 bg-white/5 p-4">
                            {faqs.map((faq, index) => (
                                <div
                                    key={index}
                                    className="border-b border-white/10 last:border-0"
                                >
                                    <button
                                        onClick={() =>
                                            setOpenFaq(
                                                openFaq === index ? null : index
                                            )
                                        }
                                        className="w-full flex items-center justify-between py-4 text-left text-sm font-semibold hover:text-[#3b82f6] transition-colors"
                                    >
                                        {faq.question}
                                        <ChevronDown
                                            className={`w-4 h-4 transition-transform duration-200 ${openFaq === index ? "rotate-180" : ""}`}
                                        />
                                    </button>
                                    {openFaq === index && (
                                        <div className="pb-4 text-sm text-white/60">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Footer */}
                <section className="py-16 lg:py-24">
                    <div className="text-center space-y-6">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
                            Have a Project in Mind?
                            <br />
                            <span className="text-[#3b82f6]">
                                Let&apos;s Build Something Amazing...
                            </span>
                        </h2>
                        <p className="text-lg text-white/60 max-w-2xl mx-auto">
                            From concept to completion, I&apos;m here to help
                            you create exceptional digital experiences that
                            leave a lasting impression.
                        </p>
                        {data.contact.email && (
                            <a
                                href={`mailto:${data.contact.email}`}
                                className="inline-block px-8 py-4 bg-[#3b82f6] font-semibold text-white rounded-md hover:bg-transparent hover:ring-2 hover:ring-[#3b82f6] duration-200"
                            >
                                Start a Conversation
                            </a>
                        )}
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-white/10 py-8">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-white/60">
                            Built with{" "}
                            <span className="text-red-500">♥</span> using{" "}
                            <a
                                href="/"
                                className="text-[#3b82f6] hover:underline"
                            >
                                GetPortfolio
                            </a>
                        </p>

                        {/* Social Links */}
                        <div className="flex gap-4">
                            {data.contact.linkedin && (
                                <a
                                    href={
                                        data.contact.linkedin.startsWith("http")
                                            ? data.contact.linkedin
                                            : `https://linkedin.com/in/${data.contact.linkedin}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#0A66C2] flex items-center justify-center transition-all duration-300"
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
                                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-white hover:text-[#0a0a0a] flex items-center justify-center transition-all duration-300"
                                    aria-label="GitHub"
                                >
                                    <Github className="w-5 h-5" />
                                </a>
                            )}
                            {data.contact.email && (
                                <a
                                    href={`mailto:${data.contact.email}`}
                                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#3b82f6] flex items-center justify-center transition-all duration-300"
                                    aria-label="Email"
                                >
                                    <Mail className="w-5 h-5" />
                                </a>
                            )}
                        </div>

                        {slug && (
                            <p className="text-sm text-white/60">
                                getportfolio.io/p/{slug}
                            </p>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}
