import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Check, User, Eye } from 'lucide-react';

export default function EmployeeList() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: '',
        role: 'staff',
        email: '',
        phone: '',
        alamat: '',
        nik: '',
        foto: '',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const roles = [
        { value: 'admin', label: 'Admin', color: 'purple' },
        { value: 'manager', label: 'Store Manager', color: 'blue' },
        { value: 'cashier', label: 'Cashier', color: 'green' },
        { value: 'staff', label: 'Staff', color: 'gray' },
    ];

    const fetchEmployees = async () => {
        try {
            const token = localStorage.getItem('token');
            let url = 'http://localhost:8000/api/employees';
            const params = new URLSearchParams();
            if (searchQuery) params.append('search', searchQuery);
            if (roleFilter) params.append('role', roleFilter);
            if (params.toString()) url += '?' + params.toString();

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (response.ok) {
                const data = await response.json();
                setEmployees(data);
            }
        } catch (err) {
            console.error('Error fetching employees:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchEmployees();
        }, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery, roleFilter]);

    const openAddModal = () => {
        setEditingEmployee(null);
        setFormData({
            name: '', username: '', password: '', role: 'staff',
            email: '', phone: '', alamat: '', nik: '', foto: '',
        });
        setError('');
        setShowModal(true);
    };

    const openEditModal = (employee) => {
        setEditingEmployee(employee);
        setFormData({
            name: employee.name,
            username: employee.username,
            password: '',
            role: employee.role,
            email: employee.email || '',
            phone: employee.phone || '',
            alamat: employee.alamat || '',
            nik: employee.nik || '',
            foto: employee.foto || '',
        });
        setError('');
        setShowModal(true);
    };

    const openDetailModal = (employee) => {
        setSelectedEmployee(employee);
        setShowDetailModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const url = editingEmployee
                ? `http://localhost:8000/api/employees/${editingEmployee.id}`
                : 'http://localhost:8000/api/employees';

            const body = { ...formData };
            if (editingEmployee && !body.password) delete body.password;

            const response = await fetch(url, {
                method: editingEmployee ? 'PUT' : 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to save employee');

            setShowModal(false);
            fetchEmployees();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Yakin ingin menghapus karyawan ini?')) return;

        try {
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:8000/api/employees/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            fetchEmployees();
        } catch (err) {
            console.error('Error deleting employee:', err);
        }
    };

    const getRoleBadge = (role) => {
        const r = roles.find(x => x.value === role);
        const colors = {
            purple: 'bg-purple-500/10 text-purple-400',
            blue: 'bg-blue-500/10 text-blue-400',
            green: 'bg-green-500/10 text-green-400',
            gray: 'bg-gray-500/10 text-gray-400',
        };
        return (
            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${colors[r?.color] || colors.gray}`}>
                {r?.label || role}
            </span>
        );
    };

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Manajemen Karyawan</h1>
                    <p className="text-gray-400 text-sm">Kelola data karyawan dan akses sistem</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-accent text-dark-bg px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-accent/90 transition-colors shadow-lg shadow-accent/25"
                >
                    <Plus size={18} /> Tambah Karyawan
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px] relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Cari nama, username, NIK, telepon..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                    />
                </div>
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-accent min-w-[150px]"
                >
                    <option value="">Semua Role</option>
                    {roles.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="text-center py-10 text-gray-400">Loading...</div>
                ) : employees.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                        {searchQuery || roleFilter ? 'Tidak ada hasil ditemukan' : 'Belum ada karyawan'}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-black/20 text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
                                    <th className="p-4">ID</th>
                                    <th className="p-4">Karyawan</th>
                                    <th className="p-4">Username</th>
                                    <th className="p-4">NIK</th>
                                    <th className="p-4">Role</th>
                                    <th className="p-4">Kontak</th>
                                    <th className="p-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-sm">
                                {employees.map((emp) => (
                                    <tr key={emp.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="p-4 text-gray-500">#{emp.id}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                {emp.foto ? (
                                                    <img src={emp.foto} alt="" className="w-10 h-10 rounded-full object-cover" />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-accent/20 text-accent font-bold flex items-center justify-center">
                                                        {emp.name.charAt(0)}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-bold text-white">{emp.name}</div>
                                                    <div className="text-xs text-gray-500">{emp.email || '-'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-300">@{emp.username}</td>
                                        <td className="p-4 text-gray-300 font-mono text-xs">{emp.nik || '-'}</td>
                                        <td className="p-4">{getRoleBadge(emp.role)}</td>
                                        <td className="p-4 text-gray-300">{emp.phone || '-'}</td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openDetailModal(emp)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white">
                                                    <Eye size={16} />
                                                </button>
                                                <button onClick={() => openEditModal(emp)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white">
                                                    <Edit size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(emp.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-400">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-bg border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
                        <div className="flex justify-between items-center p-6 border-b border-white/5 sticky top-0 bg-dark-bg">
                            <h3 className="text-lg font-bold">
                                {editingEmployee ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">Nama Lengkap *</label>
                                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" required />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Username *</label>
                                    <input type="text" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" required />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Password {editingEmployee ? '' : '*'}</label>
                                    <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" required={!editingEmployee} />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">NIK</label>
                                    <input type="text" value={formData.nik} onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" maxLength={20} />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Role *</label>
                                    <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent">
                                        {roles.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Email</label>
                                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">No. Telepon</label>
                                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" />
                                </div>

                                <div className="col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">Alamat</label>
                                    <textarea value={formData.alamat} onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent resize-none" rows={2} />
                                </div>

                                <div className="col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">URL Foto</label>
                                    <input type="url" value={formData.foto} onChange={(e) => setFormData({ ...formData, foto: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" placeholder="https://..." />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)}
                                    className="flex-1 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-xl font-bold hover:bg-white/10">
                                    Batal
                                </button>
                                <button type="submit" disabled={submitting}
                                    className="flex-1 bg-accent text-dark-bg px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-accent/90 disabled:opacity-50">
                                    {submitting ? 'Menyimpan...' : <><Check size={18} /> Simpan</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {showDetailModal && selectedEmployee && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-bg border border-white/10 rounded-2xl w-full max-w-md animate-fade-in">
                        <div className="flex justify-between items-center p-6 border-b border-white/5">
                            <h3 className="text-lg font-bold">Detail Karyawan</h3>
                            <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="text-center mb-6">
                                {selectedEmployee.foto ? (
                                    <img src={selectedEmployee.foto} alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-4" />
                                ) : (
                                    <div className="w-24 h-24 rounded-full bg-accent text-dark-bg font-bold text-3xl flex items-center justify-center mx-auto mb-4">
                                        {selectedEmployee.name.charAt(0)}
                                    </div>
                                )}
                                <h4 className="text-xl font-bold">{selectedEmployee.name}</h4>
                                <p className="text-gray-400">@{selectedEmployee.username}</p>
                                <div className="mt-2">{getRoleBadge(selectedEmployee.role)}</div>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between py-2 border-b border-white/5">
                                    <span className="text-gray-400">ID Karyawan</span>
                                    <span className="text-white font-mono">#{selectedEmployee.id}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-white/5">
                                    <span className="text-gray-400">NIK</span>
                                    <span className="text-white font-mono">{selectedEmployee.nik || '-'}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-white/5">
                                    <span className="text-gray-400">Email</span>
                                    <span className="text-white">{selectedEmployee.email || '-'}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-white/5">
                                    <span className="text-gray-400">Telepon</span>
                                    <span className="text-white">{selectedEmployee.phone || '-'}</span>
                                </div>
                                <div className="py-2">
                                    <span className="text-gray-400 block mb-1">Alamat</span>
                                    <span className="text-white">{selectedEmployee.alamat || '-'}</span>
                                </div>
                            </div>
                            <button onClick={() => { setShowDetailModal(false); openEditModal(selectedEmployee); }}
                                className="w-full mt-6 bg-accent text-dark-bg px-4 py-3 rounded-xl font-bold hover:bg-accent/90">
                                Edit Karyawan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
