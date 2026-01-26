
import { FolderKanban } from "lucide-react";

export default function ProjectsPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-6">
            <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <FolderKanban className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">Projects</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                    Track profitability per project, manage budgets, and forecast expenses. This module is currently under development.
                </p>
                <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium">
                    Coming Soon
                </div>
            </div>
        </div>
    );
}
