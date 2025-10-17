<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WithdrawalController extends Controller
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
            
        // Get withdrawal history
        $withdrawals = DB::table('withdrawal_requests')
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
            
        // Get user's withdrawal methods
        $withdrawalMethods = DB::table('withdrawal_methods')
            ->where('user_id', $user->id)
            ->get();
            
        return Inertia::render('Withdrawal', [
            'balance' => $balance,
            'withdrawals' => $withdrawals,
            'withdrawalMethods' => $withdrawalMethods
        ]);
    }
    
    public function request(Request $request)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:10|max:5000',
            'method_id' => 'required|exists:withdrawal_methods,id',
        ]);
        
        $user = auth()->user();
        
        // Get current balance
        $currentBalance = DB::table('user_balances')
            ->where('user_id', $user->id)
            ->value('balance') ?? 0;
            
        if ($validated['amount'] > $currentBalance) {
            return back()->withErrors(['amount' => 'Insufficient balance']);
        }
        
        // Check daily withdrawal limit
        $todayWithdrawals = DB::table('withdrawal_requests')
            ->where('user_id', $user->id)
            ->whereDate('created_at', today())
            ->where('status', '!=', 'rejected')
            ->sum('amount');
            
        if ($todayWithdrawals + $validated['amount'] > 1000) {
            return back()->withErrors(['amount' => 'Daily withdrawal limit exceeded ($1000)']);
        }
        
        try {
            DB::beginTransaction();
            
            // Get withdrawal method details
            $method = DB::table('withdrawal_methods')
                ->where('id', $validated['method_id'])
                ->first();
            
            // Create withdrawal request
            DB::table('withdrawal_requests')->insert([
                'user_id' => $user->id,
                'amount' => $validated['amount'],
                'method' => $method->type,
                'method_details' => json_encode([
                    'account_name' => $method->account_name,
                    'account_number' => $method->account_number,
                    'bank_name' => $method->bank_name
                ]),
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now()
            ]);
            
            // Deduct from balance (hold funds)
            DB::table('user_balances')
                ->where('user_id', $user->id)
                ->decrement('balance', $validated['amount']);
                
            DB::commit();
            
            return redirect()->route('withdrawal.index')->with('success', 
                'Withdrawal request submitted successfully. Processing time: 1-3 business days.');
                
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Withdrawal request failed: ' . $e->getMessage());
            
            return back()->withErrors(['amount' => 'Withdrawal request failed. Please try again.']);
        }
    }
    
    public function addMethod(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:bank_account,paypal,crypto',
            'account_name' => 'required|string|max:255',
            'account_number' => 'required|string|max:255',
            'bank_name' => 'required_if:type,bank_account|string|max:255',
        ]);
        
        DB::table('withdrawal_methods')->insert([
            'user_id' => auth()->id(),
            'type' => $validated['type'],
            'name' => $validated['account_name'],
            'details' => json_encode([
                'account_name' => $validated['account_name'],
                'account_number' => $validated['account_number'],
                'bank_name' => $validated['bank_name'] ?? null
            ]),
            'account_name' => $validated['account_name'],
            'account_number' => $validated['account_number'],
            'bank_name' => $validated['bank_name'] ?? null,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now()
        ]);
        
        return redirect()->route('withdrawal.index')->with('success', 'Withdrawal method added successfully.');
    }
}