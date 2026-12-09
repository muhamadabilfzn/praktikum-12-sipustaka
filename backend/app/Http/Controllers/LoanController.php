<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoanRequest;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->loans()->latest('id')->get());
    }

    public function show(Request $request, Loan $loan): JsonResponse
    {
        $this->authorizeOwner($request, $loan);

        return response()->json($loan);
    }

    public function store(LoanRequest $request): JsonResponse
    {
        return response()->json($request->user()->loans()->create($request->validated()), 201);
    }

    public function update(LoanRequest $request, Loan $loan): JsonResponse
    {
        $loan->update($request->validated());

        return response()->json($loan);
    }

    public function destroy(Request $request, Loan $loan): JsonResponse
    {
        $this->authorizeOwner($request, $loan);
        $loan->delete();

        return response()->json(['message' => 'Peminjaman berhasil dihapus']);
    }

    private function authorizeOwner(Request $request, Loan $loan): void
    {
        abort_unless($loan->user_id == $request->user()->id, 403, 'Peminjaman ini milik pengguna lain.');
    }
}
