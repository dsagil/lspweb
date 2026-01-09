import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, User, Package, LogOut } from 'lucide-react';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef(null);
    const location = useLocation();
    const { user, logout } = useAuth();
    const { cartCount } = useCart();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu when route changes
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false); // Close search too
        setIsLoginOpen(false); // Close modal on nav
    }, [location]);

    // Focus input when search opens
    useEffect(() => {
        if (isSearchOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isSearchOpen]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        // Implement search logic here, e.g., redirect to /shop?q=...
        console.log("Searching for:", searchQuery);
        setIsSearchOpen(false);
    };

    return (
        <>
            <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled || location.pathname !== '/' ? 'bg-dark-bg/80 backdrop-blur-md border-b border-white/5 py-4' : 'bg-transparent py-6'}`}>
                <div className="container mx-auto px-6 flex justify-between items-center relative">
                    {/* Logo */}
                    <Link to="/" className={`text-2xl font-bold tracking-tighter text-white transition-opacity duration-300 ${isSearchOpen ? 'opacity-0 md:opacity-100' : 'opacity-100'}`}>
                        DistroZone<span className="text-accent">.</span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className={`hidden md:flex items-center space-x-8 transition-opacity duration-300 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                        <NavLink to="/">Home</NavLink>
                        <NavLink to="/shop">Shop</NavLink>
                        <NavLink to="/about">About</NavLink>
                    </div>

                    {/* Actions & Search Bar Container */}
                    <div className="flex items-center space-x-6">
                        {/* Expandable Search Input */}
                        <div className={`absolute left-0 right-0 px-6 md:relative md:px-0 md:w-auto flex items-center transition-all duration-300 ${isSearchOpen ? 'w-full top-1/2 -translate-y-1/2 md:translate-y-0 md:static' : 'w-auto'}`}>
                            {isSearchOpen ? (
                                <form onSubmit={handleSearchSubmit} className="w-full flex items-center relative animate-fade-in">
                                    <Search size={18} className="absolute left-3 text-gray-400" />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        placeholder="Search products..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-white/10 border border-white/10 rounded-full py-2 pl-10 pr-10 text-white placeholder:text-gray-400 focus:outline-none focus:border-accent/50 focus:bg-white/20 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setIsSearchOpen(false)}
                                        className="absolute right-3 text-gray-400 hover:text-white"
                                    >
                                        <X size={18} />
                                    </button>
                                </form>
                            ) : (
                                <button
                                    onClick={() => setIsSearchOpen(true)}
                                    className="text-white/80 hover:text-white transition-colors"
                                >
                                    <Search size={20} />
                                </button>
                            )}
                        </div>

                        {/* Other Actions - Hide on mobile when search is open to avoid clutter */}
                        <div className={`hidden md:flex items-center space-x-6 ${isSearchOpen ? 'hidden lg:flex' : 'flex'}`}>
                            {user ? (
                                <>
                                    {/* Check if user is admin/staff - show simplified menu */}
                                    {['admin', 'manager', 'cashier', 'staff'].includes(user.role) ? (
                                        <>
                                            <Link
                                                to="/admin"
                                                className="bg-accent text-dark-bg px-4 py-2 rounded-lg font-bold hover:bg-accent/90 transition-colors"
                                            >
                                                {user.role === 'cashier' ? 'Kasir Panel' : 'Admin Panel'}
                                            </Link>
                                            <button
                                                onClick={logout}
                                                className="text-red-400 hover:text-red-300 transition-colors"
                                                title="Logout"
                                            >
                                                <LogOut size={20} />
                                            </button>
                                        </>
                                    ) : (
                                        /* Regular user menu */
                                        <>
                                            <Link to="/orders" className="text-white/80 hover:text-white transition-colors" title="My Orders">
                                                <Package size={20} />
                                            </Link>
                                            <Link to="/cart" className="text-white/80 hover:text-white transition-colors relative">
                                                <ShoppingBag size={20} />
                                                {cartCount > 0 && (
                                                    <span className="absolute -top-1 -right-1 bg-accent text-dark-bg text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">{cartCount}</span>
                                                )}
                                            </Link>
                                            <div className="relative group">
                                                <button className="flex items-center gap-2 text-white/80 hover:text-white transition-colors pb-2">
                                                    <div className="w-8 h-8 rounded-full bg-accent text-dark-bg font-bold flex items-center justify-center text-sm">
                                                        {user.name.charAt(0)}
                                                    </div>
                                                </button>
                                                {/* Dropdown */}
                                                <div className="absolute right-0 top-full pt-2 hidden group-hover:block">
                                                    <div className="w-48 bg-dark-bg border border-white/10 rounded-xl shadow-xl overflow-hidden animate-fade-in">
                                                        <div className="p-4 border-b border-white/5">
                                                            <div className="font-bold text-white truncate">{user.name}</div>
                                                            <div className="text-xs text-gray-400 truncate">{user.email}</div>
                                                        </div>
                                                        <Link to="/profile" className="px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white flex items-center gap-2">
                                                            <User size={16} /> Profile
                                                        </Link>
                                                        <button
                                                            onClick={logout}
                                                            className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                                                        >
                                                            <LogOut size={16} /> Logout
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </>
                            ) : (
                                <button
                                    onClick={() => setIsLoginOpen(true)}
                                    className="text-white/80 hover:text-white transition-colors"
                                >
                                    <User size={20} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Button - Hide when search is open */}
                    <button
                        className={`md:hidden text-white transition-opacity ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="absolute top-full left-0 w-full bg-dark-bg/95 backdrop-blur-xl border-b border-white/10 p-6 md:hidden animate-fade-in shadow-2xl">
                        <div className="flex flex-col space-y-4">
                            <MobileNavLink to="/">Home</MobileNavLink>
                            <MobileNavLink to="/shop">Shop</MobileNavLink>
                            <MobileNavLink to="/about">About</MobileNavLink>
                            {user && (
                                <>
                                    <MobileNavLink to="/cart">Cart{cartCount > 0 ? ` (${cartCount})` : ''}</MobileNavLink>
                                    <MobileNavLink to="/orders">My Orders</MobileNavLink>
                                </>
                            )}
                            {user ? (
                                <button
                                    onClick={logout}
                                    className="text-lg font-medium text-red-400 py-2 border-b border-white/5 block text-left w-full"
                                >
                                    Logout
                                </button>
                            ) : (
                                <button
                                    onClick={() => setIsLoginOpen(true)}
                                    className="text-lg font-medium text-white py-2 border-b border-white/5 block text-left w-full"
                                >
                                    Login
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </nav>
        </>
    );
}

function NavLink({ to, children }) {
    return (
        <Link to={to} className="text-sm font-medium text-white/70 hover:text-white transition-colors hover:tracking-wide duration-300 uppercase text-xs tracking-widest">
            {children}
        </Link>
    );
}

function MobileNavLink({ to, children }) {
    return (
        <Link to={to} className="text-lg font-medium text-white py-2 border-b border-white/5 block">
            {children}
        </Link>
    );
}
