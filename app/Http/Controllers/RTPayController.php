<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\RTPayClient;

class RTPayController extends Controller
{
    protected $rtpay;

    public function __construct(RTPayClient $rtpay)
    {
        $this->rtpay = $rtpay;
    }

    // API route called by your React frontend
    public function initiatePayment(Request $req)
    {
        // validate request
        $data = $req->validate([
            'amount' => 'required|numeric',
            'currency' => 'required|string',
            // other fields
        ]);

        $result = $this->rtpay->createPayment($data);

        return response()->json($result);
    }

    // (Optional) verify or capture endpoint
    public function verifyPayment($paymentId)
    {
        $result = $this->rtpay->verifyPayment($paymentId);
        return response()->json($result);
    }

    // Webhook callback
    public function webhook(Request $req)
    {
        $payload = $req->all();
        // verify signature if needed
        // update your order status based on payload
        return response('OK', 200);
    }
}
