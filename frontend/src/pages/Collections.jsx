import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Collections() {
    const collections = [
        {
            id: 1,
            title: 'Summer Essentials',
            description: 'Lightweight fabrics and bold prints for the heat.',
            image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2070',
            size: 'large' // Spans 2 cols
        },
        {
            id: 2,
            title: 'Urban Monochrome',
            description: 'The city in black and white.',
            image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=2020',
            size: 'medium'
        },
        {
            id: 3,
            title: 'Accessories',
            description: 'Complete your look.',
            image: 'https://images.unsplash.com/photo-1576053139778-7e32f2ae3cfd?q=80&w=2070',
            size: 'medium'
        },
        {
            id: 4,
            title: 'Winter Layers',
            description: 'Stay warm, look cool.',
            image: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?q=80&w=1995',
            size: 'large'
        },
        {
            id: 5,
            title: 'Limited Edition',
            description: 'Exclusive drops, once they are gone, they are gone.',
            image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070',
            size: 'medium'
        }
    ];

    return (
        <div className="pt-24 pb-20 px-6 container mx-auto">
            {/* Header */}
            <div className="mb-12 text-center animate-fade-in">
                <h1 className="text-4xl font-bold mb-4">Curated Collections</h1>
                <p className="text-gray-400 max-w-xl mx-auto">
                    Handpicked selections defined by style, season, and substance.
                </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[300px]">
                {collections.map((collection, index) => (
                    <Link
                        to="/shop"
                        key={collection.id}
                        className={`group relative overflow-hidden rounded-xl bg-gray-900 border border-white/5 animate-slide-up ${collection.size === 'large' ? 'md:col-span-2' : ''
                            }`}
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        {/* Background Image */}
                        <div className="absolute inset-0">
                            <img
                                src={collection.image}
                                alt={collection.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-60 group-hover:opacity-40"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-transparent"></div>
                        </div>

                        {/* Content */}
                        <div className="absolute bottom-0 left-0 p-8 w-full">
                            <span className="text-accent text-xs font-bold tracking-widest uppercase mb-2 block transform translation-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                Collection {new Date().getFullYear()}
                            </span>
                            <h3 className="text-2xl font-bold text-white mb-2">{collection.title}</h3>
                            <p className="text-gray-300 text-sm mb-4 opacity-0 h-0 group-hover:opacity-100 group-hover:h-auto transition-all duration-300 delay-75">
                                {collection.description}
                            </p>
                            <div className="flex items-center text-white text-sm font-medium">
                                <span className="border-b border-transparent group-hover:border-accent transition-colors">Explore</span>
                                <ArrowRight size={16} className="ml-2 transform group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
