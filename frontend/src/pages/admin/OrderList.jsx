import { useState, useEffect } from 'react';
import { Search, Filter, Eye, CheckCircle, XCircle, Clock, Truck, Package, RefreshCw, Image, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function OrderList() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [proofModal, setProofModal] = useState(null); // order object to show proof
    const [rejectModal, setRejectModal] = useState(null); // order id to reject
    const [rejectReason, setRejectReason] = useState('');

    const fetchOrders = async () => {
        setLoading(true);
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

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleVerify = async (orderId) => {
        if (!confirm('Verifikasi pembayaran pesanan ini?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/verify`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            const data = await response.json();

            if (response.ok) {
                alert('Pesanan berhasil diverifikasi!');
                fetchOrders();
            } else {
                alert('Gagal verifikasi: ' + (data.message || 'Unknown error'));
            }
        } catch (err) {
            console.error('Error verifying order:', err);
            alert('Error: ' + err.message);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ order_status: newStatus })
            });
            if (response.ok) {
                fetchOrders();
            }
        } catch (err) {
            console.error('Error updating status:', err);
        }
    };

    const handleReject = async () => {
        if (!rejectReason.trim()) {
            alert('Silakan masukkan alasan penolakan');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://127.0.0.1:8000/api/orders/${rejectModal}/reject`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ rejection_reason: rejectReason })
            });

            if (response.ok) {
                alert('Pembayaran ditolak');
                setRejectModal(null);
                setRejectReason('');
                fetchOrders();
            } else {
                const data = await response.json();
                alert('Gagal: ' + (data.message || 'Unknown error'));
            }
        } catch (err) {
            console.error('Error rejecting:', err);
            alert('Error: ' + err.message);
        }
    };

    const [deliveryModal, setDeliveryModal] = useState(null); // order object for delivery proof

    const handleVerifyDelivery = async (orderId) => {
        console.log('handleVerifyDelivery called with orderId:', orderId);

        try {
            const token = localStorage.getItem('token');
            console.log('Sending verify-delivery request...');

            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/verify-delivery`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });

            console.log('Response status:', response.status);
            const data = await response.json();
            console.log('Response data:', data);

            if (response.ok) {
                alert('Pesanan selesai dan masuk ke laporan! ✅');
                setDeliveryModal(null);
                fetchOrders();
            } else {
                alert('Gagal: ' + (data.message || 'Unknown error'));
            }
        } catch (err) {
            console.error('Error:', err);
            alert('Error: ' + err.message);
        }
    };

    const handleProcessRefund = async (orderId, file) => {
        if (!file) return;

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('refund_proof', file);

            const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/refund`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                alert('Refund berhasil diproses! ✅');
                fetchOrders();
            } else {
                alert('Gagal: ' + (data.message || 'Unknown error'));
            }
        } catch (err) {
            console.error('Refund error:', err);
            alert('Error: ' + err.message);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-500/10 text-green-400';
            case 'shipped': return 'bg-blue-500/10 text-blue-400';
            case 'processing': return 'bg-yellow-500/10 text-yellow-400';
            case 'cancelled': return 'bg-red-500/10 text-red-400';
            default: return 'bg-gray-500/10 text-gray-400';
        }
    };

    const getPaymentColor = (status) => {
        switch (status) {
            case 'verified': return 'text-green-400';
            case 'pending': return 'text-yellow-400';
            case 'failed': return 'text-red-400';
            default: return 'text-gray-400';
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const filteredOrders = orders.filter(order => {
        const matchSearch = order.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchStatus = !statusFilter || order.order_status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Pesanan / Transaksi</h1>
                    <p className="text-gray-400 text-sm">Kelola pesanan dan verifikasi pembayaran</p>
                </div>
                <button onClick={fetchOrders} className="flex items-center gap-2 bg-accent text-dark-bg px-4 py-2 rounded-lg font-bold hover:bg-accent/90">
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white/5 border border-white/5 p-4 rounded-xl mb-6 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Cari pesanan..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-accent/50 text-white"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-sm text-gray-300"
                >
                    <option value="">Semua Status</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {/* Orders Table */}
            <div className="bg-white/5 border border-white/5 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-400">Loading...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="p-8 text-center">
                        <Package size={48} className="mx-auto mb-4 text-gray-600" />
                        <p className="text-gray-400">Belum ada pesanan</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-black/20 text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
                                    <th className="p-4">Order ID</th>
                                    <th className="p-4">Customer</th>
                                    <th className="p-4">Wilayah</th>
                                    <th className="p-4">Total</th>
                                    <th className="p-4">Pembayaran</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-sm">
                                {filteredOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            <div className="font-mono font-medium text-accent">{order.order_number}</div>
                                            <div className="text-xs text-gray-500">{formatDate(order.created_at)}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-medium text-white">{order.customer_name}</div>
                                            <div className="text-xs text-gray-500">{order.phone}</div>
                                        </td>
                                        <td className="p-4 text-gray-400">{order.region}</td>
                                        <td className="p-4 text-white font-bold">Rp {Number(order.total).toLocaleString('id-ID')}</td>
                                        <td className="p-4">
                                            <span className={`font-bold text-xs flex items-center gap-1 ${getPaymentColor(order.payment_status)}`}>
                                                {order.payment_status === 'verified' ? <CheckCircle size={12} /> :
                                                    order.payment_status === 'pending' ? <Clock size={12} /> : <XCircle size={12} />}
                                                {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <select
                                                value={order.order_status}
                                                onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                                className={`px-2 py-1 rounded text-xs font-bold uppercase ${getStatusColor(order.order_status)} bg-transparent border-0 cursor-pointer`}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="processing">Processing</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {/* View Payment Proof */}
                                                {order.payment_proof && (
                                                    <button
                                                        onClick={() => setProofModal(order)}
                                                        className="px-2 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-xs font-bold hover:bg-blue-500/20 flex items-center gap-1"
                                                    >
                                                        <Image size={14} /> Bukti
                                                    </button>
                                                )}

                                                {order.payment_status === 'pending' && !['completed', 'cancelled'].includes(order.order_status) && (
                                                    <>
                                                        <button
                                                            onClick={() => handleVerify(order.id)}
                                                            className="px-3 py-1.5 bg-green-500/10 text-green-400 rounded-lg text-xs font-bold hover:bg-green-500/20 flex items-center gap-1"
                                                        >
                                                            <CheckCircle size={14} /> Verifikasi
                                                        </button>
                                                        <button
                                                            onClick={() => { setRejectModal(order.id); setRejectReason(''); }}
                                                            className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/20 flex items-center gap-1"
                                                        >
                                                            <XCircle size={14} /> Tolak
                                                        </button>
                                                    </>
                                                )}

                                                {/* View Delivery Proof */}
                                                {order.delivery_proof && (
                                                    <button
                                                        onClick={() => setDeliveryModal(order)}
                                                        className="px-2 py-1.5 bg-purple-500/10 text-purple-400 rounded-lg text-xs font-bold hover:bg-purple-500/20 flex items-center gap-1"
                                                    >
                                                        <Truck size={14} /> Bukti Kirim
                                                    </button>
                                                )}

                                                {/* Verify Delivery - for shipped orders with delivery proof */}
                                                {order.order_status === 'shipped' && order.delivery_proof && order.delivery_status === 'confirmed' && (
                                                    <button
                                                        onClick={() => handleVerifyDelivery(order.id)}
                                                        className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-600 flex items-center gap-1"
                                                    >
                                                        <CheckCircle size={14} /> Complete
                                                    </button>
                                                )}

                                                {/* Process Refund - for cancelled orders awaiting refund */}
                                                {order.order_status === 'cancelled' && order.refund_status === 'pending' && (
                                                    <label className="cursor-pointer px-3 py-1.5 bg-yellow-500 text-dark-bg rounded-lg text-xs font-bold hover:bg-yellow-600 flex items-center gap-1">
                                                        <Package size={14} /> Upload Bukti Refund
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => handleProcessRefund(order.id, e.target.files[0])}
                                                        />
                                                    </label>
                                                )}

                                                {/* Show refund completed */}
                                                {order.order_status === 'cancelled' && order.refund_status === 'refunded' && (
                                                    <span className="px-2 py-1 text-xs text-green-400 bg-green-500/10 rounded">
                                                        Refunded ✓
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Summary */}
                <div className="p-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                    <div>Total: {filteredOrders.length} pesanan</div>
                </div>
            </div>

            {/* Proof Modal */}
            {proofModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setProofModal(null)}>
                    <div className="relative max-w-2xl w-full bg-dark-bg border border-white/10 rounded-2xl p-6" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setProofModal(null)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            <X size={24} />
                        </button>
                        <h3 className="text-lg font-bold mb-4">Bukti Pembayaran - {proofModal.order_number}</h3>
                        <div className="bg-white rounded-xl p-2">
                            <img
                                src={`http://127.0.0.1:8000/storage/${proofModal.payment_proof}`}
                                alt="Payment Proof"
                                className="w-full max-h-[60vh] object-contain rounded-lg"
                            />
                        </div>
                        <div className="mt-4 flex gap-3">
                            <button
                                onClick={() => { handleVerify(proofModal.id); setProofModal(null); }}
                                className="flex-1 bg-green-500 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-600"
                            >
                                <CheckCircle size={18} /> Verifikasi Pembayaran
                            </button>
                            <button
                                onClick={() => { setRejectModal(proofModal.id); setProofModal(null); }}
                                className="flex-1 bg-red-500 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-red-600"
                            >
                                <XCircle size={18} /> Tolak Pembayaran
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {rejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setRejectModal(null)}>
                    <div className="max-w-md w-full bg-dark-bg border border-white/10 rounded-2xl p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold mb-4 text-red-400">Tolak Pembayaran</h3>
                        <p className="text-gray-400 text-sm mb-4">Masukkan alasan penolakan pembayaran:</p>
                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Contoh: Bukti pembayaran tidak valid, nominal tidak sesuai, dll."
                            rows={3}
                            className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500 resize-none mb-4"
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => setRejectModal(null)}
                                className="flex-1 bg-white/10 text-white py-2 rounded-lg font-bold hover:bg-white/20"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleReject}
                                className="flex-1 bg-red-500 text-white py-2 rounded-lg font-bold hover:bg-red-600"
                            >
                                Tolak Pembayaran
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delivery Proof Modal */}
            {deliveryModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setDeliveryModal(null)}>
                    <div className="relative max-w-2xl w-full bg-dark-bg border border-white/10 rounded-2xl p-6" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setDeliveryModal(null)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            <X size={24} />
                        </button>
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Truck className="text-purple-400" size={20} />
                            Bukti Penerimaan Barang - {deliveryModal.order_number}
                        </h3>
                        <div className="bg-white rounded-xl p-2">
                            <img
                                src={`http://127.0.0.1:8000/storage/${deliveryModal.delivery_proof}`}
                                alt="Delivery Proof"
                                className="w-full max-h-[60vh] object-contain rounded-lg"
                            />
                        </div>
                        <div className="mt-4">
                            <button
                                onClick={() => { handleVerifyDelivery(deliveryModal.id); }}
                                className="w-full bg-green-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-600"
                            >
                                <CheckCircle size={18} /> Verifikasi & Selesaikan Pesanan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
