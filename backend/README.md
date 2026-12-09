# SiPustaka - Modul 11

NIM 707012500071

## Menjalankan proyek

1. Nyalakan MySQL di XAMPP dan buat database db_sipustaka via phpMyAdmin.
2. Dari folder proyek, salin .env.example menjadi .env agar konfigurasi MySQL tersedia. Jika sudah ada .env, periksa konfigurasi database dan pertahankan APP_KEY.
3. Jalankan Composer, migrasi, dan server dengan perintah di bawah. Jalankan key:generate hanya untuk .env baru.

    composer install
    php artisan key:generate
    php artisan migrate
    php artisan serve --port=8001

Untuk skenario 422 file terlalu besar, atur upload_max_filesize dan post_max_size di php.ini CLI di atas ukuran fixture. Paket memuat contoh PNG yang ukurannya sedikit di atas 5 MiB.

## Pengujian

Impor postman/sipustaka.postman_collection.json dan jalankan sesuai nomor. Koleksi menyimpan token dan ID respons secara otomatis. Untuk request multipart, pilih ulang file dari postman/fixtures jika Postman tidak menemukan file pada komputer ini.

Hasil verifikasi yang sudah dijalankan tersedia di hasil-uji.txt. Untuk pengumpulan, ambil tangkapan layar status dan respons di Postman serta struktur tabel di phpMyAdmin. Tutupi token pada tangkapan layar.

## Perilaku API

Akses baca /api/books, detail, dan file bersifat publik. Perubahan data memakai Bearer token. PATCH JSON memperbarui data teks. Penggantian file memakai POST multipart dengan kolom teks _method bernilai PATCH dan kolom file cover.

Daftar pinjaman dibatasi per akun. Buku yang masih terkait pinjaman menghasilkan 409 saat dihapus. Stok dikelola melalui CRUD buku.
