# Manajemen Tugas Kuliah (Academic Task & Deadline Tracker)

Aplikasi pelacakan tugas dan tenggat perkuliahan mahasiswa dengan **Static Live Demo** interaktif untuk GitHub Pages serta implementasi lengkap **PHP Native + MySQL** untuk dijalankan secara lokal.

## Live Demo

- **GitHub Pages**: https://e6nola.github.io/manajemen-tugas-kuliah/

### Fitur Static Live Demo (`index.html`, `demo.css`, `demo.js`)

- **Lembar Daftar Tugas & Tampilan Papan**: Pergantian cepat antara daftar tugas berbaris tipis (`Daftar`) dan papan 3 kolom (`Papan`: Belum Mulai, Dikerjakan, Selesai).
- **Komposer Tugas & Ringkasan Progres**: Panel samping untuk menambah dan menyunting tugas langsung dengan validasi input, ringkasan jumlah tugas aktif/mendesak, dan persentase tuntas semester.
- **Kalender Tenggat 7 Hari**: Filter tanggal berbentuk cakram lingkaran dengan penanda titik tenggat untuk menyaring tugas harian.
- **Proporsi Status & Beban Mata Kuliah**: Pita komposisi status semester, grafik SVG beban per mata kuliah lengkap dengan tabel data alternatif, filter mata kuliah/prioritas/pencarian, urungkan hapus (undo), Reset Data, dan ekspor **CSV** berbasis `localStorage`.

## Arsitektur Backend PHP & MySQL

Seluruh modul backend PHP dan stylesheet (`style.css`) diselaraskan secara visual dengan tetap mempertahankan alur autentikasi sesi serta operasi CRUD MySQL:

- `index.php` & `login.php`: Halaman masuk, registrasi, dan autentikasi sesi mahasiswa berbasis NIM.
- `dashboard.php`: Ringkasan progres dan daftar tugas dari tabel `tugas` di MySQL beserta dialog detail tugas.
- `tambah_tugas.php`, `edit_tugas.php`, `hapus_tugas.php`: Operasi tambah, sunting, dan hapus catatan tugas di database MySQL.
- `koneksi.php` & `logout.php`: Konfigurasi koneksi database dan penutupan sesi.
- `style.css`: Stylesheet bersama untuk seluruh tampilan PHP.

### Panduan Menjalankan Versi PHP Secara Lokal

1. Pindahkan folder proyek ke direktori `htdocs` (XAMPP atau Laragon).
2. Buat database MySQL `uas_pwd` beserta tabel `users` dan `tugas`, lalu sesuaikan kredensial di `koneksi.php`.
3. Akses melalui browser di `http://localhost/manajemen-tugas-kuliah/index.php`.

## Identitas Penyusun

Muhammad Sultan Hafidz Herawan · S1 Sistem Informasi · Fakultas Teknologi Cerdas (FTC) · UDINUS
