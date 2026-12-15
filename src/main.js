import './styles.css';

const mark = `<span class="mark" aria-hidden="true"><span class="mark__glyph">م</span></span>`;
const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`;
const lock = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`;
const icon = (type) => {
  const paths = {
    grid: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>',
    users: '<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3"/><path d="M16 11a3 3 0 1 0-1.2-5.8M17 15h1a3 3 0 0 1 3 3v2"/>',
    report: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    building: '<path d="M4 20h16M6 20V7l6-3 6 3v13M9 10h1M14 10h1M9 14h1M14 14h1"/>',
    bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    logout: '<path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3 19 6v5c0 5-2.7 8-7 10-4.3-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[type] || paths.grid}</svg>`;
};

const app = document.querySelector('#app');
app.innerHTML = `
  <div class="page-shell">
    <div class="top-rule" aria-hidden="true"><span>1</span></div>
    <header class="site-header"><a class="wordmark" href="#main" aria-label="Liberty City Police home"><span class="wordmark__latin">LIBERTY CITY POLICE</span><span class="wordmark__arabic">القيادة المركزية</span></a>${mark}<div class="header-status"><span class="status-dot"></span> نظام تشغيل داخلي</div></header>
    <main id="main" class="login-layout">
      <section class="intro-panel" aria-labelledby="intro-title"><div class="intro-panel__eyebrow"><span></span> نظام القيادة والمتابعة</div><h1 id="intro-title">جاهزون<br /><em>للمهمة.</em></h1><p>منصة القيادة والمتابعة الخاصة بجهاز <strong>LIBERTY CITY POLICE</strong>. إدارة دقيقة، وصول منضبط، وقرار أسرع.</p><div class="intro-panel__meta"><span>SECURE OPERATIONS</span><span>V.03 / 2026</span></div></section>
      <section class="login-panel" aria-labelledby="login-title"><div class="panel-kicker">بوابة الأفراد</div><h2 id="login-title">تسجيل الدخول</h2><p class="panel-copy">أدخل بيانات اعتمادك للوصول إلى المقر.</p><form id="login-form" class="login-form"><label for="username">اسم المستخدم</label><input id="username" name="username" type="text" autocomplete="username" placeholder="أدخل اسم المستخدم" required /><label for="password">كلمة المرور</label><input id="password" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required /><button type="submit" class="login-button">دخول آمن ${arrow}</button></form><div class="register-line"><span>ليس لديك حساب؟</span><button type="button" id="register-button">إنشاء حساب</button></div><div class="security-note">${lock}<span>الحسابات الجديدة تدخل بعد اعتماد قيادة الجهاز.</span></div></section>
    </main>
    <footer class="site-footer"><span>LIBERTY CITY POLICE</span><span>المقر الإلكتروني</span></footer>
    <div class="register-modal" id="register-modal" hidden><div class="register-modal__box"><div class="report-modal__top"><span class="card-kicker">NEW PERSONNEL</span><button class="report-modal__close" id="close-register-modal" aria-label="إغلاق">×</button></div><h3>طلب حساب جديد</h3><p class="modal-copy">اكتب بياناتك، وسيظهر الطلب لدى لوحة قبول القيادة.</p><form class="register-form" id="register-form"><label>اسم المستخدم<input name="username" pattern="[a-zA-Z0-9_]{3,32}" maxlength="32" required /></label><label>كلمة المرور<input name="password" type="password" minlength="4" required /></label><button class="report-form__submit" type="submit">إرسال طلب القبول</button></form><div class="approval-wait" id="approval-wait" hidden><span class="status-dot"></span><b>الطلب قيد المراجعة</b><small>سيتم إدخالك تلقائيًا فور اعتمادك من القيادة.</small></div></div></div>
    <div class="toast" role="status" aria-live="polite"></div>
  </div>
`;

const toast = document.querySelector('.toast');
let toastTimer;
let approvalTimer;
function showToast(message) { toast.textContent = message; toast.classList.add('is-visible'); clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4500); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]); }
function emptyDashboard() { return { stats: { activeUsers: 0, openReports: 0, departments: 0 }, online: [], reports: [], departments: [], pendingAccounts: [] }; }
function getAccount() { try { return JSON.parse(sessionStorage.getItem('lcp-account') || 'null'); } catch { return null; } }
async function apiJson(url, options) { const response = await fetch(url, options); const data = await response.json().catch(() => ({})); if (!response.ok) { const error = new Error(data.error || 'request_failed'); error.code = data.error; throw error; } return data; }
async function loadDashboard() { const viewer = encodeURIComponent(sessionStorage.getItem('lcp-user') || ''); return apiJson(`/api/dashboard?viewer=${viewer}&ts=${Date.now()}`, { cache: 'no-store' }); }
function departmentIcon(index) { return ['shield', 'users', 'report', 'building'][index % 4]; }
function rankOptions(selected = 'كاديت') { return ['كاديت', 'شرطي', 'عريف', 'رقيب', 'ملازم', 'نقيب', 'رائد', 'مقدم', 'عقيد', 'عميد', 'قائد الشرطة'].map((rank) => `<option ${rank === selected ? 'selected' : ''}>${rank}</option>`).join(''); }
function accountLabel(account) { return account?.position || account?.rank || ''; }

