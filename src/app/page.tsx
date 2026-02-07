"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Upload,
  FileText,
  Sparkles,
  Zap,
  Globe,
  ArrowRight,
  CheckCircle2,
  Github,
  Twitter,
  Star,
  Loader2,
  AlertCircle,
  Mail,
  Chrome,
  Crown,
  Check,
  X,
  Shield,
  Palette,
  Eye,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { createSupabaseClient } from "@/lib/supabase";
import { PRICING } from "@/lib/theme";

type UploadState = "idle" | "uploading" | "parsing" | "success" | "error";

export default function LandingPage() {
  const supabase = createSupabaseClient();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [hasExistingPortfolio, setHasExistingPortfolio] = useState(false);
  const [existingSlug, setExistingSlug] = useState<string | null>(null);
  const [isCheckingExisting, setIsCheckingExisting] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const router = useRouter();
  const { user, signIn, signInWithGoogle, signInWithGithub } = useAuth();

  // Check if user has existing portfolio when they log in
  useEffect(() => {
    const checkExistingPortfolio = async () => {
      if (user) {
        setIsCheckingExisting(true);
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            const response = await fetch("/api/profile?my=true", {
              headers: {
                Authorization: `Bearer ${session.access_token}`,
              },
            });
            if (response.ok) {
              const { profiles } = await response.json();
              if (profiles && profiles.length > 0) {
                setHasExistingPortfolio(true);
                setExistingSlug(profiles[0].slug);
              } else {
                setHasExistingPortfolio(false);
                setExistingSlug(null);
              }
            }
          }
        } catch (error) {
          console.error("Error checking existing portfolio:", error);
        } finally {
          setIsCheckingExisting(false);
        }
      } else {
        setHasExistingPortfolio(false);
        setExistingSlug(null);
      }
    };

    checkExistingPortfolio();
  }, [user]);

  // If user just logged in and has a pending file, handle it
  useEffect(() => {
    if (user && file && uploadState === "idle" && !isCheckingExisting) {
      // User just logged in with a file ready - check for existing portfolio
      if (hasExistingPortfolio) {
        setShowReplaceModal(true);
      } else {
        // No existing portfolio, proceed with generation
        processResume();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isCheckingExisting]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile);
      setUploadState("idle");
      setErrorMessage("");
    } else {
      setErrorMessage("Please upload a PDF file");
    }
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile?.type === "application/pdf") {
        setFile(selectedFile);
        setUploadState("idle");
        setErrorMessage("");
      } else if (selectedFile) {
        setErrorMessage("Please upload a PDF file");
      }
    },
    []
  );

  // Handle the "Generate Portfolio" button click
  const handleUpload = async () => {
    if (!file) return;

    // Check if user is logged in
    if (!user) {
      // Show login modal
      setShowLoginModal(true);
      return;
    }

    // User is logged in - check if they have existing portfolio
    if (hasExistingPortfolio) {
      setShowReplaceModal(true);
      return;
    }

    // No existing portfolio, proceed with generation
    await processResume();
  };

  // Process the resume (called after auth and confirmation)
  const processResume = async () => {
    if (!file) return;

    setShowLoginModal(false);
    setShowReplaceModal(false);
    setErrorMessage("");

    // State 1: Uploading
    setUploadState("uploading");
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 40) {
          clearInterval(progressInterval);
          return 40;
        }
        return prev + 8;
      });
    }, 100);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (user?.id) {
        formData.append("userId", user.id);
      }
      // Pass existing slug if replacing
      if (hasExistingPortfolio && existingSlug) {
        formData.append("existingSlug", existingSlug);
        formData.append("replaceExisting", "true");
      }

      // Simulate upload completion
      await new Promise((resolve) => setTimeout(resolve, 500));
      clearInterval(progressInterval);
      setUploadProgress(50);

      // State 2: Parsing
      setUploadState("parsing");

      // Continue progress during parsing
      const parseInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(parseInterval);
            return 90;
          }
          return prev + 5;
        });
      }, 200);

      const response = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });

      clearInterval(parseInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to process resume");
      }

      const data = await response.json();

      // State 3: Success
      setUploadState("success");
      setUploadProgress(100);

      // Store the portfolio data in sessionStorage for the dashboard
      if (data.data) {
        sessionStorage.setItem("portfolioData", JSON.stringify(data.data));
        sessionStorage.setItem("portfolioSlug", data.slug);
        sessionStorage.setItem("portfolioId", data.id || "");
      }

      // Redirect to dashboard
      setTimeout(() => {
        router.push(`/dashboard?slug=${data.slug}`);
      }, 800);
    } catch (error) {
      console.error("Upload error:", error);
      setUploadState("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to process resume"
      );
      setUploadProgress(0);
    }
  };

  // Handle login with email/password
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");

    try {
      const { error } = await signIn(loginEmail, loginPassword);
      if (error) {
        setLoginError(error.message);
      } else {
        setShowLoginModal(false);
        // The useEffect will handle the rest when user state updates
      }
    } catch (error) {
      setLoginError("An error occurred. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle OAuth login
  const handleOAuthLogin = async (provider: "google" | "github") => {
    setIsLoggingIn(true);
    setLoginError("");

    try {
      // Store file info in sessionStorage before redirect
      if (file) {
        // Note: We can't store the File object directly, but we'll handle this after OAuth return
        sessionStorage.setItem("pendingUpload", "true");
      }

      const { error } = provider === "google"
        ? await signInWithGoogle()
        : await signInWithGithub();

      if (error) {
        setLoginError(error.message);
        setIsLoggingIn(false);
      }
      // OAuth will redirect, so no need to close modal
    } catch (error) {
      setLoginError("An error occurred. Please try again.");
      setIsLoggingIn(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setUploadState("idle");
    setUploadProgress(0);
    setErrorMessage("");
  };

  const renderUploadContent = () => {
    switch (uploadState) {
      case "uploading":
        return (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-blue-500/20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
            <div>
              <p className="text-white font-medium mb-1">Uploading resume...</p>
              <p className="text-sm text-zinc-400">Securely uploading your file</p>
            </div>
            <div className="w-full max-w-xs mx-auto">
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500 mt-2">{uploadProgress}%</p>
            </div>
          </div>
        );

      case "parsing":
        return (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-violet-500/20 flex items-center justify-center relative">
              <Sparkles className="w-8 h-8 text-violet-400" />
              <div className="absolute inset-0 rounded-full border-2 border-violet-500/30 animate-ping" />
            </div>
            <div>
              <p className="text-white font-medium mb-1">
                Gemini is reading your resume...
              </p>
              <p className="text-sm text-zinc-400">
                AI is extracting your skills, experience, and projects
              </p>
            </div>
            <div className="w-full max-w-xs mx-auto">
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500 mt-2">{uploadProgress}%</p>
            </div>
          </div>
        );

      case "success":
        return (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <p className="text-white font-medium mb-1">Portfolio generated!</p>
              <p className="text-sm text-zinc-400">
                Redirecting to your dashboard...
              </p>
            </div>
            <div className="w-full max-w-xs mx-auto">
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-green-500"
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
        );

      case "error":
        return (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <p className="text-white font-medium mb-1">Upload failed</p>
              <p className="text-sm text-red-400">{errorMessage}</p>
            </div>
            <Button
              onClick={resetUpload}
              variant="outline"
              className="border-zinc-700 hover:bg-zinc-800"
            >
              Try Again
            </Button>
          </div>
        );

      default:
        if (file) {
          return (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center">
                <FileText className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <p className="text-white font-medium">{file.name}</p>
                <p className="text-sm text-zinc-400">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <div className="flex items-center gap-3 justify-center">
                <Button
                  onClick={resetUpload}
                  variant="outline"
                  className="border-zinc-700 hover:bg-zinc-800"
                >
                  Change File
                </Button>
                <Button
                  onClick={handleUpload}
                  className="bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white px-8"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Generate Portfolio
                </Button>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
              <Upload className="w-8 h-8 text-zinc-400" />
            </div>
            <div>
              <p className="text-white font-medium mb-1">Drop your resume here</p>
              <p className="text-sm text-zinc-400">
                or click to browse • PDF only, max 10MB
              </p>
            </div>
            {errorMessage && (
              <p className="text-sm text-red-400">{errorMessage}</p>
            )}
          </div>
        );
    }
  };

  const isInteractive = uploadState === "idle";

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Login Modal */}
      <Dialog open={showLoginModal} onOpenChange={setShowLoginModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sign in to continue</DialogTitle>
            <DialogDescription>
              Create an account or sign in to generate your portfolio. Your data will be saved securely.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* OAuth Buttons */}
            <div className="flex flex-col gap-3">
              <Button
                variant="outline"
                className="w-full border-zinc-700 hover:bg-zinc-800"
                onClick={() => handleOAuthLogin("google")}
                disabled={isLoggingIn}
              >
                <Chrome className="w-4 h-4 mr-2" />
                Continue with Google
              </Button>
              <Button
                variant="outline"
                className="w-full border-zinc-700 hover:bg-zinc-800"
                onClick={() => handleOAuthLogin("github")}
                disabled={isLoggingIn}
              >
                <Github className="w-4 h-4 mr-2" />
                Continue with GitHub
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-zinc-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-zinc-900 px-2 text-zinc-500">Or</span>
              </div>
            </div>

            {/* Email Login Form */}
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <Input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                required
              />
              <Input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                required
              />
              {loginError && (
                <p className="text-sm text-red-400">{loginError}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-violet-600 hover:bg-violet-500"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Sign in with Email
                  </>
                )}
              </Button>
            </form>
          </div>

          <DialogFooter className="text-center text-sm text-zinc-500">
            <p>
              Don&apos;t have an account?{" "}
              <button
                onClick={() => router.push("/login")}
                className="text-violet-400 hover:underline"
              >
                Create one
              </button>
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replace Portfolio Confirmation Modal */}
      <Dialog open={showReplaceModal} onOpenChange={setShowReplaceModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Replace existing portfolio?</DialogTitle>
            <DialogDescription>
              You already have a portfolio at{" "}
              <span className="text-white font-medium">
                getportfolio.io/p/{existingSlug}
              </span>
              . Uploading a new resume will replace your existing portfolio data.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-3 sm:gap-3">
            <Button
              variant="outline"
              onClick={() => setShowReplaceModal(false)}
              className="border-zinc-700 hover:bg-zinc-800"
            >
              Cancel
            </Button>
            <Button
              onClick={processResume}
              className="bg-violet-600 hover:bg-violet-500"
            >
              Replace Portfolio
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Animated gradient background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      {/* Grid overlay */}
      <div
        className="fixed inset-0 -z-10 opacity-20"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-zinc-950/50 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">
              GetPortfolio
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#features"
              className="text-zinc-400 hover:text-white transition-colors text-sm"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-zinc-400 hover:text-white transition-colors text-sm"
            >
              Pricing
            </a>
            {user ? (
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-700 hover:bg-zinc-800"
                onClick={() => router.push("/dashboard")}
              >
                Dashboard
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-700 hover:bg-zinc-800"
                onClick={() => router.push("/login")}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-800/50 border border-zinc-700/50 text-sm text-zinc-300 mb-8 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Powered by Gemini 1.5 Flash • Free to use</span>
          </div>

          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-200 to-zinc-400">
              Your Resume
            </span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-blue-400 to-emerald-400">
              is now a Website
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Transform your PDF resume into a stunning, professional portfolio
            website in{" "}
            <span className="text-white font-medium">under 30 seconds</span>.
            No coding required.
          </p>

          {/* Upload Zone */}
          <div className="max-w-2xl mx-auto mb-16">
            <div
              onDragOver={isInteractive ? handleDragOver : undefined}
              onDragLeave={isInteractive ? handleDragLeave : undefined}
              onDrop={isInteractive ? handleDrop : undefined}
              className={`
                relative rounded-2xl border-2 border-dashed transition-all duration-300
                ${isInteractive ? "cursor-pointer" : "cursor-default"}
                ${isDragging
                  ? "border-violet-500 bg-violet-500/10 scale-[1.02]"
                  : uploadState === "success"
                    ? "border-emerald-500/50 bg-emerald-500/5"
                    : uploadState === "error"
                      ? "border-red-500/50 bg-red-500/5"
                      : file
                        ? "border-zinc-600 bg-zinc-900/50"
                        : "border-zinc-700 hover:border-zinc-600 bg-zinc-900/50"
                }
              `}
            >
              {isInteractive && !file && (
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              )}

              <div className="p-12 text-center">{renderUploadContent()}</div>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center justify-center gap-6 mt-6 text-sm text-zinc-500">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Secure & Private
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Free Account
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                100% Free
              </span>
            </div>
          </div>

          {/* Feature Cards */}
          <div
            id="features"
            className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-8"
          >
            <div className="group p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 hover:transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">AI-Powered</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Gemini 1.5 Flash extracts and organizes your experience, skills,
                and projects automatically.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 hover:transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Lightning Fast</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Get your professional portfolio ready in under 30 seconds. No
                waiting.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 hover:transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Globe className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Instant Hosting</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Your portfolio gets a unique URL instantly. Share it anywhere.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/5 to-transparent" />
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-sm text-violet-400 mb-6">
              <Crown className="w-4 h-4" />
              <span>Simple, Transparent Pricing</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Choose Your Plan
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">
              Start free and upgrade when you&apos;re ready to go live. No hidden fees, no surprises.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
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
              >
                Get Started Free
              </Button>
            </div>

            {/* Pro Plan */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-blue-500/10 border-2 border-violet-500/50 relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-semibold flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  POPULAR
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                <p className="text-zinc-400 text-sm">For professionals ready to stand out</p>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-bold">${PRICING.pro.monthlyPrice}</span>
                <span className="text-zinc-500">/month</span>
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
                onClick={() => router.push("/pricing")}
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to Pro
              </Button>
            </div>
          </div>

          {/* Why Upgrade Section */}
          <div className="mt-16 p-8 rounded-2xl bg-zinc-900/50 border border-zinc-800">
            <h3 className="text-xl font-semibold mb-6 text-center">Why Upgrade to Pro?</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-violet-500/20 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-violet-400" />
                </div>
                <h4 className="font-medium mb-2">Go Live</h4>
                <p className="text-sm text-zinc-400">Publish your portfolio to a shareable URL</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Palette className="w-6 h-6 text-blue-400" />
                </div>
                <h4 className="font-medium mb-2">16 Premium Themes</h4>
                <p className="text-sm text-zinc-400">Access all designer themes</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Eye className="w-6 h-6 text-emerald-400" />
                </div>
                <h4 className="font-medium mb-2">Visibility Controls</h4>
                <p className="text-sm text-zinc-400">Hide or show any section</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-amber-400" />
                </div>
                <h4 className="font-medium mb-2">Analytics</h4>
                <p className="text-sm text-zinc-400">Track who views your portfolio</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 border-t border-zinc-800">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-8">Trusted by Developers Worldwide</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="flex gap-1 mb-4 justify-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-zinc-400 text-sm italic mb-4">
                &quot;Uploaded my resume and had a beautiful portfolio in 30 seconds. Recruiters love it!&quot;
              </p>
              <p className="text-sm font-medium">Sarah K., Software Engineer</p>
            </div>
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="flex gap-1 mb-4 justify-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-zinc-400 text-sm italic mb-4">
                &quot;The AI extraction is incredible. It captured all my projects perfectly.&quot;
              </p>
              <p className="text-sm font-medium">Michael R., Full-Stack Developer</p>
            </div>
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="flex gap-1 mb-4 justify-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-zinc-400 text-sm italic mb-4">
                &quot;Worth every penny. The pro themes are stunning and the analytics are useful.&quot;
              </p>
              <p className="text-sm font-medium">Emily L., UX Designer</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 border border-zinc-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl" />

            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to stand out?
              </h2>
              <p className="text-zinc-400 mb-8 max-w-lg mx-auto">
                Join thousands of developers who have transformed their careers
                with stunning portfolio websites.
              </p>
              <Button
                size="lg"
                className="bg-white text-zinc-900 hover:bg-zinc-100 px-8"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">OwnFolio</span>
          </div>

          <div className="flex items-center gap-6 text-sm text-zinc-400">
            <a href="#" className="hover:text-white transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="#"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <Twitter className="w-5 h-5" />
            </a>
            <a
              href="#"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <Star className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-zinc-800/50 text-center text-sm text-zinc-500">
          © 2024 GetPortfolio. Built with ❤️ for developers.
        </div>
      </footer>
    </div>
  );
}
