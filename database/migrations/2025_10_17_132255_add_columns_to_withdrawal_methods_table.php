<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('withdrawal_methods', function (Blueprint $table) {
            $table->string('account_name')->after('details');
            $table->string('account_number')->after('account_name');
            $table->string('bank_name')->nullable()->after('account_number');
            $table->boolean('is_active')->default(true)->after('bank_name');
        });
    }

    public function down(): void
    {
        Schema::table('withdrawal_methods', function (Blueprint $table) {
            $table->dropColumn(['account_name', 'account_number', 'bank_name', 'is_active']);
        });
    }
};