async function finishLogin(account) {
  clearInterval(approvalTimer);
  const registerModal = document.querySelector('#register-modal');
  if (registerModal) registerModal.hidden = true;
  sessionStorage.setItem('lcp-authenticated', 'true');
  sessionStorage.setItem('lcp-user', account.username);
  sessionStorage.setItem('lcp-account', JSON.stringify(account));
  await renderDashboard();
}

function adminPanelHtml(pendingAccounts, account) {
  if (!account?.isAdmin) return '';
  const rows = pendingAccounts.length ? pendingAccounts.map((candidate) => `<form class="approval-form" data-username="${escapeHtml(candidate.username)}"><div class="approval-person"><span class="avatar avatar-blue">${escapeHtml(candidate.username.slice(0, 2).toUpperCase())}</span><span><b>${escapeHtml(candidate.username)}</b><small>طلب اعتماد جديد</small></span></div><select name="rank" aria-label="الرتبة">${rankOptions(candidate.rank || candidate.rank_name)}</select><input name="position" maxlength="128" placeholder="اكتب منصب الشخص" value="${escapeHtml(candidate.position || '')}" required /><button type="submit">قبول وإدخال</button></form>`).join('') : '<div class="empty-state">لا توجد طلبات معلقة حاليًا</div>';
  return `<section class="dashboard-card admin-card"><div class="card-heading"><div><span class="card-kicker">ADMIN APPROVALS</span><h3>لوحة قبول الأفراد</h3></div><span class="card-count card-count--blue">${pendingAccounts.length} PENDING</span></div><p class="admin-copy">هذه اللوحة ظاهرة للقيادة فقط. اختر رتبة واكتب منصب الشخص قبل القبول.</p><div class="approval-list">${rows}</div></section>`;
}

