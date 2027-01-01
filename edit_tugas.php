<?php
session_start();
include 'koneksi.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit;
}

$id = $_GET['id'];
$user_id = $_SESSION['user_id'];

$query = mysqli_query($conn, "SELECT * FROM tugas WHERE id='$id' AND user_id='$user_id'");
$data = mysqli_fetch_assoc($query);

if (isset($_POST['update'])) {
    $judul = $_POST['judul'];
    $deskripsi = $_POST['deskripsi'];
    $deadline = $_POST['deadline'];
    $status = $_POST['status'];

    mysqli_query($conn, "UPDATE tugas SET
      judul='$judul',
      deskripsi='$deskripsi',
      deadline='$deadline',
      status='$status'
      WHERE id='$id' AND user_id='$user_id'
    ");

    header("Location: dashboard.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Edit Tugas: Manajemen Tugas Kuliah</title>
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
    <section class="form-sheet" aria-label="Form Edit Tugas">
      <h1>Edit Tugas</h1>
      <p class="form-sheet__sub">Perbarui judul, catatan, tenggat, atau status pengerjaan tugas kuliah.</p>

      <form method="post">
        <div class="field">
          <label for="judul">Judul Tugas</label>
          <input type="text" id="judul" name="judul" value="<?= htmlspecialchars($data['judul']) ?>" required>
        </div>

        <div class="field">
          <label for="deskripsi">Deskripsi</label>
          <textarea id="deskripsi" name="deskripsi"><?= htmlspecialchars($data['deskripsi']) ?></textarea>
        </div>

        <div class="field">
          <label for="deadline">Deadline</label>
          <input type="date" id="deadline" name="deadline" value="<?= htmlspecialchars($data['deadline']) ?>">
        </div>

        <div class="field">
          <label for="status">Status</label>
          <select id="status" name="status">
            <option value="Belum" <?= $data['status'] == 'Belum' ? 'selected' : '' ?>>Belum</option>
            <option value="Selesai" <?= $data['status'] == 'Selesai' ? 'selected' : '' ?>>Selesai</option>
          </select>
        </div>

        <button type="submit" name="update" class="btn primary full">Simpan Perubahan</button>
      </form>
    </section>
  </main>

  <footer class="app-footer">
    Muhammad Sultan Hafidz Herawan · S1 Sistem Informasi · Fakultas Teknologi Cerdas (FTC) · UDINUS
  </footer>
</body>
</html>
