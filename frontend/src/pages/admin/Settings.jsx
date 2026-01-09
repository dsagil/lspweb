import { useState, useEffect } from 'react';
import { Clock, Save } from 'lucide-react';

export default function Settings() {
    return (
        <div className="animate-fade-in">
            <h1 className="text-2xl font-bold mb-2">Settings</h1>
            <p className="text-gray-400 text-sm mb-8">Pengaturan jam operasional toko</p>

            <OperationalHoursSettings />
        </div>
    );
}

function OperationalHoursSettings() {
    // Online schedule
    const [onlineOpen, setOnlineOpen] = useState('06:00');
    const [onlineClose, setOnlineClose] = useState('17:00');

    // Offline schedule  
    const [offlineOpen, setOfflineOpen] = useState('10:00');
    const [offlineClose, setOfflineClose] = useState('20:00');

    // Holidays - array of day names that are holidays
    const [holidays, setHolidays] = useState(['Monday']);

    // Closed message
    const [closedMessage, setClosedMessage] = useState('Maaf, toko sedang tutup. Silakan kembali lagi nanti.');

    // Contact Info
    const [adminPhone, setAdminPhone] = useState('081234567890');
    const [csHours, setCsHours] = useState('10.00 - 17.00 WIB');

    const days = [
        { key: 'Sunday', label: 'Minggu' },
        { key: 'Monday', label: 'Senin' },
        { key: 'Tuesday', label: 'Selasa' },
        { key: 'Wednesday', label: 'Rabu' },
        { key: 'Thursday', label: 'Kamis' },
        { key: 'Friday', label: 'Jumat' },
        { key: 'Saturday', label: 'Sabtu' },
    ];

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/settings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                if (data.online_open) setOnlineOpen(data.online_open);
                if (data.online_close) setOnlineClose(data.online_close);
                if (data.offline_open) setOfflineOpen(data.offline_open);
                if (data.offline_close) setOfflineClose(data.offline_close);
                if (data.closed_message) setClosedMessage(data.closed_message);
                if (data.admin_phone) setAdminPhone(data.admin_phone);
                if (data.cs_hours) setCsHours(data.cs_hours);
                if (data.holidays) {
                    try {
                        const parsedHolidays = JSON.parse(data.holidays);
                        if (Array.isArray(parsedHolidays)) setHolidays(parsedHolidays);
                    } catch (e) {
                        console.error('Error parsing holidays:', e);
                    }
                }
            }
        } catch (err) {
            console.error('Error fetching settings:', err);
        }
    };

    const toggleHoliday = (dayKey) => {
        if (holidays.includes(dayKey)) {
            setHolidays(holidays.filter(d => d !== dayKey));
        } else {
            setHolidays([...holidays, dayKey]);
        }
    };

    const formatTime = (time24) => {
        const [hours, minutes] = time24.split(':');
        const h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    };

    const getHolidayNames = () => {
        return holidays.map(h => days.find(d => d.key === h)?.label).filter(Boolean).join(', ') || 'Tidak ada';
    };

    const handleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/settings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    online_open: onlineOpen,
                    online_close: onlineClose,
                    offline_open: offlineOpen,
                    offline_close: offlineClose,
                    holidays: holidays,
                    closed_message: closedMessage,
                    admin_phone: adminPhone,
                    cs_hours: csHours
                })
            });

            const responseData = await response.json();

            if (response.ok) {
                alert('Pengaturan berhasil disimpan! ✅');
            } else {
                console.error('Server error:', responseData);
                alert(`Gagal menyimpan pengaturan: ${responseData.error || 'Unknown error'} ❌`);
            }
        } catch (err) {
            console.error('Error saving settings:', err);
            alert(`Terjadi kesalahan sistem: ${err.message}`);
        }
    };

    return (
        <div className="space-y-6 max-w-3xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600/20 to-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
                <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-500/20 rounded-xl">
                        <Clock className="text-blue-400" size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Jam Operasional Toko</h2>
                        <p className="text-gray-400 text-sm mt-1">Toko akan buka/tutup otomatis berdasarkan jam perangkat pengunjung</p>
                    </div>
                </div>
            </div>

            {/* Online Schedule */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <h3 className="font-bold text-white">Jadwal Online (Web)</h3>
                </div>
                <p className="text-gray-400 text-sm mb-4">Berlaku setiap hari tanpa hari libur. Checkout akan diblokir di luar jam operasional.</p>

                <div className="flex items-center gap-6">
                    <div>
                        <label className="text-xs text-blue-400 font-medium mb-2 block">Jam Buka</label>
                        <div className="relative">
                            <input
                                type="time"
                                value={onlineOpen}
                                onChange={(e) => setOnlineOpen(e.target.value)}
                                className="bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent w-36"
                            />
                        </div>
                    </div>
                    <span className="text-gray-500 mt-6">—</span>
                    <div>
                        <label className="text-xs text-blue-400 font-medium mb-2 block">Jam Tutup</label>
                        <div className="relative">
                            <input
                                type="time"
                                value={onlineClose}
                                onChange={(e) => setOnlineClose(e.target.value)}
                                className="bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent w-36"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Offline Schedule */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
                    <h3 className="font-bold text-white">Jadwal Offline (Toko Fisik)</h3>
                </div>

                <div className="flex items-center gap-6 mb-6">
                    <div>
                        <label className="text-xs text-orange-400 font-medium mb-2 block">Jam Buka</label>
                        <div className="relative">
                            <input
                                type="time"
                                value={offlineOpen}
                                onChange={(e) => setOfflineOpen(e.target.value)}
                                className="bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent w-36"
                            />
                        </div>
                    </div>
                    <span className="text-gray-500 mt-6">—</span>
                    <div>
                        <label className="text-xs text-orange-400 font-medium mb-2 block">Jam Tutup</label>
                        <div className="relative">
                            <input
                                type="time"
                                value={offlineClose}
                                onChange={(e) => setOfflineClose(e.target.value)}
                                className="bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent w-36"
                            />
                        </div>
                    </div>
                </div>

                {/* Holidays */}
                <div className="border-t border-white/5 pt-5">
                    <h4 className="text-red-400 font-medium text-sm mb-3">Hari Libur</h4>
                    <div className="flex flex-wrap gap-2">
                        {days.map((day) => (
                            <button
                                key={day.key}
                                onClick={() => toggleHoliday(day.key)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${holidays.includes(day.key)
                                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/25'
                                    : 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10'
                                    }`}
                            >
                                {day.label}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">Klik untuk toggle hari libur. Hari yang dipilih berwarna merah.</p>
                </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                    <h3 className="font-bold text-white">Kontak & Layanan Pelanggan</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-xs text-blue-400 font-medium mb-2 block">Nomor WhatsApp Admin</label>
                        <input
                            type="text"
                            value={adminPhone}
                            onChange={(e) => setAdminPhone(e.target.value)}
                            className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                            placeholder="Contoh: 628123456789"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-blue-400 font-medium mb-2 block">Jam Layanan CS</label>
                        <input
                            type="text"
                            value={csHours}
                            onChange={(e) => setCsHours(e.target.value)}
                            className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
                            placeholder="Contoh: 09.00 - 17.00 WIB"
                        />
                    </div>
                </div>
            </div>

            {/* Summary */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-bold text-white mb-4">Ringkasan:</h3>
                <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        <span className="text-green-400">Online:</span>
                        <span className="text-gray-300">{formatTime(onlineOpen)} - {formatTime(onlineClose)} (setiap hari)</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="text-orange-400">Offline:</span>
                        <span className="text-gray-300">{formatTime(offlineOpen)} - {formatTime(offlineClose)} (libur: {getHolidayNames()})</span>
                    </li>
                </ul>
            </div>

            {/* Closed Message */}
            <div>
                <h3 className="font-bold text-white mb-3">Pesan Saat Toko Tutup</h3>
                <textarea
                    value={closedMessage}
                    onChange={(e) => setClosedMessage(e.target.value)}
                    rows={2}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent resize-none"
                    placeholder="Masukkan pesan yang ditampilkan saat toko tutup..."
                />
            </div>

            {/* Save Button */}
            <button
                onClick={handleSave}
                className="w-full sm:w-auto bg-accent text-dark-bg px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors shadow-lg shadow-accent/25"
            >
                <Save size={18} />
                Simpan Pengaturan Toko
            </button>
        </div>
    );
}