async function renderDashboard() {
  const main = document.querySelector('.login-layout');
  let data = emptyDashboard();
  try { data = await loadDashboard(); } catch { showToast('تعذر تحميل بيانات اللوحة من قاعدة البيانات.'); }
  const account = getAccount();
  const stats = data.stats || emptyDashboard().stats;
  const onlineHtml = data.online.length ? data.online.map((user) => `<div class="roster-row"><span class="avatar avatar-blue">${escapeHtml(user.username.slice(0, 2).toUpperCase())}</span><span><b>${escapeHtml(user.role)}</b><small>${escapeHtml(user.username.toUpperCase())}</small></span><i class="online-pulse"></i><em>متواجد</em></div>`).join('') : '<div class="empty-state">لا يوجد مستخدمون متصلون الآن</div>';
  const reportsHtml = data.reports.length ? data.reports.map((report) => `<div class="report-row report-row--expanded"><span class="report-id">#${escapeHtml(report.id)}</span><span><b>${escapeHtml(report.title)}</b><small>${escapeHtml(report.department)} • ${escapeHtml(report.priority)} • ${escapeHtml(report.createdBy)}</small><em>${escapeHtml(report.details)}</em></span><i class="report-priority ${report.priority === 'low' ? 'report-priority--low' : ''}"></i></div>`).join('') : '<div class="empty-state">لا توجد تقارير مفتوحة حاليًا</div>';
  const departmentsHtml = data.departments.length ? data.departments.map((department, index) => `<div><span>${icon(departmentIcon(index))}</span><b>${escapeHtml(department.name)}</b><small>نشط</small></div>`).join('') : '<div class="empty-state">لا توجد أقسام مسجلة</div>';
  const departmentOptions = data.departments.map((department) => `<option value="${escapeHtml(department.name)}">${escapeHtml(department.name)}</option>`).join('');
  main.className = 'dashboard-layout';
  main.innerHTML = `
    <aside class="dashboard-sidebar"><div class="sidebar-label">CONTROL CENTER <span>LC / 01</span></div><div class="sidebar-identity"><span class="avatar avatar-blue">${escapeHtml((account?.username || '').slice(0, 2).toUpperCase())}</span><span><b>${escapeHtml(account?.username?.toUpperCase() || '')}</b><small>${escapeHtml(accountLabel(account))}</small></span></div><div class="sidebar-status"><span class="status-dot"></span><span>النظام يعمل</span><b>ONLINE</b></div><nav class="dashboard-nav" aria-label="لوحة القيادة"><button class="is-active">${icon('grid')}نظرة عامة</button><button>${icon('users')}المتواجدون <b>${stats.activeUsers}</b></button><button>${icon('report')}التقارير <b>${stats.openReports}</b></button><button>${icon('building')}الأقسام <b>${stats.departments}</b></button></nav><div class="sidebar-bottom"><div class="sidebar-help">${icon('shield')}<span>جلسة آمنة<br /><b>SECURE SESSION</b></span></div><button class="dashboard-logout" id="logout-button">${icon('logout')}تسجيل الخروج</button></div></aside>
    <section class="dashboard-content"><header class="dashboard-topbar"><div><span class="dashboard-kicker">مركز القيادة / الصفحة الرئيسية</span><h2>لوحة المتابعة</h2></div><div class="dashboard-topbar__actions"><button class="dashboard-header-action" id="new-report">${icon('plus')}تقرير جديد</button><span class="sync-time">${icon('clock')} آخر تحديث الآن</span><button class="icon-button" aria-label="الإشعارات">${icon('bell')}<i></i></button></div></header>
      <div class="dashboard-stats"><div><span>المتواجدون الآن</span><strong>${stats.activeUsers}</strong><small><i></i> من قاعدة البيانات</small></div><div><span>التقارير المفتوحة</span><strong>${stats.openReports}</strong><small class="stat-muted">من السجلات الفعلية</small></div><div><span>الأقسام النشطة</span><strong>${stats.departments}</strong><small class="stat-blue">من إعدادات النظام</small></div><div><span>حالة القيادة</span><strong class="stat-online">ONLINE</strong><small>البيانات متصلة</small></div></div>
      <div class="dashboard-grid"><section class="dashboard-card online-card"><div class="card-heading"><div><span class="card-kicker">LIVE ROSTER</span><h3>المتواجدون الآن</h3></div><span class="card-count">${stats.activeUsers} ACTIVE</span></div><div class="roster-list">${onlineHtml}</div><button class="card-link" id="refresh-roster">تحديث القائمة ${arrow}</button></section><section class="dashboard-card reports-card"><div class="card-heading"><div><span class="card-kicker">REPORTS QUEUE</span><h3>التقارير الأخيرة</h3></div><span class="card-count card-count--blue">${stats.openReports} OPEN</span></div><div class="report-list">${reportsHtml}</div><button class="card-link" id="open-report-modal">إضافة تقرير ${arrow}</button></section><section class="dashboard-card departments-card"><div class="card-heading"><div><span class="card-kicker">DEPARTMENT STATUS</span><h3>الأقسام</h3></div><span class="card-count">${stats.departments} UNITS</span></div><div class="department-grid">${departmentsHtml}</div></section><section class="dashboard-card notice-card"><span class="card-kicker">ACCOUNT STATUS</span><h3>${escapeHtml(accountLabel(account))}</h3><p>حسابك معتمد وتظهر صلاحياتك حسب الرتبة والمنصب المسجلين في النظام.</p><span class="notice-code">${account?.isAdmin ? 'ADMIN / APPROVAL ACCESS' : 'ACTIVE / DATABASE / CONNECTED'}</span></section>${adminPanelHtml(data.pendingAccounts || [], account)}</div>
    </section>
    <div class="report-modal" id="report-modal" hidden><div class="report-modal__box"><div class="report-modal__top"><span class="card-kicker">NEW REPORT</span><button class="report-modal__close" id="close-report-modal" aria-label="إغلاق">×</button></div><h3>إضافة تقرير فعلي</h3><form class="report-form" id="report-form"><label>عنوان التقرير<input name="title" maxlength="160" required /></label><label>ماذا حدث في الحالة؟<textarea name="details" maxlength="4000" rows="5" placeholder="اكتب تفاصيل الحالة والإجراءات التي تمت..." required></textarea></label><label>القسم<select name="department" required>${departmentOptions}</select></label><label>الأولوية<select name="priority"><option value="normal">عادية</option><option value="high">عالية</option><option value="low">منخفضة</option></select></label><button class="report-form__submit" type="submit">حفظ التقرير</button></form></div></div>
  `;
  document.querySelector('#logout-button').addEventListener('click', () => { sessionStorage.clear(); window.location.reload(); });
  document.querySelector('#refresh-roster').addEventListener('click', renderDashboard);
  const modal = document.querySelector('#report-modal');
  const openModal = () => { modal.hidden = false; };
  document.querySelector('#new-report').addEventListener('click', openModal);
  document.querySelector('#open-report-modal').addEventListener('click', openModal);
  document.querySelector('#close-report-modal').addEventListener('click', () => { modal.hidden = true; });
  document.querySelector('#report-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiJson('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: form.get('title'), details: form.get('details'), department: form.get('department'), priority: form.get('priority'), createdBy: sessionStorage.getItem('lcp-user') }) });
      modal.hidden = true; showToast('تم حفظ التقرير في قاعدة البيانات.'); await renderDashboard();
    } catch { showToast('تعذر حفظ التقرير. حاول مرة أخرى.'); }
  });
  document.querySelectorAll('.approval-form').forEach((form) => form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      await apiJson('/api/admin/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ admin: sessionStorage.getItem('lcp-user'), username: event.currentTarget.dataset.username, rank: formData.get('rank'), position: formData.get('position') }) });
      showToast('تم قبول الحساب وسيتم إدخال صاحبه تلقائيًا.'); await renderDashboard();
    } catch { showToast('تعذر قبول الحساب. تأكد من الرتبة والمنصب.'); }
  }));
}

