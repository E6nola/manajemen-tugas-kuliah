# Manajemen Tugas Kuliah (Academic Task & Deadline Tracker)

Aplikasi pelacakan tugas dan tenggat perkuliahan mahasiswa yang menyediakan **Static Live Demo** interaktif untuk GitHub Pages serta mempertahankan implementasi lengkap **PHP Native + MySQL** sebagai referensi backend.

## Live Demo

- **GitHub Pages**: https://e6nola.github.io/manajemen-tugas-kuliah/

### Fitur Static Live Demo (`index.html`, `demo.css`, `demo.js`)

- **Kanban Board & List/Table View**: Pergantian cepat antara papan 3 kolom (`To Do`, `In Progress`, `Done`) dan tampilan tabel terstruktur.
- **CRUD Tugas (`localStorage`)**: Tambah, edit, ubah status langsung, hapus tugas, serta tombol **Reset Demo Data**.
- **Filter & Pencarian**: Filter mata kuliah, prioritas (`High`, `Medium`, `Low`), dan pencarian kata kunci.
- **Deadline Urgency & Analytics**: Pill hitung mundur tenggat (`Terlambat`, `Hari Ini!`, `H-1`, dst.), ringkasan KPI progres penyelesaian, grafik SVG beban tugas per mata kuliah, dan ekspor **CSV**.

## Arsitektur Backend PHP & MySQL

Seluruh berkas backend PHP dan stylesheet aslinya tetap dipertahankan tanpa perubahan:

- `index.php` & `login.php` — Halaman masuk dan autentikasi sesi mahasiswa berbasis NIM.
- `dashboard.php` — Halaman daftar tugas yang terhubung ke tabel `tugas` di MySQL beserta modal deskripsi.
- `tambah_tugas.php`, `edit_tugas.php`, `hapus_tugas.php` — Operasi CRUD database MySQL.
- `koneksi.php` & `logout.php` — Konfigurasi koneksi database dan penutupan sesi.
- `style.css` — Stylesheet asli untuk versi PHP.

### Panduan Menjalankan Versi PHP Secara Lokal

1. Pindahkan folder proyek ke direktori `htdocs` (XAMPP/Laragon).
2. Buat database MySQL serta tabel `users` & `tugas`, lalu sesuaikan kredensial di `koneksi.php`.
3. Akses melalui browser di `http://localhost/manajemen-tugas-kuliah/index.php`.
