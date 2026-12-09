<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BookRequest extends FormRequest
{
    public function rules(): array
    {
        $presence = $this->isMethod('PATCH') ? ['sometimes', 'required'] : ['required'];

        return [
            'judul' => [...$presence, 'string', 'max:200'],
            'penulis' => [...$presence, 'string', 'max:255'],
            'penerbit' => [...$presence, 'string', 'max:255'],
            'tahun_terbit' => [...$presence, 'integer', 'min:1', 'max:'.now()->year],
            'stok' => [...$presence, 'integer', 'min:0', 'max:2147483647'],
            'cover' => ['nullable', 'file', 'max:2048', 'mimes:jpg,jpeg,png', 'extensions:jpg,jpeg,png'],
        ];
    }

    public function messages(): array
    {
        return [
            'cover.max' => 'Ukuran sampul maksimal 2 MB.',
            'cover.mimes' => 'Format sampul harus JPG, JPEG, atau PNG.',
            'cover.extensions' => 'Format sampul harus JPG, JPEG, atau PNG.',
            'cover.uploaded' => 'Sampul gagal diunggah, periksa ukuran file.',
        ];
    }
}
