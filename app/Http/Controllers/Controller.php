<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Http\Request;
use App\Models\SpinDraw;
use App\Models\SpinPrize;
use Illuminate\Support\Facades\Auth;

use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Cache;
use Stripe\Stripe;
use Stripe\PaymentIntent;
use Stripe\Exception\CardException;

abstract class Controller extends BaseController
{
    use AuthorizesRequests, ValidatesRequests;
}

class SpinController extends Controller
{
    public function showSpinPage()
    {
        $user = Auth::user();

        // Check if user is paid
        if (! $user->is_paid) {
            return view('spin.not_paid');
        }

        // Check if user already spun
        $spin = SpinDraw::where('user_id', $user->id)->first();
        if ($spin && $spin->spun_at) {
            return view('spin.already_spun', ['spin' => $spin]);
        }

        // Else show the wheel
        $prizes = SpinPrize::all();
        return view('spin.wheel', ['prizes' => $prizes]);
    }

    public function doSpin(Request $request)
    {
        $user = Auth::user();

        // Check paid
        if (! $user->is_paid) {
            return response()->json(['error' => 'Not eligible: not paid'], 403);
        }

        // Check if already spun
        $spin = SpinDraw::firstOrCreate(
            [ 'user_id' => $user->id ],
            [ 'status' => 'pending' ]
        );

        if ($spin->spun_at) {
            return response()->json(['error' => 'Already spun your spin'], 400);
        }

        // Decide prize (could be random with weights)
        $prizes = SpinPrize::all();
        if ($prizes->count() === 0) {
            return response()->json(['error' => 'No prizes configured'], 500);
        }

        // Example simple random by weight
        $totalWeight = $prizes->sum('weight');
        $rand = rand(1, $totalWeight);
        $acc = 0;
        $selected = null;
        foreach ($prizes as $prize) {
            $acc += $prize->weight;
            if ($rand <= $acc) {
                $selected = $prize;
                break;
            }
        }

        // Record spin result
        $spin->spun_at = now();
        if ($selected) {
            $spin->prize = $selected->name;
            $spin->status = 'won';
        } else {
            $spin->status = 'lost';
        }
        $spin->save();

        return response()->json([
            'prize' => $spin->prize,
            'status' => $spin->status,
        ]);
    }
}

