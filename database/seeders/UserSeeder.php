<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            // Cuenta de administrador.
            $this->updateDemoUser(
                'admin@cifpaviles.es',
                'admin@tudominio.com',
                'admin',
                'ContraseñaDemo123!',
                'admin'
            );

            // Cuenta de usuario estándar.
            $this->updateDemoUser(
                'user1@cifpaviles.es',
                'user@tudominio.com',
                'user1',
                'ContraseñaDemo123!',
                'user'
            );

            // Resto de usuarios de prueba.
            $this->updateOtherDemoUsers();
        });
    }

    /**
     * Actualizar una cuenta de prueba conservando su identificador.
     */
    private function updateDemoUser(
        string $oldEmail,
        string $newEmail,
        string $name,
        string $password,
        string $role
    ): void {
        $oldUser = DB::table('users')
            ->where('email', $oldEmail)
            ->first();

        $newUser = DB::table('users')
            ->where('email', $newEmail)
            ->first();

        // Comprobar que los correos no pertenecen a cuentas distintas.
        if (
            $oldUser &&
            $newUser &&
            $oldUser->id !== $newUser->id
        ) {
            throw new RuntimeException(
                "El correo {$newEmail} ya pertenece a otro usuario."
            );
        }

        $user = $oldUser ?? $newUser;

        // Si solo existe el correo nuevo, comprobar que es
        // realmente la cuenta de prueba que queremos actualizar.
        if (
            ! $oldUser &&
            $newUser &&
            ($newUser->name !== $name || $newUser->role !== $role)
        ) {
            throw new RuntimeException(
                "La cuenta {$newEmail} no coincide con la cuenta de prueba esperada."
            );
        }

        // Si existe el correo antiguo, comprobar su identidad.
        if (
            $oldUser &&
            ($oldUser->name !== $name || $oldUser->role !== $role)
        ) {
            throw new RuntimeException(
                "La cuenta {$oldEmail} no coincide con la cuenta de prueba esperada."
            );
        }

        // Evitar conflictos con nombres de usuario existentes.
        $nameQuery = DB::table('users')
            ->where('name', $name);

        if ($user) {
            $nameQuery->where('id', '!=', $user->id);
        }

        if ($nameQuery->exists()) {
            throw new RuntimeException(
                "El nombre de usuario {$name} ya pertenece a otra cuenta."
            );
        }

        $data = [
            'email' => $newEmail,
            'name' => $name,
            'password' => Hash::make($password),
            'role' => $role,
            'updated_at' => now(),
        ];

        if ($user) {
            DB::table('users')
                ->where('id', $user->id)
                ->update($data);

            return;
        }

        // Crear la cuenta si todavía no existe.
        DB::table('users')->insert(
            array_merge($data, [
                'created_at' => now(),
            ])
        );
    }

    /**
     * Mantener el resto de usuarios de prueba.
     */
    private function updateOtherDemoUsers(): void
    {
        for ($i = 2; $i <= 9; $i++) {
            $email = "user{$i}@cifpaviles.es";
            $name = "user{$i}";

            $existingUser = DB::table('users')
                ->where('email', $email)
                ->first();

            // Si el correo ya existe, comprobar que corresponde
            // al usuario de prueba esperado.
            if (
                $existingUser &&
                (
                    $existingUser->name !== $name ||
                    $existingUser->role !== 'user'
                )
            ) {
                throw new RuntimeException(
                    "La cuenta {$email} no coincide con el usuario de prueba esperado."
                );
            }

            // Comprobar que el nombre no pertenece a otra cuenta.
            $nameQuery = DB::table('users')
                ->where('name', $name);

            if ($existingUser) {
                $nameQuery->where('id', '!=', $existingUser->id);
            }

            if ($nameQuery->exists()) {
                throw new RuntimeException(
                    "El nombre de usuario {$name} ya pertenece a otra cuenta."
                );
            }

            $data = [
                'name' => $name,
                'password' => Hash::make('User1234!'),
                'role' => 'user',
                'updated_at' => now(),
            ];

            if ($existingUser) {
                DB::table('users')
                    ->where('id', $existingUser->id)
                    ->update($data);
            } else {
                DB::table('users')->insert(
                    array_merge($data, [
                        'email' => $email,
                        'created_at' => now(),
                    ])
                );
            }
        }
    }
}
