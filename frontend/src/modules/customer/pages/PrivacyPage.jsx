import React from 'react';
import { Shield, ChevronLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSettings } from '@core/context/SettingsContext';
import ContactDetailCard from '../components/shared/ContactDetailCard';

const PrivacyPage = () => {
    const navigate = useNavigate();
    const { settings } = useSettings();
    const appName = settings?.appName || 'Aahar Jain';

    return (
        <div className="min-h-screen bg-slate-50 font-['Outfit',_sans-serif] pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-3.5 border-b border-slate-100 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors -ml-1 text-slate-800 cursor-pointer"
                        aria-label="Back"
                    >
                        <ChevronLeft size={22} />
                    </button>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 leading-tight">Privacy Policy</h1>
                        <p className="text-[11px] text-slate-500 font-medium">Customer data & privacy handling</p>
                    </div>
                </div>
            </div>

            <div className="px-4 pt-5 max-w-3xl mx-auto space-y-5">
                {/* Hero Card */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-primary shadow-2xs shrink-0">
                            <Shield size={28} />
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">{appName} Privacy Policy</h2>
                            <p className="text-xs text-slate-500 font-semibold mt-0.5">Last updated: August 2026</p>
                        </div>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        At <strong className="text-slate-800">{appName}</strong>, we are committed to protecting your privacy and ensuring transparency in how we handle your personal information. This Privacy Policy outlines our data collection, usage, protection practices, and your rights.
                    </p>
                </div>

                {/* Grievance & Privacy Contact Officer Card */}
                <ContactDetailCard title="Grievance & Privacy Officer" />

                {/* Policy Clauses */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">1</span>
                            Information We Collect
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-2">
                            We collect personal information that you provide when registering, updating your profile, placing orders, or communicating with us. This includes:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                            <li><strong className="text-slate-700">Account Details:</strong> Full name, mobile phone number, email address, and profile preferences.</li>
                            <li><strong className="text-slate-700">Delivery &amp; Location Information:</strong> Delivery address, pin code, GPS coordinates (when location access is granted), and saved landmarks for accurate order fulfillment.</li>
                            <li><strong className="text-slate-700">Transactional &amp; Order Data:</strong> Order history, cart items, payment status, refund records, and transaction identifiers (we do not store full card numbers or UPI PINs).</li>
                            <li><strong className="text-slate-700">Device &amp; Usage Information:</strong> Device type, browser/app version, IP address, crash logs, and push notification tokens to keep the service reliable and secure.</li>
                        </ul>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">2</span>
                            How We Use Your Information
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-2">
                            We use the collected information strictly for legitimate business and service purposes, including:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                            <li>Processing, packing, and delivering your grocery and essential orders on time.</li>
                            <li>Providing real-time order tracking, SMS/WhatsApp/push notifications, and delivery OTP verification.</li>
                            <li>Resolving customer support queries, returns, cancellations, and refund requests.</li>
                            <li>Preventing fraud, unauthorized access, and misuse of promotional offers or platform services.</li>
                            <li>Improving product availability, app performance, and overall customer experience.</li>
                        </ul>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">3</span>
                            Information Sharing &amp; Third-Party Disclosure
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-2">
                            We <strong className="text-slate-800">never sell or rent</strong> your personal data to third parties. Information is shared only on a need-to-know basis with:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 pl-2">
                            <li><strong className="text-slate-700">Delivery Partners &amp; Fulfillment Stores:</strong> Name, delivery address, and contact number solely to complete your delivery.</li>
                            <li><strong className="text-slate-700">Payment Gateways:</strong> Authorized payment processors to securely complete UPI, card, or net-banking transactions.</li>
                            <li><strong className="text-slate-700">Legal &amp; Regulatory Authorities:</strong> When required by applicable Indian law, court order, or government regulation.</li>
                        </ul>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">4</span>
                            Cookies, Local Storage &amp; Notifications
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            We use essential cookies and browser/app storage to keep you signed in, preserve your shopping cart, remember your delivery location, and improve page load speed. You may manage notification permissions or clear browser storage at any time through your device or browser settings.
                        </p>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">5</span>
                            Data Security &amp; Retention
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            We adopt strict technical and organizational security standards, including encrypted HTTPS transmission, token-based authentication, and restricted database access, to protect your personal information against unauthorized access, alteration, loss, or misuse. We retain your data only for as long as your account is active or as required to comply with legal, tax, and accounting obligations.
                        </p>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">6</span>
                            Children&apos;s Privacy
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            Our platform is intended for users aged 18 years and older, or minors using the service under the supervision of a parent or legal guardian. We do not knowingly collect personal data directly from children without parental consent.
                        </p>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">7</span>
                            Account Deletion &amp; Your Data Rights
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-3">
                            You have the right to access, review, update, or request deletion of your personal data. You can delete your account and associated personal data at any time through your Profile page using the <strong>Delete Account</strong> option or by contacting our Grievance &amp; Privacy Officer at{' '}
                            <a href="mailto:thekuberrashoppees@gmail.com" className="text-primary font-bold hover:underline">thekuberrashoppees@gmail.com</a>{' '}
                            or calling{' '}
                            <a href="tel:+919979713366" className="text-primary font-bold hover:underline">+91 99797 13366</a>.
                        </p>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex items-start gap-3">
                            <CheckCircle2 size={20} className="text-primary shrink-0 mt-0.5" />
                            <div className="text-xs text-slate-600 leading-relaxed">
                                <span className="font-bold text-slate-800">Instant Self-Service Account Deletion:</span> Navigate to <em>Profile &gt; Delete Account</em> to permanently remove your user profile, active carts, and saved lists.
                            </div>
                        </div>
                    </div>

                    <hr className="border-slate-100" />

                    <div>
                        <h3 className="text-base font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-brand-100 text-primary text-xs font-black flex items-center justify-center">8</span>
                            Grievance Redressal &amp; Policy Updates
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-2">
                            We may update this Privacy Policy periodically to reflect changes in our practices or legal requirements. For any privacy-related concerns, data requests, or grievances, please reach out to our designated Grievance Officer:
                        </p>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs sm:text-sm text-slate-700 space-y-1">
                            <p><strong className="text-slate-900">Name:</strong> Yogesh Thakkar</p>
                            <p>
                                <strong className="text-slate-900">Email:</strong>{' '}
                                <a href="mailto:thekuberrashoppees@gmail.com" className="text-primary font-bold hover:underline">thekuberrashoppees@gmail.com</a>
                            </p>
                            <p>
                                <strong className="text-slate-900">Phone:</strong>{' '}
                                <a href="tel:+919979713366" className="text-primary font-bold hover:underline">+91 99797 13366</a>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Navigation */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-slate-100 text-sm text-slate-600">
                    <span>Have questions about our privacy policies?</span>
                    <Link to="/support" className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline">
                        Visit Support Page <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPage;


