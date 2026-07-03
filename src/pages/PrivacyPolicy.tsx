import { useEffect } from 'react';
import { Shield, Lock, Eye, FileText, Bell, Globe } from 'lucide-react';

export function PrivacyPolicy() {
    useEffect(() => {
        document.title = 'Privacy Policy - Ajak Cyber Academy';
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center p-3 bg-[#e31e24]/10 rounded-full mb-4">
                        <Shield className="w-8 h-8 text-[#e31e24]" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
                    <p className="text-gray-500">Last Updated: February 3, 2026</p>
                </div>

                <div className="prose prose-red max-w-none text-gray-600 space-y-8 text-lg">
                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Globe className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">1. Introduction</h2>
                        </div>
                        <p>
                            Welcome to <strong>Ajak Cyber Academy</strong> ("we," "our," or "us"). We are committed to protecting your privacy and ensuring that your personal data is handled in a safe and responsible manner. This Privacy Policy outlines how we collect, use, and protect your information when you visit our website and use our services.
                        </p>
                        <p>
                            By using our website, you agree to the collection and use of information in accordance with this policy. We comply with the <strong>Information Technology Act, 2000 (India)</strong> and the <strong>General Data Protection Regulation (GDPR)</strong>.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <FileText className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">2. Information We Collect</h2>
                        </div>
                        <p>We may collect the following types of information:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li><strong>Personal Data:</strong> Name, email address, and contact details provided voluntarily via newsletter subscriptions or contact forms.</li>
                            <li><strong>Usage Data:</strong> IP addresses, browser types, device information, and pages visited (collected via analytics to improve our content).</li>
                            <li><strong>Cookies:</strong> Small data files stored on your device to enhance user experience and remember preferences.</li>
                        </ul>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Lock className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">3. How We Use Your Information</h2>
                        </div>
                        <p>The information we collect is used to:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Provide and maintain our e-learning content and tutorials.</li>
                            <li>Send newsletters and updates (only if you have opted in).</li>
                            <li>Respond to inquiries and provide support.</li>
                            <li>Monitor and analyze usage patterns to improve website performance.</li>
                            <li>Ensure the security of our platform and prevent unauthorized access.</li>
                        </ul>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Eye className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">4. Your Rights (GDPR & IT Act)</h2>
                        </div>
                        <p>Depending on your location, you have the following rights regarding your personal data:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li><strong>Right to Access:</strong> Request a copy of the data we hold about you.</li>
                            <li><strong>Right to Rectification:</strong> Request correction of inaccurate information.</li>
                            <li><strong>Right to Erasure:</strong> Request deletion of your personal data ("Right to be Forgotten").</li>
                            <li><strong>Right to Withdraw Consent:</strong> Unsubscribe from newsletters at any time.</li>
                        </ul>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Shield className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">5. Data Security</h2>
                        </div>
                        <p>
                            Security is our top priority. We implement industry-standard technical and organizational measures to protect your data. However, please note that no method of transmission over the internet is 100% secure. As a cybersecurity academy, we encourage you to use strong passwords and secure connections.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Bell className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">6. Changes to This Policy</h2>
                        </div>
                        <p>
                            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. You are advised to review this policy periodically for any changes.
                        </p>
                    </section>

                    <div className="mt-12 p-8 bg-gray-50 rounded-2xl border border-gray-100">
                        <h3 className="text-xl font-bold text-[#1a1a2e] mb-4">Contact Us</h3>
                        <p className="text-sm">
                            If you have any questions about this Privacy Policy or our data practices, please contact us at:
                        </p>
                        <div className="mt-4 space-y-1">
                            <p className="text-gray-900 font-semibold">Ajak Cyber Academy</p>
                            <p>Email: admin@ajakcyberacademy.com</p>
                            <p>Address: Chennai, Tamil Nadu, India</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
