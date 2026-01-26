"use client";

import { useState } from "react";
import Papa from "papaparse";
import { GlassButton } from "@/components/ui/glass-button";
import { Upload } from "lucide-react";

interface CSVUploaderProps {
    onUpload: (data: any[]) => void;
}

export function CSVUploader({ onUpload }: CSVUploaderProps) {
    const [isHovering, setIsHovering] = useState(false);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                onUpload(results.data);
            },
        });
    };

    return (
        <div className="relative group">
            <GlassButton className="flex items-center gap-2 bg-white text-black hover:bg-white/90 relative z-10">
                <Upload size={16} /> Import CSV
            </GlassButton>
            <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
            />
        </div>
    );
}
