# SiPustaka Web — Praktikum Modul 12

Muhamad Abil Fauzan · 707012500071 · D4 SIKC 49-01

Frontend React untuk REST API SiPustaka Modul 11. Katalog dan detail buku terbuka untuk pengunjung. Pengguna yang masuk dapat menambah, mengubah, dan menghapus buku, serta mencatat, mengembalikan, dan menghapus peminjaman miliknya.

## Menjalankan Laravel

Ekstrak arsip backend asli `sipustaka_api_707012500071(1).zip`. Gunakan PHP 8.4.1 atau lebih baru dan Composer. Pada konfigurasi baru, salin `.env.example` menjadi `.env`, sesuaikan database MySQL `db_sipustaka`, dan jalankan `php artisan key:generate`. Jika memilih SQLite, buat file `database/database.sqlite`, set `DB_CONNECTION=sqlite` dan hapus nilai `DB_DATABASE` MySQL agar Laravel memakai file default. Atur nilai berikut pada `.env` Laravel.

```dotenv
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
```

```bash
composer install
php artisan config:clear
php artisan migrate
php artisan serve --host=localhost --port=8000
```

Agar validasi Laravel dapat membaca fixture yang berukuran lebih dari 5 MiB, gunakan `upload_max_filesize=8M` dan `post_max_size=10M` di PHP CLI saat menguji. Laravel tetap membatasi sampul sampai 2 MB.

## Menjalankan React

Gunakan Node.js 22.12+ atau 24. Salin `.env.example` menjadi `.env` dan pastikan `VITE_API_URL=http://localhost:8000/api`. Jika port backend berbeda, sesuaikan kedua konfigurasi terkait URL.

```bash
npm ci
npm run dev
npm run build
```

Buka http://localhost:5173. Buat akun dari halaman **Daftar**. Untuk uji hak akses, buat peminjaman dengan akun pertama lalu buka URL detail tersebut menggunakan sesi akun kedua. Laravel akan mengembalikan 403. Untuk uji 409, hapus buku yang masih memiliki transaksi peminjaman.
