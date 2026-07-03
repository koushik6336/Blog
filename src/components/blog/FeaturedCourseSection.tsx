import { ExternalLink, Shield, Target, Zap, Award } from 'lucide-react';

export function FeaturedCourseSection() {
    return (
        <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-[#e31e24]" />
                <h2 className="text-lg md:text-xl font-bold text-gray-900 uppercase tracking-tight">Featured Course</h2>
            </div>

            <a
                href="https://ajakcyberacademy.com/upcoming-course-launch"
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
            >
                <div className="bg-[#1a1a2e] rounded-xl overflow-hidden border border-white/10 shadow-lg group-hover:border-[#e31e24]/50 transition-all duration-300">
                    <div className="flex flex-col md:flex-row items-stretch">
                        {/* Visual Side */}
                        <div className="relative w-full md:w-64 bg-gradient-to-br from-[#1a1a2e] via-[#2d1b2e] to-[#e31e24]/20 flex items-center justify-center p-6 md:p-8 overflow-hidden">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                            <div className="relative">
                                <div className="absolute -inset-4 bg-[#e31e24]/20 rounded-full blur-2xl animate-pulse"></div>
                                <Shield className="w-16 h-16 md:w-20 md:h-20 text-white opacity-90 drop-shadow-[0_0_15px_rgba(227,30,36,0.5)]" />
                                <div className="absolute -bottom-1 -right-1 bg-[#e31e24] p-1.5 md:p-2 rounded-lg shadow-lg">
                                    <Target className="w-4 h-4 md:w-6 md:h-6 text-white" />
                                </div>
                            </div>
                        </div>

                        {/* Content Side */}
                        <div className="flex-1 p-5 md:p-8 flex flex-col justify-center">
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className="px-2 py-0.5 bg-[#e31e24]/10 text-[#e31e24] text-[9px] md:text-[10px] font-bold uppercase rounded border border-[#e31e24]/20 flex items-center gap-1">
                                    <Zap className="w-3 h-3" /> Best Seller
                                </span>
                                <span className="px-2 py-0.5 bg-white/5 text-gray-400 text-[9px] md:text-[10px] font-bold uppercase rounded border border-white/10 flex items-center gap-1">
                                    <Award className="w-3 h-3" /> Certified
                                </span>
                            </div>

                            <h3 className="text-lg md:text-2xl font-bold text-white mb-2 group-hover:text-[#e31e24] transition-colors leading-tight">
                                Certified Bug Bounty Expert
                            </h3>

                            <p className="text-gray-400 text-xs md:text-base max-w-2xl mb-5 leading-relaxed">
                                Learn vulnerability discovery on live websites. Master XSS, RCE, IDOR and more with 27+ hours of practical content and private CTF labs.
                            </p>

                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 md:px-8 py-3 bg-[#e31e24] group-hover:bg-[#ff1f27] text-white font-bold rounded-lg transition-all transform active:scale-95 shadow-[0_0_20px_rgba(227,30,36,0.3)] text-sm md:text-base">
                                    Enroll Now ₹3,499
                                    <ExternalLink className="w-4 h-4" />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3, 4].map((i) => (
                                            <div key={i} className="w-7 h-7 md:w-8 md:h-8 rounded-full border-2 border-[#1a1a2e] bg-gray-700 flex items-center justify-center overflow-hidden">
                                                <img src={`https://i.pravatar.cc/100?u=ajak${i}`} alt="Student" className="w-full h-full object-cover opacity-80" />
                                            </div>
                                        ))}
                                        <div className="w-7 h-7 md:w-8 md:h-8 rounded-full border-2 border-[#1a1a2e] bg-[#e31e24] flex items-center justify-center text-[9px] md:text-[10px] font-bold text-white">
                                            +3k
                                        </div>
                                    </div>
                                    <span className="text-gray-500 text-[10px] md:text-xs font-medium italic">Joined by 3,000+ students on our platform</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </a>
        </section>
    );
}
