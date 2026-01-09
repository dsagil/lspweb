<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Cart;
use App\Models\ProductSize;

class OrderController extends Controller
{
    // Shipping rates per kg
    private $shippingRates = [
        'Jakarta' => 24000,
        'Depok' => 24000,
        'Bekasi' => 25000,
        'Tangerang' => 25000,
        'Bogor' => 27000,
        'Jawa Barat' => 31000,
        'Jawa Tengah' => 39000,
        'Jawa Timur' => 47000,
    ];

    public function index(Request $request)
    {
        $user = Auth::user();

        // Admin/Manager/Cashier can see all orders
        if (in_array($user->role, ['admin', 'manager', 'cashier'])) {
            $orders = Order::with(['items.product', 'user', 'verifier'])
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            // Regular users only see their orders
            $orders = Order::with(['items.product'])
                ->where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->get();
        }

        return response()->json($orders);
    }

    public function show($id)
    {
        $user = Auth::user();
        $order = Order::with(['items.product', 'user', 'verifier'])->findOrFail($id);

        // Check access
        if (!in_array($user->role, ['admin', 'manager', 'cashier']) && $order->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($order);
    }

    public function store(Request $request)
    {
        $request->validate([
            'customer_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'region' => 'required|string|in:Jakarta,Depok,Bekasi,Tangerang,Bogor,Jawa Barat,Jawa Tengah,Jawa Timur',
            'payment_method' => 'required|in:qris,transfer',
            'selected_bank' => 'nullable|string|in:BCA,BNI,Mandiri,BSI',
            'customer_account' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
        ]);

        $user = Auth::user();
        $cart = Cart::with('items.product')->where('user_id', $user->id)->first();

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json(['message' => 'Cart is empty'], 400);
        }

        DB::beginTransaction();
        try {
            // Calculate subtotal
            $subtotal = 0;
            $totalItems = 0;
            foreach ($cart->items as $item) {
                $subtotal += $item->product->harga_jual * $item->quantity;
                $totalItems += $item->quantity;
            }

            // Calculate shipping cost
            $shippingCost = $this->calculateShipping($totalItems, $request->region);
            $total = $subtotal + $shippingCost;

            // Create order
            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => Order::generateOrderNumber(),
                'customer_name' => $request->customer_name,
                'phone' => $request->phone,
                'address' => $request->address,
                'region' => $request->region,
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'total' => $total,
                'payment_method' => $request->payment_method,
                'selected_bank' => $request->selected_bank,
                'customer_account' => $request->customer_account,
                'payment_status' => 'pending',
                'order_status' => 'pending',
                'notes' => $request->notes,
            ]);

