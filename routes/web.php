<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RtPayController;
use App\Http\Controllers\DashboardController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', [DashboardController::class, 'index'])->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/rtpay/checkout', [RtPayController::class, 'checkout'])->name('rtpay.checkout');
    Route::post('/rtpay/process', [RtPayController::class, 'process'])->name('rtpay.process');
    Route::get('/payment/success', [RtPayController::class, 'success'])->name('payment.success');
    Route::get('/payment/failed', [RtPayController::class, 'failed'])->name('payment.failed');
    Route::get('/payment/retry', [RtPayController::class, 'retry'])->name('payment.retry');

    Route::get('/spin-wheel', [App\Http\Controllers\SpinWheelController::class, 'index'])->name('spin.wheel');
    Route::post('/spin-wheel/spin', [App\Http\Controllers\SpinWheelController::class, 'spin'])->name('spin.wheel.spin');
    
    Route::get('/recharge', [App\Http\Controllers\RechargeController::class, 'index'])->name('recharge.index');
    Route::post('/recharge/process', [App\Http\Controllers\RechargeController::class, 'process'])->name('recharge.process');
    
    Route::get('/withdrawal', [App\Http\Controllers\WithdrawalController::class, 'index'])->name('withdrawal.index');
    Route::post('/withdrawal/request', [App\Http\Controllers\WithdrawalController::class, 'request'])->name('withdrawal.request');
    Route::post('/withdrawal/add-method', [App\Http\Controllers\WithdrawalController::class, 'addMethod'])->name('withdrawal.add-method');
    
    Route::get('/tasks', [App\Http\Controllers\TasksController::class, 'index'])->name('tasks.index');
    Route::post('/tasks/{task}/complete', [App\Http\Controllers\TasksController::class, 'complete'])->name('tasks.complete');
    
    // Admin routes
    Route::get('/admin/settings', [App\Http\Controllers\AdminController::class, 'settings'])->name('admin.settings');
    Route::post('/admin/settings', [App\Http\Controllers\AdminController::class, 'updateSettings'])->name('admin.settings.update');
    Route::post('/admin/toggle-admin', [App\Http\Controllers\AdminController::class, 'toggleAdmin'])->name('admin.toggle-admin');
});

require __DIR__.'/auth.php';
