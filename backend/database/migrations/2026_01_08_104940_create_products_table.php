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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('merek_kaos');
            $table->enum('type_kaos', ['panjang', 'pendek'])->default('pendek');
            $table->string('warna_kaos');
            $table->enum('size', ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'])->default('M');
            $table->decimal('harga_jual', 12, 2);
            $table->decimal('harga_pokok', 12, 2);
            $table->integer('stok_kaos')->default(0);
            $table->string('foto_kaos')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
