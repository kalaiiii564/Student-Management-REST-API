const state = {
  students: [],
  stats: null,
  pagination: { page: 1, limit: 8, total: 0, totalPages: 1 },
  filters: {
    search: '',
    department: '',
    status: '',
    semester: '',
    sortBy: 'id',
    order: 'DESC'
  },
  activeStudent: null,
  deleteTarget: null,
  dbConnected: false
};

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #4f46e5, #6366f1)',
  'linear-gradient(135deg, #059669, #10b981)',
  'linear-gradient(135deg, #0284c7, #38bdf8)',
  'linear-gradient(135deg, #d97706, #f59e0b)',
  'linear-gradient(135deg, #7c3aed, #a855f7)',
  'linear-gradient(135deg, #e11d48, #fb7185)'
];

const dom = {
  dbHealthBtn: document.getElementById('dbHealthBtn'),
  dbHealthLabel: document.getElementById('dbHealthLabel'),
  dbAlertBanner: document.getElementById('dbAlertBanner'),
  dbAlertMessage: document.getElementById('dbAlertMessage'),
  retryDbBtn: document.getElementById('retryDbBtn'),

  statTotalStudents: document.getElementById('statTotalStudents'),
  statDepartmentsCount: document.getElementById('statDepartmentsCount'),
  statActiveStudents: document.getElementById('statActiveStudents'),
  statActiveShare: document.getElementById('statActiveShare'),
  statAverageGpa: document.getElementById('statAverageGpa'),
  statGraduatedStudents: document.getElementById('statGraduatedStudents'),
  statOtherStatuses: document.getElementById('statOtherStatuses'),

  departmentBreakdown: document.getElementById('departmentBreakdown'),
  clearDeptFilterBtn: document.getElementById('clearDeptFilterBtn'),
  statusFilterPills: document.getElementById('statusFilterPills'),
  pillCountAll: document.getElementById('pillCountAll'),
  pillCountActive: document.getElementById('pillCountActive'),
  pillCountOnLeave: document.getElementById('pillCountOnLeave'),
  pillCountGraduated: document.getElementById('pillCountGraduated'),
  pillCountSuspended: document.getElementById('pillCountSuspended'),

  directoryCountBadge: document.getElementById('directoryCountBadge'),
  searchInput: document.getElementById('searchInput'),
  departmentFilter: document.getElementById('departmentFilter'),
  semesterFilter: document.getElementById('semesterFilter'),
  sortSelect: document.getElementById('sortSelect'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  studentsTableBody: document.getElementById('studentsTableBody'),
  paginationSummary: document.getElementById('paginationSummary'),
  paginationControls: document.getElementById('paginationControls'),

  openRegisterBtn: document.getElementById('openRegisterBtn'),
  openApiDrawerBtn: document.getElementById('openApiDrawerBtn'),

  studentModalBackdrop: document.getElementById('studentModalBackdrop'),
  studentModalTitle: document.getElementById('studentModalTitle'),
  studentModalSubtitle: document.getElementById('studentModalSubtitle'),
  studentForm: document.getElementById('studentForm'),
  studentIdInput: document.getElementById('studentIdInput'),
  firstNameInput: document.getElementById('firstNameInput'),
  lastNameInput: document.getElementById('lastNameInput'),
  emailInput: document.getElementById('emailInput'),
  phoneInput: document.getElementById('phoneInput'),
  studentCodeInput: document.getElementById('studentCodeInput'),
  departmentInput: document.getElementById('departmentInput'),
  semesterInput: document.getElementById('semesterInput'),
  gpaInput: document.getElementById('gpaInput'),
  statusInput: document.getElementById('statusInput'),
  enrollmentDateInput: document.getElementById('enrollmentDateInput'),
  addressInput: document.getElementById('addressInput'),
  formGeneralError: document.getElementById('formGeneralError'),
  saveStudentBtn: document.getElementById('saveStudentBtn'),

  profileModalBackdrop: document.getElementById('profileModalBackdrop'),
  profileAvatar: document.getElementById('profileAvatar'),
  profileName: document.getElementById('profileName'),
  profileCode: document.getElementById('profileCode'),
  profileStatusBadge: document.getElementById('profileStatusBadge'),
  profileDetailsGrid: document.getElementById('profileDetailsGrid'),
  profileEditBtn: document.getElementById('profileEditBtn'),
  profileDeleteBtn: document.getElementById('profileDeleteBtn'),

  deleteModalBackdrop: document.getElementById('deleteModalBackdrop'),
  deleteStudentName: document.getElementById('deleteStudentName'),
  deleteStudentCode: document.getElementById('deleteStudentCode'),
  confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),

  apiDrawerBackdrop: document.getElementById('apiDrawerBackdrop'),
  endpointList: document.getElementById('endpointList'),
  liveResponseStatus: document.getElementById('liveResponseStatus'),
  liveResponseOutput: document.getElementById('liveResponseOutput'),

  toastContainer: document.getElementById('toastContainer')
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(firstName, lastName) {
  const first = (firstName || '').trim()[0] || '';
  const last = (lastName || '').trim()[0] || '';
  return (first + last).toUpperCase() || 'ST';
}

function getAvatarGradient(id) {
  return AVATAR_GRADIENTS[Math.abs(Number(id) || 0) % AVATAR_GRADIENTS.length];
}

function getGpaClass(gpa) {
  const num = Number(gpa);
  if (num >= 3.5) return 'gpa-high';
  if (num >= 2.75) return 'gpa-mid';
  return 'gpa-low';
}

function getStatusClass(status) {
  return `status-${String(status || 'Active').replace(/\s+/g, '-')}`;
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3600);
}

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const payload = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, payload };
}

