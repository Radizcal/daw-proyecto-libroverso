<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminUpdateUserBookStatusRequest;
use App\Services\AdminUserBookService;
use Illuminate\Http\JsonResponse;

class AdminUserBookController extends Controller
{
    protected AdminUserBookService $adminUserBookService;

    public function __construct(AdminUserBookService $adminUserBookService)
    {
        $this->adminUserBookService = $adminUserBookService;
    }

    // Obtener todas las relaciones entre usuarios y libros.
    public function index(): JsonResponse
    {
        $userBooks = $this->adminUserBookService->getAll();

        return response()->json($userBooks, 200);
    }

    // Actualizar el estado de una relación usuario-libro.
    public function updateStatus(
        AdminUpdateUserBookStatusRequest $request,
        int $id
    ): JsonResponse {
        $userBook = $this->adminUserBookService->updateStatus(
            $id,
            $request->validated()['status']
        );

        return response()->json($userBook, 200);
    }
}