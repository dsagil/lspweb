import { useState, useEffect, useRef } from 'react';
import { Plus, Search, Edit, Trash2, Eye, X, Check, Package, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProductList() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [sizeFilter, setSizeFilter] = useState('');
    const [stockFilter, setStockFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        merek_kaos: '',
        type_kaos: 'pendek',
        warna_kaos: '',
        harga_jual: '',
        harga_pokok: '',
    });
    const [sizesStock, setSizesStock] = useState({
        S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, '4XL': 0, '5XL': 0
    });
    const [fotoFiles, setFotoFiles] = useState([]);
    const [fotoPreviews, setFotoPreviews] = useState([]);
    const fileInputRef = useRef(null);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
    const { user } = useAuth();

    // Role-based permissions
    const canEdit = user?.role === 'admin' || user?.role === 'manager';
    const canDelete = user?.role === 'admin' || user?.role === 'manager';
    const canAdd = user?.role === 'admin' || user?.role === 'manager';

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem('token');
            let url = 'http://localhost:8000/api/products';
            const params = new URLSearchParams();
            if (searchQuery) params.append('search', searchQuery);
            if (typeFilter) params.append('type', typeFilter);
            if (sizeFilter) params.append('size', sizeFilter);
            if (stockFilter) params.append('stock_status', stockFilter);
            if (params.toString()) url += '?' + params.toString();

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (response.ok) {
                const data = await response.json();
                setProducts(data);
            }
        } catch (err) {
            console.error('Error fetching products:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchProducts();
        }, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery, typeFilter, sizeFilter, stockFilter]);

    const openAddModal = () => {
        setEditingProduct(null);
        setFormData({
            merek_kaos: '', type_kaos: 'pendek', warna_kaos: '',
            harga_jual: '', harga_pokok: '',
        });
        setSizesStock({ S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, '4XL': 0, '5XL': 0 });
        setFotoFiles([]);
        setFotoPreviews([]);
        setError('');
        setShowModal(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setFormData({
            merek_kaos: product.merek_kaos,
            type_kaos: product.type_kaos,
            warna_kaos: product.warna_kaos,
            harga_jual: product.harga_jual,
            harga_pokok: product.harga_pokok,
        });
        // Map sizes_stock from product
        const stockData = product.sizes_stock || {};
        setSizesStock({
            S: stockData.S || 0,
            M: stockData.M || 0,
            L: stockData.L || 0,
            XL: stockData.XL || 0,
            '2XL': stockData['2XL'] || 0,
            '3XL': stockData['3XL'] || 0,
            '4XL': stockData['4XL'] || 0,
            '5XL': stockData['5XL'] || 0,
        });
        setFotoFiles([]);
        // Parse existing images (comma separated)
        const existingImages = product.foto_kaos ? product.foto_kaos.split(',').map(img => img.trim()) : [];
        setFotoPreviews(existingImages);
        setError('');
        setShowModal(true);
    };

    const openDetailModal = (product) => {
        setSelectedProduct(product);
        setShowDetailModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const url = editingProduct
                ? `http://localhost:8000/api/products/${editingProduct.id}`
                : 'http://localhost:8000/api/products';

            const submitData = new FormData();
            submitData.append('merek_kaos', formData.merek_kaos);
            submitData.append('type_kaos', formData.type_kaos);
            submitData.append('warna_kaos', formData.warna_kaos);
            submitData.append('harga_jual', formData.harga_jual);
            submitData.append('harga_pokok', formData.harga_pokok);

            // Add sizes stock
            sizes.forEach(size => {
                submitData.append(`sizes_stock[${size}]`, sizesStock[size] || 0);
            });

            // Add multiple files
            fotoFiles.forEach((file, index) => {
                submitData.append(`foto_kaos[${index}]`, file);
            });

            // Send existing images that weren't removed (only paths, not blobs)
            const existingPaths = fotoPreviews.filter(p => !p.startsWith('blob:'));
            if (existingPaths.length > 0) {
                submitData.append('existing_images', existingPaths.join(','));
            }

            if (editingProduct) {
                submitData.append('_method', 'PUT');
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: submitData,
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to save product');

            setShowModal(false);
            fetchProducts();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Yakin ingin menghapus produk ini?')) return;

        try {
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:8000/api/products/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            fetchProducts();
        } catch (err) {
            console.error('Error deleting product:', err);
        }
    };

    const formatCurrency = (amount) => {
        return 'Rp ' + Number(amount).toLocaleString('id-ID');
    };

    const getTotalStock = (product) => {
        return product.total_stok || 0;
    };

    const getStockBadge = (stock) => {
        if (stock <= 0) return <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-red-500/10 text-red-400">Habis</span>;
        if (stock <= 10) return <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-yellow-500/10 text-yellow-400">Hampir Habis</span>;
        return <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-green-500/10 text-green-400">Tersedia</span>;
    };

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Produk Kaos</h1>
                    <p className="text-gray-400 text-sm">Kelola produk kaos toko Anda</p>
                </div>
                {canAdd && (
                    <button onClick={openAddModal} className="bg-accent text-dark-bg px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-accent/90 transition-colors">
                        <Plus size={20} /> Tambah Produk
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
                <div className="flex flex-wrap gap-4">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input type="text" placeholder="Cari produk..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-accent" />
                    </div>
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
                        className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white">
                        <option value="">Semua Type</option>
                        <option value="pendek">Lengan Pendek</option>
                        <option value="panjang">Lengan Panjang</option>
                    </select>
                    <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)}
                        className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white">
                        <option value="">Semua Size</option>
                        {sizes.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
                        className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white">
                        <option value="">Semua Stok</option>
                        <option value="available">Tersedia</option>
                        <option value="low">Hampir Habis</option>
                        <option value="out">Habis</option>
                    </select>
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-400">Loading...</div>
                ) : products.length === 0 ? (
                    <div className="p-8 text-center">
                        <Package size={48} className="mx-auto mb-4 text-gray-600" />
                        <p className="text-gray-400">Belum ada produk</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10 text-left">
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Produk</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Type</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Harga</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Total Stok</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id} className="border-b border-white/5 hover:bg-white/5">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-lg bg-gray-800 overflow-hidden">
                                                {product.foto_kaos ? (
                                                    <img src={(() => {
                                                        const raw = product.foto_kaos;
                                                        const first = raw.includes(',') ? raw.split(',')[0].trim() : raw;
                                                        return first.startsWith('/storage/') ? `http://localhost:8000${first}` : first;
                                                    })()}
                                                        alt={product.merek_kaos} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                                                        <Package size={20} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <div className="font-medium text-white">{product.merek_kaos}</div>
                                                <div className="text-xs text-gray-400">{product.warna_kaos}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-300 text-sm">
                                        {product.type_kaos === 'panjang' ? 'Lengan Panjang' : 'Lengan Pendek'}
                                    </td>
                                    <td className="px-6 py-4 text-white font-medium">{formatCurrency(product.harga_jual)}</td>
                                    <td className="px-6 py-4 text-white">{getTotalStock(product)}</td>
                                    <td className="px-6 py-4">{getStockBadge(getTotalStock(product))}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => openDetailModal(product)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white">
                                                <Eye size={18} />
                                            </button>
                                            {canEdit && (
                                                <button onClick={() => openEditModal(product)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-accent">
                                                    <Edit size={18} />
                                                </button>
                                            )}
                                            {canDelete && (
                                                <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-400">
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="relative bg-dark-bg border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-dark-bg border-b border-white/10 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-xl font-bold">{editingProduct ? 'Edit Kaos' : 'Tambah Kaos'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>
                            )}

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">Merek Kaos *</label>
                                    <input type="text" value={formData.merek_kaos} onChange={(e) => setFormData({ ...formData, merek_kaos: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" required />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Type Kaos *</label>
                                    <select value={formData.type_kaos} onChange={(e) => setFormData({ ...formData, type_kaos: e.target.value })}
                                        className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent">
                                        <option value="pendek">Lengan Pendek</option>
                                        <option value="panjang">Lengan Panjang</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Warna *</label>
                                    <input type="text" value={formData.warna_kaos} onChange={(e) => setFormData({ ...formData, warna_kaos: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" required />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Harga Jual *</label>
                                    <input type="number" value={formData.harga_jual} onChange={(e) => setFormData({ ...formData, harga_jual: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" min="0" required />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">Harga Pokok *</label>
                                    <input type="number" value={formData.harga_pokok} onChange={(e) => setFormData({ ...formData, harga_pokok: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent" min="0" required />
                                </div>

                                {/* Stock per Size */}
                                <div className="col-span-2">
                                    <label className="text-sm text-gray-400 mb-3 block">Stok per Ukuran</label>
                                    <div className="grid grid-cols-4 gap-3">
                                        {sizes.map(size => (
                                            <div key={size} className="bg-black/30 border border-white/10 rounded-xl p-3">
                                                <label className="text-xs text-accent font-bold block mb-2">{size}</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={sizesStock[size] || 0}
                                                    onChange={(e) => setSizesStock({ ...sizesStock, [size]: parseInt(e.target.value) || 0 })}
                                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-center focus:outline-none focus:border-accent"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">Total: {Object.values(sizesStock).reduce((a, b) => a + b, 0)} item</p>
                                </div>

                                <div className="col-span-2">
                                    <label className="text-sm text-gray-400 mb-1 block">Foto Produk (JPG/PNG, max 2MB per file, max 5 foto)</label>
                                    <input type="file" ref={fileInputRef} accept="image/jpeg,image/png,image/jpg" multiple
                                        onChange={(e) => {
                                            const files = Array.from(e.target.files);
                                            const totalFiles = fotoFiles.length + files.length;

                                            if (totalFiles > 5) {
                                                setError('Maksimal 5 foto');
                                                return;
                                            }

                                            const validFiles = [];
                                            const newPreviews = [];

                                            for (const file of files) {
                                                if (file.size > 2 * 1024 * 1024) {
                                                    setError(`File ${file.name} melebihi 2MB`);
                                                    continue;
                                                }
                                                validFiles.push(file);
                                                newPreviews.push(URL.createObjectURL(file));
                                            }

                                            setFotoFiles([...fotoFiles, ...validFiles]);
                                            setFotoPreviews([...fotoPreviews, ...newPreviews]);
                                        }}
                                        className="hidden"
                                    />
                                    <div className="flex gap-4 items-start flex-wrap">
                                        <button type="button" onClick={() => fileInputRef.current?.click()}
                                            disabled={fotoPreviews.length >= 5}
                                            className="flex items-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-xl hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <Upload size={18} /> Tambah Foto
                                        </button>

                                        {/* Preview Grid */}
                                        {fotoPreviews.length > 0 && (
                                            <div className="flex gap-2 flex-wrap">
                                                {fotoPreviews.map((preview, index) => (
                                                    <div key={index} className="relative group">
                                                        <img
                                                            src={preview.startsWith('blob:') || preview.startsWith('http') ? preview : `http://localhost:8000${preview}`}
                                                            alt={`Preview ${index + 1}`}
                                                            className="w-14 h-14 rounded-lg object-cover border border-white/10"
                                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/56?text=No'; }}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newPreviews = fotoPreviews.filter((_, i) => i !== index);
                                                                const newFiles = fotoFiles.filter((_, i) => i !== index);
                                                                setFotoPreviews(newPreviews);
                                                                setFotoFiles(newFiles);
                                                            }}
                                                            className="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    {fotoPreviews.length > 0 && (
                                        <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
                                            <Check size={12} /> {fotoPreviews.length} foto dipilih
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)}
                                    className="flex-1 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-xl font-bold hover:bg-white/10">Batal</button>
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
            {showDetailModal && selectedProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowDetailModal(false)}></div>
                    <div className="relative bg-dark-bg border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden">
                        <div className="border-b border-white/10 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-xl font-bold">Detail Produk</h2>
                            <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
                        </div>
                        <div className="p-6">
                            {selectedProduct.foto_kaos && (
                                <img src={selectedProduct.foto_kaos.startsWith('/storage/') ? `http://localhost:8000${selectedProduct.foto_kaos}` : selectedProduct.foto_kaos}
                                    alt={selectedProduct.merek_kaos} className="w-full h-48 object-cover rounded-xl mb-4" />
                            )}
                            <h3 className="text-2xl font-bold mb-1">{selectedProduct.merek_kaos}</h3>
                            <p className="text-gray-400 mb-4">{selectedProduct.warna_kaos} - {selectedProduct.type_kaos === 'panjang' ? 'Lengan Panjang' : 'Lengan Pendek'}</p>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="bg-white/5 p-4 rounded-xl">
                                    <div className="text-xs text-gray-400 mb-1">Harga Jual</div>
                                    <div className="text-xl font-bold text-accent">{formatCurrency(selectedProduct.harga_jual)}</div>
                                </div>
                                <div className="bg-white/5 p-4 rounded-xl">
                                    <div className="text-xs text-gray-400 mb-1">Harga Pokok</div>
                                    <div className="text-xl font-bold text-white">{formatCurrency(selectedProduct.harga_pokok)}</div>
                                </div>
                            </div>

                            <div className="bg-white/5 p-4 rounded-xl mb-4">
                                <div className="text-xs text-gray-400 mb-3">Stok per Ukuran</div>
                                <div className="grid grid-cols-4 gap-2">
                                    {sizes.map(size => {
                                        const stock = selectedProduct.sizes_stock?.[size] || 0;
                                        return (
                                            <div key={size} className={`text-center p-2 rounded-lg ${stock > 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                                                <div className="text-sm font-bold">{size}</div>
                                                <div className={`text-xs ${stock > 0 ? 'text-green-400' : 'text-red-400'}`}>{stock}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="text-center mt-3 text-sm text-gray-400">
                                    Total: <span className="text-white font-bold">{getTotalStock(selectedProduct)}</span> item
                                </div>
                            </div>

                            {canEdit && (
                                <button onClick={() => { setShowDetailModal(false); openEditModal(selectedProduct); }}
                                    className="w-full bg-accent text-dark-bg py-3 rounded-xl font-bold hover:bg-accent/90">
                                    Edit Produk
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
