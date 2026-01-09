import { ShoppingBag, Sparkles, Award, ShieldCheck, Heart, Users, Zap } from 'lucide-react';

export default function About() {
    return (
        <div className="relative overflow-hidden">
            {/* Dynamic Background */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[150px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

            {/* Hero Section */}
            <section className="pt-32 pb-16 px-6 container mx-auto text-center relative z-10">
                <span className="inline-block py-1 px-3 border border-accent/30 rounded-full bg-accent/5 text-accent text-xs font-bold tracking-[0.2em] mb-6 uppercase">
                    Since 2025
                </span>
                <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter text-white">
                    THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-yellow-200">DISTROZONE</span> STORY
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                    More than just a brand. We are a movement of creativity, authenticity, and urban culture.
                </p>
            </section>

            {/* Stats Section */}
            <section className="py-12 border-y border-white/5 bg-white/5 backdrop-blur-sm relative z-10">
                <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    <StatItem value="5K+" label="Happy Customers" icon={<Users size={20} className="mb-2 text-accent mx-auto" />} />
                    <StatItem value="150+" label="Unique Designs" icon={<Zap size={20} className="mb-2 text-accent mx-auto" />} />
                    <StatItem value="4.9" label="Rating Score" icon={<Award size={20} className="text-accent mx-auto" />} />
                    <StatItem value="24/7" label="Support" icon={<Heart size={20} className="mb-2 text-accent mx-auto" />} />
                </div>
            </section>

            {/* Content Section */}
            <section className="py-24 container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    {/* Visual Side */}
                    <div className="w-full lg:w-1/2 relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-accent to-purple-600 rounded-3xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                        <div className="bg-dark-bg border border-white/10 rounded-3xl p-12 relative overflow-hidden aspect-square flex flex-col items-center justify-center">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                            <ShoppingBag size={120} className="text-white relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] mb-4" />
                            <h2 className="text-5xl font-bold text-white tracking-tighter relative z-10">DZ<span className="text-accent">.</span></h2>
                        </div>
                        {/* Floating Cards */}
                        <div className="absolute -top-6 -right-6 glass-card p-4 rounded-xl shadow-xl animate-slide-up" style={{ animationDelay: '0.5s' }}>
                            <span className="text-2xl">🔥</span>
                        </div>
                        <div className="absolute -bottom-6 -left-6 glass-card p-4 rounded-xl shadow-xl animate-slide-up" style={{ animationDelay: '0.7s' }}>
                            <span className="text-2xl">💎</span>
                        </div>
                    </div>

                    {/* Text Side */}
                    <div className="w-full lg:w-1/2 space-y-8">
                        <h2 className="text-4xl font-bold text-white leading-tight">
                            Redefining <br />
                            <span className="text-accent italic">Streetwear Culture</span>
                        </h2>
                        <div className="space-y-6 text-gray-300 text-lg leading-relaxed font-light">
                            <p>
                                Lahir dari garasi kecil di tahun 2025, <strong className="text-white">DistroZone</strong> dimulai dengan satu misi sederhana: menghadirkan fashion lokal yang tidak hanya berkualitas, tapi juga punya nyawa.
                            </p>
                            <p>
                                Kami percaya bahwa apa yang Anda pakai adalah ekstensi dari siapa Anda. Itulah mengapa setiap jahitan, setiap sablon, dan setiap desain yang kami rilis melewati proses kurasi ketat.
                            </p>
                            <div className="pl-6 border-l-4 border-accent">
                                <p className="text-xl text-white italic">
                                    "Authenticity is the new luxury. We don't just sell clothes, we sell confidence."
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-gradient-to-b from-transparent to-black/50 relative z-10">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-white mb-4">Why Choose Us?</h2>
                        <p className="text-gray-400">Standard we live by.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <FeatureItem
                            icon={<Sparkles />}
                            title="Original Design"
                            desc="Exclusive artworks created by local talents."
                        />
                        <FeatureItem
                            icon={<Award />}
                            title="Premium Quality"
                            desc="High-grade materials that last longer."
                        />
                        <FeatureItem
                            icon={<ShieldCheck />}
                            title="100% Authentic"
                            desc="Guaranteed original products, no fakes."
                        />
                        <FeatureItem
                            icon={<Heart />}
                            title="Community First"
                            desc="Built by the community, for the community."
                        />
                    </div>
                </div>
            </section>

            {/* Operating Hours & Info Section */}
            <section className="py-24 relative z-10">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-white mb-4">Jam Operasional</h2>
                        <p className="text-gray-400">Kami siap melayani Anda.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        {/* Offline Store */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:border-accent/30 transition-all">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                                    <ShoppingBag size={24} className="text-accent" />
                                </div>
                                <h3 className="text-xl font-bold text-white">Toko Offline</h3>
                            </div>
                            <div className="space-y-4 text-gray-300">
                                <div className="flex justify-between items-center py-2 border-b border-white/5">
                                    <span>Selasa - Minggu</span>
                                    <span className="text-accent font-bold">10.00 - 20.00</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span>Senin</span>
                                    <span className="text-red-400 font-bold">Libur</span>
                                </div>
                            </div>
                        </div>

                        {/* Online Store */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:border-accent/30 transition-all">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                                    <Zap size={24} className="text-green-400" />
                                </div>
                                <h3 className="text-xl font-bold text-white">Toko Online</h3>
                            </div>
                            <div className="space-y-4 text-gray-300">
                                <div className="flex justify-between items-center py-2 border-b border-white/5">
                                    <span>Setiap Hari</span>
                                    <span className="text-green-400 font-bold">10.00 - 17.00</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span>Hari Libur</span>
                                    <span className="text-green-400 font-bold">Tetap Buka</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Management Info */}
                    <div className="mt-16 text-center max-w-2xl mx-auto">
                        <div className="bg-gradient-to-r from-accent/10 to-purple-500/10 border border-white/10 rounded-2xl p-8">
                            <Users size={40} className="text-accent mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white mb-4">Dikelola Langsung oleh Owner</h3>
                            <p className="text-gray-400 leading-relaxed">
                                DistroZone dikelola langsung oleh pemilik yang berperan sebagai admin, memastikan kualitas dan pelayanan terbaik.
                                Seluruh transaksi penjualan ditangani oleh tim kasir profesional kami yang siap membantu Anda.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

function StatItem({ value, label, icon }) {
    return (
        <div className="group cursor-default">
            {icon}
            <div className="text-3xl lg:text-4xl font-bold text-white mb-1 group-hover:text-accent transition-colors">{value}</div>
            <div className="text-sm text-gray-400 uppercase tracking-wider">{label}</div>
        </div>
    );
}

function FeatureItem({ icon, title, desc }) {
    return (
        <div className="bg-white/5 border border-white/5 p-8 rounded-2xl hover:bg-white/10 hover:border-accent/30 transition-all duration-300 group hover:-translate-y-2">
            <div className="w-12 h-12 bg-dark-bg rounded-full flex items-center justify-center text-accent mb-6 text-xl shadow-lg group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <h3 className="text-white font-bold text-lg mb-3">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed group-hover:text-gray-300">
                {desc}
            </p>
        </div>
    );
}
