<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class RTPayClient
{
    protected $baseUrl;
    protected $apiKey;
    protected $apiSecret;

    public function __construct()
    {
        $this->baseUrl = config('rtpay.base_url');
        $this->apiKey   = config('rtpay.api_key');
        $this->apiSecret = config('rtpay.api_secret');
    }

    public function createPayment($data)
    {
        // Example: call “/payments” endpoint
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $this->apiKey,  // depends on their scheme
            'Accept' => 'application/json',
        ])->post("{$this->baseUrl}/payments", $data);

        return $response->json();
    }

    public function verifyPayment($paymentId)
    {
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $this->apiKey,
            'Accept' => 'application/json',
        ])->get("{$this->baseUrl}/payments/{$paymentId}");

        return $response->json();
    }

    // Add more methods (refund, webhooks, etc)
}
