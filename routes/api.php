<?php

Route::post('/rtpay/initiate', [RTPayController::class, 'initiatePayment']);
Route::get('/rtpay/verify/{paymentId}', [RTPayController::class, 'verifyPayment']);
Route::post('/rtpay/webhook', [RTPayController::class, 'webhook']);
