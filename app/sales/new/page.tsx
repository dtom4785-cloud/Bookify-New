"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { Plus, Trash2, ArrowLeft, Download, Eye, Box, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import InvoicePreview from "@/components/invoice-preview";

interface InvoiceItem {
    id: number;
    description: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    account: string;
    taxRate: number;
    amount: number;
}

// Mock Products
const PRODUCTS = [
    { id: 101, code: 'DEV-001', description: 'Web Development Service', price: 100, taxRate: 0 },
    { id: 102, code: 'DES-001', description: 'UI/UX Design Package', price: 1500, taxRate: 20 },
    { id: 103, code: 'SEO-BASIC', description: 'SEO Basic Audit', price: 500, taxRate: 20 },
    { id: 104, code: 'HOST-001', description: 'Monthly Hosting - Basic', price: 29.99, taxRate: 20 },
    { id: 105, code: 'MAIN-001', description: 'Maintenance Retainer', price: 300, taxRate: 0 },
];

export default function NewInvoicePage() {
    const router = useRouter();
    const [items, setItems] = useState<InvoiceItem[]>([
        { id: 1, description: "", quantity: 1, unitPrice: 0, discount: 0, account: "Sales", taxRate: 20, amount: 0 }
    ]);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [productSearch, setProductSearch] = useState("");

    const [invoiceData, setInvoiceData] = useState({
        contact: "",
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: "",
        invoiceNumber: "INV-0046",
        reference: "",
        brandingTheme: "Standard",
        currency: "GBP",
        amountsTaxInclusive: true
    });

    // Warn on browser refresh/close
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            const isDirty = items.length > 1 || items[0].description !== "" || invoiceData.contact !== "";
            if (isDirty) {
                e.preventDefault();
                e.returnValue = "";
            }
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [items, invoiceData]);

    const addItem = () => {
        setItems([...items, {
            id: Date.now(),
            description: "",
            quantity: 1,
            unitPrice: 0,
            discount: 0,
            account: "Sales",
            taxRate: 20,
            amount: 0
        }]);
    };

    const addProductToInvoice = (product: any) => {
        setItems([...items, {
            id: Date.now(),
            description: product.description,
            quantity: 1,
            unitPrice: product.price,
            discount: 0,
            account: "Sales",
            taxRate: product.taxRate,
            amount: product.price
        }]);
        setIsProductModalOpen(false);
    };

    const removeItem = (id: number) => {
        if (items.length > 1) {
            setItems(items.filter(i => i.id !== id));
        }
    };

    const handleItemChange = (id: number, field: keyof InvoiceItem, value: any) => {
        setItems(items.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };
                // Recalculate amount
                const sub = updatedItem.quantity * updatedItem.unitPrice;
                const discountAmt = sub * (updatedItem.discount / 100);
                // Note: Amount logic depends on tax inclusive/exclusive logic, keeping simple for MVP
                updatedItem.amount = sub - discountAmt;
                return updatedItem;
            }
            return item;
        }));
    };

    const calculateTotals = () => {
        const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
        const tax = subtotal * 0.2; // Assuming 20% flat for now
        return {
            subtotal,
            tax,
            total: subtotal + tax
        };
    };

    const handleSave = async () => {
        // In a real implementation: insert into 'invoices' and 'invoice_items' tables
        console.log('Saving invoice...', { invoiceData, items });
        alert("Invoice saved (mock)!");
        router.push('/sales');
    };

    const handleDownload = async () => {
        const element = document.getElementById('invoice-preview');
        if (element) {
            const canvas = await html2canvas(element, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${invoiceData.invoiceNumber}.pdf`);
        }
    };

    const filteredProducts = PRODUCTS.filter(p =>
        p.description.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.code.toLowerCase().includes(productSearch.toLowerCase())
    );

    const totals = calculateTotals();

    const handleBack = async () => {
        // Simple dirty check: if there are items or contact filled
        const isDirty = items.length > 1 || items[0].description !== "" || invoiceData.contact !== "";
        if (isDirty) {
            if (window.confirm("You have unsaved changes. Do you want to save this draft before exiting?")) {
                await handleSave();
            } else {
                router.back();
            }
        } else {
            router.back();
        }
    };

    return (
        <div className="pb-20 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button onClick={handleBack} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-2xl font-bold">New Invoice</h1>
                </div>
                <div className="flex gap-2">
                    <GlassButton onClick={() => alert("Draft Saved!")} className="bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                        Save as Draft
                    </GlassButton>
                    <GlassButton onClick={handleDownload} className="text-xs">
                        <Download size={14} className="mr-2" /> Preview & Download
                    </GlassButton>
                    <GlassButton onClick={handleSave} className="bg-green-600 text-white hover:bg-green-700 border-green-500">
                        Approve & Save
                    </GlassButton>
                </div>
            </div>

            {/* Form */}
            <div id="invoice-preview" className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-black/5 dark:border-white/5 p-8 space-y-8">

                {/* Top Fields */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Contact</label>
                        <input
                            type="text"
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            placeholder="Select contact..."
                            value={invoiceData.contact}
                            onChange={(e) => setInvoiceData({ ...invoiceData, contact: e.target.value })}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Issue Date</label>
                        <input
                            type="date"
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            value={invoiceData.issueDate}
                            onChange={(e) => setInvoiceData({ ...invoiceData, issueDate: e.target.value })}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Due Date</label>
                        <input
                            type="date"
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            value={invoiceData.dueDate}
                            onChange={(e) => setInvoiceData({ ...invoiceData, dueDate: e.target.value })}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Invoice #</label>
                        <input
                            type="text"
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            value={invoiceData.invoiceNumber}
                            onChange={(e) => setInvoiceData({ ...invoiceData, invoiceNumber: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Reference</label>
                        <input
                            type="text"
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            value={invoiceData.reference}
                            onChange={(e) => setInvoiceData({ ...invoiceData, reference: e.target.value })}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Branding</label>
                        <select
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            value={invoiceData.brandingTheme}
                            onChange={(e) => setInvoiceData({ ...invoiceData, brandingTheme: e.target.value })}
                        >
                            <option>Standard</option>
                            <option>Professional</option>
                            <option>Simple</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Currency</label>
                        <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 py-1">
                            <span className="text-muted-foreground font-medium">£</span>
                            <input
                                type="text"
                                className="w-full bg-transparent focus:outline-none"
                                value="British Pound"
                                readOnly
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase">Amounts are</label>
                        <select
                            className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                            value={invoiceData.amountsTaxInclusive ? "Tax Inclusive" : "Tax Exclusive"}
                            onChange={(e) => setInvoiceData({ ...invoiceData, amountsTaxInclusive: e.target.value === "Tax Inclusive" })}
                        >
                            <option>Tax Inclusive</option>
                            <option>Tax Exclusive</option>
                            <option>No Tax</option>
                        </select>
                    </div>
                </div>

                {/* Items Table */}
                <div className="mt-8">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                <th className="py-2 pl-2 w-8"></th>
                                <th className="py-2 w-1/4">Item</th>
                                <th className="py-2 w-1/4">Description</th>
                                <th className="py-2 w-20">Qty</th>
                                <th className="py-2 w-24">Price</th>
                                <th className="py-2 w-20">Disc %</th>
                                <th className="py-2 w-32">Account</th>
                                <th className="py-2 w-24">Tax Rate</th>
                                <th className="py-2 w-32 text-right pr-4">Amount GBP</th>
                                <th className="py-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {items.map((item) => (
                                <tr key={item.id} className="group hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                                    <td className="py-2 pl-2 cursor-grab text-muted-foreground opacity-0 group-hover:opacity-50">::</td>
                                    <td className="py-2 px-1">
                                        <input
                                            type="text"
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all"
                                            placeholder="Item code"
                                        />
                                    </td>
                                    <td className="py-2 px-1">
                                        <input
                                            type="text"
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all"
                                            placeholder="Description"
                                            value={item.description}
                                            onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                        />
                                    </td>
                                    <td className="py-2 px-1">
                                        <input
                                            type="number"
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all"
                                            value={item.quantity}
                                            onChange={(e) => handleItemChange(item.id, 'quantity', Number(e.target.value))}
                                        />
                                    </td>
                                    <td className="py-2 px-1">
                                        <input
                                            type="number"
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all"
                                            value={item.unitPrice}
                                            onChange={(e) => handleItemChange(item.id, 'unitPrice', Number(e.target.value))}
                                        />
                                    </td>
                                    <td className="py-2 px-1">
                                        <input
                                            type="number"
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all"
                                            value={item.discount}
                                            onChange={(e) => handleItemChange(item.id, 'discount', Number(e.target.value))}
                                        />
                                    </td>
                                    <td className="py-2 px-1">
                                        <select
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all text-sm"
                                            value={item.account}
                                            onChange={(e) => handleItemChange(item.id, 'account', e.target.value)}
                                        >
                                            <option>Sales</option>
                                            <option>Services</option>
                                            <option>Other Revenue</option>
                                        </select>
                                    </td>
                                    <td className="py-2 px-1">
                                        <select
                                            className="w-full bg-transparent p-1 rounded hover:bg-white dark:hover:bg-black focus:bg-white dark:focus:bg-black focus:ring-1 ring-blue-500 outline-none transition-all text-sm"
                                            value={item.taxRate}
                                            onChange={(e) => handleItemChange(item.id, 'taxRate', Number(e.target.value))}
                                        >
                                            <option value={20}>20% (VAT)</option>
                                            <option value={0}>0% (None)</option>
                                        </select>
                                    </td>
                                    <td className="py-2 text-right pr-4 font-medium">
                                        {item.amount.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}
                                    </td>
                                    <td className="py-2">
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="p-1 text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="mt-4 flex gap-4 relative">
                        <button onClick={addItem} className="bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/30 transition-colors flex items-center gap-2">
                            <Plus size={14} /> Add new line
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => setIsProductModalOpen(!isProductModalOpen)}
                                className="bg-black/5 dark:bg-white/5 text-muted-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex items-center gap-2"
                            >
                                <Box size={14} /> Add from products
                            </button>

                            {isProductModalOpen && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setIsProductModalOpen(false)} />
                                    <div className="absolute top-full left-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-xl shadow-xl z-20 overflow-hidden flex flex-col max-h-80">
                                        <div className="p-3 border-b border-black/5 dark:border-white/5">
                                            <div className="relative">
                                                <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                                <input
                                                    autoFocus
                                                    type="text"
                                                    placeholder="Search products..."
                                                    className="w-full bg-black/5 dark:bg-white/5 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    value={productSearch}
                                                    onChange={(e) => setProductSearch(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex-1 overflow-y-auto">
                                            {filteredProducts.map(product => (
                                                <button
                                                    key={product.id}
                                                    onClick={() => addProductToInvoice(product)}
                                                    className="w-full text-left px-4 py-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-b border-black/5 dark:border-white/5 last:border-0"
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <span className="font-medium text-sm text-foreground">{product.description}</span>
                                                        <span className="font-semibold text-xs text-blue-600">${product.price}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[10px] bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-muted-foreground">{product.code}</span>
                                                    </div>
                                                </button>
                                            ))}
                                            {filteredProducts.length === 0 && (
                                                <div className="p-4 text-center text-xs text-muted-foreground">
                                                    No products found.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Totals */}
                <div className="flex flex-col items-end gap-2 border-t border-gray-200 dark:border-gray-800 pt-6">
                    <div className="flex justify-between w-64 text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium">{totals.subtotal.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</span>
                    </div>
                    <div className="flex justify-between w-64 text-sm">
                        <span className="text-muted-foreground">Total VAT</span>
                        <span className="font-medium">{totals.tax.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</span>
                    </div>
                    <div className="flex justify-between w-64 text-lg font-bold border-t border-gray-200 dark:border-gray-800 pt-2 mt-1">
                        <span>Total</span>
                        <span>{totals.total.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}</span>
                    </div>
                </div>
            </div>

            {/* Preview Section */}
            <InvoicePreview data={invoiceData} items={items} totals={totals} />
        </div>
    );
}
