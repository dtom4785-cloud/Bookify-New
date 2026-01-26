
import { HelpCircle } from "lucide-react";

export default function HelpPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-6">
            <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <HelpCircle className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">Help & Support</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                    Need assistance? Our knowledge base and support chat are coming online shortly.
                </p>
                <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-medium">
                    Coming Soon
                </div>
            </div>
        </div>
    );
}
