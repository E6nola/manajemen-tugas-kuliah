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
      description: 'Hitung uji-t dua sampel berpasangan dan siapkan grafik perbandingan per kelas.'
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

const PRIORITY_LABEL = {
  High: 'Prioritas Tinggi',
  Medium: 'Prioritas Sedang',
  Low: 'Prioritas Rendah'
};

const STATUS_LABEL = {
  'To Do': 'Belum Mulai',
  'In Progress': 'Dikerjakan',
  Done: 'Selesai'
};

const state = {
  tasks: loadTasks(),
  view: 'ledger',
  courseFilter: 'All',
  priorityFilter: 'All',
  selectedDate: null,
  urgentOnly: false,
  search: '',
  editingId: null,
  lastDeleted: null
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to initial seed data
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

function formatShortDate(iso) {
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function showToast(msg, allowUndo = false) {
  const el = document.getElementById('toast');
  const textEl = document.getElementById('toastText');
  const undoBtn = document.getElementById('toastUndoBtn');
  if (!el || !textEl) return;

  textEl.textContent = msg;
  if (undoBtn) undoBtn.classList.toggle('hidden', !allowUndo);
  el.classList.remove('hidden');

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.classList.add('hidden');
    if (undoBtn) undoBtn.classList.add('hidden');
  }, allowUndo ? 4500 : 2600);
}

