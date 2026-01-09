import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Calendar, Download, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Reports() {
    const { user } = useAuth();
    const [period, setPeriod] = useState('month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [cashierId, setCashierId] = useState('');
    const [cashiers, setCashiers] = useState([]);
    const [salesSummary, setSalesSummary] = useState(null);
    const [profitLoss, setProfitLoss] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check if user is cashier - they can only see their own reports
    const isCashier = user?.role === 'cashier';
    const isAdmin = user?.role === 'admin' || user?.role === 'manager';

    const fetchCashiers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/reports/cashiers', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setCashiers(data);
            }
        } catch (err) {
            console.error('Error fetching cashiers:', err);
        }
    };

    const fetchReports = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams();
            params.append('period', period);
            if (startDate) params.append('start_date', startDate);
            if (endDate) params.append('end_date', endDate);
            // For cashier, always use their own ID
            if (isCashier && user?.id) {
                params.append('cashier_id', user.id);
            } else if (cashierId) {
                params.append('cashier_id', cashierId);
            }

            const [summaryRes, profitRes] = await Promise.all([
                fetch(`http://localhost:8000/api/reports/sales-summary?${params.toString()}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                }),
                fetch(`http://localhost:8000/api/reports/profit-loss?${params.toString()}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                }),
            ]);

            if (summaryRes.ok) setSalesSummary(await summaryRes.json());
            if (profitRes.ok) setProfitLoss(await profitRes.json());
        } catch (err) {
            console.error('Error fetching reports:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCashiers();
    }, []);

    useEffect(() => {
        fetchReports();
    }, [period, startDate, endDate, cashierId, user]);

    const formatCurrency = (amount) => {
        return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        // Handle YYYY-MM format (Yearly view grouping)
        if (/^\d{4}-\d{2}$/.test(dateStr)) {
            return new Date(dateStr + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        }
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
                    <p className="text-gray-400 text-sm">Lihat transaksi dan laporan rugi laba</p>
                </div>
                <button onClick={fetchReports} className="flex items-center gap-2 px-4 py-2 bg-accent text-dark-bg rounded-lg font-bold hover:bg-accent/90">
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl mb-6 flex flex-wrap gap-4 items-end">
                <div className="flex flex-col gap-2">
                    <label className="text-sm text-gray-400">Periode Laporan</label>
                    <div className="flex flex-wrap gap-2">
                        {['today', 'week', 'month', 'year'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${period === p
                                    ? 'bg-accent text-dark-bg font-bold shadow-[0_0_15px_rgba(251,191,36,0.2)]'
                                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                                    }`}
                            >
                                {p === 'today' && 'Hari Ini'}
                                {p === 'week' && 'Minggu Ini'}
                                {p === 'month' && 'Bulan Ini'}
                                {p === 'year' && 'Tahun Ini'}
                            </button>
                        ))}
                        <button
                            onClick={() => setPeriod('custom')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${period === 'custom'
                                ? 'bg-accent text-dark-bg shadow-[0_0_15px_rgba(251,191,36,0.2)]'
                                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                                }`}
                        >
                            <Calendar size={16} /> Pilih Tanggal
                        </button>
                    </div>
                </div>

                {period === 'custom' && (
                    <>
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Tanggal Mulai</label>
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                                className="px-4 py-2.5 bg-black/20 border border-white/10 rounded-lg text-sm text-white focus:outline-none" />
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Tanggal Akhir</label>
                            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                                className="px-4 py-2.5 bg-black/20 border border-white/10 rounded-lg text-sm text-white focus:outline-none" />
                        </div>
                    </>
                )}

                {/* Only show cashier filter for admin/manager */}
                {isAdmin && (
                    <div>
                        <label className="text-sm text-gray-400 mb-1 block">Kasir</label>
                        <select value={cashierId} onChange={(e) => setCashierId(e.target.value)}
                            className="px-4 py-2.5 bg-black/20 border border-white/10 rounded-lg text-sm text-white focus:outline-none min-w-[150px]">
                            <option value="">Semua Kasir</option>
                            {cashiers.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                )}
                {isCashier && (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Users size={16} />
                        <span>Menampilkan laporan untuk: <strong className="text-white">{user?.name}</strong></span>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="text-center py-20 text-gray-400">Loading...</div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <SummaryCard
                            icon={<ShoppingCart size={24} />}
                            label="Total Transaksi"
                            value={salesSummary?.total_transactions || 0}
                            color="blue"
                        />
                        <SummaryCard
                            icon={<DollarSign size={24} />}
                            label="Total Pendapatan"
                            value={formatCurrency(salesSummary?.total_revenue)}
                            color="green"
                        />
                        <SummaryCard
                            icon={<TrendingUp size={24} />}
                            label="Total Profit"
                            value={formatCurrency(salesSummary?.total_profit)}
                            color="accent"
                        />
                        <SummaryCard
                            icon={<Users size={24} />}
                            label="Item Terjual"
                            value={salesSummary?.total_items_sold || 0}
                            color="purple"
                        />
                    </div>

                    {/* Profit/Loss Overview */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
                        <h2 className="text-lg font-bold mb-4">Ringkasan Rugi Laba</h2>
                        {profitLoss?.totals && (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                <div className="bg-black/20 rounded-xl p-4">
                                    <div className="text-gray-400 text-xs uppercase mb-1">Transaksi</div>
                                    <div className="text-xl font-bold">{profitLoss.totals.total_transactions}</div>
                                </div>
                                <div className="bg-black/20 rounded-xl p-4">
                                    <div className="text-gray-400 text-xs uppercase mb-1">Item Terjual</div>
                                    <div className="text-xl font-bold">{profitLoss.totals.total_items_sold}</div>
                                </div>
                                <div className="bg-black/20 rounded-xl p-4">
                                    <div className="text-gray-400 text-xs uppercase mb-1">Pendapatan</div>
                                    <div className="text-xl font-bold text-green-400">{formatCurrency(profitLoss.totals.total_revenue)}</div>
                                </div>
                                <div className="bg-black/20 rounded-xl p-4">
                                    <div className="text-gray-400 text-xs uppercase mb-1">Modal/HPP</div>
                                    <div className="text-xl font-bold text-red-400">{formatCurrency(profitLoss.totals.total_cost)}</div>
                                </div>
                                <div className="bg-black/20 rounded-xl p-4">
                                    <div className="text-gray-400 text-xs uppercase mb-1">Laba Bersih</div>
                                    <div className={`text-xl font-bold ${profitLoss.totals.total_profit >= 0 ? 'text-accent' : 'text-red-400'}`}>
                                        {formatCurrency(profitLoss.totals.total_profit)}
                                    </div>
                                </div>
                                <div className="bg-black/20 rounded-xl p-4">
                                    <div className="text-gray-400 text-xs uppercase mb-1">Margin</div>
                                    <div className={`text-xl font-bold ${profitLoss.totals.profit_margin >= 0 ? 'text-accent' : 'text-red-400'}`}>
                                        {profitLoss.totals.profit_margin}%
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Detailed Report Table */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-white/5">
                            <h2 className="text-lg font-bold">Detail Laporan Per Periode</h2>
                        </div>
                        {profitLoss?.report?.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-black/20 text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
                                            <th className="p-4">Periode</th>
                                            <th className="p-4">Transaksi</th>
                                            <th className="p-4">Item</th>
                                            <th className="p-4">Pendapatan</th>
                                            <th className="p-4">Modal</th>
                                            <th className="p-4">Profit</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-sm">
                                        {profitLoss.report.map((row, idx) => (
                                            <tr key={idx} className="hover:bg-white/5">
                                                <td className="p-4 font-mono text-white">{row.period}</td>
                                                <td className="p-4 text-gray-300">{row.transactions}</td>
                                                <td className="p-4 text-gray-300">{row.items_sold}</td>
                                                <td className="p-4 text-green-400">{formatCurrency(row.revenue)}</td>
                                                <td className="p-4 text-red-400">{formatCurrency(row.cost)}</td>
                                                <td className={`p-4 font-bold ${row.profit >= 0 ? 'text-accent' : 'text-red-400'}`}>
                                                    {formatCurrency(row.profit)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-10 text-gray-400">
                                Belum ada data transaksi untuk periode ini
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

function SummaryCard({ icon, label, value, color }) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-400',
        green: 'bg-green-500/10 text-green-400',
        accent: 'bg-amber-500/10 text-amber-400',
        purple: 'bg-purple-500/10 text-purple-400',
        red: 'bg-red-500/10 text-red-400',
    };

    return (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className={`w-12 h-12 rounded-xl ${colors[color]} flex items-center justify-center mb-4`}>
                {icon}
            </div>
            <div className="text-gray-400 text-sm mb-1">{label}</div>
            <div className="text-2xl font-bold text-white">{value}</div>
        </div>
    );
}
