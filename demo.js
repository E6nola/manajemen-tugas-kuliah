function relativeIsoDate(offsetDays) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildSeedTasks() {
  return [
    {
      id: 'tsk-101',
      title: 'Normalisasi ERD & Skema Inventaris MySQL',
      course: 'Basis Data Lanjut',
      priority: 'High',
      deadline: relativeIsoDate(1),
      status: 'In Progress',
      description: 'Finalisasi tabel barang, relasi kategori, dan ekspor file SQL dump untuk modul praktik.'
    },
    {
      id: 'tsk-102',
      title: 'Laporan Analisis Kebutuhan Sistem Informasi',
      course: 'Rekayasa Perangkat Lunak',
      priority: 'High',
      deadline: relativeIsoDate(2),
      status: 'To Do',
      description: 'Susun DFD level 1, use-case diagram, dan ringkasan wawancara pengguna kampus.'
    },
    {
      id: 'tsk-103',
      title: 'Implementasi CRUD PHP Native & Validasi Input',
      course: 'Pemrograman Web',
      priority: 'Medium',
      deadline: relativeIsoDate(5),
      status: 'Done',
      description: 'Tambahkan prepared statements pada endpoint tambah dan edit data mahasiswa.'
    },
    {
      id: 'tsk-104',
      title: 'Resume Paper Arsitektur ERP Modul Pengadaan',
      course: 'PSDP / ERP',
      priority: 'Medium',
      deadline: relativeIsoDate(-1),
      status: 'To Do',
      description: 'Ringkas alur purchase requisition hingga goods receipt dalam dokumen 3 halaman.'
    },
    {
      id: 'tsk-105',
      title: 'Visualisasi Statistik Nilai & Uji Hipotesis',
      course: 'Statistika Terapan',
      priority: 'Low',
      deadline: relativeIsoDate(4),
      status: 'In Progress',
      description: 'Hitung uji-t dua sampel berpasangan dan siapkan grafik batang per kelas.'
    },
    {
      id: 'tsk-106',
      title: 'Audit Aksesibilitas Halaman Portal Kampus',
      course: 'Pemrograman Web',
      priority: 'Low',
      deadline: relativeIsoDate(3),
      status: 'Done',
      description: 'Periksa kontras warna, label form, dan navigasi keyboard pada halaman utama.'
    }
  ];
}

const STORAGE_KEY = 'manajemen_tugas_kuliah_demo_v1';

const state = {
  tasks: loadTasks(),
  view: 'kanban',
  courseFilter: 'All',
  priorityFilter: 'All',
  selectedDate: null,
  urgentOnly: false,
  search: ''
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to seed data
  }
  const seed = buildSeedTasks();
  saveTasks(seed);
  return seed;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota restrictions
  }
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

