<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmailVerificationController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/email/verification-notification', [EmailVerificationController::class, 'resend']);
Route::get('/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
    ->middleware('signed')
    ->name('verification.verify');
Route::post('/forgot-password', [PasswordResetController::class, 'forgotPassword']);
Route::post('/reset-password', [PasswordResetController::class, 'reset']);

Route::middleware(['auth:sanctum', 'abilities:access-api', 'approved'])->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/userList', [UserController::class, 'list']);
    Route::get('/userGetById/{id}', [UserController::class, 'getById'])->withoutMiddleware('throttle:api');
    Route::middleware('admin')->group(function () {
        Route::get('/userDeletedList', [UserController::class, 'deletedList']);
        Route::get('/userOtpAuditList', [UserController::class, 'otpAuditList']);
        Route::post('/userCreate', [UserController::class, 'create']);
        Route::post('/userSendOtp/{id}', [UserController::class, 'sendOtp']);
        Route::put('/userUpdate/{id}', [UserController::class, 'update'])->withoutMiddleware('throttle:api');
        Route::put('/userRestore/{id}', [UserController::class, 'restore']);
        Route::delete('/userDelete/{id}', [UserController::class, 'delete']);
        Route::delete('/userDeletePermanently/{id}', [UserController::class, 'deletePermanently']);
    });
});