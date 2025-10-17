<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $userId = auth()->id();
        
        // Get recent transactions
        $transactions = DB::table('transactions')
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
            
        // Get payment statistics
        $stats = [
            'total_payments' => DB::table('transactions')
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->count(),
            'total_amount' => DB::table('transactions')
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->sum('amount'),
            'failed_payments' => DB::table('transactions')
                ->where('user_id', $userId)
                ->where('status', 'failed')
                ->count(),
            'today_payments' => DB::table('transactions')
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->whereDate('created_at', today())
                ->count(),
        ];
        
        return Inertia::render('Dashboard', [
            'transactions' => $transactions,
            'stats' => $stats
        ]);
    }
}