async function verifyDatabaseHealth(showFeedback = false) {
  try {
    const { ok, payload } = await apiRequest('/api/health');
    if (ok && payload.database?.connected) {
      state.dbConnected = true;
      dom.dbHealthBtn.className = 'health-pill health-online';
      dom.dbHealthLabel.textContent = `MySQL Connected • ${payload.database.latencyMs}ms`;
      dom.dbAlertBanner.classList.add('hidden');
      if (showFeedback) {
        showToast(
          `MySQL "${payload.database.database}" verified (${payload.database.latencyMs}ms)`
        );
      }
      return true;
    }

    state.dbConnected = false;
    dom.dbHealthBtn.className = 'health-pill health-offline';
    dom.dbHealthLabel.textContent = 'MySQL Offline';
    dom.dbAlertMessage.textContent =
      payload.database?.error ||
      'Unable to connect to MySQL server. Ensure MySQL is running and matches .env settings.';
    dom.dbAlertBanner.classList.remove('hidden');
    if (showFeedback) {
      showToast('MySQL connection check failed.', 'error');
    }
    return false;
  } catch (err) {
    state.dbConnected = false;
    dom.dbHealthBtn.className = 'health-pill health-offline';
    dom.dbHealthLabel.textContent = 'API Unreachable';
    dom.dbAlertMessage.textContent = err.message;
    dom.dbAlertBanner.classList.remove('hidden');
    return false;
  }
}

async function loadStats() {
  const { ok, payload } = await apiRequest('/api/students/stats');
  if (!ok || !payload.data) return;

  const stats = payload.data;
  state.stats = stats;

  dom.statTotalStudents.textContent = stats.totalStudents;
  dom.statDepartmentsCount.textContent = `Across ${stats.totalDepartments} department${
    stats.totalDepartments === 1 ? '' : 's'
  }`;
  dom.statActiveStudents.textContent = stats.activeStudents;
  const activePct =
    stats.totalStudents > 0
      ? Math.round((stats.activeStudents / stats.totalStudents) * 100)
      : 0;
  dom.statActiveShare.textContent = `${activePct}% of student body`;
  dom.statAverageGpa.textContent = Number(stats.averageGpa || 0).toFixed(2);
  dom.statGraduatedStudents.textContent = stats.graduatedStudents;
  dom.statOtherStatuses.textContent = `${stats.onLeaveStudents} on leave, ${stats.suspendedStudents} suspended`;

  dom.pillCountAll.textContent = stats.totalStudents;
  dom.pillCountActive.textContent = stats.activeStudents;
  dom.pillCountOnLeave.textContent = stats.onLeaveStudents;
  dom.pillCountGraduated.textContent = stats.graduatedStudents;
  dom.pillCountSuspended.textContent = stats.suspendedStudents;

  renderDepartments(stats.departments || [], stats.totalStudents);
  syncDepartmentDropdown(stats.departments || []);
}

function syncDepartmentDropdown(departments) {
  const currentVal = state.filters.department;
  const options = ['<option value="">All Departments</option>'];
  departments.forEach((dept) => {
    const safe = escapeHtml(dept.department);
    const selected = dept.department === currentVal ? 'selected' : '';
    options.push(`<option value="${safe}" ${selected}>${safe} (${dept.count})</option>`);
  });
  dom.departmentFilter.innerHTML = options.join('');
}