class RtPayController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'verified', 'throttle:10,1']);
    }

    public function checkout()
    {
        return Inertia::render('Checkout', [
            'amount' => session('cart_total', 0),
            'csrf_token' => csrf_token(),
        ]);
    }

    public function process(Request $request)
    {
        // Security: Rate limiting per user
        $key = 'payment_attempts_' . auth()->id();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            return back()->withErrors(['payment' => "Too many payment attempts. Try again in {$seconds} seconds."]);
        }

        // Security: IP-based rate limiting
        $ipKey = 'payment_ip_' . $request->ip();
        if (RateLimiter::tooManyAttempts($ipKey, 10)) {
            Log::warning('Suspicious payment activity detected', ['ip' => $request->ip()]);
            return back()->withErrors(['payment' => 'Too many requests from this IP address.']);
        }

        // Security: Validate request origin
        if (!$this->validateRequestSecurity($request)) {
            return back()->withErrors(['payment' => 'Security validation failed.']);
        }

        DB::beginTransaction();

        try {
            $validated = $request->validate([
                'amount' => 'required|numeric|min:0.01|max:10000',
                'payment_method' => 'required|string|in:credit_card,paypal,stripe',
                'card_number' => 'required_if:payment_method,credit_card|string|min:13|max:19',
                'cvv' => 'required_if:payment_method,credit_card|digits_between:3,4',
                'expiry_date' => 'required_if:payment_method,credit_card|date_format:m/y|after:today',
                'cardholder_name' => 'required_if:payment_method,credit_card|string|max:255',
                'billing_zip' => 'required_if:payment_method,credit_card|string|max:10',
            ]);

            // Security: Fraud detection
            if ($this->detectFraud($validated, $request)) {
                RateLimiter::hit($key);
                Log::warning('Fraudulent payment attempt detected', [
                    'user_id' => auth()->id(),
                    'ip' => $request->ip(),
                    'amount' => $validated['amount']
                ]);
                return back()->withErrors(['payment' => 'Payment could not be processed.']);
            }

            // Security: Additional validation
            if (!$this->validatePaymentSecurity($validated)) {
                RateLimiter::hit($key);
                return back()->withErrors(['payment' => 'Payment validation failed.']);
            }

            Log::info('Payment processing started', [
                'user_id' => auth()->id(),
                'amount' => $validated['amount'],
                'ip' => $request->ip(),
                'user_agent' => $request->userAgent()
            ]);

            $paymentResult = $this->processPayment($validated);

            if ($paymentResult['success']) {
                // Clear rate limiting on successful payment
                RateLimiter::clear($key);
                DB::commit();

                session()->put('transaction_id', $paymentResult['transaction_id']);
                session()->flash('success', 'Payment of $' . number_format($validated['amount'], 2) . ' processed successfully!');

                Log::info('Payment successful', [
                    'user_id' => auth()->id(),
                    'transaction_id' => $paymentResult['transaction_id'],
                    'amount' => $validated['amount']
                ]);

                return redirect()->route('payment.success')->with('transaction_data', [
                    'transaction_id' => $paymentResult['transaction_id'],
                    'amount' => $validated['amount'],
                    'payment_method' => $validated['payment_method']
                ]);
            } else {
                // Increment failed attempts
                RateLimiter::hit($key);
                RateLimiter::hit($ipKey);
                DB::rollBack();

                Log::warning('Payment failed', [
                    'user_id' => auth()->id(),
                    'error' => $paymentResult['message'],
                    'amount' => $validated['amount']
                ]);

                return redirect()->route('payment.failed')->withErrors([
                    'payment' => $paymentResult['message']
                ])->with('error_data', [
                    'amount' => $validated['amount'],
                    'payment_method' => $validated['payment_method']
                ]);
            }

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();

            Log::warning('Payment validation failed', [
                'user_id' => auth()->id(),
                'errors' => $e->errors()
            ]);

            return back()->withErrors($e->errors())->withInput();

        } catch (\Exception $e) {
            RateLimiter::hit($key);
            DB::rollBack();

            Log::error('Payment processing exception', [
                'user_id' => auth()->id(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->route('payment.failed')->withErrors([
                'payment' => 'An unexpected error occurred. Please try again or contact support.'
            ]);
        }
    }

    private function processPayment(array $data)
    {
        switch ($data['payment_method']) {
            case 'stripe':
                return $this->processStripePayment($data);
            case 'paypal':
                return $this->processPayPalPayment($data);
            case 'credit_card':
                return $this->processCreditCardPayment($data);
            default:
                return ['success' => false, 'message' => 'Invalid payment method'];
        }
    }

    private function processStripePayment(array $data)
    {
        try {
            Stripe::setApiKey(env('STRIPE_SECRET_KEY'));

            $paymentIntent = PaymentIntent::create([
                'amount' => $data['amount'] * 100, // Convert to cents
                'currency' => 'usd',
                'payment_method' => $data['payment_method_id'],
                'confirmation_method' => 'manual',
                'confirm' => true,
            ]);

            $this->saveTransaction($data, $paymentIntent->id, 'completed');

            return ['success' => true, 'transaction_id' => $paymentIntent->id];

        } catch (CardException $e) {
            Log::error('Stripe payment failed: ' . $e->getMessage());
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    private function processPayPalPayment(array $data)
    {
        // PayPal SDK integration
        try {
            // Mock PayPal processing - replace with actual PayPal SDK
            $transactionId = 'pp_' . uniqid();
            $this->saveTransaction($data, $transactionId, 'completed');

            return ['success' => true, 'transaction_id' => $transactionId];
        } catch (\Exception $e) {
            Log::error('PayPal payment failed: ' . $e->getMessage());
            return ['success' => false, 'message' => 'PayPal payment failed'];
        }
    }

    private function processCreditCardPayment(array $data)
    {
        // Basic credit card validation and processing
        if (!$this->validateCreditCard($data['card_number'])) {
            return ['success' => false, 'message' => 'Invalid card number'];
        }

        if (!$this->validateExpiryDate($data['expiry_date'])) {
            return ['success' => false, 'message' => 'Card expired'];
        }

        // Mock processing - replace with actual payment gateway
        $transactionId = 'cc_' . uniqid();
        $this->saveTransaction($data, $transactionId, 'completed');

        return ['success' => true, 'transaction_id' => $transactionId];
    }

    private function validateCreditCard($cardNumber)
    {
        $cardNumber = preg_replace('/\D/', '', $cardNumber);

        // Length validation
        if (strlen($cardNumber) < 13 || strlen($cardNumber) > 19) {
            return false;
        }

        // Luhn algorithm validation
        return $this->luhnCheck($cardNumber);
    }

    private function luhnCheck($cardNumber)
    {
        $sum = 0;
        $alternate = false;

        for ($i = strlen($cardNumber) - 1; $i >= 0; $i--) {
            $digit = (int)$cardNumber[$i];

            if ($alternate) {
                $digit *= 2;
                if ($digit > 9) {
                    $digit = ($digit % 10) + 1;
                }
            }

            $sum += $digit;
            $alternate = !$alternate;
        }

        return ($sum % 10) === 0;
    }

    private function validateExpiryDate($expiryDate)
    {
        $parts = explode('/', $expiryDate);
        if (count($parts) !== 2) return false;

        $month = (int)$parts[0];
        $year = (int)$parts[1] + 2000;

        return $month >= 1 && $month <= 12 && $year >= date('Y');
    }

    private function validateRequestSecurity(Request $request)
    {
        // Validate CSRF token
        if (!$request->hasValidSignature() && !hash_equals(session()->token(), $request->input('_token'))) {
            Log::warning('Invalid CSRF token in payment request', ['user_id' => auth()->id()]);
            return false;
        }

        // Check for suspicious user agents
        $userAgent = $request->userAgent();
        if (empty($userAgent) || preg_match('/bot|crawler|spider/i', $userAgent)) {
            return false;
        }

        return true;
    }

    private function detectFraud(array $data, Request $request)
    {
        $userId = auth()->id();

        // Check for duplicate transactions
        $recentTransaction = DB::table('transactions')
            ->where('user_id', $userId)
            ->where('amount', $data['amount'])
            ->where('created_at', '>', now()->subMinutes(5))
            ->exists();

        if ($recentTransaction) {
            return true;
        }

        // Check daily transaction limits
        $dailyTotal = DB::table('transactions')
            ->where('user_id', $userId)
            ->where('created_at', '>', now()->startOfDay())
            ->sum('amount');

        if ($dailyTotal + $data['amount'] > 50000) {
            return true;
        }

        // Check for velocity fraud (too many transactions in short time)
        $recentCount = DB::table('transactions')
            ->where('user_id', $userId)
            ->where('created_at', '>', now()->subHour())
            ->count();

        if ($recentCount >= 10) {
            return true;
        }

        return false;
    }

    private function validatePaymentSecurity(array $data)
    {
        // Validate amount against session data
        $sessionAmount = session('cart_total', 0);
        if (abs($data['amount'] - $sessionAmount) > 0.01) {
            Log::warning('Amount mismatch in payment', [
                'user_id' => auth()->id(),
                'session_amount' => $sessionAmount,
                'submitted_amount' => $data['amount']
            ]);
            return false;
        }

        // Additional credit card security checks
        if ($data['payment_method'] === 'credit_card') {
            // Check for test card numbers
            $testCards = ['4111111111111111', '4000000000000002', '5555555555554444'];
            $cardNumber = preg_replace('/\D/', '', $data['card_number']);

            if (in_array($cardNumber, $testCards) && app()->environment('production')) {
                return false;
            }
        }

        return true;
    }

    private function saveTransaction(array $data, string $transactionId, string $status)
    {
        // Hash sensitive data before storing
        $cardLast4 = isset($data['card_number']) ?
            substr(preg_replace('/\D/', '', $data['card_number']), -4) : null;

        DB::table('transactions')->insert([
            'user_id' => auth()->id(),
            'transaction_id' => $transactionId,
            'amount' => $data['amount'],
            'payment_method' => $data['payment_method'],
            'card_last_4' => $cardLast4,
            'status' => $status,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function success()
    {
        $transactionData = session('transaction_data');

        if (!$transactionData) {
            return redirect()->route('payment.checkout')->withErrors([
                'payment' => 'No transaction data found.'
            ]);
        }

        return Inertia::render('RtPay/Success', [
            'transaction' => $transactionData,
            'message' => session('success')
        ]);
    }

    public function failed()
    {
        $errorData = session('error_data');

        return Inertia::render('RtPay/Failed', [
            'error_data' => $errorData,
            'errors' => session('errors'),
            'retry_url' => route('payment.checkout')
        ]);
    }

    public function retry()
    {
        session()->forget(['transaction_data', 'error_data']);
        return redirect()->route('payment.checkout');
    }


}
