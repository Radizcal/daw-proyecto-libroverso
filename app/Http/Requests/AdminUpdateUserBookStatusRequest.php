<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AdminUpdateUserBookStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => 'required|string|in:reading,paused,completed',
        ];
    }

    public function messages(): array
    {
        return [
            'status.required' => 'El estado de lectura es obligatorio.',
            'status.string' => 'El estado de lectura debe ser un texto.',
            'status.in' => 'El estado debe ser leyendo, pausado o completado.',
        ];
    }
}