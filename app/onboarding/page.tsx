"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import {
    CheckCircle, User, Building2, Palette, ClipboardCheck,
    ArrowRight, ChevronLeft, Upload, X, Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types
interface OnboardingData {
    // Personal Info
    fullName: string;
    phone: string;
    companyName: string;
    // Business Address
    country: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    zip: string;
    // Branding
    logoUrl: string;
    primaryColor: string;
    accentColor: string;
}

type OnboardingStep = 'personal' | 'address' | 'branding' | 'review';

const STEPS: { id: OnboardingStep; title: string; icon: any; substeps?: string[] }[] = [
    { id: 'personal', title: 'Personal Info', icon: User, substeps: ['Your details', 'Company info'] },
    { id: 'address', title: 'Business Address', icon: Building2 },
    { id: 'branding', title: 'Your Branding', icon: Palette, substeps: ['Logo', 'Brand colors'] },
    { id: 'review', title: 'Review', icon: ClipboardCheck },
];

const COUNTRIES = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany',
    'France', 'Netherlands', 'South Africa', 'India', 'Other'
];

export default function OnboardingPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState<OnboardingStep>('personal');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [user, setUser] = useState<any>(null);

    // Form Data
    const [formData, setFormData] = useState<OnboardingData>({
        fullName: '',
        phone: '',
        companyName: '',
        country: 'United States',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zip: '',
        logoUrl: '',
        primaryColor: '#235039',
        accentColor: '#e9f7f2',
    });

    // Logo upload state
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');
    const [uploadingLogo, setUploadingLogo] = useState(false);

    // Check if user has already completed onboarding
    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                router.replace('/login');
                return;
            }

            setUser(session.user);

            // Check if onboarding is already completed
            const isCompleted = session.user.user_metadata?.onboarding_completed;
            if (isCompleted) {
                // Returning user - skip onboarding
                router.replace('/dashboard');
                return;
            }

            // Load any saved draft data
            const savedData = session.user.user_metadata?.onboarding_draft;
            if (savedData) {
                setFormData(prev => ({ ...prev, ...savedData }));
                if (savedData.logoUrl) {
                    setLogoPreview(savedData.logoUrl);
                }
            }

            // Pre-fill name from Google/email if available
            if (session.user.user_metadata?.full_name && !formData.fullName) {
                setFormData(prev => ({
                    ...prev,
                    fullName: session.user.user_metadata.full_name || ''
                }));
            }

            setIsLoading(false);
        };

        checkUser();
    }, [router]);

    // Auto-save draft to user metadata
    const saveDraft = async () => {
        if (!user) return;
        await supabase.auth.updateUser({
            data: { onboarding_draft: formData }
        });
    };

    // Save draft on form change (debounced)
    useEffect(() => {
        const timeout = setTimeout(saveDraft, 1000);
        return () => clearTimeout(timeout);
    }, [formData]);

    const updateField = (field: keyof OnboardingData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const getStepIndex = (step: OnboardingStep) => STEPS.findIndex(s => s.id === step);
    const currentStepIndex = getStepIndex(currentStep);

    const canProceed = () => {
        switch (currentStep) {
            case 'personal':
                return formData.fullName.trim().length > 0 && formData.companyName.trim().length > 0;
            case 'address':
                return formData.addressLine1.trim().length > 0 && formData.city.trim().length > 0;
            case 'branding':
                return true; // Optional
            case 'review':
                return true;
            default:
                return false;
        }
    };

    const handleNext = () => {
        const nextIndex = currentStepIndex + 1;
        if (nextIndex < STEPS.length) {
            setCurrentStep(STEPS[nextIndex].id);
        }
    };

    const handleBack = () => {
        const prevIndex = currentStepIndex - 1;
        if (prevIndex >= 0) {
            setCurrentStep(STEPS[prevIndex].id);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));

        // Upload to Supabase Storage
        setUploadingLogo(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${user?.id}-logo-${Date.now()}.${fileExt}`;

            const { data, error } = await supabase.storage
                .from('logos')
                .upload(fileName, file, { upsert: true });

            if (error) throw error;

            const { data: { publicUrl } } = supabase.storage
                .from('logos')
                .getPublicUrl(fileName);

            updateField('logoUrl', publicUrl);
        } catch (err) {
            console.error('Logo upload failed:', err);
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleComplete = async () => {
        setIsSaving(true);
        try {
            // Save all data to user metadata
            const { error } = await supabase.auth.updateUser({
                data: {
                    onboarding_completed: true,
                    onboarding_draft: null, // Clear draft
                    business_profile: {
                        fullName: formData.fullName,
                        phone: formData.phone,
                        companyName: formData.companyName,
                        address: {
                            country: formData.country,
                            line1: formData.addressLine1,
                            line2: formData.addressLine2,
                            city: formData.city,
                            state: formData.state,
                            zip: formData.zip,
                        },
                        branding: {
                            logoUrl: formData.logoUrl,
                            primaryColor: formData.primaryColor,
                            accentColor: formData.accentColor,
                        }
                    }
                }
            });

            if (error) throw error;

            router.push('/dashboard');
            router.refresh();
        } catch (err) {
            console.error('Failed to complete onboarding:', err);
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex bg-white font-sans">

            {/* ===== LEFT SIDEBAR: Progress ===== */}
            <aside className="w-80 bg-[#FAFAFA] border-r border-gray-100 flex-col p-8 hidden lg:flex">

                {/* Logo */}
                <div className="mb-12">
                    <img
                        src="https://ik.imagekit.io/o4knhlrim/Untitled_design__1_-removebg-preview.png?updatedAt=1769375711260"
                        alt="Bookify"
                        className="h-12 object-contain"
                    />
                </div>

                {/* Steps */}
                <nav className="flex-1 space-y-2">
                    {STEPS.map((step, idx) => {
                        const isCompleted = idx < currentStepIndex;
                        const isCurrent = step.id === currentStep;
                        const isPending = idx > currentStepIndex;
                        const Icon = step.icon;

                        return (
                            <div key={step.id}>
                                <div
                                    className={cn(
                                        "flex items-center gap-4 p-3 rounded-xl transition-all cursor-pointer",
                                        isCurrent && "bg-white shadow-sm border border-gray-100",
                                        isPending && "opacity-50"
                                    )}
                                    onClick={() => isCompleted && setCurrentStep(step.id)}
                                >
                                    <div className={cn(
                                        "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-colors",
                                        isCompleted ? "bg-green-500 text-white" :
                                            isCurrent ? "bg-blue-500 text-white" :
                                                "bg-gray-200 text-gray-500"
                                    )}>
                                        {isCompleted ? <CheckCircle size={16} /> : <Icon size={16} />}
                                    </div>
                                    <span className={cn(
                                        "font-medium text-sm",
                                        isCurrent ? "text-gray-900" :
                                            isCompleted ? "text-gray-700" :
                                                "text-gray-400"
                                    )}>
                                        {step.title}
                                    </span>
                                </div>

                                {/* Substeps */}
                                {step.substeps && isCurrent && (
                                    <div className="ml-12 mt-2 space-y-1">
                                        {step.substeps.map((sub, i) => (
                                            <p key={i} className="text-xs text-blue-600 font-medium">• {sub}</p>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Progress */}
                <div className="mt-auto pt-6 border-t border-gray-200">
                    <div className="flex justify-between text-xs mb-2">
                        <span className="text-gray-500">Progress</span>
                        <span className="font-bold text-gray-900">{Math.round(((currentStepIndex) / STEPS.length) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-blue-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentStepIndex) / STEPS.length) * 100}%` }}
                            transition={{ duration: 0.4 }}
                        />
                    </div>
                </div>
            </aside>

            {/* ===== MAIN CONTENT ===== */}
            <main className="flex-1 flex flex-col p-8 lg:p-16 overflow-y-auto">

                {/* Back Button */}
                {currentStepIndex > 0 && (
                    <button
                        onClick={handleBack}
                        className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors self-start"
                    >
                        <ChevronLeft size={18} /> Back
                    </button>
                )}

                <div className="max-w-2xl w-full mx-auto flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            {/* ===== STEP: Personal Info ===== */}
                            {currentStep === 'personal' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Let's get to know you better</h1>
                                        <p className="text-gray-500">Share your details to personalize your experience.</p>
                                    </div>

                                    <div className="space-y-6">
                                        <h3 className="font-semibold text-gray-900">Share your details</h3>

                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">Your full name *</label>
                                            <input
                                                type="text"
                                                value={formData.fullName}
                                                onChange={(e) => updateField('fullName', e.target.value)}
                                                placeholder="John Doe"
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">Phone (optional)</label>
                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) => updateField('phone', e.target.value)}
                                                placeholder="+1 (555) 000-0000"
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">Company name *</label>
                                            <input
                                                type="text"
                                                value={formData.companyName}
                                                onChange={(e) => updateField('companyName', e.target.value)}
                                                placeholder="Acme Inc."
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ===== STEP: Business Address ===== */}
                            {currentStep === 'address' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Business Address</h1>
                                        <p className="text-gray-500">This appears on your invoices and documents.</p>
                                    </div>

                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">Country</label>
                                            <select
                                                value={formData.country}
                                                onChange={(e) => updateField('country', e.target.value)}
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all appearance-none cursor-pointer"
                                            >
                                                {COUNTRIES.map(c => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">Address line 1 *</label>
                                            <input
                                                type="text"
                                                value={formData.addressLine1}
                                                onChange={(e) => updateField('addressLine1', e.target.value)}
                                                placeholder="123 Main Street"
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">Address line 2</label>
                                            <input
                                                type="text"
                                                value={formData.addressLine2}
                                                onChange={(e) => updateField('addressLine2', e.target.value)}
                                                placeholder="Suite 100"
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm text-gray-500 mb-2">City *</label>
                                            <input
                                                type="text"
                                                value={formData.city}
                                                onChange={(e) => updateField('city', e.target.value)}
                                                placeholder="New York"
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm text-gray-500 mb-2">State</label>
                                                <input
                                                    type="text"
                                                    value={formData.state}
                                                    onChange={(e) => updateField('state', e.target.value)}
                                                    placeholder="NY"
                                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm text-gray-500 mb-2">Zip</label>
                                                <input
                                                    type="text"
                                                    value={formData.zip}
                                                    onChange={(e) => updateField('zip', e.target.value)}
                                                    placeholder="10001"
                                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ===== STEP: Branding ===== */}
                            {currentStep === 'branding' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Branding</h1>
                                        <p className="text-gray-500">Customize your invoices with your brand.</p>
                                    </div>

                                    {/* Logo Upload */}
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-gray-900">Logo</h3>

                                        <div className="border border-gray-200 rounded-xl p-6 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                {logoPreview ? (
                                                    <img src={logoPreview} alt="Logo" className="h-12 w-auto object-contain" />
                                                ) : (
                                                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                                                        <Upload size={20} />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-medium text-gray-900">{logoFile?.name || 'No logo uploaded'}</p>
                                                    <p className="text-xs text-gray-500">{logoFile ? `${(logoFile.size / 1024).toFixed(1)} KB` : 'Upload your company logo'}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {uploadingLogo && <Loader2 className="animate-spin text-blue-500" size={18} />}
                                                <label className="text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                                                    {logoPreview ? 'Replace' : 'Upload'}
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleLogoUpload}
                                                        className="hidden"
                                                    />
                                                </label>
                                                {logoPreview && (
                                                    <button
                                                        onClick={() => { setLogoFile(null); setLogoPreview(''); updateField('logoUrl', ''); }}
                                                        className="text-sm font-medium text-red-600 hover:text-red-700"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Brand Colors */}
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-gray-900">Brand Color</h3>

                                        <div className="space-y-4">
                                            <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-gray-500">Primary brand color</p>
                                                    <p className="font-mono font-medium text-gray-900">{formData.primaryColor}</p>
                                                </div>
                                                <input
                                                    type="color"
                                                    value={formData.primaryColor}
                                                    onChange={(e) => updateField('primaryColor', e.target.value)}
                                                    className="w-10 h-10 rounded-lg cursor-pointer border-0"
                                                />
                                            </div>

                                            <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-gray-500">Accent color</p>
                                                    <p className="font-mono font-medium text-gray-900">{formData.accentColor}</p>
                                                </div>
                                                <input
                                                    type="color"
                                                    value={formData.accentColor}
                                                    onChange={(e) => updateField('accentColor', e.target.value)}
                                                    className="w-10 h-10 rounded-lg cursor-pointer border-0"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ===== STEP: Review ===== */}
                            {currentStep === 'review' && (
                                <div className="space-y-8">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Review your information</h1>
                                        <p className="text-gray-500">Make sure everything looks correct before finishing.</p>
                                    </div>

                                    {/* Personal Info Review */}
                                    <div className="border border-gray-200 rounded-xl p-6 space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-semibold text-gray-900">Personal Info</h3>
                                            <button
                                                onClick={() => setCurrentStep('personal')}
                                                className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">Full Name</p>
                                                <p className="font-medium text-gray-900">{formData.fullName || '—'}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Phone</p>
                                                <p className="font-medium text-gray-900">{formData.phone || '—'}</p>
                                            </div>
                                            <div className="col-span-2">
                                                <p className="text-gray-500">Company</p>
                                                <p className="font-medium text-gray-900">{formData.companyName || '—'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Address Review */}
                                    <div className="border border-gray-200 rounded-xl p-6 space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-semibold text-gray-900">Business Address</h3>
                                            <button
                                                onClick={() => setCurrentStep('address')}
                                                className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-medium text-gray-900">
                                                {formData.addressLine1}{formData.addressLine2 && `, ${formData.addressLine2}`}
                                            </p>
                                            <p className="text-gray-500">
                                                {formData.city}{formData.state && `, ${formData.state}`} {formData.zip}
                                            </p>
                                            <p className="text-gray-500">{formData.country}</p>
                                        </div>
                                    </div>

                                    {/* Branding Review */}
                                    <div className="border border-gray-200 rounded-xl p-6 space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-semibold text-gray-900">Branding</h3>
                                            <button
                                                onClick={() => setCurrentStep('branding')}
                                                className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            {logoPreview ? (
                                                <img src={logoPreview} alt="Logo" className="h-10 w-auto object-contain" />
                                            ) : (
                                                <span className="text-sm text-gray-500">No logo</span>
                                            )}
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-6 h-6 rounded-full border border-gray-200"
                                                    style={{ backgroundColor: formData.primaryColor }}
                                                />
                                                <div
                                                    className="w-6 h-6 rounded-full border border-gray-200"
                                                    style={{ backgroundColor: formData.accentColor }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Continue Button */}
                <div className="mt-auto pt-8 max-w-2xl w-full mx-auto">
                    <button
                        onClick={currentStep === 'review' ? handleComplete : handleNext}
                        disabled={!canProceed() || isSaving}
                        className={cn(
                            "w-full font-semibold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2",
                            currentStep === 'review'
                                ? "bg-green-600 hover:bg-green-700 text-white shadow-green-600/20"
                                : "bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/20",
                            (!canProceed() || isSaving) && "opacity-50 cursor-not-allowed"
                        )}
                    >
                        {isSaving ? (
                            <>
                                <Loader2 className="animate-spin" size={18} />
                                Saving...
                            </>
                        ) : currentStep === 'review' ? (
                            'Complete Setup'
                        ) : (
                            <>
                                Continue
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </div>
            </main>
        </div>
    );
}
