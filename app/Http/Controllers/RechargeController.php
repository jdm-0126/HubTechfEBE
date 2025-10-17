<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class RechargeController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'verified']);
    }

    public function index()
    {
        $user = auth()->user();
        
        // Get user's current balance
        $balance = DB::table('user_balances')
            ->where('user_id', $user->id)
            ->value('balance') ?? 0;
            
        // Get recent recharge history
        $recharges = DB::table('recharge_transactions')
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
            
        return Inertia::render('Recharge', [
            'balance' => $balance,
            'recharges' => $recharges
        ]);
    }
    
    public function process(Request $request)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:1|max:10000',
            'payment_method' => 'required|string|in:credit_card,paypal,stripe'
        ]);
        
        $user = auth()->user();
        
        try {
            DB::beginTransaction();
            
            // Create recharge transaction
            $rechargeId = DB::table('recharge_transactions')->insertGetId([
                'user_id' => $user->id,
                'amount' => $validated['amount'],
                'payment_method' => $validated['payment_method'],
                'status' => 'pending',
                'transaction_id' => 'rch_' . uniqid(),
                'created_at' => now(),
                'updated_at' => now()
            ]);
            
            // Simulate payment processing (replace with actual payment gateway)
            $paymentSuccess = true; // Mock success
            
            if ($paymentSuccess) {
                // Update recharge status
                DB::table('recharge_transactions')
                    ->where('id', $rechargeId)
                    ->update(['status' => 'completed']);
                
                // Update user balance
                DB::table('user_balances')->updateOrInsert(
                    ['user_id' => $user->id],
                    [
                        'balance' => DB::raw('balance + ' . $validated['amount']),
                        'updated_at' => now()
                    ]
                );
                
                DB::commit();
                
                return redirect()->route('recharge.index')->with('success', 
                    'Recharge successful! $' . number_format($validated['amount'], 2) . ' added to your account.');
            } else {
                DB::table('recharge_transactions')
                    ->where('id', $rechargeId)
                    ->update(['status' => 'failed']);
                    
                DB::commit();
                
                return back()->withErrors(['payment' => 'Payment failed. Please try again.']);
            }
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Recharge failed: ' . $e->getMessage());
            
            return back()->withErrors(['payment' => 'Recharge failed. Please try again.']);
        }
    }
}