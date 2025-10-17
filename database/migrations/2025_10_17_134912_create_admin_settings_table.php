<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('value');
            $table->timestamps();
        });
        
        // Insert default values
        DB::table('admin_settings')->insert([
            ['key' => 'spin_cost', 'value' => '5', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'task_multiplier', 'value' => '1', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'super_admin_email', 'value' => 'admin@admin.com', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_settings');
    }
};