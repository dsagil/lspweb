<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('product_sizes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->onDelete('cascade');
            $table->enum('size', ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL']);
            $table->integer('stok')->default(0);
            $table->timestamps();

            // Unique constraint: one size per product
            $table->unique(['product_id', 'size']);
        });

        // Remove old size and stok_kaos columns from products table
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['size', 'stok_kaos']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->enum('size', ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'])->default('M');
            $table->integer('stok_kaos')->default(0);
        });

        Schema::dropIfExists('product_sizes');
    }
};
