import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Truck, ShieldCheck, Share2, Package, Check, X, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [selectedSize, setSelectedSize] = useState(null);
    const [sizeStock, setSizeStock] = useState(0);
    const [addingToCart, setAddingToCart] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Check if user is cashier (can't buy)
    const isCashier = user?.role === 'cashier';

    const sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`http://localhost:8000/api/products/${id}`);
                if (response.ok) {
                    const data = await response.json();
                    setProduct(data);
                    // Auto-select first available size
                    if (data.sizes_stock) {
                        for (const size of sizes) {
                            if (data.sizes_stock[size] > 0) {
                                setSelectedSize(size);
                                setSizeStock(data.sizes_stock[size]);
                                break;
                            }
                        }
                    }
                }
            } catch (err) {
                console.error('Error fetching product:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    // Helper to parse images (works even if product is null)
    const parseImages = (rawImage) => {
        if (!rawImage) return ['https://via.placeholder.com/600x750?text=No+Image'];
        const imagePaths = rawImage.includes(',') ? rawImage.split(',') : [rawImage];
        return imagePaths.map(img => {
            const trimmed = img.trim();
            if (trimmed.startsWith('/storage/')) {
                return `http://localhost:8000${trimmed}`;
            }
            return trimmed || 'https://via.placeholder.com/600x750?text=No+Image';
        });
    };

    const images = product ? parseImages(product.foto_kaos || '') : ['https://via.placeholder.com/600x750?text=No+Image'];

    // Auto-slide effect (must be before any conditional return)
    useEffect(() => {
        if (!isAutoPlaying || images.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentImageIndex(prev => (prev + 1) % images.length);
        }, 3000);

        return () => clearInterval(interval);
    }, [isAutoPlaying, images.length]);

    const goToImage = (index) => {
        setCurrentImageIndex(index);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 5000);
    };

    const nextImage = () => {
        setCurrentImageIndex(prev => (prev + 1) % images.length);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 5000);
    };

    const prevImage = () => {
        setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 5000);
    };

    const handleSizeSelect = (size) => {
        setSelectedSize(size);
        const stock = product?.sizes_stock?.[size] || 0;
        setSizeStock(stock);
        setQuantity(1);
    };

    const handleAddToCart = async () => {
        if (sizeStock <= 0 || !selectedSize || !product) {
            return;
        }
        setAddingToCart(true);
        const success = await addToCart(product.id, selectedSize, quantity);
        if (success) {
            alert(`Ditambahkan ke keranjang: ${product.merek_kaos} (Size: ${selectedSize}, Qty: ${quantity})`);
        }
        setAddingToCart(false);
    };

    const navigate = useNavigate();

    const handleBuyNow = async () => {
        if (sizeStock <= 0 || !selectedSize || !product) {
            return;
        }
        setAddingToCart(true);
        const success = await addToCart(product.id, selectedSize, quantity);
        setAddingToCart(false);
        if (success) {
            navigate('/checkout');
        }
    };

    if (loading) {
        return <div className="min-h-screen pt-32 text-center text-gray-400">Loading...</div>;
    }

    if (!product) {
        return (
            <div className="min-h-screen pt-32 text-center">
                <Package size={64} className="mx-auto mb-4 text-gray-600" />
                <h2 className="text-2xl font-bold text-white mb-2">Produk Tidak Ditemukan</h2>
                <p className="text-gray-400 mb-6">Produk yang Anda cari tidak tersedia.</p>
                <Link to="/shop" className="text-accent hover:underline">Kembali ke Shop</Link>
            </div>
        );
    }

    // Map database fields
    const name = product.merek_kaos;
    const price = Number(product.harga_jual);
    const category = product.type_kaos === 'panjang' ? 'Lengan Panjang' : 'Lengan Pendek';
    const color = product.warna_kaos;
    const totalStock = product.total_stok || 0;
    const sizesStock = product.sizes_stock || {};

    return (
        <div className="pt-32 pb-20 px-6 container mx-auto">
            <Link to="/shop" className="inline-flex items-center text-gray-400 hover:text-accent mb-8 transition-colors">
                <ArrowLeft size={20} className="mr-2" />
                Kembali ke Shop
            </Link>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Gallery Section with Auto-Slide */}
                <div className="w-full lg:w-1/2 animate-slide-up">
                    <div className="rounded-2xl overflow-hidden bg-gray-900 border border-white/5 aspect-[4/5] relative group">
                        {/* Main Image */}
                        <img
                            src={images[currentImageIndex]}
                            alt={`${name} - ${currentImageIndex + 1}`}
                            className="w-full h-full object-cover transition-opacity duration-500"
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/600x750?text=No+Image'; }}
                        />

                        {/* Navigation Arrows (show only if multiple images) */}
                        {images.length > 1 && (
                            <>
                                <button
                                    onClick={prevImage}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    ‹
                                </button>
                                <button
                                    onClick={nextImage}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    ›
                                </button>
                            </>
                        )}

                        {/* Share Button */}
                        <div className="absolute top-4 right-4 bg-dark-bg/50 backdrop-blur-md p-2 rounded-full cursor-pointer hover:bg-white/20 transition-colors">
                            <Share2 size={20} className="text-white" />
                        </div>

                        {/* Image Counter */}
                        {images.length > 1 && (
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-sm text-white">
                                {currentImageIndex + 1} / {images.length}
                            </div>
                        )}

                        {/* Out of Stock Overlay */}
                        {totalStock <= 0 && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <span className="bg-red-500 text-white px-6 py-3 rounded-lg font-bold text-lg">STOK HABIS</span>
                            </div>
                        )}
                    </div>

                    {/* Thumbnail Navigation */}
                    {images.length > 1 && (
                        <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                            {images.map((img, index) => (
                                <button
                                    key={index}
                                    onClick={() => goToImage(index)}
                                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${currentImageIndex === index
                                        ? 'border-accent'
                                        : 'border-transparent opacity-60 hover:opacity-100'
                                        }`}
                                >
                                    <img
                                        src={img}
                                        alt={`Thumbnail ${index + 1}`}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No'; }}
                                    />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Auto-play Indicator */}
                    {images.length > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-2">
                            <button
                                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                                className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                            >
                                {isAutoPlaying ? '⏸ Pause' : '▶ Auto-slide'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Product Info Section */}
                <div className="w-full lg:w-1/2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <div className="mb-2 text-accent font-bold uppercase tracking-wider text-sm">{category}</div>
                    <h1 className="text-3xl md:text-5xl font-bold mb-4">{name}</h1>

                    {/* Product Details */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <span className="bg-white/10 px-4 py-2 rounded-lg text-sm">
                            <span className="text-gray-400">Warna:</span> <span className="text-white font-medium">{color}</span>
                        </span>
                    </div>

                    <div className="text-3xl font-bold mb-8 flex items-end gap-3">
                        <span>Rp {price.toLocaleString('id-ID')}</span>
                    </div>

                    <p className="text-gray-300 leading-relaxed mb-8">
                        Kaos {category.toLowerCase()} dengan merek <span className="text-white font-medium">{name}</span> tersedia dalam warna <span className="text-white font-medium">{color}</span>.
                    </p>

                    {/* Size Selector */}
                    <div className="mb-6">
                        <div className="flex justify-between mb-3">
                            <span className="font-bold">Pilih Ukuran</span>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {sizes.map((size) => {
                                const stock = sizesStock[size] || 0;
                                const isAvailable = stock > 0;
                                const isSelected = selectedSize === size;

                                return (
                                    <button
                                        key={size}
                                        onClick={() => handleSizeSelect(size)}
                                        disabled={!isAvailable}
                                        className={`w-16 h-16 rounded-lg border flex flex-col items-center justify-center font-bold transition-all relative ${isSelected
                                            ? isAvailable
                                                ? 'bg-accent text-dark-bg border-accent'
                                                : 'bg-red-500/20 text-red-400 border-red-500'
                                            : isAvailable
                                                ? 'border-green-500/50 text-green-400 hover:border-green-400'
                                                : 'border-white/10 text-gray-600 cursor-not-allowed'
                                            }`}
                                    >
                                        <span className="text-sm font-bold">{size}</span>
                                        <span className={`text-[10px] ${isAvailable ? (isSelected ? 'text-dark-bg/70' : 'text-gray-400') : 'text-gray-600'}`}>
                                            {stock > 0 ? `(${stock})` : 'Habis'}
                                        </span>
                                        {isAvailable && !isSelected && (
                                            <Check size={10} className="absolute top-1 right-1 text-green-400" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Stock info for selected size */}
                        {selectedSize && (
                            <div className={`mt-3 flex items-center gap-2 text-sm ${sizeStock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {sizeStock > 0 ? (
                                    <>
                                        <Check size={16} />
                                        <span>Size {selectedSize} tersedia ({sizeStock} stok)</span>
                                    </>
                                ) : (
                                    <>
                                        <X size={16} />
                                        <span>Size {selectedSize} tidak tersedia</span>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                    {/* Actions - Hidden for Cashiers */}
                    {isCashier ? (
                        <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-center gap-3">
                            <AlertCircle size={24} className="text-yellow-400 shrink-0" />
                            <div>
                                <p className="text-yellow-400 font-bold">Mode Kasir Aktif</p>
                                <p className="text-sm text-gray-400">Kasir tidak dapat melakukan pembelian. Silakan proses order customer melalui panel admin.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row gap-4 mb-8">
                            <div className="flex items-center border border-white/20 rounded-lg shrink-0 w-fit">
                                <button
                                    className="w-12 h-12 flex items-center justify-center hover:bg-white/10 disabled:opacity-50"
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    disabled={sizeStock <= 0}
                                >-</button>
                                <span className="w-12 text-center font-bold">{quantity}</span>
                                <button
                                    className="w-12 h-12 flex items-center justify-center hover:bg-white/10 disabled:opacity-50"
                                    onClick={() => setQuantity(Math.min(sizeStock, quantity + 1))}
                                    disabled={sizeStock <= 0}
                                >+</button>
                            </div>
                            <button
                                onClick={handleAddToCart}
                                disabled={sizeStock <= 0 || !selectedSize || addingToCart}
                                className="flex-1 bg-transparent border border-white text-white font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-white/10 transition-colors uppercase tracking-wide h-12 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ShoppingBag size={20} />
                                {addingToCart ? 'Adding...' : 'Add to Cart'}
                            </button>
                            <button
                                onClick={handleBuyNow}
                                disabled={sizeStock <= 0 || !selectedSize}
                                className="flex-1 bg-accent text-dark-bg font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors uppercase tracking-wide h-12 shadow-[0_0_15px_rgba(251,191,36,0.5)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                Beli Langsung
                            </button>
                        </div>
                    )}

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-4 pt-8 border-t border-white/10">
                        <div className="flex items-center gap-3 text-sm text-gray-300">
                            <Truck size={20} className="text-accent" />
                            Gratis Ongkir
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-300">
                            <ShieldCheck size={20} className="text-accent" />
                            Pembayaran Aman
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
