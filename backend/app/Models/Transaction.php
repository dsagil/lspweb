<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'cashier_id',
        'product_id',
        'qty',
        'harga_jual',
        'harga_pokok',
        'total',
        'profit',
    ];

    protected $casts = [
        'qty' => 'integer',
        'harga_jual' => 'decimal:2',
        'harga_pokok' => 'decimal:2',
        'total' => 'decimal:2',
        'profit' => 'decimal:2',
    ];

    public function cashier()
    {
        return $this->belongsTo(User::class, 'cashier_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
