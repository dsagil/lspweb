import { ShoppingBag, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
    // Map database fields to display fields
    const name = product.merek_kaos || product.name;
    const rawImage = product.foto_kaos || product.image || '';

    // Handle multiple images (comma-separated) - take first image for card
    const firstImage = rawImage.includes(',') ? rawImage.split(',')[0].trim() : rawImage;
    const image = firstImage.startsWith('/storage/')
        ? `http://localhost:8000${firstImage}`
        : firstImage || 'https://via.placeholder.com/400x500?text=No+Image';

    const price = Number(product.harga_jual || product.price || 0);
    const category = product.type_kaos === 'panjang' ? 'Lengan Panjang' : 'Lengan Pendek';
    const color = product.warna_kaos;
    const stock = product.total_stok || 0;
    const sizesStock = product.sizes_stock || {};

    return (
        <div className="group glass-card rounded-xl overflow-hidden transition-all duration-300 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5">
            {/* Image Container */}
            <div className="relative aspect-[4/5] overflow-hidden bg-gray-900">
                <Link to={`/product/${product.id}`}>
                    <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x500?text=No+Image'; }}
                    />
                </Link>

                {/* Overlay Actions */}
                <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex justify-between items-center bg-gradient-to-t from-dark-bg/90 to-transparent pointer-events-none">
                    <button className="flex items-center space-x-2 text-white text-xs uppercase tracking-wider font-bold hover:text-accent transition-colors pointer-events-auto">
                        <ShoppingBag size={16} />
                        <span>Add to Cart</span>
                    </button>
                    <button className="text-white hover:text-accent transition-colors pointer-events-auto">
                        <Heart size={18} />
                    </button>
                </div>

                {/* Badges */}
                {stock <= 0 && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-sm pointer-events-none">
                        Habis
                    </div>
                )}
                {stock > 0 && stock <= 5 && (
                    <div className="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-sm pointer-events-none">
                        Sisa {stock}
                    </div>
                )}
                {stock > 0 && (
                    <div className="absolute top-3 right-3 bg-accent text-dark-bg text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-sm pointer-events-none">
                        {Object.entries(sizesStock).filter(([_, v]) => v > 0).length} Size
                    </div>
                )}
            </div>

            {/* Product Info */}
            <div className="p-4">
                <Link to={`/product/${product.id}`}>
                    <h3 className="text-white font-medium text-lg leading-tight mb-1 group-hover:text-accent transition-colors truncate">
                        {name}
                    </h3>
                </Link>
                <div className="flex items-center gap-2 mb-3">
                    <p className="text-gray-400 text-xs uppercase tracking-wide">{category}</p>
                    {color && (
                        <>
                            <span className="text-gray-600">•</span>
                            <p className="text-gray-400 text-xs">{color}</p>
                        </>
                    )}
                </div>
                <div className="flex justify-between items-baseline">
                    <span className="text-white font-bold">Rp {price.toLocaleString('id-ID')}</span>
                    {stock > 0 && (
                        <span className="text-green-400 text-xs">Stok: {stock}</span>
                    )}
                </div>
            </div>
        </div>
    );
}
