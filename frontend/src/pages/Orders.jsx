import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, Truck, XCircle, ShoppingBag, Camera, Upload, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Orders() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(null); // order id being uploaded

    useEffect(() => {
        fetchOrders();
    }, [user]);

    const fetchOrders = async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://127.0.0.1:8000/api/orders', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setOrders(data);
            }
        } catch (err) {
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusConfig = (paymentStatus, orderStatus) => {
        // If payment not verified, show pending
        if (paymentStatus === 'pending') {
            return {
                label: 'Menunggu Verifikasi',
                color: 'bg-orange-500/20 text-orange-400',
                icon: <Clock size={14} />
            };
        }
        if (paymentStatus === 'failed') {
            return {
                label: 'Pembayaran Gagal',
                color: 'bg-red-500/20 text-red-400',
                icon: <XCircle size={14} />
            };
        }

        // Payment verified - show order status
        switch (orderStatus) {
            case 'processing':
                return { label: 'Diproses', color: 'bg-yellow-500/20 text-yellow-400', icon: <Clock size={14} /> };
            case 'shipped':
                return { label: 'Dikirim', color: 'bg-blue-500/20 text-blue-400', icon: <Truck size={14} /> };
            case 'completed':
                return { label: 'Selesai', color: 'bg-green-500/20 text-green-400', icon: <CheckCircle size={14} /> };
            case 'cancelled':
                return { label: 'Dibatalkan', color: 'bg-red-500/20 text-red-400', icon: <XCircle size={14} /> };
            default:
                return { label: 'Pending', color: 'bg-gray-500/20 text-gray-400', icon: <Clock size={14} /> };
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleUploadProof = async (orderId, file) => {
        if (!file) return;

        setUploading(orderId);
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('payment_proof', file);

            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/upload-proof`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData
            });

            if (response.ok) {
                alert('Bukti pembayaran berhasil diupload! ✅');
                fetchOrders(); // Refresh orders
            } else {
                const data = await response.json();
                alert(`Gagal: ${data.message}`);
            }
        } catch (err) {
            console.error('Upload error:', err);
            alert('Terjadi kesalahan saat upload');
        } finally {
            setUploading(null);
        }
    };

    const handleConfirmDelivery = async (orderId, file) => {
        if (!file) return;

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('delivery_proof', file);

            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/confirm-delivery`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                alert('Bukti penerimaan berhasil diupload! Menunggu verifikasi admin. ✅');
                fetchOrders();
            } else {
                alert(`Gagal: ${data.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.error('Confirm error:', err);
            alert('Terjadi kesalahan: ' + err.message);
        }
    };

    const handleCancelOrder = async (orderId) => {
        console.log('handleCancelOrder called with orderId:', orderId);

        try {
            const token = localStorage.getItem('token');
            console.log('Sending cancel request...');

            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/cancel`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ cancel_reason: 'Dibatalkan oleh customer' })
            });

            console.log('Response status:', response.status);
            const data = await response.json();
            console.log('Response data:', data);

            if (response.ok) {
                alert('Pesanan berhasil dibatalkan! ' + (data.order?.refund_status === 'pending' ? 'Menunggu proses refund.' : ''));
                fetchOrders();
            } else {
                alert(`Gagal: ${data.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.error('Cancel error:', err);
            alert('Terjadi kesalahan: ' + err.message);
        }
    };

    if (!user) {
        return (
            <div className="pt-32 pb-20 px-6 container mx-auto text-center">
                <ShoppingBag size={64} className="mx-auto mb-4 text-gray-600" />
                <h2 className="text-2xl font-bold mb-4">Login untuk melihat pesanan</h2>
                <Link to="/login" className="bg-accent text-dark-bg px-8 py-3 rounded-full font-bold">
                    Login
                </Link>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 px-6 container mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold mb-8 flex items-center gap-2">
                My <span className="text-accent">Orders</span>
            </h1>

            {loading ? (
                <div className="text-center text-gray-400 py-12">Loading...</div>
            ) : orders.length === 0 ? (
                <div className="max-w-md mx-auto text-center py-12">
                    <Package size={64} className="mx-auto mb-4 text-gray-600" />
                    <h2 className="text-xl font-bold mb-2">Belum ada pesanan</h2>
                    <p className="text-gray-400 mb-6">Mulai belanja dan pesanan Anda akan muncul di sini.</p>
                    <Link to="/shop" className="bg-accent text-dark-bg px-6 py-3 rounded-xl font-bold">
                        Belanja Sekarang
                    </Link>
                </div>
            ) : (
                <div className="max-w-4xl mx-auto space-y-6">
                    {orders.map((order) => {
                        const status = getStatusConfig(order.payment_status, order.order_status);
                        return (
                            <div key={order.id} className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:border-accent/30 transition-all">
                                <div className="flex flex-col md:flex-row justify-between mb-6 pb-6 border-b border-white/5 gap-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <Package className="text-accent" size={20} />
                                            <span className="font-bold text-lg font-mono">{order.order_number}</span>
                                        </div>
                                        <div className="text-gray-400 text-sm flex items-center gap-2">
                                            <Clock size={14} /> {formatDate(order.created_at)}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${status.color}`}>
                                            {status.icon}
                                            {status.label}
                                        </div>
                                        <div className="font-bold text-xl text-accent">
                                            Rp {Number(order.total).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-400 mb-1">Alamat Pengiriman:</p>
                                        <p className="text-white">{order.customer_name}</p>
                                        <p className="text-gray-300">{order.address}</p>
                                        <p className="text-gray-400">{order.region}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400 mb-1">Detail Pembayaran:</p>
                                        <p className="text-white capitalize">Metode: {order.payment_method}</p>
                                        <p className="text-gray-300">Ongkir: Rp {Number(order.shipping_cost).toLocaleString('id-ID')}</p>
                                        {order.verifier && (
                                            <p className="text-green-400 text-xs mt-1">✓ Diverifikasi oleh {order.verifier.name}</p>
                                        )}
                                    </div>
                                </div>

                                {order.items && order.items.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                        <p className="text-gray-400 text-sm mb-2">Items ({order.items.length}):</p>
                                        <div className="space-y-2">
                                            {order.items.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-2 text-white/80 text-sm">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                                                    {item.product?.merek_kaos} - Size {item.size} × {item.quantity}
                                                    <span className="text-gray-500">
                                                        (Rp {Number(item.price * item.quantity).toLocaleString('id-ID')})
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {order.notes && (
                                    <div className="mt-4 p-3 bg-white/5 rounded-lg">
                                        <p className="text-gray-400 text-xs">Catatan:</p>
                                        <p className="text-white text-sm">{order.notes}</p>
                                    </div>
                                )}

                                {/* Rejection Reason */}
                                {order.rejection_reason && (
                                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                                        <div className="flex items-center gap-2 text-red-400 mb-1">
                                            <AlertCircle size={16} />
                                            <span className="font-bold text-sm">Pembayaran Ditolak</span>
                                        </div>
                                        <p className="text-red-300 text-sm">{order.rejection_reason}</p>
                                        <p className="text-xs text-gray-500 mt-1">Silakan upload ulang bukti pembayaran yang valid.</p>
                                    </div>
                                )}

                                {/* Payment Proof Display */}
                                {order.payment_proof && order.payment_status === 'pending' && (
                                    <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                                        <p className="text-blue-400 text-sm flex items-center gap-2">
                                            <CheckCircle size={14} />
                                            Bukti pembayaran sudah diupload - Menunggu verifikasi admin
                                        </p>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-3">
                                    {/* Upload Payment Proof - only for pending payments without proof */}
                                    {order.payment_status === 'pending' && (
                                        <label className="cursor-pointer bg-accent/20 text-accent px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-accent/30 transition-colors">
                                            <Upload size={16} />
                                            {uploading === order.id ? 'Uploading...' : (order.payment_proof ? 'Upload Ulang Bukti' : 'Upload Bukti Bayar')}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                disabled={uploading === order.id}
                                                onChange={(e) => handleUploadProof(order.id, e.target.files[0])}
                                            />
                                        </label>
                                    )}

                                    {/* Confirm Delivery - only for shipped orders */}
                                    {order.order_status === 'shipped' && !order.delivery_proof && (
                                        <label className="cursor-pointer bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-green-600 transition-colors">
                                            <CheckCircle size={16} />
                                            Upload Bukti Terima Barang
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => handleConfirmDelivery(order.id, e.target.files[0])}
                                            />
                                        </label>
                                    )}

                                    {/* Show when delivery proof uploaded, waiting verification */}
                                    {order.delivery_proof && order.delivery_status === 'confirmed' && (
                                        <div className="text-sm text-blue-400 flex items-center gap-2">
                                            <CheckCircle size={14} />
                                            Bukti diterima - Menunggu verifikasi admin
                                        </div>
                                    )}

                                    {/* Cancel Order - only when not shipped/completed/cancelled and no delivery proof */}
                                    {!['shipped', 'completed', 'cancelled'].includes(order.order_status) && !order.delivery_proof && (
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleCancelOrder(order.id);
                                            }}
                                            className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-red-500/30 transition-colors cursor-pointer"
                                        >
                                            <XCircle size={16} />
                                            Batalkan Pesanan
                                        </button>
                                    )}
                                </div>

                                {/* Refund Status Notification */}
                                {order.order_status === 'cancelled' && order.refund_status === 'pending' && (
                                    <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                                        <p className="text-yellow-400 text-sm flex items-center gap-2">
                                            <Clock size={14} />
                                            Pesanan dibatalkan - Menunggu proses refund dari admin
                                        </p>
                                    </div>
                                )}

                                {order.order_status === 'cancelled' && order.refund_status === 'refunded' && (
                                    <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                                        <p className="text-green-400 text-sm flex items-center gap-2">
                                            <CheckCircle size={14} />
                                            Refund sudah diproses! ✅
                                        </p>
                                        {order.refund_proof && (
                                            <a
                                                href={`http://127.0.0.1:8000/storage/${order.refund_proof}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-400 text-xs underline mt-2 inline-block"
                                            >
                                                Lihat Bukti Refund
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
