"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    Crown,
    Check,
    X,
    ArrowLeft,
    Loader2,
    Globe,
    Palette,
    Eye,
    BarChart3,
    Shield,
    Sparkles,
    FileText,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { PRICING } from "@/lib/theme";
import Link from "next/link";

export default function PricingPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { isProUser, isLoading } = useSubscription();
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    const handleUpgrade = async () => {
        if (!user) {
            router.push("/login?redirect=/pricing");
            return;
        }

        setIsProcessingPayment(true);

        try {
            const response = await fetch("/api/stripe/create-checkout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: user.id,
                    email: user.email,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create checkout session");
            }

            const { url } = await response.json();
            window.location.href = url;
        } catch (error) {
            console.error("Checkout error:", error);
            setIsProcessingPayment(false);
        }
    };

    const handleManageSubscription = async () => {
        setIsProcessingPayment(true);
        try {
            const response = await fetch("/api/stripe/create-portal", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: user?.id,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create portal session");
            }

            const { url } = await response.json();
            window.location.href = url;
        } catch (error) {
            console.error("Portal error:", error);
            setIsProcessingPayment(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white">
            {/* Background effects */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950" />
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
            </div>

            {/* Navigation */}
            <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
                            <FileText className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-semibold text-lg tracking-tight">OwnFolio</span>
                    </Link>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="text-zinc-400 hover:text-white"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-6 py-16">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-sm text-violet-400 mb-6">
                        <Crown className="w-4 h-4" />
                        <span>Upgrade to Pro</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        Unlock Your Full Potential
                    </h1>
                    <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
                        Transform your portfolio from a preview to a powerful online presence.
                        Stand out to recruiters and land your dream job.
                    </p>
                </div>

                {/* Current Status */}
                {isLoading ? (
                    <div className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-violet-400" />
                    </div>
                ) : isProUser ? (
                    <div className="max-w-lg mx-auto mb-12 p-6 rounded-2xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-blue-500/10 border border-violet-500/30 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                            <Crown className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">You&apos;re a Pro Member!</h2>
                        <p className="text-zinc-400 mb-6">
                            You have access to all premium features. Thank you for your support!
                        </p>
                        <Button
                            onClick={handleManageSubscription}
                            disabled={isProcessingPayment}
                            className="bg-violet-600 hover:bg-violet-500"
                        >
                            {isProcessingPayment ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Loading...
                                </>
                            ) : (
                                "Manage Subscription"
                            )}
                        </Button>
                    </div>
                ) : null}

                {/* Pricing Cards */}
                {!isProUser && (
                    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
                        {/* Free Plan */}
                        <div className="p-8 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all">
                            <div className="mb-6">
                                <h3 className="text-2xl font-bold mb-2">Free</h3>
                                <p className="text-zinc-400 text-sm">Perfect for testing and previewing</p>
                            </div>
                            <div className="mb-6">
                                <span className="text-4xl font-bold">$0</span>
                                <span className="text-zinc-500">/forever</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {PRICING.free.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm">
                                        <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                                        <span className="text-zinc-300">{feature}</span>
                                    </li>
                                ))}
                                {PRICING.free.limitations.map((limitation, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm">
                                        <X className="w-5 h-5 text-zinc-600 shrink-0 mt-0.5" />
                                        <span className="text-zinc-500">{limitation}</span>
                                    </li>
                                ))}
                            </ul>
                            <Button
                                variant="outline"
                                className="w-full border-zinc-700 hover:bg-zinc-800"
                                onClick={() => router.push("/")}
                            >
                                Current Plan
                            </Button>
                        </div>

                        {/* Pro Plan */}
                        <div className="p-8 rounded-2xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-blue-500/10 border-2 border-violet-500/50 relative overflow-hidden">
                            <div className="absolute top-4 right-4">
                                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-semibold flex items-center gap-1">
                                    <Crown className="w-3 h-3" />
                                    RECOMMENDED
                                </span>
                            </div>
                            <div className="mb-6">
                                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                                <p className="text-zinc-400 text-sm">For professionals ready to stand out</p>
                            </div>
                            <div className="mb-6">
                                <span className="text-4xl font-bold">${PRICING.pro.monthlyPrice}</span>
                                <span className="text-zinc-500">/month</span>
                                <p className="text-xs text-emerald-400 mt-1">Cancel anytime</p>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {PRICING.pro.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm">
                                        <Check className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                                        <span className="text-zinc-200">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            <Button
                                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white"
                                onClick={handleUpgrade}
                                disabled={isProcessingPayment}
                            >
                                {isProcessingPayment ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Crown className="w-4 h-4 mr-2" />
                                        Upgrade Now
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Features Grid */}
                <div className="p-8 rounded-2xl bg-zinc-900/50 border border-zinc-800 mb-16">
                    <h3 className="text-xl font-semibold mb-8 text-center">Everything in Pro</h3>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                                <Globe className="w-7 h-7 text-violet-400" />
                            </div>
                            <h4 className="font-semibold mb-2">Publish Your Portfolio</h4>
                            <p className="text-sm text-zinc-400">
                                Get a unique URL you can share with recruiters, on LinkedIn, and everywhere else.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                                <Palette className="w-7 h-7 text-blue-400" />
                            </div>
                            <h4 className="font-semibold mb-2">16 Premium Themes</h4>
                            <p className="text-sm text-zinc-400">
                                Choose from stunning designer themes including glassmorphism, neo-brutalism, and more.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center">
                                <Eye className="w-7 h-7 text-emerald-400" />
                            </div>
                            <h4 className="font-semibold mb-2">Visibility Controls</h4>
                            <p className="text-sm text-zinc-400">
                                Hide or show any section of your portfolio. Control what recruiters see.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                                <BarChart3 className="w-7 h-7 text-amber-400" />
                            </div>
                            <h4 className="font-semibold mb-2">Analytics Dashboard</h4>
                            <p className="text-sm text-zinc-400">
                                Track views and understand how people interact with your portfolio.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center">
                                <Sparkles className="w-7 h-7 text-pink-400" />
                            </div>
                            <h4 className="font-semibold mb-2">Remove Branding</h4>
                            <p className="text-sm text-zinc-400">
                                Your portfolio, your brand. No OwnFolio watermark on your published site.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-sky-500/20 flex items-center justify-center">
                                <Shield className="w-7 h-7 text-cyan-400" />
                            </div>
                            <h4 className="font-semibold mb-2">Priority Support</h4>
                            <p className="text-sm text-zinc-400">
                                Get help fast with priority email support from our team.
                            </p>
                        </div>
                    </div>
                </div>

                {/* FAQ */}
                <div className="max-w-2xl mx-auto">
                    <h3 className="text-xl font-semibold mb-6 text-center">Frequently Asked Questions</h3>
                    <div className="space-y-4">
                        <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
                            <h4 className="font-medium mb-2">Can I cancel anytime?</h4>
                            <p className="text-sm text-zinc-400">
                                Yes! You can cancel your subscription at any time. Your access will continue until the end of your billing period.
                            </p>
                        </div>
                        <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
                            <h4 className="font-medium mb-2">What happens to my portfolio if I cancel?</h4>
                            <p className="text-sm text-zinc-400">
                                Your portfolio will be unpublished but your data is saved. You can still preview it and upgrade again anytime.
                            </p>
                        </div>
                        <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
                            <h4 className="font-medium mb-2">Is my payment secure?</h4>
                            <p className="text-sm text-zinc-400">
                                Absolutely. All payments are processed securely through Stripe. We never store your card details.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
