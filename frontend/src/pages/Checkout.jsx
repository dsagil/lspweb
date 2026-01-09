import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Truck, ShoppingBag, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
    const navigate = useNavigate();
    const { cart, loading: cartLoading, refreshCart } = useCart();
    const { user } = useAuth();

    const [shippingRates, setShippingRates] = useState({});
    const [formData, setFormData] = useState({
        customer_name: user?.name || '',
        phone: user?.phone || '',
        address: user?.alamat || '',
        region: '',
        payment_method: 'transfer',
        selected_bank: '',
        customer_account: '',
        notes: ''
    });
    const [shippingCost, setShippingCost] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [orderId, setOrderId] = useState(null);

    const regions = [
        'Jakarta', 'Depok', 'Bekasi', 'Tangerang', 'Bogor',
        'Jawa Barat', 'Jawa Tengah', 'Jawa Timur'
    ];

    useEffect(() => {
        fetchShippingRates();
    }, []);

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                customer_name: user.name || '',
                phone: user.phone || '',
                address: user.alamat || ''
            }));
        }
    }, [user]);

    useEffect(() => {
        if (formData.region && shippingRates[formData.region]) {
            const totalItems = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
            const weight = Math.ceil(totalItems / 3);
            setShippingCost(weight * shippingRates[formData.region]);
        } else {
            setShippingCost(0);
        }
    }, [formData.region, cart, shippingRates]);

    const fetchShippingRates = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/shipping-rates');
            if (response.ok) {
                const data = await response.json();
                setShippingRates(data);
            }
        } catch (err) {
            console.error('Error fetching shipping rates:', err);
        }
    };

    const cartItems = cart?.items || [];
    const subtotal = cartItems.reduce((acc, item) => {
        const price = Number(item.product?.harga_jual) || 0;
        return acc + (price * item.quantity);
    }, 0);
    const total = subtotal + shippingCost;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://127.0.0.1:8000/api/orders', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setOrderId(data.order?.id);
                refreshCart();
            } else {
                setError(data.message || 'Failed to place order');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const getImageUrl = (product) => {
        const rawImage = product?.foto_kaos || '';
        // Handle multiple images
        const firstImage = rawImage.includes(',') ? rawImage.split(',')[0].trim() : rawImage;

        if (firstImage.startsWith('/storage/')) {
            return `http://localhost:8000${firstImage}`;
        }
        return firstImage || 'https://via.placeholder.com/80?text=No+Image';
    };

    if (!user) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-6 container mx-auto text-center">
                <h2 className="text-2xl font-bold mb-4">Login Required</h2>
                <p className="text-gray-400 mb-8">Please login to checkout.</p>
                <Link to="/login" className="bg-accent text-dark-bg px-8 py-3 rounded-full font-bold">
                    Login
                </Link>
            </div>
        );
    }

    if (cartLoading) {
        return <div className="min-h-screen pt-32 text-center text-gray-400">Loading...</div>;
    }

    if (success) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-6 container mx-auto text-center">
                <CheckCircle size={80} className="mx-auto mb-6 text-green-400" />
                <h2 className="text-3xl font-bold mb-4">Order Berhasil!</h2>
                <p className="text-gray-400 mb-2">Terima kasih atas pesanan Anda.</p>
                <p className="text-gray-400 mb-8">
                    Pesanan Anda sedang menunggu verifikasi pembayaran dari kasir.
                </p>
                <div className="flex gap-4 justify-center">
                    <Link to={`/orders`} className="bg-accent text-dark-bg px-6 py-3 rounded-xl font-bold hover:bg-accent/90">
                        Lihat Pesanan
                    </Link>
                    <Link to="/shop" className="bg-white/10 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/20">
                        Lanjut Belanja
                    </Link>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-6 container mx-auto text-center">
                <ShoppingBag size={64} className="mx-auto mb-4 text-gray-600" />
                <h2 className="text-2xl font-bold mb-4">Keranjang Kosong</h2>
                <p className="text-gray-400 mb-8">Tambahkan produk ke keranjang untuk checkout.</p>
                <Link to="/shop" className="bg-accent text-dark-bg px-8 py-3 rounded-full font-bold">
                    Belanja Sekarang
                </Link>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 px-6 container mx-auto">
            <Link to="/cart" className="inline-flex items-center text-gray-400 hover:text-accent mb-8">
                <ArrowLeft size={20} className="mr-2" /> Kembali ke Keranjang
            </Link>

            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            <form onSubmit={handleSubmit}>
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left - Form */}
                    <div className="w-full lg:w-2/3 space-y-6">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl">
                                {error}
                            </div>
                        )}

                        {/* Customer Info */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <MapPin size={20} className="text-accent" /> Informasi Pengiriman
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Nama Penerima *</label>
                                    <input
                                        type="text"
                                        value={formData.customer_name}
                                        onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">No. Telepon *</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">Alamat Lengkap *</label>
                                    <textarea
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        rows={3}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent resize-none"
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">Wilayah Pengiriman *</label>
                                    <select
                                        value={formData.region}
                                        onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                                        className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                                        required
                                    >
                                        <option value="">Pilih Wilayah</option>
                                        {regions.map(region => (
                                            <option key={region} value={region}>
                                                {region} - Rp {(shippingRates[region] || 0).toLocaleString('id-ID')}/kg
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 mt-2">
                                        * Hanya melayani pengiriman di Pulau Jawa. 1 kg = 3 kaos.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <CreditCard size={20} className="text-accent" /> Metode Pembayaran
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[
                                    { value: 'qris', label: 'QRIS', desc: 'Scan QR untuk bayar' },
                                    { value: 'transfer', label: 'Transfer Bank', desc: 'Transfer ke rekening owner' }
                                ].map(method => (
                                    <label
                                        key={method.value}
                                        className={`cursor-pointer p-4 rounded-xl border transition-all ${formData.payment_method === method.value
                                            ? 'border-accent bg-accent/10'
                                            : 'border-white/10 hover:border-white/30'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            value={method.value}
                                            checked={formData.payment_method === method.value}
                                            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                                            className="hidden"
                                        />
                                        <div className="font-bold text-white">{method.label}</div>
                                        <div className="text-xs text-gray-400">{method.desc}</div>
                                    </label>
                                ))}
                            </div>

                            {/* QRIS Display */}
                            {formData.payment_method === 'qris' && (
                                <div className="mt-4 p-6 bg-white rounded-xl flex flex-col items-center animate-fade-in">
                                    <h4 className="text-gray-900 font-bold mb-2">Scan QRIS untuk Bayar</h4>
                                    <div className="bg-white p-2 rounded-lg border-2 border-gray-100 mb-2">
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/1200px-QR_code_for_mobile_English_Wikipedia.svg.png"
                                            alt="QRIS Code"
                                            className="w-48 h-48 object-contain"
                                        />
                                    </div>
                                    <p className="text-gray-600 text-sm text-center">
                                        Scan kode di atas menggunakan aplikasi e-wallet atau mobile banking Anda.
                                    </p>
                                </div>
                            )}

                            {/* Bank Transfer Options */}
                            {formData.payment_method === 'transfer' && (
                                <div className="mt-4 space-y-4 animate-fade-in">
                                    <div>
                                        <label className="text-sm text-gray-400 mb-2 block">Pilih Bank Tujuan *</label>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                            {[
                                                { value: 'BCA', label: 'BCA', account: '1234567890', name: 'DistroZone Store' },
                                                { value: 'BNI', label: 'BNI', account: '0987654321', name: 'DistroZone Store' },
                                                { value: 'Mandiri', label: 'Mandiri', account: '1122334455', name: 'DistroZone Store' },
                                                { value: 'BSI', label: 'BSI', account: '5566778899', name: 'DistroZone Store' }
                                            ].map(bank => (
                                                <button
                                                    key={bank.value}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, selected_bank: bank.value })}
                                                    className={`p-3 rounded-xl border text-center transition-all ${formData.selected_bank === bank.value
                                                        ? 'border-accent bg-accent/10 text-accent'
                                                        : 'border-white/10 text-white hover:border-white/30'
                                                        }`}
                                                >
                                                    <div className="font-bold">{bank.label}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Show Admin Account Info when bank selected */}
                                    {formData.selected_bank && (
                                        <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                                            <h5 className="font-bold text-blue-400 mb-2">Transfer ke Rekening:</h5>
                                            <div className="space-y-1 text-sm">
                                                <p className="text-white">Bank: <span className="font-bold">{formData.selected_bank}</span></p>
                                                <p className="text-white">No. Rekening: <span className="font-bold font-mono">
                                                    {formData.selected_bank === 'BCA' && '1234567890'}
                                                    {formData.selected_bank === 'BNI' && '0987654321'}
                                                    {formData.selected_bank === 'Mandiri' && '1122334455'}
                                                    {formData.selected_bank === 'BSI' && '5566778899'}
                                                </span></p>
                                                <p className="text-white">Atas Nama: <span className="font-bold">DistroZone Store</span></p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Customer Account Number */}
                                    <div>
                                        <label className="text-sm text-gray-400 mb-1 block">Nomor Rekening Anda (Pengirim) *</label>
                                        <input
                                            type="text"
                                            value={formData.customer_account}
                                            onChange={(e) => setFormData({ ...formData, customer_account: e.target.value })}
                                            placeholder="Masukkan nomor rekening pengirim"
                                            className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Untuk memudahkan verifikasi pembayaran</p>
                                    </div>
                                </div>
                            )}

                            <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                                <p className="text-sm text-yellow-400">
                                    <strong>Penting:</strong> Setelah checkout, Anda wajib upload bukti pembayaran di halaman pesanan. Pesanan akan diproses setelah pembayaran diverifikasi.
                                </p>
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <label className="text-sm text-gray-400 mb-1 block">Catatan (Opsional)</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                rows={2}
                                placeholder="Catatan untuk pesanan Anda..."
                                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent resize-none"
                            />
                        </div>
                    </div>

                    {/* Right - Order Summary */}
                    <div className="w-full lg:w-1/3">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sticky top-32">
                            <h3 className="text-lg font-bold mb-4">Ringkasan Pesanan</h3>

                            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                                {cartItems.map(item => (
                                    <div key={item.id} className="flex gap-3">
                                        <img
                                            src={getImageUrl(item.product)}
                                            alt={item.product?.merek_kaos}
                                            className="w-12 h-12 rounded-lg object-cover"
                                        />
                                        <div className="flex-1 text-sm">
                                            <div className="font-medium text-white">{item.product?.merek_kaos}</div>
                                            <div className="text-gray-400">Size {item.size} × {item.quantity}</div>
                                        </div>
                                        <div className="text-sm font-bold">
                                            Rp {((item.product?.harga_jual || 0) * item.quantity).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-white/10 pt-4 space-y-2">
                                <div className="flex justify-between text-gray-400">
                                    <span>Subtotal</span>
                                    <span className="text-white">Rp {subtotal.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-gray-400">
                                    <span className="flex items-center gap-1">
                                        <Truck size={14} /> Ongkir
                                    </span>
                                    <span className={shippingCost > 0 ? 'text-white' : 'text-gray-500'}>
                                        {shippingCost > 0 ? `Rp ${shippingCost.toLocaleString('id-ID')}` : 'Pilih wilayah'}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-white/10 pt-4 mt-4">
                                <div className="flex justify-between text-xl font-bold">
                                    <span>Total</span>
                                    <span className="text-accent">Rp {total.toLocaleString('id-ID')}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || !formData.region}
                                className="w-full mt-6 bg-accent text-dark-bg font-bold py-4 rounded-xl hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                            >
                                {submitting ? 'Memproses...' : 'Buat Pesanan'}
                            </button>
                        </div>
                    </div>
                </div>
            </form >
        </div >
    );
}
