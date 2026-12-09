<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookRequest;
use App\Models\Book;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class BookController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Book::latest('id')->get());
    }

    public function show(Book $book): JsonResponse
    {
        return response()->json($book);
    }

    public function store(BookRequest $request): JsonResponse
    {
        $data = $request->safe()->only(Book::FIELDS);
        $file = $request->file('cover');
        $path = $file ? $this->storeCover($file) : null;

        try {
            $book = new Book($data);
            $book->cover = $path;
            $book->save();
        } catch (Throwable $exception) {
            $this->deleteCover($path);
            throw $exception;
        }

        return response()->json($book, 201);
    }

    public function update(BookRequest $request, Book $book): JsonResponse
    {
        $data = $request->safe()->only(Book::FIELDS);
        $file = $request->file('cover');
        $path = $file ? $this->storeCover($file) : null;

        try {
            [$book, $previousPath] = DB::transaction(function () use ($book, $data, $path) {
                $current = Book::query()->lockForUpdate()->findOrFail($book->id);
                $previousPath = null;
                $current->fill($data);
                if ($path) {
                    $previousPath = $current->cover;
                    $current->cover = $path;
                }
                $current->save();

                return [$current, $previousPath];
            });
        } catch (Throwable $exception) {
            $this->deleteCover($path);
            throw $exception;
        }

        $this->deleteCover($previousPath);

        return response()->json($book);
    }

    public function destroy(Book $book): JsonResponse
    {
        try {
            $path = DB::transaction(function () use ($book) {
                $current = Book::query()->lockForUpdate()->findOrFail($book->id);
                abort_if($current->loans()->exists(), 409, 'Buku masih tercatat dalam peminjaman.');
                $current->delete();

                return $current->cover;
            });
        } catch (QueryException $exception) {
            if (($exception->errorInfo[1] ?? null) !== 1451) {
                throw $exception;
            }

            return response()->json(['message' => 'Buku masih tercatat dalam peminjaman.'], 409);
        }

        $this->deleteCover($path);

        return response()->json(['message' => 'Buku berhasil dihapus']);
    }

    public function cover(Book $book): StreamedResponse
    {
        $disk = Storage::disk('local');
        abort_unless($book->cover && $disk->exists($book->cover), 404, 'Sampul tidak ditemukan');

        return $disk->response($book->cover, null, ['X-Content-Type-Options' => 'nosniff'], 'inline');
    }

    private function storeCover(UploadedFile $file): string
    {
        $path = $file->store('covers', 'local');
        abort_if($path === false, 500, 'Sampul gagal disimpan');

        return $path;
    }

    private function deleteCover(?string $path): void
    {
        if ($path) {
            Storage::disk('local')->delete($path);
        }
    }
}

