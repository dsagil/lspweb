<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('refund_proof')->nullable()->after('delivery_status');
            $table->enum('refund_status', ['none', 'pending', 'refunded'])->default('none')->after('refund_proof');
            $table->timestamp('cancelled_at')->nullable()->after('refund_status');
            $table->string('cancelled_by')->nullable()->after('cancelled_at'); // 'customer' or 'admin'
            $table->text('cancel_reason')->nullable()->after('cancelled_by');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['refund_proof', 'refund_status', 'cancelled_at', 'cancelled_by', 'cancel_reason']);
        });
    }
};
