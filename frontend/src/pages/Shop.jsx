import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { Package, Search } from 'lucide-react';

export default function Shop() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('');


    const fetchProducts = async () => {
        try {
            let url = 'http://localhost:8000/api/products';
            const params = new URLSearchParams();
            if (searchQuery) params.append('search', searchQuery);
            if (typeFilter) params.append('type', typeFilter);

            params.append('stock_status', 'available'); // Only show available products
            if (params.toString()) url += '?' + params.toString();

            // Fetch without auth for public access
            const token = localStorage.getItem('token');
            const headers = token
                ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
                : { 'Content-Type': 'application/json' };

            const response = await fetch(url, { headers });
            if (response.ok) {
                const data = await response.json();
                setProducts(data);
            }
        } catch (err) {
            console.error('Error fetching products:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchProducts();
        }, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery, typeFilter]);

    return (
        <div className="pt-24 pb-20 px-6 container mx-auto">
            {/* Header */}
            <div className="mb-8 text-center animate-fade-in">
                <h1 className="text-4xl font-bold mb-4">Koleksi Kaos</h1>
                <p className="text-gray-400 max-w-xl mx-auto">
                    Temukan kaos berkualitas premium dengan berbagai pilihan ukuran dan warna.
                </p>
            </div>

            {/* Filters */}
            <div className="mb-8 flex flex-wrap gap-4 justify-center animate-slide-up">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Cari kaos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-accent w-64"
                    />
                </div>
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                >
                    <option value="" className="bg-gray-900">Semua Type</option>
                    <option value="pendek" className="bg-gray-900">Lengan Pendek</option>
                    <option value="panjang" className="bg-gray-900">Lengan Panjang</option>
                </select>

            </div>

            {/* Product Grid */}
            {loading ? (
                <div className="text-center py-20 text-gray-400">Loading...</div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 animate-fade-in">
                    <Package size={64} className="mx-auto mb-4 text-gray-600" />
                    <h3 className="text-xl font-bold text-white mb-2">Belum Ada Produk</h3>
                    <p className="text-gray-400">
                        {searchQuery || typeFilter
                            ? 'Tidak ada produk yang sesuai dengan pencarian.'
                            : 'Produk akan segera tersedia.'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 animate-slide-up">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
}
