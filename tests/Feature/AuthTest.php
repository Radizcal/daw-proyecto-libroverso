<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withHeaders([
            'Origin' => 'http://127.0.0.1:5173',
            'Referer' => 'http://127.0.0.1:5173',
        ]);
    }

    // Comprobar el acceso mediante nombre de usuario.
    public function test_user_can_login_with_username(): void
    {
        $user = User::factory()->create([
            'name' => 'testuser',
            'email' => 'testuser@example.com',
            'password' => 'password123',
        ]);

        $response = $this->postJson('/api/v1/login', [
            'login' => 'testuser',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonMissingPath('user.password');
    }

    // Comprobar el acceso mediante el antiguo campo "name".
    public function test_user_can_login_with_legacy_name_field(): void
    {
        $user = User::factory()->create([
            'name' => 'testuser',
            'email' => 'testuser@example.com',
            'password' => 'password123',
        ]);

        $response = $this->postJson('/api/v1/login', [
            'name' => 'testuser',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonMissingPath('user.password');
    }

    // Comprobar el acceso mediante correo electrónico.
    public function test_user_can_login_with_email(): void
    {
        $user = User::factory()->create([
            'name' => 'testuser',
            'email' => 'testuser@example.com',
            'password' => 'password123',
        ]);

        $response = $this->postJson('/api/v1/login', [
            'login' => 'testuser@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonMissingPath('user.password');
    }

    // Comprobar que se rechazan las credenciales incorrectas.
    public function test_user_cannot_login_with_invalid_credentials(): void
    {
        User::factory()->create([
            'name' => 'testuser',
            'email' => 'testuser@example.com',
            'password' => 'password123',
        ]);

        $response = $this->postJson('/api/v1/login', [
            'login' => 'testuser',
            'password' => 'incorrecta',
        ]);

        $response->assertStatus(401)
            ->assertHeader('Content-Type', 'application/problem+json');
    }

    // Comprobar el cierre de sesión.
    public function test_user_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->postJson('/api/v1/logout');

        $response->assertNoContent();
    }
}
