import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
    const { cart, loading, updateQuantity, removeFromCart } = useCart();
    const { user } = useAuth();

    if (!user) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-6 container mx-auto text-center flex flex-col items-center justify-center">
                <ShoppingBag size={64} className="text-gray-600 mb-4" />
                <h2 className="text-2xl font-bold mb-4">Login Required</h2>
                <p className="text-gray-400 mb-8">Please login to view your cart.</p>
                <Link to="/login" className="bg-accent text-dark-bg px-8 py-3 rounded-full font-bold hover:bg-accent/90 transition-colors">
                    Login
                </Link>
            </div>
        );
    }

    if (loading) {
        return <div className="min-h-screen pt-32 text-center text-gray-400">Loading cart...</div>;
    }

    const cartItems = cart?.items || [];

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-6 container mx-auto text-center flex flex-col items-center justify-center">
                <ShoppingBag size={64} className="text-gray-600 mb-4" />
                <h2 className="text-2xl font-bold mb-4">Your Cart is Empty</h2>
                <p className="text-gray-400 mb-8">Looks like you haven't added anything yet.</p>
                <Link to="/shop" className="bg-white text-dark-bg px-8 py-3 rounded-full font-bold hover:bg-gray-200 transition-colors">
                    Start Shopping
                </Link>
            </div>
        );
    }

    const subtotal = cartItems.reduce((acc, item) => {
        const price = Number(item.product?.harga_jual) || 0;
        return acc + (price * item.quantity);
    }, 0);
    const shipping = 0;
    const total = subtotal + shipping;

    const handleQuantityChange = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;
        await updateQuantity(itemId, newQuantity);
    };

    const handleRemove = async (itemId) => {
        await removeFromCart(itemId);
    };

    const getImageUrl = (product) => {
        const rawImage = product?.foto_kaos || '';
        // Handle multiple images
        const firstImage = rawImage.includes(',') ? rawImage.split(',')[0].trim() : rawImage;

        if (firstImage.startsWith('/storage/')) {
            return `http://localhost:8000${firstImage}`;
        }
        return firstImage || 'https://via.placeholder.com/150?text=No+Image';
    };

    return (
        <div className="pt-32 pb-20 px-6 container mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold mb-8 flex items-center gap-2">
                <span className="text-accent">My</span> Cart <span className="text-sm bg-white/10 px-3 py-1 rounded-full text-gray-400 font-normal ml-2">{cartItems.length} items</span>
            </h1>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Cart Items */}
                <div className="w-full lg:w-2/3 space-y-4">
                    {cartItems.map((item) => {
                        const product = item.product;
                        const price = Number(product?.harga_jual) || 0;
                        const name = product?.merek_kaos || 'Unknown Product';
                        const image = getImageUrl(product);

                        return (
                            <div key={item.id} className="flex gap-4 p-4 bg-white/5 border border-white/5 rounded-2xl animate-slide-up">
                                <div className="w-24 h-24 bg-gray-900 rounded-xl overflow-hidden shrink-0">
                                    <img
                                        src={image}
                                        alt={name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Image'; }}
                                    />
                                </div>
                                <div className="flex-1 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg">{name}</h3>
                                            <p className="text-gray-400 text-sm">Size: {item.size}</p>
                                        </div>
                                        <button
                                            onClick={() => handleRemove(item.id)}
                                            className="text-gray-500 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div className="flex items-center gap-3 bg-dark-bg border border-white/10 rounded-lg px-2 py-1">
                                            <button
                                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                                className="text-gray-400 hover:text-white px-2"
                                            >-</button>
                                            <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                            <button
                                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                                className="text-gray-400 hover:text-white px-2"
                                            >+</button>
                                        </div>
                                        <div className="font-bold text-lg">
                                            Rp {(price * item.quantity).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Order Summary */}
                <div className="w-full lg:w-1/3">
                    <div className="bg-white/5 border border-white/5 p-6 rounded-2xl sticky top-32">
                        <h3 className="text-xl font-bold mb-6">Order Summary</h3>

                        <div className="space-y-4 mb-6 border-b border-white/10 pb-6">
                            <div className="flex justify-between text-gray-400">
                                <span>Subtotal</span>
                                <span className="text-white">Rp {subtotal.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="flex justify-between text-gray-400">
                                <span>Ongkir</span>
                                <span className="text-gray-500 text-sm">Dihitung saat checkout</span>
                            </div>
                        </div>

                        <div className="flex justify-between text-xl font-bold mb-8">
                            <span>Total</span>
                            <span className="text-accent">Rp {total.toLocaleString('id-ID')}</span>
                        </div>

                        <Link to="/checkout" className="w-full bg-accent text-dark-bg font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-accent/90 transition-all shadow-[0_0_20px_rgba(251,191,36,0.3)] hover:shadow-[0_0_30px_rgba(251,191,36,0.5)]">
                            Proceed to Checkout <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
