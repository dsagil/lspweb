import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Users, UserPlus, BarChart3, Settings, LogOut, Menu, X, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();
    const { logout, user } = useAuth();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    // Role-based menu visibility
    const isAdmin = user?.role === 'admin';
    const isManager = user?.role === 'manager';
    const isCashier = user?.role === 'cashier';
    const isStaff = user?.role === 'staff';

    // Admin & Manager can see everything
    // Cashier can see: Dashboard, Products, Orders (transactions), Reports (own only)
    // Staff can see: Dashboard, Products
    const canSeeCustomers = isAdmin || isManager;
    const canSeeEmployees = isAdmin || isManager;
    const canSeeSettings = isAdmin || isManager;
    const canSeeReports = isAdmin || isManager || isCashier;
    const canSeeOrders = isAdmin || isManager || isCashier;

    // Get role display name
    const getRoleDisplay = () => {
        switch (user?.role) {
            case 'admin': return 'Administrator';
            case 'manager': return 'Manager';
            case 'cashier': return 'Kasir';
            case 'staff': return 'Staff';
            default: return 'User';
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans flex">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-black/50 backdrop-blur-xl border-r border-white/10 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:relative lg:translate-x-0`}
            >
                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className="p-6 border-b border-white/10 flex items-center justify-between">
                        <Link to="/admin" className="text-xl font-bold tracking-tighter">
                            DZ<span className="text-accent">Admin</span>.
                        </Link>
                        <button onClick={toggleSidebar} className="lg:hidden text-gray-400 hover:text-white">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Nav Links */}
                    <nav className="flex-1 px-4 py-6 space-y-1">
                        <NavItem to="/admin" icon={<LayoutDashboard size={20} />} label="Dashboard" isActive={location.pathname === '/admin'} />
                        <NavItem to="/admin/products" icon={<Package size={20} />} label="Products" isActive={location.pathname.startsWith('/admin/products')} />
                        {canSeeOrders && (
                            <NavItem to="/admin/orders" icon={<ShoppingBag size={20} />} label="Transaksi" isActive={location.pathname.startsWith('/admin/orders')} />
                        )}
                        {canSeeCustomers && (
                            <NavItem to="/admin/customers" icon={<Users size={20} />} label="Customers" isActive={location.pathname.startsWith('/admin/customers')} />
                        )}
                        {canSeeEmployees && (
                            <NavItem to="/admin/employees" icon={<UserPlus size={20} />} label="Karyawan" isActive={location.pathname.startsWith('/admin/employees')} />
                        )}
                        {canSeeReports && (
                            <NavItem to="/admin/reports" icon={<BarChart3 size={20} />} label="Laporan" isActive={location.pathname.startsWith('/admin/reports')} />
                        )}
                        {canSeeSettings && (
                            <NavItem to="/admin/settings" icon={<Settings size={20} />} label="Settings" isActive={location.pathname.startsWith('/admin/settings')} />
                        )}
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-white/10 space-y-2">
                        <Link
                            to="/"
                            className="flex items-center gap-3 w-full px-4 py-3 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        >
                            <Globe size={20} />
                            <span className="font-medium">Lihat Website</span>
                        </Link>
                        <button
                            onClick={logout}
                            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                            <LogOut size={20} />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 bg-dark-bg">
                {/* Topbar */}
                <header className="h-16 bg-black/20 border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-40 backdrop-blur-md">
                    <button onClick={toggleSidebar} className="text-gray-400 hover:text-white lg:hidden">
                        <Menu size={24} />
                    </button>
                    <div className="flex items-center gap-4 ml-auto">
                        <div className="text-right hidden sm:block">
                            <div className="text-sm font-bold text-white">{user?.name || 'Admin User'}</div>
                            <div className="text-xs text-gray-400">{getRoleDisplay()}</div>
                        </div>
                        <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-dark-bg font-bold">
                            {user?.name?.charAt(0) || 'A'}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function NavItem({ to, icon, label, isActive }) {
    return (
        <Link
            to={to}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                ? 'bg-accent text-dark-bg font-bold shadow-[0_0_15px_rgba(251,191,36,0.2)]'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
        >
            {icon}
            <span>{label}</span>
        </Link>
    );
}
