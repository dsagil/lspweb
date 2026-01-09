import { useState } from 'react';
import { User, Mail, Phone, MapPin, Camera, Save, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: user?.name || 'Guest User',
        email: user?.email || 'guest@example.com',
        phone: '081234567890',
        address: 'Jl. Contoh No. 123, Jakarta Selatan',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Save profile logic here
        console.log('Saving profile:', formData);
        setIsEditing(false);
    };

    return (
        <div className="min-h-screen py-12 px-6 animate-fade-in">
            <div className="container mx-auto max-w-2xl">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-white mb-2">Profil Saya</h1>
                    <p className="text-gray-400">Kelola informasi profil Anda</p>
                </div>

                {/* Profile Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                    {/* Avatar Section */}
                    <div className="bg-gradient-to-r from-accent/20 to-orange-500/20 p-8 text-center relative">
                        <div className="relative inline-block">
                            <div className="w-24 h-24 rounded-full bg-accent text-dark-bg font-bold flex items-center justify-center text-4xl mx-auto shadow-xl shadow-accent/30">
                                {formData.name.charAt(0)}
                            </div>
                            <button className="absolute bottom-0 right-0 w-8 h-8 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/20">
                                <Camera size={14} />
                            </button>
                        </div>
                        <h2 className="text-xl font-bold text-white mt-4">{formData.name}</h2>
                        <p className="text-gray-400 text-sm">{formData.email}</p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Personal Info */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Informasi Pribadi</h3>

                            {/* Name */}
                            <div className="relative">
                                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent disabled:opacity-60 disabled:cursor-not-allowed"
                                    placeholder="Nama Lengkap"
                                />
                            </div>

                            {/* Email */}
                            <div className="relative">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent disabled:opacity-60 disabled:cursor-not-allowed"
                                    placeholder="Email"
                                />
                            </div>

                            {/* Phone */}
                            <div className="relative">
                                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent disabled:opacity-60 disabled:cursor-not-allowed"
                                    placeholder="Nomor Telepon"
                                />
                            </div>

                            {/* Address */}
                            <div className="relative">
                                <MapPin size={18} className="absolute left-4 top-4 text-gray-500" />
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    rows={2}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent disabled:opacity-60 disabled:cursor-not-allowed resize-none"
                                    placeholder="Alamat"
                                />
                            </div>
                        </div>

                        {/* Password Section - only show when editing */}
                        {isEditing && (
                            <div className="space-y-4 border-t border-white/5 pt-6">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Ubah Password</h3>
                                <p className="text-xs text-gray-500">Kosongkan jika tidak ingin mengubah password</p>

                                {/* Current Password */}
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="currentPassword"
                                        value={formData.currentPassword}
                                        onChange={handleChange}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent pr-12"
                                        placeholder="Password Saat Ini"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                {/* New Password */}
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                                    placeholder="Password Baru"
                                />

                                {/* Confirm Password */}
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                                    placeholder="Konfirmasi Password Baru"
                                />
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3 pt-4">
                            {isEditing ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="flex-1 bg-white/5 border border-white/10 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-colors"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-accent text-dark-bg px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors shadow-lg shadow-accent/25"
                                    >
                                        <Save size={18} />
                                        Simpan
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="w-full bg-accent text-dark-bg px-6 py-3 rounded-xl font-bold hover:bg-accent/90 transition-colors shadow-lg shadow-accent/25"
                                >
                                    Edit Profil
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