function renderDepartments(departments, totalStudents) {
  if (!departments.length) {
    dom.departmentBreakdown.innerHTML =
      '<div class="empty-inline">No departments recorded yet.</div>';
    return;
  }

  const maxCount = Math.max(...departments.map((d) => d.count), 1);
  dom.clearDeptFilterBtn.classList.toggle('hidden', !state.filters.department);

  dom.departmentBreakdown.innerHTML = departments
    .map((dept) => {
      const pct = Math.max(10, Math.round((dept.count / maxCount) * 100));
      const share = totalStudents > 0 ? Math.round((dept.count / totalStudents) * 100) : 0;
      const isActive = state.filters.department === dept.department;
      return `
        <button
          type="button"
          class="dept-bar-btn ${isActive ? 'active' : ''}"
          data-department="${escapeHtml(dept.department)}"
        >
          <div class="dept-bar-top">
            <span class="dept-bar-name">${escapeHtml(dept.department)}</span>
            <span class="dept-bar-meta">${dept.count} student${dept.count === 1 ? '' : 's'} (${share}%) • Avg GPA ${Number(dept.avgGpa || 0).toFixed(2)}</span>
          </div>
          <div class="dept-track">
            <div class="dept-fill" style="width: ${pct}%"></div>
          </div>
        </button>
      `;
    })
    .join('');
}

