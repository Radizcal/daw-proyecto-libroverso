<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // Iniciar sesión mediante nombre de usuario o correo electrónico.
    // Se aceptan tanto el campo nuevo "login" como el antiguo "name".
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'login' => 'required_without:name|string',
            'name' => 'required_without:login|string',
            'password' => 'required|string',
        ]);

        $identifier = $credentials['login'] ?? $credentials['name'];

        $field = str_contains($identifier, '@')
            ? 'email'
            : 'name';

        if (! Auth::attempt([
            $field => $identifier,
            'password' => $credentials['password'],
        ])) {
            abort(401, 'El correo electrónico o nombre de usuario, o la contraseña, no son correctos.');
        }

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Sesión iniciada correctamente.',
            'user' => Auth::user(),
        ], 200);
    }

    // Obtener los datos del usuario autenticado.
    public function user(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user(),
        ], 200);
    }

    // Cerrar sesión.
    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}