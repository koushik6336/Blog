import { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Shield, Loader2, Clock, Globe } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function ContactPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        subject: 'Course Inquiry',
        message: ''
    });

    useEffect(() => {
        document.title = 'Contact Us - Ajak Cyber Academy';
        window.scrollTo(0, 0);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const { error } = await supabase
                .from('contact_messages')
                .insert({
                    full_name: formData.fullName,
                    email: formData.email,
                    subject: formData.subject,
                    message: formData.message,
                    status: 'new',
                    created_at: new Date().toISOString()
                });

            if (error) throw error;

            setIsSuccess(true);
            setFormData({ fullName: '', email: '', subject: 'Course Inquiry', message: '' });
            setTimeout(() => setIsSuccess(false), 5000);
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Failed to send message. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-[#f8f9fa] min-h-screen">
            {/* Page Header */}
            <section className="bg-[#1a1a2e] text-white py-20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-[#e31e24] opacity-5 -skew-x-12 translate-x-1/2" />
                <div className="max-w-7xl mx-auto px-4 relative z-10 text-center lg:text-left">
                    <h1 className="text-4xl lg:text-6xl font-bold mb-6">Get in <span className="text-[#e31e24]">Touch</span></h1>
                    <p className="text-xl text-gray-300 max-w-2xl mx-auto lg:mx-0">
                        Have questions about our courses or need security consulting? Our team is here to provide the support and expertise you need.
                    </p>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 py-16 -mt-10 relative z-20">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Quick Contact Cards */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:border-[#e31e24]/30 transition-all">
                            <div className="p-3 bg-red-50 rounded-xl group-hover:bg-[#e31e24] transition-colors">
                                <Mail className="w-6 h-6 text-[#e31e24] group-hover:text-white" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Us</p>
                                <a href="mailto:admin@ajakcyberacademy.com" className="text-sm font-bold text-[#1a1a2e] hover:text-[#e31e24]">admin@ajakcyberacademy.com</a>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:border-blue-500/30 transition-all">
                            <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-500 transition-colors">
                                <Phone className="w-6 h-6 text-blue-500 group-hover:text-white" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Call Us</p>
                                <a href="tel:+919363101018" className="text-sm font-bold text-[#1a1a2e] hover:text-blue-500">+91 93631 01018</a>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:border-purple-500/30 transition-all">
                            <div className="p-3 bg-purple-50 rounded-xl group-hover:bg-purple-500 transition-colors">
                                <MapPin className="w-6 h-6 text-purple-500 group-hover:text-white" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Our HQ</p>
                                <p className="text-sm font-bold text-[#1a1a2e]">Chennai, TN, India</p>
                            </div>
                        </div>

                        {/* Extra Info */}
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
                            <div className="flex items-center gap-4 mb-6">
                                <Clock className="w-5 h-5 text-[#e31e24]" />
                                <h3 className="text-lg font-bold text-[#1a1a2e]">Support Hours</h3>
                            </div>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Mon - Fri</span>
                                    <span className="font-semibold text-[#1a1a2e]">09:00 AM - 06:00 PM</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Saturday</span>
                                    <span className="font-semibold text-[#1a1a2e]">10:00 AM - 02:00 PM</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Sunday</span>
                                    <span className="text-[#e31e24] font-bold">Closed</span>
                                </div>
                            </div>
                            <div className="mt-8 pt-8 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                                    <Globe className="w-3 h-3" /> Global Reach
                                </span>
                                <div className="flex -space-x-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                                            <img src={`https://i.pravatar.cc/150?u=${i + 10}`} alt="Person" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="bg-white p-8 lg:p-12 rounded-[2.5rem] shadow-xl border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                                <MessageSquare className="w-32 h-32" />
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-2xl font-bold text-[#1a1a2e] mb-8">Send us a Message</h3>

                                <div className="grid md:grid-cols-2 gap-6 mb-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700 ml-1">Full Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Akash P"
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#e31e24] focus:ring-1 focus:ring-[#e31e24] transition-all"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700 ml-1">Email Address</label>
                                        <input
                                            type="email"
                                            placeholder="name@example.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#e31e24] focus:ring-1 focus:ring-[#e31e24] transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2 mb-6">
                                    <label className="text-sm font-semibold text-gray-700 ml-1">Subject</label>
                                    <select
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#e31e24] focus:ring-1 focus:ring-[#e31e24] transition-all appearance-none"
                                    >
                                        <option>Course Inquiry</option>
                                        <option>Technical Support</option>
                                        <option>Security Consulting</option>
                                        <option>Other</option>
                                    </select>
                                </div>

                                <div className="space-y-2 mb-8">
                                    <label className="text-sm font-semibold text-gray-700 ml-1">Message</label>
                                    <textarea
                                        rows={6}
                                        placeholder="How can we help you?"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#e31e24] focus:ring-1 focus:ring-[#e31e24] transition-all resize-none"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || isSuccess}
                                    className={`group w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${isSuccess ? 'bg-green-500 text-white' : 'bg-[#e31e24] hover:bg-[#c1181e] text-white shadow-lg hover:shadow-[#e31e24]/20'
                                        }`}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Sending...
                                        </>
                                    ) : isSuccess ? (
                                        <>
                                            <Shield className="w-5 h-5" />
                                            Message Sent!
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                                            Send Message
                                        </>
                                    )}
                                </button>

                                {isSuccess && (
                                    <p className="text-center text-sm font-semibold text-green-500 mt-4 animate-bounce">
                                        Got it! We'll respond to your briefing within 24 hours.
                                    </p>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
