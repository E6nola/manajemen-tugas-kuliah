<?php
session_start();
include 'koneksi.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit;
}

if (isset($_POST['simpan'])) {
    $user_id = $_SESSION['user_id'];
    $judul = $_POST['judul'];
    $deskripsi = $_POST['deskripsi'];
    $deadline = $_POST['deadline'];
    $status = $_POST['status'];

    mysqli_query($conn, "INSERT INTO tugas (user_id, judul, deskripsi, deadline, status)
    VALUES ('$user_id', '$judul', '$deskripsi', '$deadline', '$status')");

    header("Location: dashboard.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tambah Tugas: Manajemen Tugas Kuliah</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="header">
    <div class="header__inner">
      <a href="dashboard.php" class="back-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true">
          <path d="M15 5l-7 7 7 7"></path>
        </svg>
        Kembali ke Dashboard
      </a>
    </div>
  </header>

  <main class="page-center">
    <section class="form-sheet" aria-label="Form Tambah Tugas">
      <h1>Tambah Tugas</h1>
      <p class="form-sheet__sub">Masukkan rincian tugas kuliah baru untuk disimpan ke database.</p>

      <form action="" method="post">
        <div class="field">
          <label for="judul">Judul Tugas</label>
          <input type="text" id="judul" name="judul" required>
        </div>

        <div class="field">
          <label for="deskripsi">Deskripsi</label>
          <textarea id="deskripsi" name="deskripsi"></textarea>
        </div>

        <div class="field">
          <label for="deadline">Deadline</label>
          <input type="date" id="deadline" name="deadline">
        </div>

        <div class="field">
          <label for="status">Status</label>
          <select id="status" name="status">
            <option value="Belum">Belum</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>

        <button type="submit" name="simpan" class="btn primary full">Simpan Tugas</button>
      </form>
    </section>
  </main>

  <footer class="app-footer">
    Muhammad Sultan Hafidz Herawan · S1 Sistem Informasi · Fakultas Teknologi Cerdas (FTC) · UDINUS
  </footer>
</body>
</html>