function getDeadlineBadge(deadlineStr, status) {
  if (status === 'Done') {
    return { label: 'Selesai', tone: 'done', urgent: false, overdue: false };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${deadlineStr}T00:00:00`);
  if (Number.isNaN(due.getTime())) {
    return { label: deadlineStr, tone: 'normal', urgent: false, overdue: false };
  }
  const diffDays = Math.round((due - today) / 86400000);
  if (diffDays < 0) {
    return {
      label: `Terlambat ${Math.abs(diffDays)}h`,
      tone: 'overdue',
      urgent: true,
      overdue: true
    };
  }
  if (diffDays === 0) {
    return { label: 'Hari Ini', tone: 'urgent', urgent: true, overdue: false };
  }
  if (diffDays === 1) {
    return { label: 'Besok (H-1)', tone: 'urgent', urgent: true, overdue: false };
  }
  if (diffDays <= 3) {
    return { label: `H-${diffDays}`, tone: 'soon', urgent: true, overdue: false };
  }
  return { label: `H-${diffDays}`, tone: 'normal', urgent: false, overdue: false };
}

function getFilteredTasks() {
  const q = state.search.trim().toLowerCase();
  const list = state.tasks.filter((task) => {
    const matchCourse = state.courseFilter === 'All' || task.course === state.courseFilter;
    const matchPriority = state.priorityFilter === 'All' || task.priority === state.priorityFilter;
    const matchDate = !state.selectedDate || task.deadline === state.selectedDate;
    const matchUrgent = !state.urgentOnly || getDeadlineBadge(task.deadline, task.status).urgent;
    const matchSearch =
      !q || `${task.title} ${task.course} ${task.description}`.toLowerCase().includes(q);
    return matchCourse && matchPriority && matchDate && matchUrgent && matchSearch;
  });

  // Sort active tasks by nearest deadline first, completed tasks after
  return list.sort((a, b) => {
    const aDone = a.status === 'Done' ? 1 : 0;
    const bDone = b.status === 'Done' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return a.deadline.localeCompare(b.deadline);
  });
}

function hasActiveFilters() {
  return Boolean(
    state.courseFilter !== 'All' ||
    state.priorityFilter !== 'All' ||
    state.selectedDate ||
    state.urgentOnly ||
    state.search.trim()
  );
}

function syncCourseFilterOptions() {
  const select = document.getElementById('courseFilter');
  const datalist = document.getElementById('courseSuggestions');
  const courses = Array.from(new Set(state.tasks.map((t) => t.course))).sort();

  if (select) {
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

  if (datalist) {
    datalist.innerHTML = courses
      .map((c) => `<option value="${escapeHTML(c)}"></option>`)
      .join('');
  }
}

function renderBroadsheetMetrics() {
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.status === 'Done').length;
  const inProgress = state.tasks.filter((t) => t.status === 'In Progress').length;
  const todo = state.tasks.filter((t) => t.status === 'To Do').length;
  const active = total - done;
  const urgent = state.tasks.filter((t) => getDeadlineBadge(t.deadline, t.status).urgent).length;
  const courses = new Set(state.tasks.map((t) => t.course)).size;
  const pct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('kpiCompletionRate').textContent = `${pct}%`;
  document.getElementById('kpiUrgent').textContent = String(urgent);
  document.getElementById('kpiDoneCount').textContent = String(done);
  document.getElementById('kpiTotalNote').textContent = `dari ${total} total tugas`;
  document.getElementById('kpiCourseCount').textContent = String(courses);
  document.getElementById('kpiInProgressNote').textContent = `${inProgress} sedang dikerjakan`;

  const urgentDot = document.getElementById('urgentMetricDot');
  if (urgentDot) urgentDot.classList.toggle('hidden', urgent === 0);

  const verticalTag = document.getElementById('heroVerticalTag');
  if (verticalTag) {
    if (total === 0) verticalTag.textContent = 'KOSONG';
    else if (pct === 100) verticalTag.textContent = 'TUNTAS';
    else if (urgent > 0) verticalTag.textContent = `${urgent} MENDESAK`;
    else verticalTag.textContent = 'TERJADWAL';
  }

  const headline = document.getElementById('heroHeadline');
  if (headline) {
    if (total === 0) headline.textContent = 'Belum Ada Tugas';
    else if (pct === 100) headline.textContent = 'Semua Tuntas';
    else headline.textContent = 'Progres Tuntas';
  }

  const urgentBtn = document.getElementById('focusUrgentBtn');
  const urgentLabel = document.getElementById('focusUrgentLabel');
  if (urgentBtn && urgentLabel) {
    urgentBtn.setAttribute('aria-pressed', state.urgentOnly ? 'true' : 'false');
    urgentLabel.textContent = state.urgentOnly ? 'Tampilkan Semua' : 'Saring Mendesak';
  }

  // Swiss Proportional Task Status Tape
  const donePct = total ? Math.round((done / total) * 100) : 0;
  const progressPct = total ? Math.round((inProgress / total) * 100) : 0;
  const todoPct = total ? Math.max(0, 100 - donePct - progressPct) : 0;

  const segDone = document.getElementById('tapeSegDone');
  const segProgress = document.getElementById('tapeSegProgress');
  const segTodo = document.getElementById('tapeSegTodo');

  segDone.style.width = `${donePct}%`;
  segDone.innerHTML = donePct >= 18 ? `<span class="tape-word">SELESAI</span><span>${donePct}%</span>` : '';

  segProgress.style.width = `${progressPct}%`;
  segProgress.innerHTML = progressPct >= 18 ? `<span class="tape-word">DIKERJAKAN</span><span>${progressPct}%</span>` : '';

  segTodo.style.width = `${todoPct}%`;
  segTodo.innerHTML = todoPct >= 18 ? `<span class="tape-word">BELUM</span><span>${todoPct}%</span>` : '';

  document.getElementById('tapeSummaryText').textContent = `${total} tugas tercatat (${active} aktif)`;
  document.getElementById('legendDone').textContent = `${done} (${donePct}%)`;
  document.getElementById('legendProgress').textContent = `${inProgress} (${progressPct}%)`;
  document.getElementById('legendTodo').textContent = `${todo} (${todoPct}%)`;

  const tapeEl = document.getElementById('statusTape');
  if (tapeEl) {
    tapeEl.setAttribute(
      'aria-label',
      `Proporsi status tugas: ${done} selesai (${donePct}%), ${inProgress} dikerjakan (${progressPct}%), ${todo} belum mulai (${todoPct}%)`
    );
  }

  // Right Tri-Band Ink Black Summary Slab
  document.getElementById('summaryActiveCount').textContent = `${active} tugas`;
  document.getElementById('summaryUrgentCount').textContent =
    urgent > 0 ? `${urgent} mendesak` : 'Tidak ada';
  document.getElementById('summaryCompletionPct').textContent = `${pct}%`;

  const nextDeadlineEl = document.getElementById('summaryNextDeadline');
  const activeSorted = state.tasks
    .filter((t) => t.status !== 'Done')
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  if (activeSorted.length) {
    const next = activeSorted[0];
    const badge = getDeadlineBadge(next.deadline, next.status);
    nextDeadlineEl.textContent = `${badge.label} · ${next.course}`;
  } else {
    nextDeadlineEl.textContent = 'Semua tenggat selesai';
  }
}

function renderWeekStrip() {
  const strip = document.getElementById('weekStrip');
  const monthLabel = document.getElementById('calendarMonthLabel');
  const clearBtn = document.getElementById('clearDayFilterBtn');
  if (!strip) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthFmt = today.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  if (monthLabel) {
    monthLabel.textContent = monthFmt.charAt(0).toUpperCase() + monthFmt.slice(1);
  }
  if (clearBtn) clearBtn.classList.toggle('hidden', !state.selectedDate);

  const dowNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const activeTasks = state.tasks.filter((t) => t.status !== 'Done');
  const dueCountByDate = new Map();
  activeTasks.forEach((t) => {
    dueCountByDate.set(t.deadline, (dueCountByDate.get(t.deadline) || 0) + 1);
  });

  const todayIso = relativeIsoDate(0);
  let html = '';

  for (let offset = -1; offset <= 5; offset++) {
    const iso = relativeIsoDate(offset);
    const d = new Date(`${iso}T00:00:00`);
    const isToday = iso === todayIso;
    const isSelected = state.selectedDate === iso;
    const dueCount = dueCountByDate.get(iso) || 0;
    const hasDue = dueCount > 0;
    const hasOverdue = hasDue && offset < 0;

    const fullDateLabel = d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
    const ariaText = hasDue
      ? `${fullDateLabel}, ${dueCount} tenggat aktif`
      : `${fullDateLabel}, tidak ada tenggat`;

    html += `
      <button type="button"
        class="day-slot ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${hasDue ? 'has-due' : ''} ${hasOverdue ? 'has-overdue' : ''}"
        data-date-filter="${iso}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        aria-label="${escapeHTML(ariaText)}">
        <span class="day-slot__dow">${dowNames[d.getDay()]}</span>
        <span class="day-slot__disc">
          <span>${d.getDate()}</span>
          <span class="day-slot__dot" aria-hidden="true"></span>
        </span>
      </button>
    `;
  }
  strip.innerHTML = html;
}

function renderActiveFilterStrip(filteredCount) {
  const strip = document.getElementById('activeFilterStrip');
  const label = document.getElementById('activeFilterLabel');
  if (!strip || !label) return;

  if (!hasActiveFilters()) {
    strip.classList.add('hidden');
    return;
  }

  const parts = [];
  if (state.urgentOnly) parts.push('Tugas Mendesak');
  if (state.selectedDate) parts.push(`Tanggal ${formatShortDate(state.selectedDate)}`);
  if (state.courseFilter !== 'All') parts.push(state.courseFilter);
  if (state.priorityFilter !== 'All') parts.push(PRIORITY_LABEL[state.priorityFilter] || state.priorityFilter);
  if (state.search.trim()) parts.push(`Cari: "${state.search.trim()}"`);

  label.textContent = `Menampilkan ${filteredCount} tugas (${parts.join(' · ')})`;
  strip.classList.remove('hidden');
}

function renderLedger(tasks) {
  const listEl = document.getElementById('taskLedgerList');
  const emptyEl = document.getElementById('ledgerEmptyState');
  const emptyTitle = document.getElementById('emptyStateTitle');
  const emptyDesc = document.getElementById('emptyStateDesc');
  const emptyBtn = document.getElementById('emptyStateActionBtn');
  if (!listEl || !emptyEl) return;

  if (tasks.length === 0) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    if (state.tasks.length === 0) {
      emptyTitle.textContent = 'Belum ada tugas tercatat';
      emptyDesc.textContent = 'Tambahkan tugas kuliah pertama melalui panel kanan atau kembalikan data contoh.';
      emptyBtn.textContent = 'Muat Data Contoh';
      emptyBtn.dataset.emptyAction = 'seed';
    } else {
      emptyTitle.textContent = 'Tidak ada tugas yang cocok';
      emptyDesc.textContent = 'Ubah kata kunci pencarian, lepas filter tanggal, atau tampilkan semua tugas.';
      emptyBtn.textContent = 'Reset Filter';
      emptyBtn.dataset.emptyAction = 'clear-filters';
    }
    return;
  }

  emptyEl.classList.add('hidden');

  listEl.innerHTML = tasks
    .map((task, index) => {
      const num = String(index + 1).padStart(2, '0');
      const badge = getDeadlineBadge(task.deadline, task.status);
      const isDone = task.status === 'Done';
      const isUrgent = badge.urgent && !isDone;
      const isEditing = state.editingId === task.id;
      const dotClass =
        badge.tone === 'overdue'
          ? 'status-dot--danger'
          : badge.tone === 'done'
            ? 'status-dot--ink'
            : isUrgent
              ? 'status-dot--solar'
              : 'status-dot--stone';

      const rowClasses = [
        'ledger-row',
        isUrgent ? 'ledger-row--urgent' : '',
        isDone ? 'ledger-row--done' : '',
        isEditing ? 'ledger-row--editing' : ''
      ]
        .filter(Boolean)
        .join(' ');

      return `
        <li class="${rowClasses}">
          <span class="ledger-row__idx" aria-hidden="true">${num}</span>

          <button type="button"
            class="done-toggle"
            data-toggle-done-id="${escapeHTML(task.id)}"
            aria-pressed="${isDone ? 'true' : 'false'}"
            aria-label="${isDone ? `Tandai belum selesai: ${escapeHTML(task.title)}` : `Tandai selesai: ${escapeHTML(task.title)}`}">
            <span class="done-toggle__ring">
              ${
                isDone
                  ? '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 8.5L6.5 12L13 4.5"></path></svg>'
                  : ''
              }
            </span>
          </button>

          <div class="ledger-row__main">
            <div class="ledger-row__meta-top">
              <span class="status-dot ${dotClass}" aria-hidden="true"></span>
              <span class="course-tag">${escapeHTML(task.course)}</span>
              <span class="meta-sep" aria-hidden="true">/</span>
              <span class="priority-tag priority-tag--${escapeHTML(task.priority)}">${escapeHTML(PRIORITY_LABEL[task.priority] || task.priority)}</span>
            </div>
            <h3 class="ledger-row__title">${escapeHTML(task.title)}</h3>
            ${task.description ? `<p class="ledger-row__desc">${escapeHTML(task.description)}</p>` : ''}
          </div>

          <div class="ledger-row__aside">
            <div class="deadline-cluster">
              <span class="deadline-date">${escapeHTML(formatShortDate(task.deadline))}</span>
              <span class="sn-tag sn-tag--${badge.tone}">${escapeHTML(badge.label)}</span>
            </div>

            <div class="row-controls">
              <select class="status-select" data-status-id="${escapeHTML(task.id)}" aria-label="Ubah status ${escapeHTML(task.title)}">
                <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>Belum Mulai</option>
                <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>Dikerjakan</option>
                <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Selesai</option>
              </select>
              <button type="button" class="row-btn" data-edit-id="${escapeHTML(task.id)}">Edit</button>
              <button type="button" class="row-btn row-btn--danger" data-delete-id="${escapeHTML(task.id)}">Hapus</button>
            </div>
          </div>
        </li>
      `;
    })
    .join('');
}

function renderKanban(tasks) {
  const buckets = {
    'To Do': document.getElementById('colTodo'),
    'In Progress': document.getElementById('colInProgress'),
    Done: document.getElementById('colDone')
  };
  const counts = { 'To Do': 0, 'In Progress': 0, Done: 0 };

  Object.values(buckets).forEach((el) => {
    if (el) el.innerHTML = '';
  });

  tasks.forEach((task) => {
    const col = buckets[task.status] || buckets['To Do'];
    counts[task.status] = (counts[task.status] || 0) + 1;
    const badge = getDeadlineBadge(task.deadline, task.status);
    const isUrgent = badge.urgent && task.status !== 'Done';

    const card = document.createElement('article');
    card.className = `kanban-item${isUrgent ? ' kanban-item--urgent' : ''}`;
    card.innerHTML = `
      <div class="kanban-item__top">
        <span class="course-tag">${escapeHTML(task.course)}</span>
        <span class="sn-tag sn-tag--${badge.tone}">${escapeHTML(badge.label)}</span>
      </div>
      <h4 class="kanban-item__title">${escapeHTML(task.title)}</h4>
      <p class="kanban-item__desc">${escapeHTML(task.description || 'Tanpa catatan tambahan.')}</p>
      <div class="kanban-item__foot">
        <div class="deadline-cluster">
          <span class="priority-tag priority-tag--${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
          <span class="deadline-date">${escapeHTML(formatShortDate(task.deadline))}</span>
        </div>
        <div class="row-controls">
          <select class="status-select" data-status-id="${escapeHTML(task.id)}" aria-label="Ubah status ${escapeHTML(task.title)}">
            <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>Belum Mulai</option>
            <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>Dikerjakan</option>
            <option value="Done" ${task.status === 'Done' ? 'selected' : ''}>Selesai</option>
          </select>
          <button type="button" class="row-btn" data-edit-id="${escapeHTML(task.id)}">Edit</button>
          <button type="button" class="row-btn row-btn--danger" data-delete-id="${escapeHTML(task.id)}">Hapus</button>
        </div>
      </div>
    `;
    col.appendChild(card);
  });

  Object.entries(buckets).forEach(([status, el]) => {
    if (el && !el.children.length) {
      el.innerHTML = `<div class="kanban-empty">Tidak ada tugas berstatus ${escapeHTML(STATUS_LABEL[status] || status)}.</div>`;
    }
  });

  document.getElementById('countTodo').textContent = String(counts['To Do']);
  document.getElementById('countInProgress').textContent = String(counts['In Progress']);
  document.getElementById('countDone').textContent = String(counts.Done);
}

function renderCourseChart() {
  const container = document.getElementById('courseChartContainer');
  const fallbackBody = document.getElementById('courseTableFallbackBody');
  const map = new Map();

  state.tasks.forEach((task) => {
    const entry = map.get(task.course) || { active: 0, done: 0 };
    if (task.status === 'Done') entry.done += 1;
    else entry.active += 1;
    map.set(task.course, entry);
  });

  const entries = Array.from(map.entries()).sort(
    (a, b) => (b[1].active + b[1].done) - (a[1].active + a[1].done)
  );

  if (entries.length === 0) {
    container.innerHTML = '<p style="margin:0;color:#636560;font-size:0.9375rem;">Belum ada data mata kuliah untuk divisualisasikan.</p>';
    if (fallbackBody) {
      fallbackBody.innerHTML = '<tr><td colspan="4">Belum ada data mata kuliah.</td></tr>';
    }
    return;
  }

  const maxTotal = Math.max(1, ...entries.map(([, v]) => v.active + v.done));

  const rowsHtml = entries
    .map(([course, counts]) => {
      const activePct = ((counts.active / maxTotal) * 100).toFixed(2);
      const donePct = ((counts.done / maxTotal) * 100).toFixed(2);
      const activeX = Number(activePct);

      return `
        <div class="course-bar-row">
          <div class="course-bar-row__name">${escapeHTML(course)}</div>
          <svg class="course-bar-row__svg" viewBox="0 0 100 14" preserveAspectRatio="none" role="img" aria-label="${escapeHTML(course)}: ${counts.active} aktif, ${counts.done} selesai">
            <rect x="0" y="0" width="100" height="14" fill="#DFE1DD"/>
            ${counts.active > 0 ? `<rect x="0" y="0" width="${activePct}" height="14" fill="#F8D028"/>` : ''}
            ${counts.done > 0 ? `<rect x="${activeX}" y="0" width="${donePct}" height="14" fill="#0A0A0A"/>` : ''}
          </svg>
          <div class="course-bar-row__count tabular">${counts.active}A / ${counts.done}S</div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `<div class="course-bars-list">${rowsHtml}</div>`;

  if (fallbackBody) {
    fallbackBody.innerHTML = entries
      .map(
        ([course, counts]) => `
        <tr>
          <td>${escapeHTML(course)}</td>
          <td>${counts.active}</td>
          <td>${counts.done}</td>
          <td>${counts.active + counts.done}</td>
        </tr>
      `
      )
      .join('');
  }
}

function clearFormErrors() {
  const summary = document.getElementById('formErrorSummary');
  const list = document.getElementById('formErrorList');
  if (summary) summary.classList.add('hidden');
  if (list) list.innerHTML = '';
  ['taskTitle', 'taskCourse', 'taskDeadline'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.removeAttribute('aria-invalid');
  });
}

