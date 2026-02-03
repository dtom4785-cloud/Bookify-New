"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    // Fullscreen pages: landing, login, auth callbacks, onboarding
    const isAuthPage = pathname === "/" || pathname?.startsWith("/login") || pathname?.startsWith("/auth") || pathname?.startsWith("/onboarding");

    const isFullWidth = pathname?.includes('/settings/shopify') || pathname?.includes('/accounting') || pathname?.includes('/tax');

    if (isAuthPage) {
        return <main className="min-h-screen w-full relative">{children}</main>;
    }

    return (
        <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <Header />
                <div className={cn("flex-1 overflow-y-auto", isFullWidth ? "p-0" : "p-4 lg:p-8")}>
                    <div className={cn("mx-auto space-y-8", isFullWidth ? "w-full max-w-none" : "max-w-7xl")}>
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
