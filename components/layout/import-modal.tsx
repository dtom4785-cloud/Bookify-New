"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Upload, FileText, FileSpreadsheet, X, Link, Loader2, ChevronLeft, CheckCircle, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import Papa from "papaparse";
import { useGoogleLogin } from '@react-oauth/google';
import { supabase } from "@/lib/supabase";

interface ImportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ImportModal({ isOpen, onClose }: ImportModalProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [view, setView] = useState<'method' | 'sheets-list' | 'success' | 'manual'>('method');
    const [sheets, setSheets] = useState<{ id: string, name: string }[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [accessToken, setAccessToken] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Helper: Process and Upload Data
    const processAndUpload = async (rows: any[]) => {
        setIsImporting(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.user) { alert('Please sign in'); return; }

            // Self-correction: Ensure profile exists to satisfy Foreign Key Constraint
            await supabase.from('profiles').upsert({ id: session.user.id }, { onConflict: 'id' });

            const safeDate = (val: any) => {
                if (!val) return new Date().toISOString();
                const d = new Date(val);
                return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
            };

            // Normalize rows: Ensure we have Date, Desc, Amount, Type, Category
            const transactions = rows.map((row: any) => {
                // Handle both Array (CSV) and Object (JSON/Sheet) formats loosely
                const date = row[0] || row['Date'] || row['date'];
                const desc = row[1] || row['Description'] || row['description'];
                const amount = row[2] || row['Amount'] || row['amount'];
                const rawType = String(row[3] || row['Type'] || row['type'] || 'expense').toLowerCase().trim();
                let type: 'income' | 'expense' = 'expense';
                if (['income', 'revenue', 'sales', 'deposit', 'credit'].some(k => rawType.includes(k))) {
                    type = 'income';
                } else {
                    type = 'expense';
                }

                const category = row[4] || row['Category'] || row['category'];
                return {
                    user_id: session.user.id,
                    date: safeDate(date),
                    description: desc || 'Imported Transaction',
                    amount: parseFloat(String(amount).replace(/[^0-9.-]+/g, "") || "0"),
                    type: type,
                    category: category || 'Uncategorized'
                };
            }).filter(t => t.description && t.amount);

            if (transactions.length === 0) throw new Error("No valid transactions found");

            const { error } = await supabase.from('transactions').insert(transactions);
            if (error) throw error;

            setView('success');
        } catch (err: any) {
            console.error(err);
            alert(`Import failed: ${err.message}`);
        } finally {
            setIsImporting(false);
        }
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement> | File) => {
        const file = (event instanceof File) ? event : event.target.files?.[0];
        if (!file) return;

        Papa.parse(file, {
            complete: (results) => {
                // Skip header if it looks like a header (optional, simple check)
                const data = results.data;
                if (data.length > 0 && (data[0] as string[])[0] === 'Date') {
                    processAndUpload(data.slice(1));
                } else {
                    processAndUpload(data);
                }
            },
            header: false, // Assume simple array for now to match other logic
            skipEmptyLines: true
        });
    };

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authChecking, setAuthChecking] = useState(true);

    // Check auth on mount
    useEffect(() => {
        const checkAuth = async () => {
            const { data } = await supabase.auth.getSession();
            setIsAuthenticated(!!data.session);
            setAuthChecking(false);
        };
        checkAuth();
    }, [isOpen]); // Re-check when modal opens

    const login = useGoogleLogin({
        scope: 'https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.metadata.readonly',
        onSuccess: async (tokenResponse) => {
            if (!isAuthenticated) {
                alert("Please log in to Bookify first!");
                return;
            }
            console.log('Success! Token:', tokenResponse.access_token);
            setAccessToken(tokenResponse.access_token);
            setIsLoading(true);
            setView('sheets-list');

            // ... (rest of logic)

            try {
                const response = await fetch('https://www.googleapis.com/drive/v3/files?q=mimeType=\'application/vnd.google-apps.spreadsheet\'&fields=files(id, name)', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const data = await response.json();
                if (data.files) {
                    setSheets(data.files);
                }
            } catch (error) {
                console.error("Error fetching sheets:", error);
            } finally {
                setIsLoading(false);
            }
        },
        onError: () => console.log('Login Failed'),
    });

    const importSheetData = async (spreadsheetId: string, fileName: string) => {
        if (!accessToken) return;
        setIsImporting(true);

        try {
            // 0. Get Supabase Session (Fixing AuthSessionMissingError)
            // We use getSession() instead of getUser() for better performance and to ensure hydration matches
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();

            if (sessionError || !session || !session.user) {
                console.error("Session Check Failed:", sessionError);
                setIsImporting(false);
                alert("⚠️ You need to sign in first!\n\nPlease go to /login to create an account or sign in before importing data.");
                return;
            }

            const user = session.user;

            // 1. Get first sheet name (generic) or just assume 'Sheet1' or fetch metadata
            const metaResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const meta = await metaResponse.json();
            // Default to 'Sheet1' if not found, usually usually 'Sheet1' or 'Sheet 1'
            const firstSheetTitle = meta.sheets?.[0]?.properties?.title || 'Sheet1';

            // 2. Fetch values
            // Use generic range A:E (Date, Desc, Amount, Type, Category)
            const range = `${firstSheetTitle}!A:E`;
            const valuesResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const valuesData = await valuesResponse.json();
            const rows = valuesData.values;

            if (!rows || rows.length < 2) {
                alert("Sheet seems empty!");
                setIsImporting(false);
                return;
            }

            // 3. Process Rows (Skip header)
            // Helper to safe parse date
            const safeDate = (val: any) => {
                if (!val) return new Date().toISOString();
                const d = new Date(val);
                return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
            };

            const transactionsToInsert = rows.slice(1).map((row: any[]) => {
                const rawType = (row[3] || 'expense').toLowerCase().trim();
                let type: 'income' | 'expense' = 'expense';
                if (['income', 'revenue', 'sales', 'deposit', 'credit'].some(k => rawType.includes(k))) {
                    type = 'income';
                }

                return {
                    user_id: user.id, // Explicitly map user_id
                    description: row[1] || 'Unknown Import',
                    amount: parseFloat(row[2]?.replace(/[^0-9.-]+/g, "")) || 0,
                    type: type,
                    category: row[4] || 'Uncategorized',
                    date: safeDate(row[0]),
                };
            });

            console.log(`Attempting to insert ${transactionsToInsert.length} rows for user ${user.id}`);

            // Self-correction: Ensure profile exists to satisfy Foreign Key Constraint
            await supabase.from('profiles').upsert({ id: user.id }, { onConflict: 'id' });

            const { error } = await supabase.from('transactions').insert(transactionsToInsert);

            if (error) {
                // Detailed Error Logging for Turbopack/Console
                console.error("Supabase Insert Error Details:");
                console.error("Message:", error.message);
                console.error("Code:", error.code);
                console.error("Details:", error.details);
                console.error("Hint:", error.hint);
            } else {
                console.log("Supabase Insert Success");
                setView('success');
            }

        } catch (error: any) {
            console.error("Import failed:", error);
            // console.error("Error Message:", error.message);
        } finally {
            setIsImporting(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileUpload(file);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <div className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
                    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-lg pointer-events-auto"
                        >
                            <GlassCard className="relative overflow-hidden p-0 dark:bg-zinc-900/90 bg-white/90 max-h-[80vh] flex flex-col">
                                <div className="p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center shrink-0">
                                    <h3 className="text-lg font-semibold flex items-center gap-2">
                                        {(view === 'sheets-list' || view === 'success' || view === 'manual') && (
                                            <button onClick={() => setView('method')} className="mr-2 hover:bg-black/5 p-1 rounded-full">
                                                <ChevronLeft size={20} />
                                            </button>
                                        )}
                                        {view === 'sheets-list' ? 'Select Spreadsheet' : view === 'success' ? 'Import Complete' : view === 'manual' ? 'Manual Import' : 'Import Transactions'}
                                    </h3>
                                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                                        <X size={20} />
                                    </button>
                                </div>

                                {!authChecking && !isAuthenticated && (
                                    <div className="bg-red-50 dark:bg-red-900/20 p-4 border-b border-red-100 dark:border-red-900/30 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold">!</div>
                                        <div className="flex-1">
                                            <p className="text-sm font-bold text-red-600 dark:text-red-400">Authentication Required</p>
                                            <p className="text-xs text-red-600/80 dark:text-red-400/80">You must be logged into Bookify to import data.</p>
                                        </div>
                                        <button
                                            onClick={() => window.location.href = '/login'}
                                            className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700"
                                        >
                                            Log In
                                        </button>
                                    </div>
                                )}

                                {view === 'method' ? (
                                    <div className="p-8 overflow-y-auto">
                                        <input type="file" ref={fileInputRef} hidden accept=".csv,.txt" onChange={handleFileUpload} />

                                        <div
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer group ${isDragging
                                                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10'
                                                : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                                                }`}
                                        >
                                            <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-white dark:group-hover:bg-zinc-700 transition-colors shadow-sm">
                                                <Upload className="w-8 h-8 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Drag & drop files here</p>
                                                <p className="text-xs text-muted-foreground mt-1 font-medium">Supports .CSV, .XLSX, and .TXT formats</p>
                                            </div>
                                            <div className="flex gap-2 mt-2">
                                                <button className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-sm font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-sm">
                                                    Select File
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-8 grid grid-cols-2 gap-4">
                                            {/* Google Sheets */}
                                            <button
                                                onClick={() => login()}
                                                className="flex items-center gap-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all text-left group"
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 flex items-center justify-center text-emerald-600 border border-emerald-100 dark:border-emerald-900/20">
                                                    <FileSpreadsheet size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Google Sheets</p>
                                                    <p className="text-xs text-muted-foreground group-hover:text-zinc-500">Connect account</p>
                                                </div>
                                            </button>

                                            {/* Shopify Integration */}
                                            <button
                                                onClick={() => window.location.href = '/settings/shopify'}
                                                className="flex items-center gap-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all text-left group"
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-[#95BF47]/10 flex items-center justify-center text-[#95BF47] border border-[#95BF47]/20">
                                                    <ShoppingBag size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Sync Shopify</p>
                                                    <p className="text-xs text-muted-foreground group-hover:text-zinc-500">Fetch latest orders</p>
                                                </div>
                                            </button>

                                            {/* Paste URL */}
                                            <button className="flex items-center gap-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 opacity-60 cursor-not-allowed text-left group grayscale hover:grayscale-0 transition-all">
                                                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/10 flex items-center justify-center text-blue-600 border border-blue-100 dark:border-blue-900/20">
                                                    <Link size={20} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Paste URL</p>
                                                        <span className="px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[9px] font-bold text-zinc-500 border border-zinc-200 dark:border-zinc-700">SOON</span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">Import from link</p>
                                                </div>
                                            </button>

                                            {/* Copied Text */}
                                            <button
                                                onClick={() => setView('manual')}
                                                className="flex items-center gap-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all text-left group"
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 border border-zinc-200 dark:border-zinc-700">
                                                    <FileText size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Copied Text</p>
                                                    <p className="text-xs text-muted-foreground group-hover:text-zinc-500">Paste raw data</p>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                ) : view === 'manual' ? (
                                    <div className="p-6 flex flex-col h-full overflow-hidden">
                                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4 text-sm text-blue-700 dark:text-blue-300">
                                            <p className="font-semibold mb-1">Format Required:</p>
                                            <code>Date, Description, Amount, Type, Category</code>
                                        </div>
                                        <textarea
                                            className="flex-1 w-full p-4 rounded-xl border border-black/10 dark:border-white/10 bg-transparent resize-none focus:outline-none focus:ring-2 focus:ring-black/5"
                                            placeholder={`2024-01-20, Client Payment, 5000, income, Sales\n2024-01-21, Office Supplies, -120.50, expense, Operations`}
                                            id="manual-import-text"
                                        />
                                        <div className="mt-4 flex justify-end">
                                            <button
                                                onClick={async () => {
                                                    const text = (document.getElementById('manual-import-text') as HTMLTextAreaElement).value;
                                                    if (!text) return;

                                                    setIsImporting(true);
                                                    try {
                                                        const { data: { session } } = await supabase.auth.getSession();
                                                        if (!session?.user) { alert('Please sign in'); return; }

                                                        // Simple CSV Parse
                                                        const rows = text.split('\n').map(line => line.split(','));
                                                        const transactions = rows.map(row => ({
                                                            user_id: session.user.id,
                                                            date: row[0]?.trim() || new Date().toISOString(),
                                                            description: row[1]?.trim() || 'Manual Import',
                                                            amount: parseFloat(row[2]?.replace(/[^0-9.-]+/g, "") || "0"),
                                                            type: (row[3]?.trim() || 'expense').toLowerCase(),
                                                            category: row[4]?.trim() || 'Uncategorized'
                                                        })).filter(t => t.description && t.amount);

                                                        await supabase.from('transactions').insert(transactions);
                                                        setView('success');
                                                    } catch (err) {
                                                        console.error(err);
                                                        alert("Error importing data. Check format.");
                                                    } finally {
                                                        setIsImporting(false);
                                                    }
                                                }}
                                                disabled={isImporting}
                                                className="px-6 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
                                            >
                                                {isImporting ? 'Importing...' : 'Import Data'}
                                            </button>
                                        </div>
                                    </div>
                                ) : view === 'sheets-list' ? (
                                    <div className="p-0 overflow-y-auto custom-scrollbar flex-1">
                                        {isLoading ? (
                                            <div className="p-12 flex flex-col items-center justify-center text-muted-foreground">
                                                <Loader2 className="animate-spin mb-2" />
                                                <p>Fetching your sheets...</p>
                                            </div>
                                        ) : (
                                            <div className="divide-y divide-black/5 dark:divide-white/5">
                                                {sheets.length > 0 ? sheets.map((sheet) => (
                                                    <button
                                                        key={sheet.id}
                                                        onClick={() => importSheetData(sheet.id, sheet.name)}
                                                        disabled={isImporting}
                                                        className="w-full text-left p-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3 group disabled:opacity-50"
                                                    >
                                                        <div className="w-8 h-8 rounded bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-green-600">
                                                            {isImporting ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="font-medium text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{sheet.name}</p>
                                                            <p className="text-xs text-muted-foreground">Google Sheet • Click to import</p>
                                                        </div>
                                                    </button>
                                                )) : (
                                                    <div className="p-8 text-center text-muted-foreground">
                                                        No spreadsheets found.
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="p-12 flex flex-col items-center justify-center text-center">
                                        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 text-green-600 flex items-center justify-center mb-4">
                                            <CheckCircle size={32} />
                                        </div>
                                        <h3 className="text-xl font-bold mb-2">Import Successful!</h3>
                                        <p className="text-muted-foreground mb-6">Your transactions have been synced to Supabase.</p>
                                        <button onClick={onClose} className="px-6 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg font-medium">
                                            Done
                                        </button>
                                    </div>
                                )}
                            </GlassCard>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
