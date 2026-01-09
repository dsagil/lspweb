import { Link } from 'react-router-dom';

export default function Hero() {
    return (
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
            {/* Background with overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070"
                    alt="Fashion Background"
                    className="w-full h-full object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/50 to-transparent"></div>
            </div>

            {/* Content */}
            <div className="relative z-10 text-center max-w-4xl px-6 animate-slide-up">
                <span className="inline-block py-1 px-3 border border-white/20 rounded-full bg-white/5 text-xs font-medium tracking-[0.2em] mb-6 backdrop-blur-sm text-accent">
                    NEW COLLECTION 2026
                </span>
                <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-tight">
                    Redefine Your <br />
                    <span className="text-gradient italic">Street Style</span>
                </h1>
                <p className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto font-light">
                    Discover the latest trends in urban fashion. Premium quality, exclusive designs, and style that speaks for itself.
                </p>
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                    <Link to="/shop" className="px-8 py-4 bg-white text-dark-bg font-bold tracking-wide hover:bg-gray-100 transition-all rounded-sm uppercase text-sm min-w-[160px]">
                        Shop Now
                    </Link>
                </div>
            </div>
        </section>
    );
}
