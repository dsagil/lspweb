import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function OrderDetail() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);

    // Mock Data
    const ordersData = {
        'ORD-2025-001': {
            id: 'ORD-2025-001',
            date: '08 Jan 2025',
            status: 'Processing',
            timeline: [
                { status: 'Order Placed', date: '08 Jan 2025, 10:30', completed: true },
                { status: 'Payment Confirmed', date: '08 Jan 2025, 10:35', completed: true },
                { status: 'Processing', date: '08 Jan 2025, 11:00', completed: true },
                { status: 'Shipped', date: 'Pending', completed: false },
                { status: 'Delivered', date: 'Pending', completed: false },
            ],
            items: [
                {
                    id: 1,
                    name: 'Essential Oversized Tee',
                    price: 150000,
                    quantity: 1,
                    size: 'M',
                    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1780'
                },
                {
                    id: 5,
                    name: 'Graphic Print Tee',
                    price: 180000,
                    quantity: 1,
                    size: 'L',
                    image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?q=80&w=1887'
                }
            ],
            subtotal: 330000,
            shipping: 15000,
            total: 345000,
            shippingAddress: {
                name: 'John Doe',
                address: '123 Fashion Street, Creative District',
                city: 'Jakarta Selatan',
                postalCode: '12345',
                phone: '081234567890'
            }
        },
        'ORD-2024-892': {
            id: 'ORD-2024-892',
            date: '25 Dec 2024',
            status: 'Delivered',
            timeline: [
                { status: 'Order Placed', date: '25 Dec 2024, 09:00', completed: true },
                { status: 'Payment Confirmed', date: '25 Dec 2024, 09:15', completed: true },
                { status: 'Processing', date: '25 Dec 2024, 10:00', completed: true },
                { status: 'Shipped', date: '26 Dec 2024, 14:00', completed: true },
                { status: 'Delivered', date: '28 Dec 2024, 16:30', completed: true },
            ],
            items: [
                {
                    id: 10,
                    name: 'Urban Street Tee White',
                    price: 150000,
                    quantity: 1,
                    size: 'XL',
                    image: 'https://images.unsplash.com/photo-1527719327859-c6ce80353573?q=80&w=1964'
                }
            ],
            subtotal: 150000,
            shipping: 0,
            total: 150000,
            shippingAddress: {
                name: 'John Doe',
                address: '123 Fashion Street, Creative District',
                city: 'Jakarta Selatan',
                postalCode: '12345',
                phone: '081234567890'
            }
        }
    };

    useEffect(() => {
        // Simulate API fetch
        if (ordersData[id]) {
            setOrder(ordersData[id]);
        }
    }, [id]);

    if (!order) {
        return (
            <div className="min-h-screen pt-32 text-center container mx-auto px-6">
                <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
                <Link to="/orders" className="text-accent hover:underline">Back to My Orders</Link>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 px-6 container mx-auto">
            <Link to="/orders" className="inline-flex items-center text-gray-400 hover:text-accent mb-8 transition-colors">
                <ArrowLeft size={20} className="mr-2" />
                Back to Orders
            </Link>

            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    Order <span className="text-accent">{order.id}</span>
                </h1>
                <div className={`px-4 py-2 rounded-full font-bold uppercase tracking-wider text-sm flex items-center gap-2 ${order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                    {order.status === 'Delivered' ? <CheckCircle size={16} /> : <Clock size={16} />}
                    {order.status}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Col: Timeline & Items */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Status Timeline */}
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-8">
                        <h3 className="text-xl font-bold mb-6">Order Status</h3>
                        <div className="relative">
                            {/* Line */}
                            <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-white/10"></div>

                            <div className="space-y-8">
                                {order.timeline.map((step, idx) => (
                                    <div key={idx} className="relative pl-10">
                                        <div className={`absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-dark-bg z-10 ${step.completed
                                                ? 'border-accent text-accent'
                                                : 'border-white/20 text-gray-600'
                                            }`}>
                                            {step.completed && <div className="w-2 h-2 bg-accent rounded-full"></div>}
                                        </div>
                                        <div>
                                            <h4 className={`font-bold ${step.completed ? 'text-white' : 'text-gray-500'}`}>{step.status}</h4>
                                            <p className="text-sm text-gray-500">{step.date}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Order Items */}
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-8">
                        <h3 className="text-xl font-bold mb-6">Items Ordered</h3>
                        <div className="space-y-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex gap-4 p-4 bg-black/20 rounded-xl">
                                    <div className="w-20 h-20 bg-gray-900 rounded-lg overflow-hidden shrink-0">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-lg mb-1">{item.name}</h4>
                                        <p className="text-gray-400 text-sm mb-2">Size: {item.size} &bull; Qty: {item.quantity}</p>
                                        <div className="font-bold text-accent">
                                            Rp {item.price.toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>

                {/* Right Col: Summary & Address */}
                <div className="space-y-8">
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-8">
                        <h3 className="text-xl font-bold mb-6">Order Summary</h3>
                        <div className="space-y-4 border-b border-white/10 pb-6 mb-6">
                            <div className="flex justify-between text-gray-400">
                                <span>Subtotal</span>
                                <span>Rp {order.subtotal.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="flex justify-between text-gray-400">
                                <span>Shipping</span>
                                <span>Rp {order.shipping.toLocaleString('id-ID')}</span>
                            </div>
                        </div>
                        <div className="flex justify-between text-xl font-bold">
                            <span>Total</span>
                            <span className="text-accent">Rp {order.total.toLocaleString('id-ID')}</span>
                        </div>
                    </div>

                    <div className="bg-white/5 border border-white/5 rounded-2xl p-8">
                        <h3 className="text-xl font-bold mb-6">Shipping Details</h3>
                        <div className="flex items-start gap-4 text-gray-400">
                            <Truck className="shrink-0 text-accent" />
                            <div>
                                <p className="text-white font-bold mb-1">{order.shippingAddress.name}</p>
                                <p className="text-sm leading-relaxed mb-2">
                                    {order.shippingAddress.address}<br />
                                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                                </p>
                                <p className="text-sm">{order.shippingAddress.phone}</p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
