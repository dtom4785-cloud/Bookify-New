"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Sparkles, User, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

const suggestions = [
    "What are my biggest expenses?",
    "How much tax do I owe?",
    "Analyze my profit margins",
    "Show me spending trends",
];

export function AIChat() {
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
        { role: 'assistant', content: "Hello! I'm your AI financial assistant. I have access to your transaction data and can help you analyze your finances, calculate costs, identify trends, and provide insights. What would you like to know?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const getUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                setUserId(session.user.id);
            }
        };
        getUser();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading || !userId) return;

        const userMessage = input;
        setInput("");
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                throw new Error('Not authenticated');
            }

            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    messages: [...messages, { role: 'user', content: userMessage }],
                    userId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get response');
            }

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.message
            }]);
        } catch (error: any) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "I apologize, but I encountered an error processing your request. Please try again."
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-zinc-950">
            {/* Messages Area - Full Screen */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-3xl mx-auto px-4 py-8">
                    {messages.map((m, i) => (
                        <div key={i} className={cn(
                            "mb-8 flex gap-4",
                            m.role === 'user' ? "justify-end" : "justify-start"
                        )}>
                            {m.role === 'assistant' && (
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-indigo-500 to-purple-600">
                                    <Sparkles size={16} className="text-white" />
                                </div>
                            )}
                            <div className={cn(
                                "max-w-[80%]",
                                m.role === 'user' ? "order-first" : ""
                            )}>
                                <div className={cn(
                                    "rounded-2xl px-4 py-3",
                                    m.role === 'user'
                                        ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                                        : "bg-transparent"
                                )}>
                                    <p className={cn(
                                        "leading-relaxed whitespace-pre-wrap",
                                        m.role === 'user'
                                            ? "text-[15px]"
                                            : "text-[15px] text-zinc-900 dark:text-zinc-100"
                                    )}>
                                        {m.content}
                                    </p>
                                </div>
                            </div>
                            {m.role === 'user' && (
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-zinc-900 dark:bg-zinc-100">
                                    <User size={16} className="text-white dark:text-zinc-900" />
                                </div>
                            )}
                        </div>
                    ))}

                    {isLoading && (
                        <div className="mb-8 flex gap-4">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-indigo-500 to-purple-600">
                                <Loader2 size={16} className="text-white animate-spin" />
                            </div>
                            <div className="flex items-center gap-1 pt-2">
                                <span className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area - Sticky Bottom */}
            <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                <div className="max-w-3xl mx-auto px-4 py-4">
                    {/* Suggestions */}
                    {messages.length === 1 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => setInput(s)}
                                    disabled={isLoading}
                                    className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-50"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="flex gap-3 items-end">
                        <div className="flex-1 relative">
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder="Message FinAI..."
                                disabled={isLoading}
                                rows={1}
                                className="w-full resize-none bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-[15px] disabled:opacity-50 max-h-32 overflow-y-auto"
                                style={{ minHeight: '52px' }}
                            />
                        </div>
                        <button
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                            className="w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
                        >
                            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                        </button>
                    </div>

                    <p className="text-xs text-zinc-500 text-center mt-3">
                        FinAI can make mistakes. Verify important financial information.
                    </p>
                </div>
            </div>
        </div>
    );
}