async function loadStudents() {
  const params = new URLSearchParams({
    page: String(state.pagination.page),
    limit: String(state.pagination.limit),
    sortBy: state.filters.sortBy,
    order: state.filters.order
  });

  if (state.filters.search.trim()) params.set('search', state.filters.search.trim());
  if (state.filters.department) params.set('department', state.filters.department);
  if (state.filters.status) params.set('status', state.filters.status);
  if (state.filters.semester) params.set('semester', state.filters.semester);

  const { ok, payload } = await apiRequest(`/api/students?${params.toString()}`);
  if (!ok) {
    dom.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="table-empty">
          Unable to load students: ${escapeHtml(payload.message || 'Database error')}
        </td>
      </tr>
    `;
    return;
  }

  state.students = payload.data || [];
  state.pagination = payload.pagination || state.pagination;

  renderStudentsTable();
  renderPagination();
}

function renderStudentsTable() {
  const total = state.pagination.total || 0;
  dom.directoryCountBadge.textContent = `${total} record${total === 1 ? '' : 's'}`;

  if (!state.students.length) {
    dom.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="table-empty">
          No students match the current filters. Try clearing filters or registering a new student.
        </td>
      </tr>
    `;
    return;
  }

  dom.studentsTableBody.innerHTML = state.students
    .map((student) => {
      const fullName = `${escapeHtml(student.first_name)} ${escapeHtml(student.last_name)}`;
      const initials = escapeHtml(getInitials(student.first_name, student.last_name));
      const gpaText = Number(student.gpa || 0).toFixed(2);

      return `
        <tr data-student-id="${student.id}">
          <td>
            <div class="student-cell">
              <div class="avatar" style="background: ${getAvatarGradient(student.id)}">${initials}</div>
              <div>
                <div class="student-name">${fullName}</div>
                <span class="code-pill">${escapeHtml(student.student_code)}</span>
              </div>
            </div>
          </td>
          <td>
            <div class="contact-email">${escapeHtml(student.email)}</div>
            <div class="contact-phone">${escapeHtml(student.phone || '—')}</div>
          </td>
          <td>${escapeHtml(student.department)}</td>
          <td>Sem ${Number(student.semester)}</td>
          <td><span class="gpa-pill ${getGpaClass(student.gpa)}">${gpaText}</span></td>
          <td>
            <span class="status-badge ${getStatusClass(student.enrollment_status)}">
              ${escapeHtml(student.enrollment_status)}
            </span>
          </td>
          <td class="mono">${escapeHtml(String(student.enrollment_date).slice(0, 10))}</td>
          <td class="text-right">
            <div class="row-actions">
              <button type="button" class="btn btn-ghost btn-xs action-view" data-id="${student.id}">View</button>
              <button type="button" class="btn btn-secondary btn-xs action-edit" data-id="${student.id}">Edit</button>
              <button type="button" class="btn btn-danger-outline btn-xs action-delete" data-id="${student.id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderPagination() {
  const { page, limit, total, totalPages } = state.pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  dom.paginationSummary.textContent = `Showing ${start}–${end} of ${total} student${
    total === 1 ? '' : 's'
  }`;

  const buttons = [];
  buttons.push(
    `<button type="button" class="page-btn" data-page="${page - 1}" ${
      page <= 1 ? 'disabled' : ''
    }>Prev</button>`
  );

  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      buttons.push(
        `<button type="button" class="page-btn ${p === page ? 'active' : ''}" data-page="${p}">${p}</button>`
      );
    } else if (Math.abs(p - page) === 2) {
      buttons.push('<span class="muted">…</span>');
    }
  }

  buttons.push(
    `<button type="button" class="page-btn" data-page="${page + 1}" ${
      page >= totalPages ? 'disabled' : ''
    }>Next</button>`
  );

  dom.paginationControls.innerHTML = buttons.join('');
}

function openModal(backdropEl) {
  backdropEl.classList.remove('hidden');
  backdropEl.setAttribute('aria-hidden', 'false');
}

function closeModal(backdropEl) {
  backdropEl.classList.add('hidden');
  backdropEl.setAttribute('aria-hidden', 'true');
}

function clearFormErrors() {
  dom.formGeneralError.classList.add('hidden');
  dom.formGeneralError.textContent = '';
  dom.studentForm.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
}

function openRegisterModal() {
  clearFormErrors();
  dom.studentForm.reset();
  dom.studentIdInput.value = '';
  dom.semesterInput.value = '1';
  dom.gpaInput.value = '3.50';
  dom.statusInput.value = 'Active';
  dom.enrollmentDateInput.value = new Date().toISOString().slice(0, 10);

  dom.studentModalTitle.textContent = 'Register New Student';
  dom.studentModalSubtitle.textContent = 'Insert a new verified student record into MySQL';
  dom.saveStudentBtn.textContent = 'Register Student';
  openModal(dom.studentModalBackdrop);
  dom.firstNameInput.focus();
}

function openEditModal(student) {
  clearFormErrors();
  dom.studentIdInput.value = student.id;
  dom.firstNameInput.value = student.first_name || '';
  dom.lastNameInput.value = student.last_name || '';
  dom.emailInput.value = student.email || '';
  dom.phoneInput.value = student.phone || '';
  dom.studentCodeInput.value = student.student_code || '';
  dom.departmentInput.value = student.department || '';
  dom.semesterInput.value = student.semester ?? 1;
  dom.gpaInput.value = Number(student.gpa || 0).toFixed(2);
  dom.statusInput.value = student.enrollment_status || 'Active';
  dom.enrollmentDateInput.value = String(student.enrollment_date || '').slice(0, 10);
  dom.addressInput.value = student.address || '';

  dom.studentModalTitle.textContent = `Edit ${student.first_name} ${student.last_name}`;
  dom.studentModalSubtitle.textContent = `Updating record ID #${student.id} (${student.student_code})`;
  dom.saveStudentBtn.textContent = 'Update Student';
  openModal(dom.studentModalBackdrop);
}

function openProfileModal(student) {
  state.activeStudent = student;
  dom.profileAvatar.textContent = getInitials(student.first_name, student.last_name);
  dom.profileAvatar.style.background = getAvatarGradient(student.id);
  dom.profileName.textContent = `${student.first_name} ${student.last_name}`;
  dom.profileCode.textContent = student.student_code;
  dom.profileStatusBadge.textContent = student.enrollment_status;
  dom.profileStatusBadge.className = `status-badge ${getStatusClass(student.enrollment_status)}`;

  const fields = [
    { label: 'Email Address', value: student.email },
    { label: 'Phone Number', value: student.phone || 'Not provided' },
    { label: 'Department', value: student.department },
    { label: 'Semester', value: `Semester ${student.semester}` },
    { label: 'GPA (4.00 Scale)', value: Number(student.gpa || 0).toFixed(2) },
    { label: 'Enrollment Date', value: String(student.enrollment_date).slice(0, 10) },
    { label: 'Address / Location', value: student.address || 'Not provided', full: true },
    { label: 'Created At', value: student.created_at || '—' },
    { label: 'Last Updated', value: student.updated_at || '—' }
  ];

  dom.profileDetailsGrid.innerHTML = fields
    .map(
      (item) => `
      <div class="profile-item ${item.full ? 'profile-item-full' : ''}">
        <div class="profile-item-label">${escapeHtml(item.label)}</div>
        <div class="profile-item-value">${escapeHtml(item.value)}</div>
      </div>
    `
    )
    .join('');

  openModal(dom.profileModalBackdrop);
}

function openDeleteModal(student) {
  state.deleteTarget = student;
  dom.deleteStudentName.textContent = `${student.first_name} ${student.last_name}`;
  dom.deleteStudentCode.textContent = student.student_code;
  openModal(dom.deleteModalBackdrop);
}

async function handleStudentSubmit(event) {
  event.preventDefault();
  clearFormErrors();

  const editingId = dom.studentIdInput.value.trim();
  const payload = {
    first_name: dom.firstNameInput.value.trim(),
    last_name: dom.lastNameInput.value.trim(),
    email: dom.emailInput.value.trim(),
    phone: dom.phoneInput.value.trim(),
    department: dom.departmentInput.value.trim(),
    semester: Number(dom.semesterInput.value),
    gpa: Number(dom.gpaInput.value || 0),
    enrollment_status: dom.statusInput.value,
    enrollment_date: dom.enrollmentDateInput.value,
    address: dom.addressInput.value.trim()
  };

  const codeVal = dom.studentCodeInput.value.trim();
  if (codeVal) {
    payload.student_code = codeVal;
  }

  dom.saveStudentBtn.disabled = true;
  try {
    const endpoint = editingId ? `/api/students/${editingId}` : '/api/students';
    const method = editingId ? 'PUT' : 'POST';

    const { ok, payload: resData } = await apiRequest(endpoint, {
      method,
      body: JSON.stringify(payload)
    });

    if (!ok) {
      if (Array.isArray(resData.errors)) {
        resData.errors.forEach((err) => {
          const target = dom.studentForm.querySelector(`[data-error-for="${err.field}"]`);
          if (target) target.textContent = err.message;
        });
      }
      dom.formGeneralError.textContent = resData.message || 'Could not save student.';
      dom.formGeneralError.classList.remove('hidden');
      return;
    }

    closeModal(dom.studentModalBackdrop);
    showToast(
      editingId
        ? `Updated ${resData.data.first_name} ${resData.data.last_name}`
        : `Registered ${resData.data.first_name} ${resData.data.last_name} (${resData.data.student_code})`
    );
    await refreshDashboard();
  } catch (err) {
    dom.formGeneralError.textContent = err.message;
    dom.formGeneralError.classList.remove('hidden');
  } finally {
    dom.saveStudentBtn.disabled = false;
  }
}

async function handleConfirmDelete() {
  if (!state.deleteTarget) return;
  const target = state.deleteTarget;
  dom.confirmDeleteBtn.disabled = true;

  try {
    const { ok, payload } = await apiRequest(`/api/students/${target.id}`, {
      method: 'DELETE'
    });
    if (!ok) {
      showToast(payload.message || 'Failed to delete student.', 'error');
      return;
    }

    closeModal(dom.deleteModalBackdrop);
    closeModal(dom.profileModalBackdrop);
    showToast(`Deleted ${target.first_name} ${target.last_name}`);

    if (state.students.length === 1 && state.pagination.page > 1) {
      state.pagination.page -= 1;
    }
    await refreshDashboard();
  } finally {
    dom.confirmDeleteBtn.disabled = false;
    state.deleteTarget = null;
  }
}

async function runLiveEndpointPreview(endpoint) {
  dom.liveResponseStatus.textContent = `Requesting GET ${endpoint}...`;
  try {
    const { status, payload } = await apiRequest(endpoint);
    dom.liveResponseStatus.textContent = `HTTP ${status}`;
    dom.liveResponseOutput.textContent = JSON.stringify(payload, null, 2);
  } catch (err) {
    dom.liveResponseStatus.textContent = 'Request failed';
    dom.liveResponseOutput.textContent = JSON.stringify({ error: err.message }, null, 2);
  }
}

async function refreshDashboard() {
  await Promise.all([loadStats(), loadStudents()]);
}

function updateStatusPillUI() {
  dom.statusFilterPills.querySelectorAll('.status-pill-card').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.status === state.filters.status);
  });
}

