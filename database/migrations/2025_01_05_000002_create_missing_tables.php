<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        try {
            if (!Schema::hasTable('user_balances')) {
                Schema::create('user_balances', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('user_id')->constrained()->onDelete('cascade');
                    $table->decimal('balance', 10, 2)->default(0.00);
                    $table->timestamps();
                    $table->unique('user_id');
                });
            }
        } catch (Exception $e) {}

        try {
            if (!Schema::hasTable('withdrawal_methods')) {
                Schema::create('withdrawal_methods', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('user_id')->constrained()->onDelete('cascade');
                    $table->string('type');
                    $table->string('name');
                    $table->json('details');
                    $table->boolean('is_default')->default(false);
                    $table->timestamps();
                });
            }
        } catch (Exception $e) {}

        try {
            if (!Schema::hasTable('spin_wheel_logs')) {
                Schema::create('spin_wheel_logs', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('user_id')->constrained()->onDelete('cascade');
                    $table->string('prize');
                    $table->decimal('amount', 8, 2)->default(0);
                    $table->timestamps();
                });
            }
        } catch (Exception $e) {}
    }

    public function down(): void
    {
        Schema::dropIfExists('spin_wheel_logs');
        Schema::dropIfExists('withdrawal_methods');
        Schema::dropIfExists('user_balances');
    }
};