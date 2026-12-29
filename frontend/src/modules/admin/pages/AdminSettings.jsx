import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Card from '@shared/components/ui/Card';
import {
    Save,
    Settings,
    Globe,
    Building2,
    Share2,
    Smartphone,
    Search,
    Upload,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    Facebook,
    Twitter,
    Instagram,
    Linkedin,
    Youtube,
    Loader2,
    X,
    MessageSquare,
    Clock,
    Store,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@shared/components/ui/Toast';
import MapPicker from '@shared/components/MapPicker';
import { adminSettingsApi } from '../services/api/settingsApi';
import { useSettings } from '@core/context/SettingsContext';

const AdminSettings = () => {
    const normalizeProductApprovalConfig = (raw) => {
        const config = raw?.productApproval || raw || {};
        return {
            sellerCreateRequiresApproval: Boolean(config.sellerCreateRequiresApproval),
            sellerEditRequiresApproval: Boolean(config.sellerEditRequiresApproval),
        };
    };

    const { refetch } = useSettings();
    const { showToast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();

    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const initialTab = searchParams.get('tab') || (typeof window !== 'undefined' ? localStorage.getItem('admin_settings_active_tab') : null) || 'general';
    const [activeTab, setActiveTabState] = useState(initialTab);

    const setActiveTab = (tab) => {
        setActiveTabState(tab);
        try {
            localStorage.setItem('admin_settings_active_tab', tab);
        } catch (_) {}
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.set('tab', tab);
            return next;
        }, { replace: true });
    };

    const [logoUploading, setLogoUploading] = useState(false);
    const [faviconUploading, setFaviconUploading] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const logoInputRef = useRef(null);
    const faviconInputRef = useRef(null);

    /** @type {any} */
    const defaultSettings = {
        appName: 'Kubera',
        supportEmail: '',
        supportPhone: '',
        currencySymbol: '₹',
        currencyCode: 'INR',
        timezone: 'Asia/Kolkata',
        logoUrl: '',
        faviconUrl: '',
        primaryColor: '#0ea5e9',
        secondaryColor: '#64748b',
        companyName: 'Kubera',
        taxId: '',
        address: '',
        facebook: '',
        twitter: '',
        instagram: '',
        linkedin: '',
        youtube: '',
        playStoreLink: '',
        appStoreLink: '',
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        keywords: [],
        returnDeliveryCommission: 0,
        storeLocation: {
            lat: null,
            lng: null,
            address: '',
        },
        deliveryRadiusKm: 10,
        enforceDeliveryRadius: true,
        deliveryEtaText: '15-30 min',
        isStoreManuallyClosed: false,
        enforceStoreHours: true,
        storeOpeningTime: '06:00',
        storeClosingTime: '23:00',
        lowStockAlertsEnabled: true,
        productApproval: {
            sellerCreateRequiresApproval: false,
            sellerEditRequiresApproval: false,
        },
        categoriesBanner: {
            image: '',
            badgeText: 'KIRANA STORE',
            title: 'Everything you need, in one place',
            buttonText: 'Shop Now',
            buttonLink: '/',
            isVisible: true,
        },
        homeVideoBanner: {
            videoUrl: '',
            isVisible: false,
        },
    };

    const getInitialSettings = () => {
        try {
            const cached = typeof window !== 'undefined' ? localStorage.getItem('admin_settings_form_cache') : null;
            if (cached) {
                const parsed = JSON.parse(cached);
                if (parsed && typeof parsed === 'object') {
                    return { ...defaultSettings, ...parsed };
                }
            }
        } catch (_) {}
        return defaultSettings;
    };

    const [settings, setSettings] = useState(getInitialSettings);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await adminSettingsApi.getSettings();
                const data = res.data?.result ?? res.data;
                if (data) {
                    const merged = {
                        ...defaultSettings,
                        ...data,
                        productApproval: normalizeProductApprovalConfig(data || {}),
                        keywords: Array.isArray(data.keywords) ? data.keywords : (data.metaKeywords ? data.metaKeywords.split(',').map(k => k.trim()).filter(Boolean) : []),
                        returnDeliveryCommission: data.returnDeliveryCommission ?? 0,
                        storeLocation: {
                            lat: data.storeLocation?.lat ?? null,
                            lng: data.storeLocation?.lng ?? null,
                            address: data.storeLocation?.address || '',
                        },
                        deliveryRadiusKm: data.deliveryRadiusKm ?? 10,
                        enforceDeliveryRadius: data.enforceDeliveryRadius !== false,
                        deliveryEtaText: data.deliveryEtaText || '15-30 min',
                        isStoreManuallyClosed: Boolean(data.isStoreManuallyClosed),
                        enforceStoreHours: data.enforceStoreHours !== false,
                        storeOpeningTime: data.storeOpeningTime || '06:00',
                        storeClosingTime: data.storeClosingTime || '23:00',
                        categoriesBanner: {
                            ...defaultSettings.categoriesBanner,
                            ...(data.categoriesBanner || {}),
                        },
                        homeVideoBanner: {
                            ...defaultSettings.homeVideoBanner,
                            ...(data.homeVideoBanner || {}),
                        },
                    };
                    setSettings(merged);
                    try {
                        localStorage.setItem('admin_settings_form_cache', JSON.stringify(merged));
                    } catch (_) {}
                }
            } catch (error) {
                console.error("Failed to load settings", error);
                showToast('Failed to load settings', 'error');
            } finally {
                setIsLoading(false);
            }
        };
        fetchSettings();
    }, [showToast]);

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const payload = {
                ...settings,
                keywords: Array.isArray(settings.keywords) ? settings.keywords : (settings.metaKeywords ? settings.metaKeywords.split(',').map(k => k.trim()).filter(Boolean) : []),
            };
            const res = await adminSettingsApi.updateSettings(payload);
            const updatedData = res.data?.result ?? res.data;
            
            if (updatedData) {
                const merged = {
                    ...settings,
                    ...updatedData,
                    productApproval: normalizeProductApprovalConfig(updatedData),
                };
                setSettings(merged);
                try {
                    localStorage.setItem('admin_settings_form_cache', JSON.stringify(merged));
                } catch (_) {}
            }
            await refetch({ forceRefresh: true });
            showToast('Settings updated successfully', 'success');
        } catch (error) {
            console.error("Failed to update settings", error);
            const msg = error.response?.data?.message || error.message || 'Failed to update settings';
            showToast(msg, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleInputChange = (field, value) => {
        setSettings(prev => ({ ...prev, [field]: value }));
    };

    const handleProductApprovalToggle = (field) => {
        setSettings((prev) => ({
            ...prev,
            productApproval: {
                ...(prev.productApproval || {}),
                [field]: !Boolean(prev.productApproval?.[field]),
            },
        }));
    };

    const handleLogoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file (PNG, JPG, etc.)', 'error');
            return;
        }
        setLogoUploading(true);
        try {
            const fd = new FormData();
            fd.append('image', file);
            const res = await adminSettingsApi.uploadSettingsImage(fd, 'logo');
            const url = res.data?.result?.url || res.data?.url;
            if (url) {
                handleInputChange('logoUrl', url);
                const nextSettings = { ...settings, logoUrl: url };
                setSettings(nextSettings);
                try {
                    localStorage.setItem('admin_settings_form_cache', JSON.stringify(nextSettings));
                } catch (_) {}
                try {
                    await adminSettingsApi.updateSettings(nextSettings);
                    await refetch({ forceRefresh: true });
                    showToast('Logo uploaded and saved successfully!', 'success');
                } catch (persistErr) {
                    console.error("Auto-save failed:", persistErr);
                    showToast('Logo uploaded. Click Save Changes to apply.', 'info');
                }
            } else throw new Error('No URL returned');
        } catch (err) {
            console.error(err);
            showToast(err.response?.data?.message || 'Failed to upload logo', 'error');
        } finally {
            setLogoUploading(false);
            e.target.value = '';
        }
    };

    const handleFaviconUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file (PNG, ICO, etc.)', 'error');
            return;
        }
        setFaviconUploading(true);
        try {
            const fd = new FormData();
            fd.append('image', file);
            const res = await adminSettingsApi.uploadSettingsImage(fd, 'favicon');
            const url = res.data?.result?.url || res.data?.url;
            if (url) {
                handleInputChange('faviconUrl', url);
                const nextSettings = { ...settings, faviconUrl: url };
                setSettings(nextSettings);
                try {
                    localStorage.setItem('admin_settings_form_cache', JSON.stringify(nextSettings));
                } catch (_) {}
                try {
                    await adminSettingsApi.updateSettings(nextSettings);
                    await refetch({ forceRefresh: true });
                    showToast('Favicon uploaded and saved successfully!', 'success');
                } catch (persistErr) {
                    console.error("Auto-save failed:", persistErr);
                    showToast('Favicon uploaded. Click Save Changes to apply.', 'info');
                }
            } else throw new Error('No URL returned');
        } catch (err) {
            console.error(err);
            showToast(err.response?.data?.message || 'Failed to upload favicon', 'error');
        } finally {
            setFaviconUploading(false);
            e.target.value = '';
        }
    };

    const [bannerUploading, setBannerUploading] = useState(false);
    const bannerInputRef = useRef(null);

    const handleBannerChange = (field, value) => {
        setSettings(prev => ({
            ...prev,
            categoriesBanner: {
                ...(prev.categoriesBanner || {}),
                [field]: value
            }
        }));
    };

    const handleBannerUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file (PNG, JPG, etc.)', 'error');
            return;
        }
        setBannerUploading(true);
        try {
            const fd = new FormData();
            fd.append('image', file);
            const res = await adminSettingsApi.uploadSettingsImage(fd, 'categoriesBanner');
            const url = res.data?.result?.url || res.data?.url;
            if (url) {
                handleBannerChange('image', url);
                showToast('Banner image uploaded. Click Save Changes to apply.', 'success');
            } else throw new Error('No URL returned');
        } catch (err) {
            console.error(err);
            showToast(err.response?.data?.message || 'Failed to upload banner image', 'error');
        } finally {
            setBannerUploading(false);
            e.target.value = '';
        }
    };

    const [videoBannerUploading, setVideoBannerUploading] = useState(false);
    const videoBannerInputRef = useRef(null);

    const handleVideoBannerChange = (field, value) => {
        setSettings(prev => ({
            ...prev,
            homeVideoBanner: {
                ...(prev.homeVideoBanner || {}),
                [field]: value
            }
        }));
    };

    const handleVideoBannerUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('video/')) {
            showToast('Please select a video file (MP4, WebM, etc.)', 'error');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showToast('Video size exceeds 10 MB limit', 'error');
            return;
        }
        setVideoBannerUploading(true);
        try {
            const fd = new FormData();
            fd.append('image', file); // Multer uses 'image' or 'file' in settings API
            const res = await adminSettingsApi.uploadSettingsImage(fd, 'homeVideoBanner');
            const url = res.data?.result?.url || res.data?.url;
            if (url) {
                handleVideoBannerChange('videoUrl', url);
                showToast('Video banner uploaded. Click Save Changes to apply.', 'success');
            } else throw new Error('No URL returned');
        } catch (err) {
            console.error(err);
            showToast(err.response?.data?.message || 'Failed to upload video', 'error');
        } finally {
            setVideoBannerUploading(false);
            e.target.value = '';
        }
    };

    const tabs = [
        { id: 'general', label: 'General', icon: Settings },
        { id: 'storeDelivery', label: 'Store & Delivery', icon: Store },
        { id: 'branding', label: 'Branding', icon: Globe },
        { id: 'legal', label: 'Legal & Contact', icon: Building2 },
        { id: 'social', label: 'Social & Apps', icon: Share2 },
        { id: 'seo', label: 'SEO & Meta', icon: Search },
        { id: 'categoriesBanner', label: 'Categories Banner', icon: Smartphone },
        { id: 'homeVideoBanner', label: 'Video Banner', icon: Youtube },
    ];

    return (
        <div className="ds-section-spacing animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-1">
                <div>
                    <h1 className="ds-h1 flex items-center gap-3">
                        Platform Settings
                        <div className="p-2 bg-slate-100 rounded-xl">
                            <Settings className="h-5 w-5 text-slate-600" />
                        </div>
                    </h1>
                    <p className="ds-description mt-1">Manage global configurations, branding, and legal information.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        to="/admin/whatsapp"
                        className="flex items-center gap-2 px-5 py-4 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-sm active:scale-95"
                    >
                        <MessageSquare className="h-4 w-4 text-emerald-600" />
                        WhatsApp Business
                    </Link>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className={cn(
                            "flex items-center gap-2 px-8 py-4 bg-black text-primary-foreground rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-brand-200 hover:shadow-brand-300 active:scale-95 active:shadow-inner",
                            isSaving ? "opacity-70 cursor-wait" : "hover:bg-brand-700"
                        )}
                    >
                        {isSaving ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Save className="h-5 w-5" />
                        )}
                        {isSaving ? 'Updating...' : 'Save All Changes'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-3 space-y-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left",
                                activeTab === tab.id
                                    ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200 shadow-sm"
                                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            )}
                        >
                            <tab.icon className={cn("h-4 w-4", activeTab === tab.id ? "text-brand-600" : "text-slate-400")} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="lg:col-span-9 space-y-6">

                    {isLoading && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden">
                            <div className="p-8 flex items-center justify-center">
                                <div className="h-8 w-8 border-2 border-slate-200 border-t-slate-500 rounded-full animate-spin" />
                            </div>
                        </Card>
                    )}

                    {/* General Settings */}
                    {activeTab === 'storeDelivery' && (
                        <Card className="p-6 md:p-8 border-none shadow-sm ring-1 ring-slate-100 rounded-3xl space-y-8 animate-in fade-in duration-300">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                                <div>
                                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <Store className="h-5 w-5 text-brand-600" />
                                        Store Location, Radius & Timings
                                    </h3>
                                    <p className="text-xs font-medium text-slate-500 mt-1">
                                        Control your shop pin, delivery radius (e.g. 10 km), ETA, and open/close schedule. Delivery charges can be edited in Billing &amp; Charges.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                    Save Store Settings
                                </button>
                            </div>

                            {/* Store Open / Manual Close */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">Close Store Manually</p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Turn ON to immediately close the store for customers (shows Store Closed + timings).
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleInputChange('isStoreManuallyClosed', !settings.isStoreManuallyClosed)}
                                        className={cn(
                                            "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
                                            settings.isStoreManuallyClosed ? "bg-rose-500" : "bg-emerald-500"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200",
                                                settings.isStoreManuallyClosed ? "translate-x-5" : "translate-x-0"
                                            )}
                                        />
                                    </button>
                                </div>

                                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">Enforce Store Timings</p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Automatically show Store Closed outside opening and closing hours.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleInputChange('enforceStoreHours', !settings.enforceStoreHours)}
                                        className={cn(
                                            "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
                                            settings.enforceStoreHours ? "bg-brand-600" : "bg-slate-300"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200",
                                                settings.enforceStoreHours ? "translate-x-5" : "translate-x-0"
                                            )}
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Opening & Closing Times */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5" /> Opening Time (IST)
                                    </label>
                                    <input
                                        type="time"
                                        value={settings.storeOpeningTime || '06:00'}
                                        onChange={(e) => handleInputChange('storeOpeningTime', e.target.value)}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-500/20"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5" /> Closing Time (IST)
                                    </label>
                                    <input
                                        type="time"
                                        value={settings.storeClosingTime || '23:00'}
                                        onChange={(e) => handleInputChange('storeClosingTime', e.target.value)}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-500/20"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                        Delivery ETA Text
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.deliveryEtaText || ''}
                                        onChange={(e) => handleInputChange('deliveryEtaText', e.target.value)}
                                        placeholder="e.g. 15-30 min"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-500/20"
                                    />
                                </div>
                            </div>

                            {/* Delivery Radius */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                        Delivery Radius (km)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="500"
                                        step="0.5"
                                        value={settings.deliveryRadiusKm ?? 10}
                                        onChange={(e) => handleInputChange('deliveryRadiusKm', e.target.value === '' ? 0 : Number(e.target.value))}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-500/20"
                                    />
                                    <p className="text-[11px] text-slate-400">
                                        Customers outside this radius will see &ldquo;We don&apos;t deliver here yet&rdquo;.
                                    </p>
                                </div>
                                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">Enforce Delivery Radius</p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Block orders and catalog outside the configured delivery radius.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleInputChange('enforceDeliveryRadius', !settings.enforceDeliveryRadius)}
                                        className={cn(
                                            "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
                                            settings.enforceDeliveryRadius ? "bg-brand-600" : "bg-slate-300"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200",
                                                settings.enforceDeliveryRadius ? "translate-x-5" : "translate-x-0"
                                            )}
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Store Map Pin */}
                            <div className="pt-4 border-t border-slate-100 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                                            <MapPin className="h-4 w-4 text-brand-600" />
                                            Store Location (Map Pin)
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Set your shop coordinates so distance is measured accurately from here.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsMapOpen(true)}
                                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all"
                                    >
                                        <MapPin className="h-4 w-4" />
                                        Pick on Map
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Latitude</label>
                                        <input
                                            type="number"
                                            step="any"
                                            value={settings.storeLocation?.lat ?? ''}
                                            onChange={(e) => handleInputChange('storeLocation', {
                                                ...(settings.storeLocation || {}),
                                                lat: e.target.value === '' ? null : Number(e.target.value),
                                            })}
                                            placeholder="e.g. 22.7196"
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Longitude</label>
                                        <input
                                            type="number"
                                            step="any"
                                            value={settings.storeLocation?.lng ?? ''}
                                            onChange={(e) => handleInputChange('storeLocation', {
                                                ...(settings.storeLocation || {}),
                                                lng: e.target.value === '' ? null : Number(e.target.value),
                                            })}
                                            placeholder="e.g. 75.8577"
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Shop Address Label</label>
                                        <input
                                            type="text"
                                            value={settings.storeLocation?.address || ''}
                                            onChange={(e) => handleInputChange('storeLocation', {
                                                ...(settings.storeLocation || {}),
                                                address: e.target.value,
                                            })}
                                            placeholder="Enter shop landmark / address"
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800"
                                        />
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'general' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                    General Information
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('branding')}
                                    className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                                >
                                    <Globe className="h-3.5 w-3.5" />
                                    Edit Branding & Logo
                                </button>
                            </div>
                            <div className="p-8 space-y-6">
                                {/* Branding Quick Preview Banner */}
                                <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-brand-50/30 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center p-1.5 overflow-hidden">
                                            {settings.logoUrl ? (
                                                <img src={settings.logoUrl} alt="Active Logo" className="h-full w-full object-contain" />
                                            ) : (
                                                <span className="text-xs font-black text-slate-400">No Logo</span>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Active Brand</p>
                                            <h4 className="text-base font-black text-slate-900 leading-tight">
                                                {settings.appName || 'Kubera'}
                                            </h4>
                                            <p className="text-[11px] font-medium text-slate-500">
                                                {settings.logoUrl ? 'Custom logo active' : 'Default text branding active'}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('branding')}
                                        className="text-xs font-black text-white bg-black hover:bg-slate-800 px-4 py-2.5 rounded-xl shadow-sm transition-all"
                                    >
                                        Change Logo / Colors →
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">App Name</label>
                                        <input
                                            type="text"
                                            value={settings.appName}
                                            onChange={(e) => handleInputChange('appName', e.target.value)}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                        />
                                    </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Support Email</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            type="email"
                                            value={settings.supportEmail}
                                            onChange={(e) => handleInputChange('supportEmail', e.target.value)}
                                            className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Support Phone</label>
                                    <div className="relative group">
                                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            type="text"
                                            value={settings.supportPhone}
                                            onChange={(e) => handleInputChange('supportPhone', e.target.value)}
                                            className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Currency Symbol</label>
                                    <input
                                        type="text"
                                        value={settings.currencySymbol}
                                        onChange={(e) => handleInputChange('currencySymbol', e.target.value)}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                    />
                                </div>
                                <div className="md:col-span-2 rounded-2xl bg-slate-50 border border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">Auto Low Stock Alerts</p>
                                        <p className="text-xs font-bold text-slate-500 mt-1">
                                            Automatically notify sellers when any product stock drops to its low-stock threshold.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={settings.lowStockAlertsEnabled}
                                        onClick={() => handleInputChange('lowStockAlertsEnabled', !settings.lowStockAlertsEnabled)}
                                        className={cn(
                                            "relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-200",
                                            settings.lowStockAlertsEnabled ? "bg-emerald-500" : "bg-slate-300"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200",
                                                settings.lowStockAlertsEnabled ? "translate-x-7" : "translate-x-1"
                                            )}
                                        />
                                    </button>
                                </div>
                                <div className="md:col-span-2 rounded-2xl bg-slate-50 border border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">Require approval for new seller products</p>
                                        <p className="text-xs font-bold text-slate-500 mt-1">
                                            When enabled, newly added seller products remain hidden until approved by admin.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={Boolean(settings.productApproval?.sellerCreateRequiresApproval)}
                                        onClick={() => handleProductApprovalToggle('sellerCreateRequiresApproval')}
                                        className={cn(
                                            "relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-200",
                                            settings.productApproval?.sellerCreateRequiresApproval ? "bg-emerald-500" : "bg-slate-300"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200",
                                                settings.productApproval?.sellerCreateRequiresApproval ? "translate-x-7" : "translate-x-1"
                                            )}
                                        />
                                    </button>
                                </div>
                                <div className="md:col-span-2 rounded-2xl bg-slate-50 border border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">Require approval for seller product edits</p>
                                        <p className="text-xs font-bold text-slate-500 mt-1">
                                            When enabled, seller changes to existing products remain hidden until approved by admin.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={Boolean(settings.productApproval?.sellerEditRequiresApproval)}
                                        onClick={() => handleProductApprovalToggle('sellerEditRequiresApproval')}
                                        className={cn(
                                            "relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-200",
                                            settings.productApproval?.sellerEditRequiresApproval ? "bg-emerald-500" : "bg-slate-300"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200",
                                                settings.productApproval?.sellerEditRequiresApproval ? "translate-x-7" : "translate-x-1"
                                            )}
                                        />
                                    </button>
                                </div>
                            </div>
                            </div>
                        </Card>
                    )}

                    {/* Branding Settings */}
                    {activeTab === 'branding' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                    Visual Identity
                                </h3>
                            </div>
                            <div className="p-8 space-y-8">
                                <input type="file" ref={logoInputRef} accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                <input type="file" ref={faviconInputRef} accept="image/*" className="hidden" onChange={handleFaviconUpload} />
                                
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">App / Platform Name</label>
                                    <input
                                        type="text"
                                        value={settings.appName}
                                        onChange={(e) => handleInputChange('appName', e.target.value)}
                                        placeholder="e.g. OrangeBasket"
                                        className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all placeholder:text-slate-400"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">App Logo</label>
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => !logoUploading && logoInputRef.current?.click()}
                                            onKeyDown={(e) => e.key === 'Enter' && !logoUploading && logoInputRef.current?.click()}
                                            className={cn(
                                                "h-40 w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all group overflow-hidden",
                                                settings.logoUrl ? "border-slate-200 bg-slate-50/50" : "border-slate-200 hover:border-brand-500/50 hover:bg-brand-50/10 cursor-pointer"
                                            )}
                                        >
                                            {logoUploading ? (
                                                <Loader2 className="h-10 w-10 text-brand-600 animate-spin" />
                                            ) : settings.logoUrl ? (
                                                <>
                                                    <img src={settings.logoUrl} alt="App logo" className="max-h-24 w-auto object-contain" />
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-slate-500">Click to replace</span>
                                                        <button type="button" onClick={(e) => { e.stopPropagation(); handleInputChange('logoUrl', ''); }} className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-600" title="Remove logo"><X className="h-4 w-4" /></button>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <Upload className="h-5 w-5 text-slate-400 group-hover:text-brand-600" />
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-400 group-hover:text-brand-600">Click to upload logo</span>
                                                </>
                                            )}
                                        </div>
                                        <input type="url" value={settings.logoUrl} onChange={(e) => handleInputChange('logoUrl', e.target.value)} placeholder="Or paste logo URL" className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/20" />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Favicon</label>
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => !faviconUploading && faviconInputRef.current?.click()}
                                            onKeyDown={(e) => e.key === 'Enter' && !faviconUploading && faviconInputRef.current?.click()}
                                            className={cn(
                                                "h-40 w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all group overflow-hidden",
                                                settings.faviconUrl ? "border-slate-200 bg-slate-50/50" : "border-slate-200 hover:border-brand-500/50 hover:bg-brand-50/10 cursor-pointer"
                                            )}
                                        >
                                            {faviconUploading ? (
                                                <Loader2 className="h-10 w-10 text-brand-600 animate-spin" />
                                            ) : settings.faviconUrl ? (
                                                <>
                                                    <img src={settings.faviconUrl} alt="Favicon" className="max-h-16 w-auto object-contain" />
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-slate-500">Click to replace</span>
                                                        <button type="button" onClick={(e) => { e.stopPropagation(); handleInputChange('faviconUrl', ''); }} className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-600" title="Remove favicon"><X className="h-4 w-4" /></button>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <Upload className="h-5 w-5 text-slate-400 group-hover:text-brand-600" />
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-400 group-hover:text-brand-600">Click to upload favicon</span>
                                                </>
                                            )}
                                        </div>
                                        <input type="url" value={settings.faviconUrl} onChange={(e) => handleInputChange('faviconUrl', e.target.value)} placeholder="Or paste favicon URL" className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/20" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Primary Brand Color</label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            value={typeof settings.primaryColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(settings.primaryColor) ? settings.primaryColor : '#0ea5e9'}
                                            onChange={(e) => handleInputChange('primaryColor', e.target.value)}
                                            className="h-12 w-24 rounded-lg cursor-pointer bg-transparent"
                                        />
                                        <input
                                            type="text"
                                            value={settings.primaryColor}
                                            onChange={(e) => handleInputChange('primaryColor', e.target.value)}
                                            className="w-full px-5 py-3 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all font-mono"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secondary Brand Color</label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            value={typeof settings.secondaryColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(settings.secondaryColor) ? settings.secondaryColor : '#64748b'}
                                            onChange={(e) => handleInputChange('secondaryColor', e.target.value)}
                                            className="h-12 w-24 rounded-lg cursor-pointer bg-transparent"
                                        />
                                        <input
                                            type="text"
                                            value={settings.secondaryColor}
                                            onChange={(e) => handleInputChange('secondaryColor', e.target.value)}
                                            className="w-full px-5 py-3 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className={cn(
                                            "flex items-center gap-2 px-6 py-3.5 bg-black hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95",
                                            isSaving && "opacity-70 cursor-wait"
                                        )}
                                    >
                                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        {isSaving ? 'Updating...' : 'Save Branding Changes'}
                                    </button>
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Legal Settings */}
                    {activeTab === 'legal' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                    Legal Entity & Contact
                                </h3>
                            </div>
                            <div className="p-8 grid grid-cols-1 gap-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Company Legal Name</label>
                                        <input
                                            type="text"
                                            value={settings.companyName}
                                            onChange={(e) => handleInputChange('companyName', e.target.value)}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tax ID / GSTIN / VAT</label>
                                        <div className="relative group">
                                            <CreditCard className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                type="text"
                                                value={settings.taxId}
                                                onChange={(e) => handleInputChange('taxId', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registered Office Address</label>
                                    <div className="relative group">
                                        <MapPin className="absolute left-5 top-6 h-4 w-4 text-slate-400" />
                                        <textarea
                                            rows={3}
                                            value={settings.address}
                                            onChange={(e) => handleInputChange('address', e.target.value)}
                                            className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all resize-none"
                                        />
                                    </div>
                                </div>

                                {/* Return delivery commission input moved to Fees & Charges → Delivery Fee Settings */}
                            </div>
                        </Card>
                    )}

                    {/* Social & Apps */}
                    {activeTab === 'social' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                    Social Media & App Links
                                </h3>
                            </div>
                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Facebook URL</label>
                                        <div className="relative group">
                                            <Facebook className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-600" />
                                            <input
                                                type="url"
                                                value={settings.facebook}
                                                onChange={(e) => handleInputChange('facebook', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Twitter / X URL</label>
                                        <div className="relative group">
                                            <Twitter className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-500" />
                                            <input
                                                type="url"
                                                value={settings.twitter}
                                                onChange={(e) => handleInputChange('twitter', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Instagram URL</label>
                                        <div className="relative group">
                                            <Instagram className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-pink-600" />
                                            <input
                                                type="url"
                                                value={settings.instagram}
                                                onChange={(e) => handleInputChange('instagram', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">YouTube URL</label>
                                        <div className="relative group">
                                            <Youtube className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-red-600" />
                                            <input
                                                type="url"
                                                value={settings.youtube}
                                                onChange={(e) => handleInputChange('youtube', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Play Store Link (Android)</label>
                                        <div className="relative group">
                                            <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-600" />
                                            <input
                                                type="url"
                                                value={settings.playStoreLink}
                                                onChange={(e) => handleInputChange('playStoreLink', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">App Store Link (iOS)</label>
                                        <div className="relative group">
                                            <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800" />
                                            <input
                                                type="url"
                                                value={settings.appStoreLink}
                                                onChange={(e) => handleInputChange('appStoreLink', e.target.value)}
                                                className="w-full pl-12 pr-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* SEO Settings */}
                    {activeTab === 'seo' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                    SEO & Meta Information
                                </h3>
                            </div>
                            <div className="p-8 space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Default Meta Title</label>
                                    <input
                                        type="text"
                                        value={settings.metaTitle}
                                        onChange={(e) => handleInputChange('metaTitle', e.target.value)}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Default Meta Description</label>
                                    <textarea
                                        rows={3}
                                        value={settings.metaDescription}
                                        onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all resize-none"
                                    />
                                    <p className="text-[10px] font-bold text-slate-400 italic text-right">Recommended length: 150-160 characters</p>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Meta Keywords</label>
                                    <input
                                        type="text"
                                        value={settings.metaKeywords}
                                        onChange={(e) => handleInputChange('metaKeywords', e.target.value)}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                                        placeholder="keyword1, keyword2, keyword3"
                                    />
                                    <p className="text-[10px] font-bold text-slate-400 italic text-right">Separate keywords with commas</p>
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Categories Banner Settings */}
                    {activeTab === 'categoriesBanner' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden animate-in fade-in duration-300">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                        Categories Promotional Banner
                                    </h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-1">Upload and toggle the promotional banner visible to customers in mobile view.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-500">Visible to Users</span>
                                    <button
                                        type="button"
                                        onClick={() => handleBannerChange('isVisible', !settings.categoriesBanner?.isVisible)}
                                        className={cn(
                                            "w-12 h-6 rounded-full transition-all relative flex items-center p-0.5",
                                            settings.categoriesBanner?.isVisible ? "bg-emerald-500 justify-end" : "bg-slate-300 justify-start"
                                        )}
                                    >
                                        <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-8">
                                <div className="max-w-md mx-auto space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Banner Image</label>
                                    <input
                                        type="file"
                                        ref={bannerInputRef}
                                        onChange={handleBannerUpload}
                                        className="hidden"
                                        accept="image/*"
                                    />
                                    <div
                                        onClick={() => bannerInputRef.current?.click()}
                                        className={cn(
                                            "border-2 border-dashed border-slate-200 rounded-3xl p-6 text-center cursor-pointer hover:border-brand-500 hover:bg-slate-50/50 transition-all relative flex flex-col items-center justify-center min-h-[200px]",
                                            bannerUploading && "pointer-events-none opacity-60"
                                        )}
                                    >
                                        {bannerUploading ? (
                                            <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
                                        ) : settings.categoriesBanner?.image ? (
                                            <div className="relative w-full h-[150px] rounded-xl overflow-hidden bg-slate-100">
                                                <img
                                                    src={settings.categoriesBanner.image}
                                                    alt="Categories Banner"
                                                    className="w-full h-full object-contain"
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                                                    Change Image
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <Upload className="h-8 w-8 text-slate-400 mx-auto" />
                                                <p className="text-xs font-bold text-slate-500">Upload Banner Image</p>
                                                <p className="text-[10px] text-slate-400 font-semibold uppercase">Recommended size: 600 x 250 pixels</p>
                                            </div>
                                        )}
                                    </div>
                                    {settings.categoriesBanner?.image && (
                                        <p className="text-[10px] text-slate-400 font-semibold uppercase text-center">
                                            Recommended size: 600 x 250 pixels
                                        </p>
                                    )}
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Home Video Banner Settings */}
                    {activeTab === 'homeVideoBanner' && (
                        <Card className="border-none shadow-xl ring-1 ring-slate-100 bg-white rounded-xl overflow-hidden animate-in fade-in duration-300">
                            <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                                        Home Video Banner
                                    </h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-1">Upload and toggle a video banner on the home page. Max size 10MB.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-500">Visible to Users</span>
                                    <button
                                        type="button"
                                        onClick={() => handleVideoBannerChange('isVisible', !settings.homeVideoBanner?.isVisible)}
                                        className={cn(
                                            "w-12 h-6 rounded-full transition-all relative flex items-center p-0.5",
                                            settings.homeVideoBanner?.isVisible ? "bg-emerald-500 justify-end" : "bg-slate-300 justify-start"
                                        )}
                                    >
                                        <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-8">
                                <div className="max-w-md mx-auto space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Video File</label>
                                    <input
                                        type="file"
                                        ref={videoBannerInputRef}
                                        onChange={handleVideoBannerUpload}
                                        className="hidden"
                                        accept="video/mp4,video/webm"
                                    />
                                    <div
                                        onClick={() => videoBannerInputRef.current?.click()}
                                        className={cn(
                                            "border-2 border-dashed border-slate-200 rounded-3xl p-6 text-center cursor-pointer hover:border-brand-500 hover:bg-slate-50/50 transition-all relative flex flex-col items-center justify-center min-h-[200px]",
                                            videoBannerUploading && "pointer-events-none opacity-60"
                                        )}
                                    >
                                        {videoBannerUploading ? (
                                            <div className="space-y-3">
                                                <Loader2 className="h-8 w-8 animate-spin text-brand-500 mx-auto" />
                                                <p className="text-xs font-bold text-slate-500">Uploading Video...</p>
                                            </div>
                                        ) : settings.homeVideoBanner?.videoUrl ? (
                                            <div className="relative w-full rounded-xl overflow-hidden bg-slate-100 group">
                                                <video
                                                    src={settings.homeVideoBanner.videoUrl}
                                                    className="w-full h-auto object-cover max-h-[300px]"
                                                    muted
                                                    loop
                                                    autoPlay
                                                    playsInline
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                                                    Change Video
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <Upload className="h-8 w-8 text-slate-400 mx-auto" />
                                                <p className="text-xs font-bold text-slate-500">Upload Video</p>
                                                <p className="text-[10px] text-slate-400 font-semibold uppercase">Max size: 10 MB (MP4, WebM)</p>
                                            </div>
                                        )}
                                    </div>
                                    {settings.homeVideoBanner?.videoUrl && (
                                        <p className="text-[10px] text-slate-400 font-semibold uppercase text-center">
                                            Video successfully uploaded
                                        </p>
                                    )}
                                </div>
                            </div>
                        </Card>
                    )}
                </div>
            </div>

            {isMapOpen && (
                <MapPicker
                    isOpen={isMapOpen}
                    onClose={() => setIsMapOpen(false)}
                    onConfirm={(loc) => {
                        handleInputChange('storeLocation', {
                            lat: loc.lat,
                            lng: loc.lng,
                            address: loc.address || settings.storeLocation?.address || '',
                        });
                        setIsMapOpen(false);
                    }}
                    initialLocation={
                        settings.storeLocation?.lat != null && settings.storeLocation?.lng != null
                            ? { lat: settings.storeLocation.lat, lng: settings.storeLocation.lng }
                            : null
                    }
                />
            )}
        </div>
    );
};

export default AdminSettings;