function showFormErrors(errors) {
  const summary = document.getElementById('formErrorSummary');
  const list = document.getElementById('formErrorList');
  if (!summary || !list) return;

  list.innerHTML = errors
    .map((err) => `<li><a href="#${err.id}">${escapeHTML(err.message)}</a></li>`)
    .join('');

  errors.forEach((err) => {
    const input = document.getElementById(err.id);
    if (input) input.setAttribute('aria-invalid', 'true');
  });

  summary.classList.remove('hidden');
  summary.focus();
}

function resetComposer() {
  state.editingId = null;
  document.getElementById('taskId').value = '';
  document.getElementById('taskTitle').value = '';
  document.getElementById('taskCourse').value = '';
  document.getElementById('taskDeadline').value = relativeIsoDate(3);
  document.getElementById('taskPriority').value = 'Medium';
  document.getElementById('taskStatus').value = 'To Do';
  document.getElementById('taskDesc').value = '';

  document.getElementById('composerHeading').textContent = 'Tambah Tugas';
  document.getElementById('composerSubmitLabel').textContent = 'Tambah Tugas';
  document.getElementById('cancelEditBtn').classList.add('hidden');
  clearFormErrors();
}

function startEditTask(task) {
  state.editingId = task.id;
  document.getElementById('taskId').value = task.id;
  document.getElementById('taskTitle').value = task.title;
  document.getElementById('taskCourse').value = task.course;
  document.getElementById('taskDeadline').value = task.deadline;
  document.getElementById('taskPriority').value = task.priority;
  document.getElementById('taskStatus').value = task.status;
  document.getElementById('taskDesc').value = task.description || '';

  document.getElementById('composerHeading').textContent = 'Edit Tugas';
  document.getElementById('composerSubmitLabel').textContent = 'Simpan Perubahan';
  document.getElementById('cancelEditBtn').classList.remove('hidden');
  clearFormErrors();
  renderAll();

  const section = document.getElementById('composerSection');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('taskTitle').focus();
}