function bindEvents() {
  dom.dbHealthBtn.addEventListener('click', () => verifyDatabaseHealth(true));
  dom.retryDbBtn.addEventListener('click', async () => {
    const connected = await verifyDatabaseHealth(true);
    if (connected) await refreshDashboard();
  });

  dom.openRegisterBtn.addEventListener('click', openRegisterModal);
  dom.openApiDrawerBtn.addEventListener('click', () => openModal(dom.apiDrawerBackdrop));
  dom.studentForm.addEventListener('submit', handleStudentSubmit);
  dom.confirmDeleteBtn.addEventListener('click', handleConfirmDelete);

  // Close modal buttons & backdrop click
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close-modal');
      closeModal(document.getElementById(targetId));
    });
  });

  [
    dom.studentModalBackdrop,
    dom.profileModalBackdrop,
    dom.deleteModalBackdrop,
    dom.apiDrawerBackdrop
  ].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(dom.studentModalBackdrop);
      closeModal(dom.profileModalBackdrop);
      closeModal(dom.deleteModalBackdrop);
      closeModal(dom.apiDrawerBackdrop);
    }
  });

  // Search (debounced)
  let searchTimer = null;
  dom.searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.search = dom.searchInput.value;
      state.pagination.page = 1;
      loadStudents();
    }, 220);
  });

  dom.departmentFilter.addEventListener('change', () => {
    state.filters.department = dom.departmentFilter.value;
    state.pagination.page = 1;
    loadStats();
    loadStudents();
  });

  dom.clearDeptFilterBtn.addEventListener('click', () => {
    state.filters.department = '';
    dom.departmentFilter.value = '';
    state.pagination.page = 1;
    loadStats();
    loadStudents();
  });

  dom.semesterFilter.addEventListener('change', () => {
    state.filters.semester = dom.semesterFilter.value;
    state.pagination.page = 1;
    loadStudents();
  });

  dom.sortSelect.addEventListener('change', () => {
    const [sortBy, order] = dom.sortSelect.value.split(':');
    state.filters.sortBy = sortBy;
    state.filters.order = order;
    state.pagination.page = 1;
    loadStudents();
  });

  dom.resetFiltersBtn.addEventListener('click', () => {
    state.filters = {
      search: '',
      department: '',
      status: '',
      semester: '',
      sortBy: 'id',
      order: 'DESC'
    };
    state.pagination.page = 1;
    dom.searchInput.value = '';
    dom.departmentFilter.value = '';
    dom.semesterFilter.value = '';
    dom.sortSelect.value = 'id:DESC';
    updateStatusPillUI();
    refreshDashboard();
  });

  // Department bar clicks (delegated)
  dom.departmentBreakdown.addEventListener('click', (e) => {
    const btn = e.target.closest('.dept-bar-btn');
    if (!btn) return;
    const dept = btn.dataset.department;
    state.filters.department = state.filters.department === dept ? '' : dept;
    dom.departmentFilter.value = state.filters.department;
    state.pagination.page = 1;
    loadStats();
    loadStudents();
  });

  // Status filter pills (delegated)
  dom.statusFilterPills.addEventListener('click', (e) => {
    const btn = e.target.closest('.status-pill-card');
    if (!btn) return;
    state.filters.status = btn.dataset.status;
    state.pagination.page = 1;
    updateStatusPillUI();
    loadStudents();
  });

  // Table row action buttons (delegated)
  dom.studentsTableBody.addEventListener('click', async (e) => {
    const viewBtn = e.target.closest('.action-view');
    const editBtn = e.target.closest('.action-edit');
    const delBtn = e.target.closest('.action-delete');
    const btn = viewBtn || editBtn || delBtn;
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const { ok, payload } = await apiRequest(`/api/students/${id}`);
    if (!ok || !payload.data) {
      showToast(payload.message || 'Student not found.', 'error');
      return;
    }

    if (viewBtn) openProfileModal(payload.data);
    else if (editBtn) openEditModal(payload.data);
    else if (delBtn) openDeleteModal(payload.data);
  });

  dom.profileEditBtn.addEventListener('click', () => {
    if (!state.activeStudent) return;
    closeModal(dom.profileModalBackdrop);
    openEditModal(state.activeStudent);
  });

  dom.profileDeleteBtn.addEventListener('click', () => {
    if (!state.activeStudent) return;
    openDeleteModal(state.activeStudent);
  });

  // Pagination (delegated)
  dom.paginationControls.addEventListener('click', (e) => {
    const btn = e.target.closest('.page-btn');
    if (!btn || btn.disabled) return;
    const nextPage = Number(btn.dataset.page);
    if (!Number.isInteger(nextPage) || nextPage < 1) return;
    state.pagination.page = nextPage;
    loadStudents();
  });

  // Live API explorer buttons (delegated)
  dom.endpointList.addEventListener('click', (e) => {
    const btn = e.target.closest('.test-endpoint-btn');
    if (!btn) return;
    runLiveEndpointPreview(btn.dataset.endpoint);
  });
}

async function init() {
  bindEvents();
  await verifyDatabaseHealth(false);
  await refreshDashboard();
}

init();
