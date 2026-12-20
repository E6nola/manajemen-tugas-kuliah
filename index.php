<?php
session_start();
include 'koneksi.php';

// PROSES LOGIN
if (isset($_POST['login'])) {
    $nim = $_POST['nim'];
    $password = $_POST['password'];

    $query = mysqli_query($conn, "SELECT * FROM users WHERE nim='$nim' AND password='$password'");
    $data = mysqli_fetch_assoc($query);

    if ($data) {
        $_SESSION['user_id'] = $data['id'];
        $_SESSION['nim'] = $data['nim'];
        header("Location: dashboard.php");
        exit;
    } else {
        $error = "Login gagal. Periksa kembali NIM dan password Anda.";
    }
}

// PROSES REGISTER
if (isset($_POST['register'])) {
    $nim = $_POST['nim'];
    $password = $_POST['password'];

    $cek = mysqli_query($conn, "SELECT * FROM users WHERE nim='$nim'");

    if (mysqli_num_rows($cek) > 0) {
        $error = "NIM sudah terdaftar.";
    } else {
        mysqli_query($conn, "INSERT INTO users (nim, password) VALUES ('$nim', '$password')");
        $success = "Registrasi berhasil, silakan masuk dengan NIM Anda.";
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Masuk &amp; Registrasi: Manajemen Tugas Kuliah</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..700&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="auth-split">
    <section class="auth-manifesto" aria-label="Identitas Portal Tugas">
      <div class="auth-manifesto__copy">
        <a class="brand-mark" href="index.php">
          P<span class="sr-only">O</span><span class="brand-mark__solar-o" style="background:#FFFFFF;" aria-hidden="true"></span>RTAL TUGAS
        </a>
        <h1>Manajemen Tugas Kuliah</h1>
        <p>Catat tenggat mata kuliah, perbarui status pengerjaan, dan pantau progres semester berbasis akun NIM.</p>
      </div>
      <div class="auth-manifesto__rings" aria-hidden="true">
        <span class="auth-manifesto__ring"></span>
        <span class="auth-manifesto__ring"></span>
      </div>
      <p class="auth-manifesto__foot">Muhammad Sultan Hafidz Herawan · S1 Sistem Informasi · FTC · UDINUS</p>
    </section>

    <section class="auth-workspace" aria-label="Autentikasi Mahasiswa">
      <?php if (!empty($error)): ?>
        <div class="alert alert--error" role="alert"><?php echo htmlspecialchars($error); ?></div>
      <?php endif; ?>
      <?php if (!empty($success)): ?>
        <div class="alert alert--success" role="status"><?php echo htmlspecialchars($success); ?></div>
      <?php endif; ?>

      <div class="auth-forms-grid">
        <div class="auth-panel">
          <h2>Masuk</h2>
          <form method="post">
            <div class="field">
              <label for="loginNim">NIM Mahasiswa</label>
              <input type="text" id="loginNim" name="nim" placeholder="Contoh: A12.2024.07163" required>
            </div>
            <div class="field">
              <label for="loginPass">Kata Sandi</label>
              <input type="password" id="loginPass" name="password" placeholder="Masukkan kata sandi" required>
            </div>
            <button class="btn primary full" type="submit" name="login">Masuk ke Dashboard</button>
          </form>
        </div>

        <div class="auth-panel">
          <h2>Registrasi</h2>
          <form method="post">
            <div class="field">
              <label for="regNim">NIM Baru</label>
              <input type="text" id="regNim" name="nim" placeholder="Masukkan NIM aktif" required>
            </div>
            <div class="field">
              <label for="regPass">Kata Sandi Baru</label>
              <input type="password" id="regPass" name="password" placeholder="Buat kata sandi" required>
            </div>
            <button class="btn secondary full" type="submit" name="register">Buat Akun NIM</button>
          </form>
        </div>
      </div>
    </section>
  </main>
</body>
</html>