function clearAllFilters() {
  state.courseFilter = 'All';
  state.priorityFilter = 'All';
  state.selectedDate = null;
  state.urgentOnly = false;
  state.search = '';

  document.getElementById('courseFilter').value = 'All';
  document.getElementById('priorityFilter').value = 'All';
  document.getElementById('taskSearch').value = '';
  renderAll();
}

function exportCSV() {
  const headers = ['ID', 'Judul', 'Mata Kuliah', 'Prioritas', 'Tenggat', 'Status', 'Catatan'];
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
  showToast('Berkas CSV daftar tugas berhasil diunduh.');
}

function renderAll() {
  syncCourseFilterOptions();
  renderBroadsheetMetrics();
  renderWeekStrip();
  const filtered = getFilteredTasks();
  renderActiveFilterStrip(filtered.length);
  renderLedger(filtered);
  renderKanban(filtered);
  renderCourseChart();
}

function initEvents() {
  document.querySelectorAll('.view-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-tab').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      state.view = btn.dataset.view;
      document.getElementById('ledgerView').classList.toggle('hidden', state.view !== 'ledger');
      document.getElementById('kanbanView').classList.toggle('hidden', state.view !== 'kanban');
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

  document.getElementById('clearAllFiltersBtn').addEventListener('click', clearAllFilters);

  document.getElementById('emptyStateActionBtn').addEventListener('click', (e) => {
    if (e.currentTarget.dataset.emptyAction === 'seed') {
      state.tasks = buildSeedTasks();
      saveTasks(state.tasks);
      clearAllFilters();
      showToast('Data contoh tugas berhasil dimuat.');
    } else {
      clearAllFilters();
    }
  });

  document.getElementById('cancelEditBtn').addEventListener('click', () => {
    resetComposer();
    renderAll();
  });

  document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors();

    const id = document.getElementById('taskId').value.trim();
    const title = document.getElementById('taskTitle').value.trim();
    const course = document.getElementById('taskCourse').value.trim();
    const deadline = document.getElementById('taskDeadline').value;
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const description = document.getElementById('taskDesc').value.trim();

    const errors = [];
    if (!title) errors.push({ id: 'taskTitle', message: 'Judul tugas wajib diisi.' });
    if (!course) errors.push({ id: 'taskCourse', message: 'Nama mata kuliah wajib diisi.' });
    if (!deadline) errors.push({ id: 'taskDeadline', message: 'Tanggal tenggat wajib dipilih.' });

    if (errors.length) {
      showFormErrors(errors);
      return;
    }

    const payload = {
      id: id || `tsk-${Date.now()}`,
      title,
      course,
      deadline,
      priority,
      status,
      description
    };

    if (id) {
      state.tasks = state.tasks.map((t) => (t.id === id ? payload : t));
      showToast('Perubahan tugas disimpan.');
    } else {
      state.tasks = [payload, ...state.tasks];
      showToast('Tugas baru ditambahkan ke daftar.');
    }

    saveTasks(state.tasks);
    resetComposer();
    renderAll();
  });

  document.addEventListener('change', (e) => {
    const statusSel = e.target.closest('[data-status-id]');
    if (statusSel) {
      const id = statusSel.dataset.statusId;
      state.tasks = state.tasks.map((t) => (t.id === id ? { ...t, status: statusSel.value } : t));
      saveTasks(state.tasks);
      renderAll();
      showToast(`Status diperbarui ke ${STATUS_LABEL[statusSel.value] || statusSel.value}.`);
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

    const toggleBtn = e.target.closest('[data-toggle-done-id]');
    if (toggleBtn) {
      const id = toggleBtn.dataset.toggleDoneId;
      let nextLabel = 'Selesai';
      state.tasks = state.tasks.map((t) => {
        if (t.id !== id) return t;
        const nextStatus = t.status === 'Done' ? 'To Do' : 'Done';
        nextLabel = STATUS_LABEL[nextStatus];
        return { ...t, status: nextStatus };
      });
      saveTasks(state.tasks);
      renderAll();
      showToast(`Tugas ditandai ${nextLabel.toLowerCase()}.`);
      return;
    }

    const editBtn = e.target.closest('[data-edit-id]');
    if (editBtn) {
      const task = state.tasks.find((t) => t.id === editBtn.dataset.editId);
      if (task) startEditTask(task);
      return;
    }

    const delBtn = e.target.closest('[data-delete-id]');
    if (delBtn) {
      const id = delBtn.dataset.deleteId;
      const target = state.tasks.find((t) => t.id === id);
      if (!target) return;
      state.lastDeleted = target;
      state.tasks = state.tasks.filter((t) => t.id !== id);
      if (state.editingId === id) resetComposer();
      saveTasks(state.tasks);
      renderAll();
      showToast(`"${target.title}" dihapus.`, true);
    }
  });

  document.getElementById('toastUndoBtn').addEventListener('click', () => {
    if (!state.lastDeleted) return;
    state.tasks = [state.lastDeleted, ...state.tasks];
    state.lastDeleted = null;
    saveTasks(state.tasks);
    renderAll();
    showToast('Tugas dikembalikan ke daftar.');
  });

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    state.tasks = buildSeedTasks();
    state.lastDeleted = null;
    saveTasks(state.tasks);
    resetComposer();
    clearAllFilters();
    showToast('Data tugas dikembalikan ke bawaan.');
  });

  document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.editingId) {
      resetComposer();
      renderAll();
    }
  });
}

resetComposer();
renderAll();
initEvents();
