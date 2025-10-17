<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Drop existing table
        Schema::dropIfExists('spin_wheel_logs');
        
        // Create new table with proper structure
        Schema::create('spin_wheel_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('prize');
            $table->decimal('amount', 10, 2)->default(0);
            $table->integer('prize_id');
            $table->boolean('is_trial')->default(false);
            $table->timestamps();
            
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('spin_wheel_logs');
    }
};