import { useState, useEffect } from 'react';
import { TrendingUp, Users, ShoppingBag, DollarSign, Package, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        pendingOrders: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            };

            // Fetch orders
            const ordersRes = await fetch('http://127.0.0.1:8000/api/orders', { headers });
            if (ordersRes.ok) {
                const ordersData = await ordersRes.json();
                setOrders(ordersData.slice(0, 5)); // Get latest 5 orders

                // Calculate stats from orders
                const completedOrders = ordersData.filter(o => o.order_status === 'completed');
                const pendingOrders = ordersData.filter(o => o.payment_status === 'pending');
                setStats(prev => ({
                    ...prev,
                    totalOrders: ordersData.length,
                    totalRevenue: completedOrders.reduce((sum, o) => sum + Number(o.total), 0),
                    pendingOrders: pendingOrders.length
                }));
            }

            // Fetch products count
            const productsRes = await fetch('http://127.0.0.1:8000/api/products', { headers });
            if (productsRes.ok) {
                const productsData = await productsRes.json();
                const products = productsData.data || productsData;
                setStats(prev => ({
                    ...prev,
                    totalProducts: Array.isArray(products) ? products.length : 0
                }));
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusConfig = (paymentStatus, orderStatus) => {
        if (paymentStatus === 'pending') {
            return { label: 'Menunggu', color: 'text-orange-400 bg-orange-400/10' };
        }
        switch (orderStatus) {
            case 'processing': return { label: 'Diproses', color: 'text-yellow-400 bg-yellow-400/10' };
            case 'shipped': return { label: 'Dikirim', color: 'text-blue-400 bg-blue-400/10' };
            case 'completed': return { label: 'Selesai', color: 'text-green-400 bg-green-400/10' };
            case 'cancelled': return { label: 'Batal', color: 'text-red-400 bg-red-400/10' };
            default: return { label: 'Pending', color: 'text-gray-400 bg-gray-400/10' };
        }
    };

    const formatCurrency = (amount) => {
        if (amount >= 1000000) {
            return `Rp ${(amount / 1000000).toFixed(1)}M`;
        }
        return `Rp ${Number(amount).toLocaleString('id-ID')}`;
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold">Dashboard Overview</h1>
                <button onClick={fetchData} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white">
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Revenue"
                    value={formatCurrency(stats.totalRevenue)}
                    change="dari pesanan selesai"
                    isPositive={true}
                    icon={<DollarSign size={24} className="text-emerald-400" />}
                    bg="bg-emerald-500/10"
                />
                <StatCard
                    title="Total Orders"
                    value={stats.totalOrders.toString()}
                    change={`${stats.pendingOrders} menunggu`}
                    isPositive={stats.pendingOrders === 0}
                    icon={<ShoppingBag size={24} className="text-blue-400" />}
                    bg="bg-blue-500/10"
                />
                <StatCard
                    title="Total Products"
                    value={stats.totalProducts.toString()}
                    change="produk aktif"
                    isPositive={true}
                    icon={<Package size={24} className="text-purple-400" />}
                    bg="bg-purple-500/10"
                />
                <StatCard
                    title="Pending Orders"
                    value={stats.pendingOrders.toString()}
                    change="perlu verifikasi"
                    isPositive={stats.pendingOrders === 0}
                    icon={<Users size={24} className="text-orange-400" />}
                    bg="bg-orange-500/10"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Orders */}
                <div className="lg:col-span-2 bg-white/5 border border-white/5 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-bold text-lg">Recent Orders</h2>
                        <Link to="/admin/orders" className="text-accent text-sm hover:underline">View All</Link>
                    </div>
                    {loading ? (
                        <div className="text-center text-gray-400 py-8">Loading...</div>
                    ) : orders.length === 0 ? (
                        <div className="text-center text-gray-400 py-8">Belum ada pesanan</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-gray-400 text-sm border-b border-white/10">
                                        <th className="pb-4 font-medium">Order ID</th>
                                        <th className="pb-4 font-medium">Customer</th>
                                        <th className="pb-4 font-medium">Total</th>
                                        <th className="pb-4 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {orders.map((order) => {
                                        const status = getStatusConfig(order.payment_status, order.order_status);
                                        return (
                                            <tr key={order.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                                <td className="py-4 text-accent font-mono text-xs">{order.order_number}</td>
                                                <td className="py-4 text-gray-300">{order.customer_name}</td>
                                                <td className="py-4 text-white font-bold">Rp {Number(order.total).toLocaleString('id-ID')}</td>
                                                <td className="py-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${status.color}`}>
                                                        {status.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Quick Stats */}
                <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                    <h2 className="font-bold text-lg mb-6">Quick Actions</h2>
                    <div className="space-y-4">
                        <Link to="/admin/orders" className="block p-4 bg-accent/10 hover:bg-accent/20 rounded-xl transition-colors">
                            <div className="font-bold text-accent">Verifikasi Pesanan</div>
                            <div className="text-xs text-gray-400">{stats.pendingOrders} pesanan menunggu</div>
                        </Link>
                        <Link to="/admin/products" className="block p-4 bg-purple-500/10 hover:bg-purple-500/20 rounded-xl transition-colors">
                            <div className="font-bold text-purple-400">Kelola Produk</div>
                            <div className="text-xs text-gray-400">{stats.totalProducts} produk aktif</div>
                        </Link>
                        <Link to="/admin/reports" className="block p-4 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl transition-colors">
                            <div className="font-bold text-emerald-400">Lihat Laporan</div>
                            <div className="text-xs text-gray-400">Revenue & transaksi</div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change, isPositive, icon, bg }) {
    return (
        <div className="bg-white/5 border border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-white/10 transition-all">
            <div className={`absolute top-0 right-0 p-4 rounded-bl-2xl ${bg}`}>
                {icon}
            </div>
            <p className="text-gray-400 text-sm mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-white mb-2">{value}</h3>
            <div className={`flex items-center text-xs font-bold ${isPositive ? 'text-green-400' : 'text-orange-400'}`}>
                <TrendingUp size={14} className={`mr-1 ${isPositive ? '' : 'rotate-180'}`} />
                {change}
            </div>
        </div>
    );
}
