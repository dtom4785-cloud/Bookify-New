import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, ReactNode } from "react";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    className?: string;
}

export function GlassButton({ children, className, ...props }: GlassButtonProps) {
    return (
        <button
            className={cn("glass-button px-4 py-2 font-medium text-sm", className)}
            {...props}
        >
            {children}
        </button>
    );
}
