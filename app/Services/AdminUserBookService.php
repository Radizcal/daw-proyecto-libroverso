<?php

namespace App\Services;

use App\Models\UserBook;
use Illuminate\Database\Eloquent\Collection;

class AdminUserBookService
{
    // Obtener todas las relaciones entre usuarios y libros.
    public function getAll(): Collection
    {
        return UserBook::with(['user', 'book'])
            ->orderBy('id')
            ->get();
    }

    // Actualizar el estado de una relación usuario-libro.
    public function updateStatus(int $id, string $status): UserBook
    {
        $userBook = UserBook::findOrFail($id);

        $userBook->update([
            'status' => $status,
        ]);

        return $userBook->load(['user', 'book']);
    }
}