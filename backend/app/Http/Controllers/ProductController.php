<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductSize;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    /**
     * List all products with optional search and filters
     */
    public function index(Request $request)
    {
        $query = Product::with('sizes');

        // Search by merek or warna
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('merek_kaos', 'like', "%{$search}%")
                    ->orWhere('warna_kaos', 'like', "%{$search}%");
            });
        }

        // Filter by type
        if ($request->has('type') && $request->type) {
            $query->where('type_kaos', $request->type);
        }

        // Filter by size (has stock in that size)
        if ($request->has('size') && $request->size) {
            $size = $request->size;
            $query->whereHas('sizes', function ($q) use ($size) {
                $q->where('size', $size)->where('stok', '>', 0);
            });
        }

        // Filter by stock status
        if ($request->has('stock_status')) {
            if ($request->stock_status === 'available') {
                $query->whereHas('sizes', function ($q) {
                    $q->where('stok', '>', 0);
                });
            } elseif ($request->stock_status === 'out') {
                $query->whereDoesntHave('sizes', function ($q) {
                    $q->where('stok', '>', 0);
                });
            } elseif ($request->stock_status === 'low') {
                // Products with total stock between 1 and 10
                $query->whereHas('sizes')->get()->filter(function ($product) {
                    $total = $product->sizes->sum('stok');
                    return $total > 0 && $total <= 10;
                });
            }
        }

        $products = $query->orderBy('created_at', 'desc')->get();

        return response()->json($products);
    }

    /**
     * Create a new product
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'merek_kaos' => 'required|string|max:255',
            'type_kaos' => 'required|in:panjang,pendek',
            'warna_kaos' => 'required|string|max:100',
            'harga_jual' => 'required|numeric|min:0',
            'harga_pokok' => 'required|numeric|min:0',
            'foto_kaos' => 'nullable|array',
            'foto_kaos.*' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'sizes_stock' => 'nullable|array',
            'sizes_stock.*' => 'integer|min:0',
        ]);

        try {
            DB::beginTransaction();

            // Handle multiple file uploads
            $fotoPaths = [];
            if ($request->hasFile('foto_kaos')) {
                foreach ($request->file('foto_kaos') as $file) {
                    $filename = time() . '_' . uniqid() . '_' . $file->getClientOriginalName();
                    $path = $file->storeAs('products', $filename, 'public');
                    $fotoPaths[] = '/storage/' . $path;
                }
            }

            $product = Product::create([
                'merek_kaos' => $validated['merek_kaos'],
                'type_kaos' => $validated['type_kaos'],
                'warna_kaos' => $validated['warna_kaos'],
                'harga_jual' => $validated['harga_jual'],
                'harga_pokok' => $validated['harga_pokok'],
                'foto_kaos' => !empty($fotoPaths) ? implode(',', $fotoPaths) : null,
            ]);

            // Create size stocks
            $sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
            foreach ($sizes as $size) {
                $stok = $request->input("sizes_stock.{$size}", 0);
                ProductSize::create([
                    'product_id' => $product->id,
                    'size' => $size,
                    'stok' => (int) $stok,
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Product created successfully',
                'product' => $product->load('sizes')
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create product: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Get a single product
     */
    public function show(Product $product)
    {
        return response()->json($product->load('sizes'));
    }

    /**
     * Update a product
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'merek_kaos' => 'sometimes|required|string|max:255',
            'type_kaos' => 'sometimes|required|in:panjang,pendek',
            'warna_kaos' => 'sometimes|required|string|max:100',
            'harga_jual' => 'sometimes|required|numeric|min:0',
            'harga_pokok' => 'sometimes|required|numeric|min:0',
            'foto_kaos' => 'nullable|array',
            'foto_kaos.*' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'existing_images' => 'nullable|string',
            'sizes_stock' => 'nullable|array',
            'sizes_stock.*' => 'integer|min:0',
        ]);

        try {
            DB::beginTransaction();

            // Start with existing images that user wants to keep
            $fotoPaths = [];
            if ($request->has('existing_images') && $request->existing_images) {
                $fotoPaths = array_map('trim', explode(',', $request->existing_images));
            }

            // Add new uploaded files
            if ($request->hasFile('foto_kaos')) {
                foreach ($request->file('foto_kaos') as $file) {
                    $filename = time() . '_' . uniqid() . '_' . $file->getClientOriginalName();
                    $path = $file->storeAs('products', $filename, 'public');
                    $fotoPaths[] = '/storage/' . $path;
                }
            }

            // Update foto_kaos if we have images
            if (!empty($fotoPaths)) {
                $validated['foto_kaos'] = implode(',', $fotoPaths);
            } elseif ($request->has('existing_images') || $request->hasFile('foto_kaos')) {
                // If both are empty/not provided but were in request, clear the images
                $validated['foto_kaos'] = null;
            }

            // Remove sizes_stock and existing_images from validated before updating product
            unset($validated['sizes_stock']);
            unset($validated['existing_images']);

            $product->update($validated);

            // Update size stocks
            if ($request->has('sizes_stock')) {
                $sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
                foreach ($sizes as $size) {
                    $stok = $request->input("sizes_stock.{$size}", 0);
                    ProductSize::updateOrCreate(
                        ['product_id' => $product->id, 'size' => $size],
                        ['stok' => (int) $stok]
                    );
                }
            }

            DB::commit();

            return response()->json([
                'message' => 'Product updated successfully',
                'product' => $product->load('sizes')
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to update product: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Delete a product
     */
    public function destroy(Product $product)
    {
        // Delete image if exists
        if ($product->foto_kaos && str_starts_with($product->foto_kaos, '/storage/')) {
            $path = str_replace('/storage/', '', $product->foto_kaos);
            Storage::disk('public')->delete($path);
        }

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully'
        ]);
    }

    /**
     * Get product statistics
     */
    public function stats()
    {
        $totalStock = ProductSize::sum('stok');
        $lowStockProducts = Product::whereHas('sizes', function ($q) {
            $q->where('stok', '>', 0);
        })->get()->filter(function ($p) {
            return $p->total_stok > 0 && $p->total_stok <= 10;
        })->count();

        $outOfStockProducts = Product::whereDoesntHave('sizes', function ($q) {
            $q->where('stok', '>', 0);
        })->count();

        $stats = [
            'total_products' => Product::count(),
            'total_stock' => $totalStock,
            'low_stock' => $lowStockProducts,
            'out_of_stock' => $outOfStockProducts,
            'total_value' => Product::get()->sum(function ($p) {
                return $p->harga_jual * $p->total_stok;
            }),
        ];

        return response()->json($stats);
    }
}
