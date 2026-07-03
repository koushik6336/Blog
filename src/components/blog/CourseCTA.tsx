import { Shield, Play, CheckCircle, ExternalLink, Award, Users, BookOpen, Target } from 'lucide-react';

export function CourseCTA() {
    return (
        <a
            href="https://ajakcyberacademy.com/upcoming-course-launch"
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
        >
            <div className="bg-[#1a1a2e] rounded-2xl overflow-hidden shadow-2xl border border-white/10 group-hover:border-[#e31e24]/50 transition-all duration-300 my-12">
                <div className="flex flex-col lg:flex-row">
                    {/* Left Side: Content */}
                    <div className="flex-1 p-8 lg:p-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#e31e24] text-white text-[10px] font-bold uppercase tracking-wider rounded-md mb-6">
                            <Shield className="w-3 h-3" />
                            Top Rated Course
                        </div>

                        <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4 leading-tight">
                            Certified Bug Bounty Expert
                            <span className="block text-[#e31e24] text-xl mt-1">(All Vulnerabilities Hunting On Live Websites)</span>
                        </h2>

                        <p className="text-gray-400 text-sm lg:text-base mb-8 leading-relaxed">
                            Master the art of Ethical Hacking with live Bug Bounty Hunting from Clickjacking to RCE, Access to Private CTF labs, 650+ Bug Bounty tips, and Certification of Completion.
                        </p>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                                <div className="text-[#e31e24] font-bold text-xl">240+</div>
                                <div className="text-gray-400 text-[10px] uppercase tracking-wider">Lessons</div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                                <div className="text-[#e31e24] font-bold text-xl">27+</div>
                                <div className="text-gray-400 text-[10px] uppercase tracking-wider">Hours</div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                                <div className="text-[#e31e24] font-bold text-xl">50+</div>
                                <div className="text-gray-400 text-[10px] uppercase tracking-wider">PoCs</div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                                <div className="text-[#e31e24] font-bold text-xl">60+</div>
                                <div className="text-gray-400 text-[10px] uppercase tracking-wider">CTFs</div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <div className="px-8 py-3 bg-[#e31e24] group-hover:bg-[#ff1f27] text-white font-bold rounded-lg transition-all transform hover:scale-105 flex items-center gap-2">
                                Enroll Now ₹3,499
                                <ExternalLink className="w-4 h-4" />
                            </div>
                            <div className="px-6 py-3 bg-white/10 group-hover:bg-white/20 text-white font-semibold rounded-lg transition-colors flex items-center gap-2">
                                <Play className="w-4 h-4" />
                                Watch Preview
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Features List / Visual Element */}
                    <div className="lg:w-80 bg-white/5 p-8 lg:p-10 border-l border-white/10">
                        <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest">What You Get</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <CheckCircle className="w-5 h-5 text-[#e31e24] shrink-0" />
                                <span className="text-gray-300 text-xs font-medium">Live Bug Bounty Hunting</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Target className="w-5 h-5 text-[#e31e24] shrink-0" />
                                <span className="text-gray-300 text-xs font-medium">Private CTF Labs Access</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <BookOpen className="w-5 h-5 text-[#e31e24] shrink-0" />
                                <span className="text-gray-300 text-xs font-medium">650+ Bug Bounty Tips</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Award className="w-5 h-5 text-[#e31e24] shrink-0" />
                                <span className="text-gray-300 text-xs font-medium">Professional Certification</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Users className="w-5 h-5 text-[#e31e24] shrink-0" />
                                <span className="text-gray-300 text-xs font-medium">Community Support</span>
                            </li>
                        </ul>

                        <div className="mt-8 p-4 bg-[#e31e24]/10 rounded-xl border border-[#e31e24]/20 text-center">
                            <span className="text-[#e31e24] text-xs font-bold">Limited Time Offer!</span>
                        </div>
                    </div>
                </div>
            </div>
        </a>
    );
}
