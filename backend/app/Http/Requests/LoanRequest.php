<?php

namespace App\Http\Requests;

use App\Models\Loan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class LoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $loan = $this->route('loan');

        return !$loan || $loan->user_id == $this->user()->id;
    }

    public function rules(): array
    {
        $presence = $this->isMethod('PATCH') ? ['sometimes', 'required'] : ['required'];

        return [
            'book_id' => [...$presence, 'integer', 'exists:books,id'],
            'tanggal_pinjam' => [...$presence, 'date_format:Y-m-d'],
            'tanggal_kembali' => ['nullable', 'date_format:Y-m-d'],
            'status' => ['sometimes', 'required', Rule::in(Loan::STATUS)],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $loan = $this->route('loan');
                $borrowed = $this->input('tanggal_pinjam', $loan?->tanggal_pinjam?->toDateString());
                $returned = $this->input('tanggal_kembali', $loan?->tanggal_kembali?->toDateString());

                if ($returned !== null && $returned < $borrowed) {
                    $validator->errors()->add('tanggal_kembali', 'Tanggal kembali harus sama dengan atau setelah tanggal pinjam.');
                }
            },
        ];
    }
}