async function login(username, password) {
  const data = await apiJson('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  await finishLogin(data.account);
}

document.querySelector('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  try { await login(String(data.get('username') || '').trim(), String(data.get('password') || '')); }
  catch (error) { showToast(error.code === 'pending_approval' ? 'الحساب بانتظار موافقة القيادة.' : 'تعذر تسجيل الدخول. راجع البيانات وحاول مرة أخرى.'); }
});

document.querySelector('#register-button').addEventListener('click', () => { document.querySelector('#register-modal').hidden = false; });
document.querySelector('#close-register-modal').addEventListener('click', () => { document.querySelector('#register-modal').hidden = true; });
document.querySelector('#register-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const username = String(form.get('username') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  try {
    await apiJson('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
    event.currentTarget.hidden = true; document.querySelector('#approval-wait').hidden = false; showToast('تم إرسال الطلب إلى لوحة قبول القيادة.');
    clearInterval(approvalTimer);
    approvalTimer = setInterval(async () => {
      try {
        const result = await apiJson(`/api/auth/status?username=${encodeURIComponent(username)}&ts=${Date.now()}`, { cache: 'no-store' });
        if (result.status === 'approved') { clearInterval(approvalTimer); await finishLogin(result.account); showToast('تم قبول الحساب، وتم إدخالك تلقائيًا.'); }
      } catch { /* keep polling while the request is pending */ }
    }, 2000);
  } catch (error) { showToast(error.code === 'already_pending' ? 'يوجد طلب بهذا الاسم قيد المراجعة.' : 'تعذر إرسال الطلب. استخدم اسمًا متاحًا وكلمة مرور صالحة.'); }
});

(async () => {
  const account = getAccount();
  if (sessionStorage.getItem('lcp-authenticated') === 'true' && account?.username) {
    try { const data = await apiJson('/api/session/heartbeat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: account.username }) }); await finishLogin(data.account); } catch { sessionStorage.clear(); }
  }
})();
