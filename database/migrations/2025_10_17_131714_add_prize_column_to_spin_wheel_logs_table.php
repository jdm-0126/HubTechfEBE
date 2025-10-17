<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('spin_wheel_logs', function (Blueprint $table) {
            $table->string('prize')->after('user_id');
            $table->decimal('amount', 8, 2)->default(0)->after('prize');
        });
    }

    public function down(): void
    {
        Schema::table('spin_wheel_logs', function (Blueprint $table) {
            $table->dropColumn(['prize', 'amount']);
        });
    }
};