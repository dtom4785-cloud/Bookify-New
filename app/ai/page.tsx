"use client";

import { AIChat } from "@/components/ai/chat";

export default function AIPage() {
    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col pb-0">
            <AIChat />
        </div>
    );
}
