<?php

use App\Http\Controllers\Api\AdminUserBookController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookController;
use App\Http\Controllers\Api\CharacterController;
use App\Http\Controllers\Api\CosmeticItemController;
use App\Http\Controllers\Api\InventoryItemController;
use App\Http\Controllers\Api\ReadingSessionController;
use App\Http\Controllers\Api\UserBookController;
use Illuminate\Support\Facades\Route;

// Rutas de la API.
Route::prefix('v1')->group(function () {

    // Rutas de autenticación.
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

    // Rutas para usuarios autenticados.
    Route::middleware('auth:sanctum')->group(function () {

        Route::get('/user', [AuthController::class, 'user']);
        Route::get('/books', [BookController::class, 'index']);
        Route::get('/books/{id}', [BookController::class, 'show']);

        // Biblioteca personal.
        Route::get('/my-books', [UserBookController::class, 'index']);
        Route::get('/my-books/{id}', [UserBookController::class, 'show']);
        Route::post('/my-books', [UserBookController::class, 'store']);
        Route::put('/my-books/{id}', [UserBookController::class, 'update']);
        Route::patch('/my-books/{id}', [UserBookController::class, 'update']);
        Route::delete('/my-books/{id}', [UserBookController::class, 'destroy']);

        // Sesiones de lectura.
        Route::get('/reading-sessions', [ReadingSessionController::class, 'index']);
        Route::post('/reading-sessions', [ReadingSessionController::class, 'store']);

        // Personaje.
        Route::get('/character', [CharacterController::class, 'show']);

        // Objetos cosméticos.
        Route::get('/cosmetic-items', [CosmeticItemController::class, 'index']);

        // Inventario.
        Route::get('/inventory', [InventoryItemController::class, 'index']);
        Route::post('/inventory', [InventoryItemController::class, 'store']);
        Route::patch('/inventory/{id}', [InventoryItemController::class, 'update']);
    });

    // Rutas de administración (solo admin).
    Route::middleware(['auth:sanctum', 'admin'])->group(function () {

        // Gestión del catálogo de libros.
        Route::post('/books', [BookController::class, 'store']);
        Route::put('/books/{id}', [BookController::class, 'update']);
        Route::patch('/books/{id}', [BookController::class, 'update']);
        Route::delete('/books/{id}', [BookController::class, 'destroy']);

        // Gestión de las relaciones usuario-libro.
        Route::get('/admin/user-books', [AdminUserBookController::class, 'index']);
        Route::patch('/admin/user-books/{id}/status', [AdminUserBookController::class, 'updateStatus']);
    });
});
