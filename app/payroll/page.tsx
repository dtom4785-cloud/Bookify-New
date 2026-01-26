
import { Wrench } from "lucide-react";

export default function PayrollPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-6">
            <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Wrench className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">Payroll</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                    We are building a comprehensive payroll suite to manage team payments, taxes, and compliance automagically.
                </p>
                <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium">
                    Coming Soon
                </div>
            </div>
        </div>
    );
}
