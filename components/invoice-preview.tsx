"use client";
import React, { useRef, useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { ArrowLeft, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function InvoicePreview({ data, items, totals }: { data: any, items: any[], totals: any }) {
    const previewRef = useRef<HTMLDivElement>(null);
    const [logo, setLogo] = useState<string | null>(null);
    const [color, setColor] = useState("#000000");

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => setLogo(e.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleDownload = async () => {
        if (!previewRef.current) return;

        try {
            const canvas = await html2canvas(previewRef.current, {
                scale: 2,
                backgroundColor: "#ffffff",
                useCORS: true
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Invoice_${data.invoiceNumber || 'draft'}.pdf`);
        } catch (err) {
            console.error("PDF Export failed", err);
            alert("Failed to export PDF. Please try again.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Invoice Preview & Customization</h2>
                <div className="flex gap-4 items-center">
                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded border-none cursor-pointer" title="Theme Color" />
                    <div>
                        <label htmlFor="logo-upload" className="cursor-pointer text-xs font-medium bg-black/5 hover:bg-black/10 px-3 py-1.5 rounded-lg flex items-center gap-2 dark:bg-white/10 dark:hover:bg-white/20">
                            <Upload size={14} /> {logo ? "Change Logo" : "Add Logo"}
                        </label>
                        <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                    </div>
                    <GlassButton onClick={handleDownload} className="text-xs">Download PDF</GlassButton>
                </div>
            </div>

            <div className="bg-gray-100 dark:bg-zinc-900/50 p-8 rounded-xl overflow-x-auto">
                <div
                    ref={previewRef}
                    className="bg-white text-black w-[595px] min-h-[842px] mx-auto p-12 shadow-md relative"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                >
                    {/* Header */}
                    <div className="flex justify-between mb-12">
                        <div>
                            {logo ? (
                                <img src={logo} alt="Logo" className="h-12 w-auto object-contain mb-4" />
                            ) : (
                                <div className="h-12 w-12 bg-black rounded-lg flex items-center justify-center text-white font-bold text-xl mb-4" style={{ backgroundColor: color }}>
                                    B
                                </div>
                            )}
                            <h1 className="text-4xl font-bold tracking-tight mb-1" style={{ color }}>Invoice</h1>
                            <p className="text-sm text-gray-500">#{data.invoiceNumber}</p>
                        </div>
                        <div className="text-right text-sm">
                            <p className="font-bold text-lg mb-1">{data.contact || "Client Name"}</p>
                            <p className="text-gray-500">123 Business Rd</p>
                            <p className="text-gray-500">London, UK</p>
                        </div>
                    </div>

                    {/* Meta */}
                    <div className="flex justify-between mb-12 border-t border-b border-gray-100 py-6">
                        <div className="grid grid-cols-2 gap-x-12 gap-y-2">
                            <div>
                                <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Issue Date</p>
                                <p className="font-medium">{data.issueDate}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Due Date</p>
                                <p className="font-medium">{data.dueDate || "On Receipt"}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Total Amount</p>
                            <p className="text-3xl font-bold" style={{ color }}>
                                {totals.total.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}
                            </p>
                        </div>
                    </div>

                    {/* Table */}
                    <table className="w-full text-left mb-8">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="py-3 px-4 text-xs font-semibold uppercase text-gray-500">Description</th>
                                <th className="py-3 px-4 text-xs font-semibold uppercase text-gray-500 text-right">Qty</th>
                                <th className="py-3 px-4 text-xs font-semibold uppercase text-gray-500 text-right">Price</th>
                                <th className="py-3 px-4 text-xs font-semibold uppercase text-gray-500 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.map((item, i) => (
                                <tr key={i}>
                                    <td className="py-4 px-4">
                                        <p className="font-medium">{item.description || "Item Name"}</p>
                                    </td>
                                    <td className="py-4 px-4 text-right text-gray-600">{item.quantity}</td>
                                    <td className="py-4 px-4 text-right text-gray-600">£{item.unitPrice}</td>
                                    <td className="py-4 px-4 text-right font-medium">£{item.amount.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="flex justify-end border-t border-gray-100 pt-6">
                        <div className="w-64 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Subtotal</span>
                                <span className="font-medium">{totals.subtotal.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">VAT (20%)</span>
                                <span className="font-medium">{totals.tax.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold border-t border-gray-100 pt-2 mt-2" style={{ color }}>
                                <span>Total</span>
                                <span>{totals.total.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="absolute bottom-12 left-12 right-12 text-center text-xs text-gray-400">
                        <p>Thank you for your business.</p>
                        <p className="mt-1">Payment Details: Sort Code 00-00-00, Account 12345678</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
