<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('selected_bank')->nullable()->after('payment_method');
            $table->string('customer_account')->nullable()->after('selected_bank');
            $table->string('payment_proof')->nullable()->after('customer_account');
            $table->text('rejection_reason')->nullable()->after('payment_proof');
            $table->timestamp('customer_confirmed_at')->nullable()->after('rejection_reason');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'selected_bank',
                'customer_account',
                'payment_proof',
                'rejection_reason',
                'customer_confirmed_at'
            ]);
        });
    }
};
