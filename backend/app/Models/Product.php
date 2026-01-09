<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'merek_kaos',
        'type_kaos',
        'warna_kaos',
        'harga_jual',
        'harga_pokok',
        'foto_kaos',
    ];

    protected $casts = [
        'harga_jual' => 'decimal:2',
        'harga_pokok' => 'decimal:2',
    ];

    protected $appends = ['total_stok', 'sizes_stock'];

    // Relationship to sizes
    public function sizes()
    {
        return $this->hasMany(ProductSize::class);
    }

    // Get total stock across all sizes
    public function getTotalStokAttribute()
    {
        return $this->sizes()->sum('stok');
    }

    // Get stock by size as array
    public function getSizesStockAttribute()
    {
        $sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
        $stock = [];
        foreach ($sizes as $size) {
            $sizeRecord = $this->sizes()->where('size', $size)->first();
            $stock[$size] = $sizeRecord ? $sizeRecord->stok : 0;
        }
        return $stock;
    }

    // Calculate profit margin
    public function getProfitAttribute()
    {
        return $this->harga_jual - $this->harga_pokok;
    }

    // Format harga for display
    public function getFormattedHargaJualAttribute()
    {
        return 'Rp ' . number_format((float) $this->harga_jual, 0, ',', '.');
    }

    public function getFormattedHargaPokokAttribute()
    {
        return 'Rp ' . number_format((float) $this->harga_pokok, 0, ',', '.');
    }
}
