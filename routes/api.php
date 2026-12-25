
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\CollectionController;
use App\Http\Controllers\Api\AuthController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Media yang dapat dilihat semua pengguna
Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{medium}', [MediaController::class, 'show']);

// Protected routes
Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Creator Studio
    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::apiResource('media', MediaController::class);
    });

    // The collection always belongs to the authenticated user.
    Route::get('/collection', [CollectionController::class, 'index']);
    Route::post('/collection', [CollectionController::class, 'attach']);
    Route::delete('/collection/{mediaId}', [CollectionController::class, 'detach']);
});
