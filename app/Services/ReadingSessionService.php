<?php

namespace App\Services;

use App\Models\Character;
use App\Models\ReadingSession;
use App\Models\UserBook;
use Illuminate\Support\Facades\DB;

class ReadingSessionService
{
    public function getAll(int $userId)
    {
        return ReadingSession::with('userBook.book')
            ->whereHas('userBook', function ($query) use ($userId) {
                $query->where('user_id', $userId);
            })->get();
    }

    public function create(int $userId, array $data): ReadingSession
    {
        return DB::transaction(function () use ($userId, $data) {
            $userBook = UserBook::where('user_id', $userId)
                ->with('book')
                ->findOrFail($data['user_book_id']);

            $pagesRead = ReadingSession::where('user_book_id', $userBook->id)
                ->sum('pages_read');

            if ($pagesRead + $data['pages_read'] > $userBook->book->total_pages) {
                abort(409, 'El número de páginas leídas supera el total del libro.');
            }

            $session = ReadingSession::create($data);

            $character = Character::where('user_id', $userId)
                ->lockForUpdate()
                ->firstOrFail();

            // Se obtiene 1 punto de experiencia y 1 moneda por página.
            $character->experience += $data['pages_read'];
            $character->coins += $data['pages_read'];

            // Cada nivel requiere 50 puntos más que el nivel anterior.
            while ($character->experience >= $character->level * 50) {
                $character->level++;
            }

            $character->save();

            return $session;
        });
    }
}
