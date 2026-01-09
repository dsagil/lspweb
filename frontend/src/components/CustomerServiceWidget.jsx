import { useState, useEffect } from 'react';
import { MessageCircle, X, Phone, Mail, Clock, Send } from 'lucide-react';

export default function CustomerServiceWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [isOnline, setIsOnline] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    const [waNumber, setWaNumber] = useState('6281234567890');
    const [csHours, setCsHours] = useState('10.00 - 17.00 WIB');

    // Check if within operating hours
    useEffect(() => {
        // Fetch Settings
        fetch('http://localhost:8000/api/settings')
            .then(res => res.json())
            .then(data => {
                if (data.admin_phone) {
                    let clean = data.admin_phone.replace(/\D/g, '');
                    if (clean.startsWith('0')) clean = '62' + clean.substring(1);
                    setWaNumber(clean);
                }
                if (data.cs_hours) setCsHours(data.cs_hours);
            })
            .catch(err => console.error('Error fetching settings:', err));

        const checkOperatingHours = () => {
            const now = new Date();
            setCurrentTime(now);

            const hour = now.getHours();
            const day = now.getDay(); // 0 = Sunday

            // Online hours: 10:00 - 17:00 every day
            const isWithinOnlineHours = hour >= 10 && hour < 17;

            setIsOnline(isWithinOnlineHours);
        };

        checkOperatingHours();
        const interval = setInterval(checkOperatingHours, 60000); // Check every minute

        return () => clearInterval(interval);
    }, []);

    const formatTime = (date) => {
        return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 ${isOnline
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-gray-600 hover:bg-gray-700'
                    }`}
            >
                {isOpen ? (
                    <X size={24} className="text-white" />
                ) : (
                    <MessageCircle size={24} className="text-white" />
                )}
                {/* Online indicator */}
                {isOnline && !isOpen && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-green-300 rounded-full animate-pulse border-2 border-white"></span>
                )}
            </button>

            {/* Chat Widget */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-80 bg-dark-bg border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
                    {/* Header */}
                    <div className={`p-4 ${isOnline ? 'bg-green-500' : 'bg-gray-600'}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <MessageCircle size={20} className="text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">Customer Service</h3>
                                <div className="flex items-center gap-1 text-white/80 text-xs">
                                    <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-300' : 'bg-gray-400'}`}></span>
                                    {isOnline ? 'Online' : 'Offline'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                        {isOnline ? (
                            <div className="space-y-4">
                                <div className="bg-white/5 rounded-xl p-3">
                                    <p className="text-sm text-gray-300">
                                        Halo! 👋 Selamat datang di DistroZone. Tim kami siap membantu Anda.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <a
                                        href={`https://wa.me/${waNumber}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 bg-green-500/10 hover:bg-green-500/20 rounded-xl transition-colors group"
                                    >
                                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                            <Phone size={18} className="text-white" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-white group-hover:text-green-400">WhatsApp</div>
                                            <div className="text-xs text-gray-400">+{waNumber}</div>
                                        </div>
                                    </a>

                                    <a
                                        href="mailto:cs@distrozone.com"
                                        className="flex items-center gap-3 p-3 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl transition-colors group"
                                    >
                                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                            <Mail size={18} className="text-white" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-white group-hover:text-blue-400">Email</div>
                                            <div className="text-xs text-gray-400">cs@distrozone.com</div>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <Clock size={40} className="mx-auto text-gray-500 mb-3" />
                                <h4 className="font-bold text-white mb-2">Sedang Offline</h4>
                                <p className="text-sm text-gray-400 mb-4">
                                    Customer service kami beroperasi setiap hari pukul <strong className="text-white">{csHours}</strong>
                                </p>
                                <div className="bg-white/5 rounded-xl p-3 text-sm text-gray-400">
                                    <div className="flex items-center justify-center gap-2">
                                        <Clock size={14} />
                                        <span>Waktu sekarang: <strong className="text-white">{formatTime(currentTime)}</strong></span>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-4">
                                    Silakan tinggalkan pesan via email dan kami akan membalas saat jam operasional.
                                </p>
                                <a
                                    href="mailto:cs@distrozone.com"
                                    className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-accent text-dark-bg rounded-lg text-sm font-bold hover:bg-accent/90 transition-colors"
                                >
                                    <Mail size={16} />
                                    Kirim Email
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-4 py-3 border-t border-white/5 text-center">
                        <p className="text-xs text-gray-500">
                            Jam Operasional: <span className="text-gray-400">{csHours}</span>
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
