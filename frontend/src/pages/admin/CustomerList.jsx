import { useState, useEffect } from 'react';
import { Search, Mail, Phone, MapPin, ShoppingBag, Users, RefreshCw } from 'lucide-react';

export default function CustomerList() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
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
                const orders = await response.json();

                // Group orders by customer (user_id or customer info)
                const customerMap = new Map();

                orders.forEach(order => {
                    // Only include verified orders
                    if (order.payment_status !== 'verified') return;

                    const key = order.user_id || order.customer_name;

                    if (customerMap.has(key)) {
                        const existing = customerMap.get(key);
                        existing.total_orders += 1;
                        existing.total_spent += Number(order.total);
                        if (new Date(order.created_at) > new Date(existing.last_order)) {
                            existing.last_order = order.created_at;
                        }
                    } else {
                        customerMap.set(key, {
                            id: key,
                            name: order.customer_name,
                            email: order.user?.email || '-',
                            phone: order.phone || '-',
                            region: order.region,
                            address: order.address,
                            total_orders: 1,
                            total_spent: Number(order.total),
                            first_order: order.created_at,
                            last_order: order.created_at
                        });
                    }
                });

                setCustomers(Array.from(customerMap.values()));
            }
        } catch (err) {
            console.error('Error fetching customers:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const filteredCustomers = customers.filter(customer =>
        customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.phone?.includes(searchQuery) ||
        customer.region?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort by total spent descending
    const sortedCustomers = [...filteredCustomers].sort((a, b) => b.total_spent - a.total_spent);

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Customers</h1>
                    <p className="text-gray-400 text-sm">Daftar pelanggan berdasarkan history pembelian</p>
                </div>
                <button onClick={fetchCustomers} className="flex items-center gap-2 bg-accent text-dark-bg px-4 py-2 rounded-lg font-bold hover:bg-accent/90">
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white/5 border border-white/5 p-4 rounded-xl">
                    <div className="flex items-center gap-3">
                        <Users size={24} className="text-accent" />
                        <div>
                            <div className="text-2xl font-bold">{customers.length}</div>
                            <div className="text-sm text-gray-400">Total Customers</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/5 p-4 rounded-xl">
                    <div className="flex items-center gap-3">
                        <ShoppingBag size={24} className="text-green-400" />
                        <div>
                            <div className="text-2xl font-bold">{customers.reduce((sum, c) => sum + c.total_orders, 0)}</div>
                            <div className="text-sm text-gray-400">Total Transaksi</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/5 p-4 rounded-xl">
                    <div className="flex items-center gap-3">
                        <Mail size={24} className="text-blue-400" />
                        <div>
                            <div className="text-2xl font-bold">Rp {customers.reduce((sum, c) => sum + c.total_spent, 0).toLocaleString('id-ID')}</div>
                            <div className="text-sm text-gray-400">Total Revenue</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white/5 border border-white/5 p-4 rounded-xl mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Cari customer berdasarkan nama, telepon, atau wilayah..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-accent/50 text-white"
                    />
                </div>
            </div>

            {/* Customers Table */}
            <div className="bg-white/5 border border-white/5 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-400">Loading...</div>
                ) : sortedCustomers.length === 0 ? (
                    <div className="p-8 text-center">
                        <Users size={48} className="mx-auto mb-4 text-gray-600" />
                        <p className="text-gray-400">Belum ada data customer</p>
                        <p className="text-gray-500 text-sm">Customer akan muncul setelah ada order yang diverifikasi</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-black/20 text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
                                    <th className="p-4">Customer</th>
                                    <th className="p-4">Kontak</th>
                                    <th className="p-4">Wilayah</th>
                                    <th className="p-4">Total Order</th>
                                    <th className="p-4">Total Belanja</th>
                                    <th className="p-4">Order Terakhir</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-sm">
                                {sortedCustomers.map((customer, index) => (
                                    <tr key={customer.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-accent text-dark-bg font-bold flex items-center justify-center shrink-0">
                                                    {customer.name?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-white">{customer.name}</div>
                                                    {index === 0 && customer.total_spent > 500000 && (
                                                        <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded">Top Customer</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-300 mb-1">
                                                <Phone size={12} className="text-gray-500" /> {customer.phone}
                                            </div>
                                            {customer.email !== '-' && (
                                                <div className="flex items-center gap-2 text-gray-400 text-xs">
                                                    <Mail size={12} className="text-gray-500" /> {customer.email}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-300">
                                                <MapPin size={12} className="text-gray-500" /> {customer.region}
                                            </div>
                                        </td>
                                        <td className="p-4 text-white font-medium">{customer.total_orders}x</td>
                                        <td className="p-4 text-accent font-bold">Rp {customer.total_spent.toLocaleString('id-ID')}</td>
                                        <td className="p-4 text-gray-400">{formatDate(customer.last_order)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Summary */}
                <div className="p-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                    <div>Total: {sortedCustomers.length} customer</div>
                </div>
            </div>
        </div>
    );
}
