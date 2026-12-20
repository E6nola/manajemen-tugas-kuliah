<?php
session_start();
if (!isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit;
}

include 'koneksi.php';
$user_id = $_SESSION['user_id'];
$query = mysqli_query($conn, "SELECT * FROM tugas WHERE user_id='$user_id'");

$tasks = [];
while ($row = mysqli_fetch_assoc($query)) {
    $tasks[] = $row;
}

$totalTasks = count($tasks);
$doneTasks = 0;
foreach ($tasks as $t) {
    if ($t['status'] === 'Selesai') {
        $doneTasks++;
    }
}
$pendingTasks = $totalTasks - $doneTasks;
$completionPct = $totalTasks > 0 ? round(($doneTasks / $totalTasks) * 100) : 0;
$pendingPct = $totalTasks > 0 ? (100 - $completionPct) : 0;
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard Tugas: Manajemen Tugas Kuliah</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..700&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="header">
    <div class="header__inner">
      <a class="brand-mark" href="dashboard.php">
        P<span class="sr-only">O</span><span class="brand-mark__solar-o" aria-hidden="true"></span>RTAL TUGAS
      </a>
      <div class="header-meta">
        <span>NIM: <strong><?php echo htmlspecialchars($_SESSION['nim']); ?></strong></span>
        <a class="btn danger" href="logout.php">Keluar</a>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="dashboard-head" aria-label="Tajuk Dashboard">
      <div>
        <h1>Dashboard Tugas Kuliah</h1>
        <p class="dashboard-head__sub">Daftar tugas tersimpan untuk NIM <?php echo htmlspecialchars($_SESSION['nim']); ?>.</p>
      </div>
      <div class="dashboard-actions">
        <a class="btn primary" href="tambah_tugas.php">Tambah Tugas</a>
      </div>
    </section>

    <section class="php-metrics" aria-label="Ringkasan Progres">
      <div class="php-metric-hero">
        <strong><?php echo $completionPct; ?>%</strong>
        <span>Progres Selesai</span>
      </div>
      <div class="php-metric">
        <strong><?php echo $totalTasks; ?></strong>
        <span>Total Tugas</span>
      </div>
      <div class="php-metric">
        <strong><?php echo $pendingTasks; ?></strong>
        <span>Belum Selesai</span>
      </div>
      <div class="php-metric">
        <strong><?php echo $doneTasks; ?></strong>
        <span>Selesai</span>
      </div>
    </section>

    <div class="php-tape" role="img" aria-label="Proporsi tugas selesai <?php echo $completionPct; ?> persen dan belum selesai <?php echo $pendingPct; ?> persen">
      <div class="php-tape__done" style="width: <?php echo $completionPct; ?>%;"></div>
      <div class="php-tape__pending" style="width: <?php echo $pendingPct; ?>%;"></div>
    </div>

    <h2 class="section-title">Daftar Tugas</h2>

    <div class="table-scroll">
      <table class="table">
        <thead>
          <tr>
            <th scope="col">Judul Tugas</th>
            <th scope="col">Deadline</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php if ($totalTasks === 0): ?>
            <tr>
              <td colspan="4" class="empty-cell">Belum ada tugas tercatat. Gunakan tombol Tambah Tugas untuk membuat catatan pertama.</td>
            </tr>
          <?php else: ?>
            <?php foreach ($tasks as $row): ?>
              <tr>
                <td>
                  <button
                    type="button"
                    class="task-title"
                    onclick="openModal(
                      <?php echo htmlspecialchars(json_encode($row['judul']), ENT_QUOTES, 'UTF-8'); ?>,
                      <?php echo htmlspecialchars(json_encode($row['deskripsi']), ENT_QUOTES, 'UTF-8'); ?>,
                      <?php echo htmlspecialchars(json_encode($row['deadline']), ENT_QUOTES, 'UTF-8'); ?>,
                      <?php echo htmlspecialchars(json_encode($row['status']), ENT_QUOTES, 'UTF-8'); ?>,
                      <?php echo htmlspecialchars(json_encode($row['id']), ENT_QUOTES, 'UTF-8'); ?>
                    )">
                    <?php echo htmlspecialchars($row['judul']); ?>
                  </button>
                </td>
                <td class="tabular"><?php echo htmlspecialchars($row['deadline']); ?></td>
                <td>
                  <span class="badge <?php echo $row['status'] === 'Selesai' ? 'success' : 'warning'; ?>">
                    <?php echo htmlspecialchars($row['status']); ?>
                  </span>
                </td>
                <td>
                  <div class="action-links">
                    <a class="link edit" href="edit_tugas.php?id=<?php echo urlencode($row['id']); ?>">Edit</a>
                    <a class="link delete" href="hapus_tugas.php?id=<?php echo urlencode($row['id']); ?>" onclick="return confirm('Yakin ingin menghapus tugas ini?')">Hapus</a>
                  </div>
                </td>
              </tr>
            <?php endforeach; ?>
          <?php endif; ?>
        </tbody>
      </table>
    </div>
  </main>

  <footer class="app-footer">
    Muhammad Sultan Hafidz Herawan · S1 Sistem Informasi · Fakultas Teknologi Cerdas (FTC) · UDINUS
  </footer>

  <div id="taskModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-content">
      <button type="button" class="close" onclick="closeModal()" aria-label="Tutup detail tugas">&times;</button>
      <h2 id="modalTitle"></h2>
      <div class="modal-meta">
        <span id="modalDeadline"></span>
        <span class="modal-meta__status" id="modalStatus"></span>
      </div>
      <p class="modal-desc" id="modalDesc"></p>
      <div class="modal-actions">
        <a id="modalEdit" class="btn primary" href="#">Edit Tugas</a>
      </div>
    </div>
  </div>

  <script>
  function openModal(judul, desc, deadline, status, id) {
    document.getElementById('modalTitle').textContent = judul;
    document.getElementById('modalDesc').textContent = desc || 'Tidak ada catatan tambahan.';
    document.getElementById('modalDeadline').textContent = 'Tenggat: ' + deadline;
    document.getElementById('modalStatus').textContent = 'Status: ' + status;
    document.getElementById('modalEdit').href = 'edit_tugas.php?id=' + encodeURIComponent(id);
    document.getElementById('taskModal').classList.add('show');
  }

  function closeModal() {
    document.getElementById('taskModal').classList.remove('show');
  }

  window.addEventListener('click', function (e) {
    var modal = document.getElementById('taskModal');
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });
  </script>
</body>
</html>
