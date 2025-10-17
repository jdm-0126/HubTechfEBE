<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class SpinWheelController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'verified']);
    }

    public function index()
    {
        $user = auth()->user();

        // Check if user is paid (has completed transactions)
        $isPaidUser = DB::table('transactions')
            ->where('user_id', $user->id)
            ->where('status', 'completed')
            ->exists();

        // Check if user has already spun today
        $hasSpun = DB::table('spin_wheel_logs')
            ->where('user_id', $user->id)
            ->whereDate('created_at', today())
            ->exists();

        // Check if user has used their free trial
        $hasUsedTrial = DB::table('spin_wheel_logs')
            ->where('user_id', $user->id)
            ->exists();

        $prizes = [
            ['id' => 1, 'name' => '$5 Cash', 'probability' => 30, 'color' => '#ff6b6b', 'value' => 5],
            ['id' => 2, 'name' => '$10 Cash', 'probability' => 20, 'color' => '#4ecdc4', 'value' => 10],
            ['id' => 3, 'name' => '$25 Cash', 'probability' => 15, 'color' => '#e74c3c', 'value' => 25],
            ['id' => 4, 'name' => '$50 Cash', 'probability' => 10, 'color' => '#96ceb4', 'value' => 50],
            ['id' => 5, 'name' => '$100 Cash', 'probability' => 5, 'color' => '#feca57', 'value' => 100],
            ['id' => 6, 'name' => 'Try Again', 'probability' => 20, 'color' => '#ff9ff3', 'value' => 0]
        ];

        // Get leaderboard data
        $leaderboard = DB::table('spin_wheel_logs')
            ->join('users', 'spin_wheel_logs.user_id', '=', 'users.id')
            ->select('users.name', DB::raw('SUM(spin_wheel_logs.amount) as total_winnings'))
            ->where('spin_wheel_logs.amount', '>', 0)
            ->groupBy('users.id', 'users.name')
            ->orderBy('total_winnings', 'desc')
            ->limit(10)
            ->get();

        // Get user's current balance and spin cost
        $balance = DB::table('user_balances')
            ->where('user_id', $user->id)
            ->value('balance') ?? 0;

        $spinCost = DB::table('admin_settings')
            ->where('key', 'spin_cost')
            ->value('value') ?? 5;

        $spinDuration = DB::table('admin_settings')
            ->where('key', 'spin_duration')
            ->value('value') ?? 4;

        return Inertia::render('SpinWheel', [
            'isPaidUser' => $isPaidUser,
            'hasSpun' => $hasSpun,
            'hasUsedTrial' => $hasUsedTrial,
            'prizes' => $prizes,
            'leaderboard' => $leaderboard,
            'balance' => $balance,
            'spinCost' => $spinCost,
            'spinDuration' => $spinDuration
        ]);
    }

    public function spin(Request $request)
    {
        try {
            $user = auth()->user();

        // Get spin cost from admin settings
        $spinCost = DB::table('admin_settings')
            ->where('key', 'spin_cost')
            ->value('value') ?? 5;

        // Check user balance for credits
        $currentBalance = DB::table('user_balances')
            ->where('user_id', $user->id)
            ->value('balance') ?? 0;

        if ($currentBalance < $spinCost) {
            return response()->json(['error' => "Insufficient balance. Need $${$spinCost} to spin."], 403);
        }

        // Determine prize based on probability
        $prizes = [
            ['id' => 1, 'name' => '$5 Cash', 'probability' => 30, 'value' => 5],
            ['id' => 2, 'name' => '$10 Cash', 'probability' => 20, 'value' => 10],
            ['id' => 3, 'name' => '$25 Cash', 'probability' => 15, 'value' => 25],
            ['id' => 4, 'name' => '$50 Cash', 'probability' => 10, 'value' => 50],
            ['id' => 5, 'name' => '$100 Cash', 'probability' => 5, 'value' => 100],
            ['id' => 6, 'name' => 'Try Again', 'probability' => 20, 'value' => 0]
        ];

        $random = rand(1, 100);
        $cumulative = 0;
        $wonPrize = null;

        foreach ($prizes as $prize) {
            $cumulative += $prize['probability'];
            if ($random <= $cumulative) {
                $wonPrize = $prize;
                break;
            }
        }

        // Deduct spin cost for the spin
        DB::table('user_balances')
            ->where('user_id', $user->id)
            ->decrement('balance', $spinCost);

        // Log the spin
        DB::table('spin_wheel_logs')->insert([
            'user_id' => $user->id,
            'prize' => $wonPrize['name'],
            'amount' => $wonPrize['value'],
            'prize_id' => $wonPrize['id'],
            'is_trial' => false,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        // Add prize to balance if cash prize
        if ($wonPrize['value'] > 0) {
            DB::table('user_balances')
                ->where('user_id', $user->id)
                ->increment('balance', $wonPrize['value']);
        }

        return response()->json([
            'success' => true,
            'prize' => $wonPrize
        ]);

        } catch (\Exception $e) {
            \Log::error('Spin wheel error: ' . $e->getMessage());
            return response()->json(['error' => 'Spin failed: ' . $e->getMessage()], 500);
        }
    }
}