            // Create order items
            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'size' => $item->size,
                    'quantity' => $item->quantity,
                    'price' => $item->product->harga_jual,
                ]);

                // Reduce stock
                $productSize = ProductSize::where('product_id', $item->product_id)
                    ->where('size', $item->size)
                    ->first();
                if ($productSize) {
                    $productSize->stok = max(0, $productSize->stok - $item->quantity);
                    $productSize->save();
                }
            }

            // Clear cart
            $cart->items()->delete();

            DB::commit();

            return response()->json([
                'message' => 'Order created successfully',
                'order' => $order->load('items.product')
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create order: ' . $e->getMessage()], 500);
        }
    }

    public function verify(Request $request, $id)
    {
        $user = Auth::user();

        if (!in_array($user->role, ['admin', 'manager', 'cashier'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order = Order::findOrFail($id);
        $order->payment_status = 'verified';
        $order->order_status = 'processing';
        $order->verified_by = $user->id;
        $order->save();

        return response()->json([
            'message' => 'Order verified successfully',
            'order' => $order->load(['items.product', 'verifier'])
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'order_status' => 'required|in:pending,processing,shipped,completed,cancelled'
        ]);

        $user = Auth::user();

        if (!in_array($user->role, ['admin', 'manager', 'cashier'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order = Order::with('items.product')->findOrFail($id);
        $previousStatus = $order->order_status;
        $order->order_status = $request->order_status;

        // Auto-verify payment if moving to processing/shipped/completed and payment is still pending
        if (in_array($request->order_status, ['processing', 'shipped', 'completed']) && $order->payment_status === 'pending') {
            $order->payment_status = 'verified';
            $order->verified_by = $user->id;
        }

        $order->save();

        // If order is completed and wasn't completed before, create transaction records
        if ($request->order_status === 'completed' && $previousStatus !== 'completed') {
            $this->createTransactionFromOrder($order, $user);
        }

        return response()->json([
            'message' => 'Order status updated',
            'order' => $order
        ]);
    }

    private function createTransactionFromOrder($order, $cashier)
    {
        foreach ($order->items as $item) {
            \App\Models\Transaction::create([
                'cashier_id' => $order->verified_by ?? $cashier->id,
                'product_id' => $item->product_id,
                'qty' => $item->quantity,
                'harga_jual' => $item->price,
                'harga_pokok' => $item->product->harga_pokok ?? 0,
                'total' => $item->price * $item->quantity,
                'profit' => ($item->price - ($item->product->harga_pokok ?? 0)) * $item->quantity,
            ]);
        }
    }

    public function getShippingRates()
    {
        return response()->json($this->shippingRates);
    }

    private function calculateShipping($totalItems, $region)
    {
        // 1 kg = 3 kaos, less than 3 counts as 1 kg
        $weight = ceil($totalItems / 3);
        $ratePerKg = $this->shippingRates[$region] ?? 0;
        return $weight * $ratePerKg;
    }

    /**
     * Upload payment proof
     */
    public function uploadProof(Request $request, $id)
    {
        $request->validate([
            'payment_proof' => 'required|image|mimes:jpeg,png,jpg|max:5120', // 5MB max
        ]);

        $user = Auth::user();
        $order = Order::findOrFail($id);

        // Only order owner can upload proof
        if ($order->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Can only upload if payment is pending
        if ($order->payment_status !== 'pending') {
            return response()->json(['message' => 'Payment already processed'], 400);
        }

        // Store the image
        $path = $request->file('payment_proof')->store('payment_proofs', 'public');
        $order->payment_proof = $path;
        $order->rejection_reason = null; // Clear any previous rejection
        $order->save();

        return response()->json([
            'message' => 'Payment proof uploaded successfully',
            'order' => $order
        ]);
    }

    /**
     * Reject payment proof
     */
    public function reject(Request $request, $id)
    {
        $request->validate([
            'rejection_reason' => 'required|string|max:500',
        ]);

        $user = Auth::user();

        if (!in_array($user->role, ['admin', 'manager', 'cashier'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order = Order::findOrFail($id);
        $order->payment_status = 'failed';
        $order->rejection_reason = $request->rejection_reason;
        $order->verified_by = $user->id;
        $order->save();

        return response()->json([
            'message' => 'Payment rejected',
            'order' => $order->load(['items.product', 'verifier'])
        ]);
    }

    /**
     * Customer uploads delivery proof (bukti barang diterima)
     */
    public function confirmDelivery(Request $request, $id)
    {
        $request->validate([
            'delivery_proof' => 'required|image|mimes:jpeg,png,jpg|max:5120',
        ]);

        $user = Auth::user();
        $order = Order::findOrFail($id);

        // Only order owner can confirm
        if ($order->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Must be shipped status
        if ($order->order_status !== 'shipped') {
            return response()->json(['message' => 'Order must be shipped first'], 400);
        }

        // Store delivery proof image
        $path = $request->file('delivery_proof')->store('delivery_proofs', 'public');
        $order->delivery_proof = $path;
        $order->delivery_status = 'confirmed';
        $order->customer_confirmed_at = now();
        $order->save();

        return response()->json([
            'message' => 'Bukti penerimaan berhasil diupload',
            'order' => $order
        ]);
    }

    /**
     * Admin verifies delivery and completes order
     */
    public function verifyDelivery($id)
    {
        $user = Auth::user();

        if (!in_array($user->role, ['admin', 'manager', 'cashier'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order = Order::with('items.product')->findOrFail($id);

        // Must have delivery proof
        if (!$order->delivery_proof) {
            return response()->json(['message' => 'No delivery proof uploaded'], 400);
        }

        $previousStatus = $order->order_status;
        $order->order_status = 'completed';
        $order->delivery_status = 'verified';
        $order->save();

        // Create transaction records
        if ($previousStatus !== 'completed') {
            $this->createTransactionFromOrder($order, $user);
        }

        return response()->json([
            'message' => 'Pesanan selesai dan masuk ke laporan',
            'order' => $order
        ]);
    }

    /**
     * Admin updates order details
     */
    public function updateDetails(Request $request, $id)
    {
        $request->validate([
            'customer_name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $user = Auth::user();

        if (!in_array($user->role, ['admin', 'manager'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order = Order::findOrFail($id);

        if ($request->has('customer_name'))
            $order->customer_name = $request->customer_name;
        if ($request->has('phone'))
            $order->phone = $request->phone;
        if ($request->has('address'))
            $order->address = $request->address;
        if ($request->has('notes'))
            $order->notes = $request->notes;

        $order->save();

        return response()->json([
            'message' => 'Order updated',
            'order' => $order->load(['items.product', 'verifier'])
        ]);
    }

    /**
     * Customer cancels order (only before processing)
     */
    public function cancelOrder(Request $request, $id)
    {
        $request->validate([
            'cancel_reason' => 'nullable|string|max:500',
        ]);

        $user = Auth::user();
        $order = Order::with('items')->findOrFail($id);

        // Only order owner can cancel
        if ($order->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Can only cancel if pending or processing (before shipped)
        if (!in_array($order->order_status, ['pending', 'processing'])) {
            return response()->json(['message' => 'Pesanan sudah tidak bisa dibatalkan'], 400);
        }

        // Restore stock for each item
        foreach ($order->items as $item) {
            $productSize = \App\Models\ProductSize::where('product_id', $item->product_id)
                ->where('size', $item->size)
                ->first();

            if ($productSize) {
                $productSize->stock += $item->quantity;
                $productSize->save();
            }
        }

        $order->order_status = 'cancelled';
        $order->cancelled_at = now();
        $order->cancelled_by = 'customer';
        $order->cancel_reason = $request->cancel_reason;

        // If payment was verified, mark for refund
        if ($order->payment_status === 'verified') {
            $order->refund_status = 'pending';
        }

        $order->save();

        return response()->json([
            'message' => 'Pesanan berhasil dibatalkan, stok dikembalikan',
            'order' => $order
        ]);
    }

    /**
     * Admin processes refund with proof
     */
    public function processRefund(Request $request, $id)
    {
        $request->validate([
            'refund_proof' => 'required|image|mimes:jpeg,png,jpg|max:5120',
        ]);

        $user = Auth::user();

        if (!in_array($user->role, ['admin', 'manager', 'cashier'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order = Order::findOrFail($id);

        // Must be cancelled and pending refund
        if ($order->order_status !== 'cancelled' || $order->refund_status !== 'pending') {
            return response()->json(['message' => 'Order is not awaiting refund'], 400);
        }

        // Store refund proof image
        $path = $request->file('refund_proof')->store('refund_proofs', 'public');
        $order->refund_proof = $path;
        $order->refund_status = 'refunded';
        $order->save();

        return response()->json([
            'message' => 'Refund berhasil diproses',
            'order' => $order
        ]);
    }
}

