import { useEffect } from 'react';
import { AlertTriangle, Book, Scale, Copyright, ShieldAlert, Cpu } from 'lucide-react';

export function TermsOfService() {
    useEffect(() => {
        document.title = 'Terms of Service - Ajak Cyber Academy';
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center p-3 bg-[#e31e24]/10 rounded-full mb-4">
                        <Scale className="w-8 h-8 text-[#e31e24]" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Service</h1>
                    <p className="text-gray-500">Last Updated: February 3, 2026</p>
                </div>

                <div className="prose prose-red max-w-none text-gray-600 space-y-8 text-lg">
                    <div className="bg-[#e31e24]/5 border-l-4 border-[#e31e24] p-6 rounded-r-xl mb-12">
                        <div className="flex items-center gap-3 mb-2">
                            <AlertTriangle className="w-6 h-6 text-[#e31e24]" />
                            <h3 className="text-[#e31e24] font-bold m-0 uppercase tracking-wider">Ethical Hacking Disclaimer</h3>
                        </div>
                        <p className="text-gray-700 m-0">
                            All information provided on Ajak Cyber Academy is for <strong>educational purposes only</strong>. We do not promote, encourage, or condone any form of illegal activities. Accessing or attacking systems without explicit permission is illegal and unethical. Use your skills for good.
                        </p>
                    </div>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Book className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">1. Acceptance of Terms</h2>
                        </div>
                        <p>
                            By accessing and using <strong>Ajak Cyber Academy</strong>, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Copyright className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">2. Intellectual Property</h2>
                        </div>
                        <p>
                            The content, original features, and functionality of this website, including but not limited to articles, tutorials, code snippets, and research papers, are the property of Ajak Cyber Academy and are protected by international copyright, trademark, and other intellectual property laws.
                        </p>
                        <p>
                            You may not reproduce, distribute, or create derivative works from our content without explicit written permission from us.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Cpu className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">3. User Conduct</h2>
                        </div>
                        <p>Users are expected to maintain high ethical standards. You agree NOT to:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Use our content for any unlawful purpose.</li>
                            <li>Attempt to gain unauthorized access to our server or user database.</li>
                            <li>Spam our newsletters or contact forms.</li>
                            <li>Distribute malware or malicious code through our platform.</li>
                        </ul>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <ShieldAlert className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">4. Limitation of Liability</h2>
                        </div>
                        <p>
                            Ajak Cyber Academy shall not be held liable for any damages that result from the use of, or the inability to use, the materials on this site or the performance of the products, even if we have been advised of the possibility of such damages.
                        </p>
                        <p>
                            We do not guarantee that the technical information provided is always accurate or up-to-date, as the cybersecurity landscape is constantly evolving.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <Scale className="w-6 h-6 text-[#1a1a2e]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#1a1a2e] m-0">5. Governing Law</h2>
                        </div>
                        <p>
                            Any claim relating to Ajak Cyber Academy's website shall be governed by the laws of <strong>India</strong>, without regard to its conflict of law provisions. Any legal action or proceeding shall be brought exclusively in courts located in <strong>Chennai, Tamil Nadu, India</strong>.
                        </p>
                    </section>

                    <div className="mt-12 p-8 bg-[#1a1a2e] text-white rounded-2xl shadow-xl">
                        <h3 className="text-xl font-bold mb-4">Termination</h3>
                        <p className="text-gray-300 text-sm italic">
                            Ajak Cyber Academy reserves the right to terminate your access to the site, without any advance notice, for conduct that we believe violates these Terms of Service or is harmful to other users of the site, us, or third parties, or for any other reason.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
