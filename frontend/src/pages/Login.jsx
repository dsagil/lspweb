import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate API Login
        setTimeout(() => {
            setIsLoading(false);
            if (email === 'admin@distrozone.com' && password === 'admin') {
                // Admin Login Success
                navigate('/admin');
            } else if (email === 'user@distrozone.com' && password === 'user') {
                // User Login Success
                navigate('/');
            } else {
                setError('Invalid email or password');
            }
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-dark-bg text-white flex">
            {/* Left Side - Image/Branding */}
            <div className="hidden lg:flex w-1/2 bg-gray-900 relative overflow-hidden items-center justify-center">
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-dark-bg via-transparent to-transparent"></div>
                <img
                    src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2070"
                    alt="Fashion Model"
                    className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
                <div className="relative z-20 p-12 text-center">
                    <h1 className="text-5xl font-bold tracking-tighter mb-4">
                        DistroZone<span className="text-accent">.</span>
                    </h1>
                    <p className="text-xl text-gray-300 max-w-md mx-auto">
                        Elevate your style with our premium collection of streetwear essentials.
                    </p>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
                <Link to="/" className="absolute top-8 right-8 text-gray-400 hover:text-white transition-colors text-sm font-medium">
                    Back to Home
                </Link>

                <div className="w-full max-w-md space-y-8 animate-slide-up">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold">Welcome Back</h2>
                        <p className="text-gray-400 mt-2">Sign in to access your account</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-accent transition-colors"
                                    placeholder="name@example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-gray-300">Password</label>
                                <a href="#" className="text-xs text-accent hover:underline">Forgot password?</a>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-accent transition-colors"
                                    placeholder="Enter your password"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-accent text-dark-bg font-bold py-3.5 rounded-xl hover:bg-accent/90 transition-all shadow-[0_0_20px_rgba(251,191,36,0.3)] hover:shadow-[0_0_30px_rgba(251,191,36,0.5)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <>Sign In <ArrowRight size={20} /></>}
                        </button>
                    </form>

                    <div className="text-center text-sm text-gray-400">
                        Don't have an account? <Link to="/register" className="text-accent hover:underline font-bold">Sign up</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
