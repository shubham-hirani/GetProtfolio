import Link from "next/link";
import { FileX, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-6">
            {/* Background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950" />
                <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
            </div>

            <div className="text-center max-w-md">
                <div className="w-20 h-20 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-8">
                    <FileX className="w-10 h-10 text-red-400" />
                </div>

                <h1 className="text-4xl font-bold mb-4">Portfolio Not Found</h1>
                <p className="text-zinc-400 mb-8">
                    The portfolio you're looking for doesn't exist or has been removed.
                    Check the URL or create your own stunning portfolio.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button asChild variant="outline" className="border-zinc-700 hover:bg-zinc-800">
                        <Link href="/">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Go Back
                        </Link>
                    </Button>
                    <Button asChild className="bg-violet-600 hover:bg-violet-500">
                        <Link href="/">
                            <Home className="w-4 h-4 mr-2" />
                            Create Portfolio
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
