<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SettingController;

use App\Http\Controllers\OrderController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public routes
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{product}', [ProductController::class, 'show']);
Route::get('/shipping-rates', [OrderController::class, 'getShippingRates']);
Route::get('/settings', [SettingController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Employee management routes
    Route::apiResource('employees', EmployeeController::class);

    // Product management routes (create, update, delete require auth)
    Route::get('/products/stats', [ProductController::class, 'stats']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{product}', [ProductController::class, 'update']);
    Route::delete('/products/{product}', [ProductController::class, 'destroy']);

    // Cart routes
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::put('/cart/{item}', [CartController::class, 'update']);
    Route::delete('/cart/{item}', [CartController::class, 'destroy']);
    Route::delete('/cart', [CartController::class, 'clear']);

    // Order routes
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::put('/orders/{order}/verify', [OrderController::class, 'verify']);
    Route::put('/orders/{order}/status', [OrderController::class, 'updateStatus']);
    Route::post('/orders/{order}/upload-proof', [OrderController::class, 'uploadProof']);
    Route::put('/orders/{order}/reject', [OrderController::class, 'reject']);
    Route::post('/orders/{order}/confirm-delivery', [OrderController::class, 'confirmDelivery']);
    Route::put('/orders/{order}/verify-delivery', [OrderController::class, 'verifyDelivery']);
    Route::put('/orders/{order}/details', [OrderController::class, 'updateDetails']);
    Route::put('/orders/{order}/cancel', [OrderController::class, 'cancelOrder']);
    Route::post('/orders/{order}/refund', [OrderController::class, 'processRefund']);

    // Report routes
    Route::get('/reports/sales-summary', [ReportController::class, 'salesSummary']);
    Route::get('/reports/profit-loss', [ReportController::class, 'profitLoss']);
    Route::get('/reports/transactions', [ReportController::class, 'transactions']);
    Route::get('/reports/cashier', [ReportController::class, 'cashierReport']);
    Route::get('/reports/cashiers', [ReportController::class, 'getCashiers']);

    // Settings routes
    Route::post('/settings', [SettingController::class, 'update']);
});
