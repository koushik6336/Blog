import { useEffect } from 'react';
import { Target, Users, BookOpen, Shield, Award, Globe, Rocket, CheckCircle2 } from 'lucide-react';

export function AboutPage() {
    useEffect(() => {
        document.title = 'About Us - Ajak Cyber Academy';
        window.scrollTo(0, 0);
    }, []);

    const stats = [
        { label: 'Students Trained', value: '3,000+', icon: Users },
        { label: 'Countries Reached', value: '15+', icon: Globe },
        { label: 'Courses Created', value: '10+', icon: BookOpen },
        { label: 'Hall of Fame', value: '50+', icon: Award },
    ];

    return (
        <div className="bg-[#f8f9fa] min-h-screen">
            {/* Hero Section */}
            <section className="relative py-20 bg-[#1a1a2e] text-white overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e31e24_1px,transparent_1px)] [background-size:20px_20px]" />
                </div>

                <div className="max-w-7xl mx-auto px-4 relative z-10">
                    <div className="max-w-3xl">
                        <span className="inline-block px-4 py-1.5 bg-[#e31e24] text-white text-xs font-bold uppercase tracking-wider rounded-full mb-6">
                            Our Story
                        </span>
                        <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                            Empowering the Next Generation of <span className="text-[#e31e24]">Cyber Security Engineers</span>
                        </h1>
                        <p className="text-xl text-gray-300 leading-relaxed mb-8">
                            What started as a personal journey in 2020 has evolved into a global platform for practical cybersecurity education.
                        </p>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="flex flex-col items-center text-center p-6 rounded-2xl bg-gray-50 border border-gray-100 hover:shadow-md transition-all">
                                <div className="p-3 bg-white rounded-xl shadow-sm mb-4">
                                    <stat.icon className="w-6 h-6 text-[#e31e24]" />
                                </div>
                                <div className="text-3xl font-bold text-[#1a1a2e] mb-1">{stat.value}</div>
                                <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* From Passion to Purpose */}
            <section className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-3xl lg:text-4xl font-bold text-[#1a1a2e] mb-6">From Passion to Purpose</h2>
                            <div className="space-y-4 text-gray-600 leading-relaxed">
                                <p>
                                    In 2020, we began with a simple mission: make cybersecurity education accessible to everyone. Armed with passion and a YouTube channel, we started sharing knowledge about ethical hacking, bug bounty, and digital forensics.
                                </p>
                                <p>
                                    Our founder’s journey—from discovering their first security vulnerability to earning Hall of Fame recognitions from global giants like <strong>Amazon, NASA, IBM, and HP</strong>—shaped our practical, industry-driven teaching methodology.
                                </p>
                                <p>
                                    Today, we’ve trained over 3,000 students and built a thriving community of security researchers. We don't just teach theory; we teach the real-world skills needed to excel in the industry.
                                </p>
                            </div>

                            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    "Real-World Experience",
                                    "Community First",
                                    "Constantly Evolving",
                                    "Practical Methodology"
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        <span className="text-sm font-semibold text-[#1a1a2e]">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
                                <img
                                    src="https://images.pexels.com/photos/5380664/pexels-photo-5380664.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                                    alt="Cyber Security Education"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute -bottom-8 -left-8 p-8 bg-[#e31e24] text-white rounded-3xl shadow-xl hidden md:block">
                                <p className="text-4xl font-bold mb-1">2020</p>
                                <p className="text-sm font-medium uppercase tracking-widest opacity-80">Foundation Laid</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission Vision Values */}
            <section className="py-20 bg-[#1a1a2e] text-white">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="p-8 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors">
                            <Target className="w-12 h-12 text-[#e31e24] mb-6" />
                            <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
                            <p className="text-gray-400 leading-relaxed">
                                Dedicated to making cybersecurity education practical, accessible, and affordable globally. We strive to empower students with real-world skills.
                            </p>
                        </div>

                        <div className="p-8 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors">
                            <span className="inline-block p-3 rounded-2xl bg-blue-500/10 mb-6">
                                <Globe className="w-8 h-8 text-blue-400" />
                            </span>
                            <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
                            <p className="text-gray-400 leading-relaxed">
                                A future where cybersecurity knowledge is universal and digital safety is a norm. We aim to shape the next generation of ethical hacking experts.
                            </p>
                        </div>

                        <div className="p-8 rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors">
                            <Shield className="w-12 h-12 text-[#e31e24] mb-6" />
                            <h3 className="text-2xl font-bold mb-4">Our Values</h3>
                            <p className="text-gray-400 leading-relaxed">
                                Integrity and ethical conduct are at our core. We value continuous learning, community collaboration, and fostering innovation.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="py-24 px-4 text-center">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl lg:text-5xl font-bold text-[#1a1a2e] mb-6 tracking-tight">
                        Ready to Start Your <span className="text-[#e31e24]">Cybersecurity Journey?</span>
                    </h2>
                    <p className="text-gray-600 text-lg mb-10">
                        Join 3,000+ students and start building your career in information security today.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button className="px-10 py-4 bg-[#e31e24] text-white font-bold rounded-lg hover:bg-[#c1181e] transition-all shadow-lg hover:shadow-[#e31e24]/20 flex items-center gap-2">
                            Explore Courses <Rocket className="w-5 h-5" />
                        </button>
                        <button className="px-10 py-4 bg-white text-[#1a1a2e] font-bold rounded-lg border border-gray-200 hover:bg-gray-50 transition-all">
                            Contact Us
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