function getDeadlineBadge(deadlineStr, status) {
  if (status === 'Done') {
    return { label: 'Selesai', tone: 'done', urgent: false };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${deadlineStr}T00:00:00`);
  if (Number.isNaN(due.getTime())) {
    return { label: deadlineStr, tone: 'normal', urgent: false };
  }
  const diffDays = Math.round((due - today) / 86400000);
  if (diffDays < 0) {
    return { label: `Terlambat ${Math.abs(diffDays)}h`, tone: 'overdue', urgent: true };
  }
  if (diffDays === 0) {
    return { label: 'Hari Ini', tone: 'urgent', urgent: true };
  }
  if (diffDays === 1) {
    return { label: 'Besok (H-1)', tone: 'urgent', urgent: true };
  }
  if (diffDays <= 3) {
    return { label: `H-${diffDays}`, tone: 'soon', urgent: true };
  }
  return { label: `H-${diffDays}`, tone: 'normal', urgent: false };
}

function getFilteredTasks() {
  const q = state.search.trim().toLowerCase();
  return state.tasks.filter((task) => {
    const matchCourse = state.courseFilter === 'All' || task.course === state.courseFilter;
    const matchPriority = state.priorityFilter === 'All' || task.priority === state.priorityFilter;
    const matchDate = !state.selectedDate || task.deadline === state.selectedDate;
    const matchUrgent = !state.urgentOnly || getDeadlineBadge(task.deadline, task.status).urgent;
    const matchSearch =
      !q || `${task.title} ${task.course} ${task.description}`.toLowerCase().includes(q);
    return matchCourse && matchPriority && matchDate && matchUrgent && matchSearch;
  });
}

function syncCourseFilterOptions() {
  const select = document.getElementById('courseFilter');
  const courses = Array.from(new Set(state.tasks.map((t) => t.course))).sort();
  const current = state.courseFilter;
  select.innerHTML =
    '<option value="All">Semua Mata Kuliah</option>' +
    courses.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('');
  if (courses.includes(current)) {
    select.value = current;
  } else {
    state.courseFilter = 'All';
    select.value = 'All';
  }
}

function renderKPIs() {
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.status === 'Done').length;
  const inProgress = state.tasks.filter((t) => t.status === 'In Progress').length;
  const urgent = state.tasks.filter((t) => getDeadlineBadge(t.deadline, t.status).urgent).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('kpiTotal').textContent = String(total);
  document.getElementById('kpiActiveCount').textContent = `${total - done} aktif`;
  document.getElementById('kpiCompletionRate').textContent = `${pct}%`;
  document.getElementById('kpiProgressBar').style.width = `${pct}%`;
  document.getElementById('kpiInProgress').textContent = String(inProgress);
  document.getElementById('kpiUrgent').textContent = String(urgent);

  const ring = document.getElementById('kpiRingCircle');
  if (ring) {
    const circ = 2 * Math.PI * 50;
    ring.style.strokeDasharray = circ.toFixed(2);
    ring.style.strokeDashoffset = (circ * (1 - pct / 100)).toFixed(2);
  }

  const headline = document.getElementById('heroHeadline');
  if (headline) {
    if (pct === 100 && total > 0) headline.textContent = 'Semua tugas minggu ini tuntas';
    else if (urgent > 0) headline.textContent = `${urgent} tugas mendekati tenggat`;
    else headline.textContent = 'Progres kuliah berjalan stabil';
  }

  const urgentBtn = document.getElementById('focusUrgentBtn');
  if (urgentBtn) {
    urgentBtn.textContent = state.urgentOnly ? 'Tampilkan Semua Tugas' : 'Lihat Tugas Mendesak';
  }
}

function renderWeekStrip() {
  const strip = document.getElementById('weekStrip');
  const monthLabel = document.getElementById('calendarMonthLabel');
  const clearBtn = document.getElementById('clearDayFilterBtn');
  const callout = document.getElementById('upcomingCallout');
  if (!strip) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthFmt = today.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  if (monthLabel) monthLabel.textContent = monthFmt;
  if (clearBtn) clearBtn.classList.toggle('hidden', !state.selectedDate);

  const dowNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const dueSet = new Set(state.tasks.filter((t) => t.status !== 'Done').map((t) => t.deadline));
  const todayIso = relativeIsoDate(0);

  let html = '';
  for (let offset = -1; offset <= 5; offset++) {
    const iso = relativeIsoDate(offset);
    const d = new Date(`${iso}T00:00:00`);
    const isToday = iso === todayIso;
    const isSelected = state.selectedDate === iso;
    const hasDue = dueSet.has(iso);
    html += `
      <button type="button"
        class="day-pill ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${hasDue ? 'has-due' : ''}"
        data-date-filter="${iso}"
        aria-pressed="${isSelected ? 'true' : 'false'}">
        <span class="day-pill__dow">${dowNames[d.getDay()]}</span>
        <span class="day-pill__num">${d.getDate()}</span>
        <span class="day-pill__dot" aria-hidden="true"></span>
      </button>
    `;
  }
  strip.innerHTML = html;

  if (callout) {
    const activeSorted = state.tasks
      .filter((t) => t.status !== 'Done')
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
    if (activeSorted.length) {
      const next = activeSorted[0];
      const badge = getDeadlineBadge(next.deadline, next.status);
      callout.innerHTML = `
        <div>
          <strong>Tenggat Terdekat: ${escapeHTML(next.title)}</strong>
          <span>${escapeHTML(next.course)} · ${escapeHTML(next.deadline)}</span>
        </div>
        <span class="urgency-pill urgency-pill--${badge.tone}">${escapeHTML(badge.label)}</span>
      `;
    } else {
      callout.innerHTML = `
        <div>
          <strong>Tidak ada tenggat aktif</strong>
          <span>Semua daftar tugas sudah selesai dikerjakan.</span>
        </div>
      `;
    }
  }
}

function renderKanban(tasks) {
  const buckets = {
    'To Do': document.getElementById('colTodo'),
    'In Progress': document.getElementById('colInProgress'),
    Done: document.getElementById('colDone')
  };

  const counts = { 'To Do': 0, 'In Progress': 0, Done: 0 };
  Object.values(buckets).forEach((el) => {
    el.innerHTML = '';
  });

  tasks.forEach((task) => {
    const col = buckets[task.status] || buckets['To Do'];
    counts[task.status] = (counts[task.status] || 0) + 1;
    const badge = getDeadlineBadge(task.deadline, task.status);
    const isWarm = badge.urgent && task.status !== 'Done';

    const card = document.createElement('article');
    card.className = `task-card${isWarm ? ' task-card--warm' : ''}`;
    card.innerHTML = `
      <div class="task-card__top">
        <span class="course-chip">${escapeHTML(task.course)}</span>
        <span class="priority-pill priority-pill--${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
      </div>
      <h3 class="task-card__title">${escapeHTML(task.title)}</h3>
      <p class="task-card__desc">${escapeHTML(task.description || 'Tanpa catatan tambahan.')}</p>
      <div class="task-card__meta">
        <span class="mono">${escapeHTML(task.deadline)}</span>
        <span class="urgency-pill urgency-pill--${badge.tone}">${escapeHTML(badge.label)}</span>
      </div>
      <div class="task-card__actions">
        <select class="status-select" data-status-id="${task.id}" aria-label="Ubah status ${escapeHTML(task.title)}">
          <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>To Do</option>
          <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Done</option>
        </select>
        <div class="mini-actions">
          <button type="button" class="mini-btn" data-edit-id="${task.id}">Edit</button>
          <button type="button" class="mini-btn mini-btn--danger" data-delete-id="${task.id}">Hapus</button>
        </div>
      </div>
    `;
    col.appendChild(card);
  });

  Object.entries(buckets).forEach(([status, el]) => {
    if (!el.children.length) {
      el.innerHTML = `<div class="col-empty">Tidak ada tugas di kolom ${escapeHTML(status)}.</div>`;
    }
  });

  document.getElementById('countTodo').textContent = String(counts['To Do']);
  document.getElementById('countInProgress').textContent = String(counts['In Progress']);
  document.getElementById('countDone').textContent = String(counts.Done);
}

function renderTable(tasks) {
  const tbody = document.getElementById('taskTableBody');
  if (tasks.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#5a6d75;padding:1.5rem;">Tidak ada tugas yang cocok dengan filter.</td></tr>';
    return;
  }
  tbody.innerHTML = tasks
    .map((task) => {
      const badge = getDeadlineBadge(task.deadline, task.status);
      return `
        <tr>
          <td>
            <strong>${escapeHTML(task.title)}</strong>
            <div style="font-size:0.78rem;color:#5a6d75;">${escapeHTML(task.description || '')}</div>
          </td>
          <td><span class="course-chip">${escapeHTML(task.course)}</span></td>
          <td><span class="priority-pill priority-pill--${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span></td>
          <td>
            <div class="mono" style="font-size:0.8rem;">${escapeHTML(task.deadline)}</div>
            <span class="urgency-pill urgency-pill--${badge.tone}">${escapeHTML(badge.label)}</span>
          </td>
          <td>
            <select class="status-select" data-status-id="${task.id}" aria-label="Ubah status ${escapeHTML(task.title)}">
              <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>To Do</option>
              <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Done</option>
            </select>
          </td>
          <td>
            <div class="mini-actions">
              <button type="button" class="mini-btn" data-edit-id="${task.id}">Edit</button>
              <button type="button" class="mini-btn mini-btn--danger" data-delete-id="${task.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderCourseChart() {
  const container = document.getElementById('courseChartContainer');
  const map = new Map();
  state.tasks.forEach((task) => {
    const entry = map.get(task.course) || { active: 0, done: 0 };
    if (task.status === 'Done') entry.done += 1;
    else entry.active += 1;
    map.set(task.course, entry);
  });

  const entries = Array.from(map.entries());
  if (entries.length === 0) {
    container.innerHTML = '<p style="color:#5a6d75;font-size:0.85rem;">Belum ada data mata kuliah untuk digrafikkan.</p>';
    return;
  }

  const maxTotal = Math.max(1, ...entries.map(([, v]) => v.active + v.done));
  const rowH = 36;
  const width = 560;
  const height = entries.length * rowH + 14;
  const labelW = 190;
  const barAreaW = width - labelW - 48;

  const bars = entries
    .map(([course, counts], i) => {
      const y = i * rowH + 6;
      const total = counts.active + counts.done;
      const activeW = Math.round((counts.active / maxTotal) * barAreaW);
      const doneW = Math.round((counts.done / maxTotal) * barAreaW);
      const shortCourse = course.length > 23 ? course.slice(0, 21) + '…' : course;

      return `
        <g transform="translate(0, ${y})">
          <text x="0" y="16" fill="#152730" font-size="12" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">${escapeHTML(shortCourse)}</text>
          <rect x="${labelW}" y="5" width="${barAreaW}" height="14" rx="7" fill="#eceee9"/>
          ${activeW > 0 ? `<rect x="${labelW}" y="5" width="${activeW}" height="14" rx="7" fill="#164251"/>` : ''}
          ${doneW > 0 ? `<rect x="${labelW + activeW}" y="5" width="${doneW}" height="14" rx="7" fill="#f5a64b"/>` : ''}
          <text x="${labelW + barAreaW + 12}" y="16" fill="#5a6d75" font-size="11.5" font-weight="600" font-family="IBM Plex Mono, monospace">${total}</text>
        </g>
      `;
    })
    .join('');

  container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafik beban tugas per mata kuliah">${bars}</svg>`;
}

function renderAll() {
  syncCourseFilterOptions();
  renderKPIs();
  renderWeekStrip();
  const filtered = getFilteredTasks();
  renderKanban(filtered);
  renderTable(filtered);
  renderCourseChart();
}

function openTaskModal(task = null) {
  const modal = document.getElementById('taskModal');
  document.getElementById('taskModalTitle').textContent = task ? 'Edit Tugas Kuliah' : 'Tambah Tugas Baru';
  document.getElementById('taskId').value = task ? task.id : '';
  document.getElementById('taskTitle').value = task ? task.title : '';
  document.getElementById('taskCourse').value = task ? task.course : '';
  document.getElementById('taskDeadline').value = task ? task.deadline : relativeIsoDate(3);
  document.getElementById('taskPriority').value = task ? task.priority : 'Medium';
  document.getElementById('taskStatus').value = task ? task.status : 'To Do';
  document.getElementById('taskDesc').value = task ? task.description : '';
  modal.classList.remove('hidden');
}

function closeTaskModal() {
  document.getElementById('taskModal').classList.add('hidden');
}

function exportCSV() {
  const headers = ['ID', 'Judul', 'Mata Kuliah', 'Prioritas', 'Deadline', 'Status', 'Deskripsi'];
  const rows = state.tasks.map((t) =>
    [t.id, t.title, t.course, t.priority, t.deadline, t.status, t.description]
      .map((val) => `"${String(val || '').replace(/"/g, '""')}"`)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'manajemen-tugas-kuliah.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('File CSV daftar tugas berhasil diunduh.');
}

function initEvents() {
  document.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.toggle-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.view = btn.dataset.view;
      document.getElementById('kanbanView').classList.toggle('hidden', state.view !== 'kanban');
      document.getElementById('tableView').classList.toggle('hidden', state.view !== 'table');
    });
  });

  document.getElementById('courseFilter').addEventListener('change', (e) => {
    state.courseFilter = e.target.value;
    renderAll();
  });

  document.getElementById('priorityFilter').addEventListener('change', (e) => {
    state.priorityFilter = e.target.value;
    renderAll();
  });

  document.getElementById('taskSearch').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderAll();
  });

  document.getElementById('focusUrgentBtn').addEventListener('click', () => {
    state.urgentOnly = !state.urgentOnly;
    renderAll();
  });

  document.getElementById('clearDayFilterBtn').addEventListener('click', () => {
    state.selectedDate = null;
    renderAll();
  });

  document.getElementById('openTaskModalBtn').addEventListener('click', () => openTaskModal());
  document.getElementById('closeTaskModalBtn').addEventListener('click', closeTaskModal);
  document.getElementById('cancelTaskBtn').addEventListener('click', closeTaskModal);
  document.getElementById('taskModal').addEventListener('click', (e) => {
    if (e.target.id === 'taskModal') closeTaskModal();
  });

  document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('taskId').value.trim();
    const payload = {
      id: id || `tsk-${Date.now()}`,
      title: document.getElementById('taskTitle').value.trim(),
      course: document.getElementById('taskCourse').value.trim(),
      deadline: document.getElementById('taskDeadline').value,
      priority: document.getElementById('taskPriority').value,
      status: document.getElementById('taskStatus').value,
      description: document.getElementById('taskDesc').value.trim()
    };

    if (!payload.title || !payload.course || !payload.deadline) return;

    if (id) {
      state.tasks = state.tasks.map((t) => (t.id === id ? payload : t));
      showToast('Perubahan tugas disimpan.');
    } else {
      state.tasks = [payload, ...state.tasks];
      showToast('Tugas baru ditambahkan.');
    }
    saveTasks(state.tasks);
    closeTaskModal();
    renderAll();
  });

  document.addEventListener('change', (e) => {
    const statusSel = e.target.closest('[data-status-id]');
    if (statusSel) {
      const id = statusSel.dataset.statusId;
      state.tasks = state.tasks.map((t) => (t.id === id ? { ...t, status: statusSel.value } : t));
      saveTasks(state.tasks);
      renderAll();
      showToast(`Status diperbarui ke "${statusSel.value}".`);
    }
  });

  document.addEventListener('click', (e) => {
    const dayBtn = e.target.closest('[data-date-filter]');
    if (dayBtn) {
      const iso = dayBtn.dataset.dateFilter;
      state.selectedDate = state.selectedDate === iso ? null : iso;
      renderAll();
      return;
    }

    const editBtn = e.target.closest('[data-edit-id]');
    if (editBtn) {
      const task = state.tasks.find((t) => t.id === editBtn.dataset.editId);
      if (task) openTaskModal(task);
      return;
    }

    const delBtn = e.target.closest('[data-delete-id]');
    if (delBtn) {
      const id = delBtn.dataset.deleteId;
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveTasks(state.tasks);
      renderAll();
      showToast('Tugas dihapus dari daftar.');
    }
  });

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    state.tasks = buildSeedTasks();
    state.selectedDate = null;
    state.urgentOnly = false;
    saveTasks(state.tasks);
    renderAll();
    showToast('Data berhasil dikembalikan ke bawaan.');
  });

  document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTaskModal();
  });
}

renderAll();
initEvents();
