import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import DashboardContent from "./DashboardContent";

function LoadingFallback() {
    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
            <div className="flex items-center gap-3 text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading dashboard...</span>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <DashboardContent />
        </Suspense>
    );
}
