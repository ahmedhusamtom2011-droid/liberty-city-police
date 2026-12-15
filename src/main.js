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
    shield: '<path d="M12 3 19 6v5c0 5-2.7 8-7 10-4.3-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[type] || paths.grid}</svg>`;
};

const app = document.querySelector('#app');
app.innerHTML = `
  <div class="page-shell">
    <div class="top-rule" aria-hidden="true"><span>1</span></div>
    <header class="site-header">
      <a class="wordmark" href="#main" aria-label="Liberty City Police home"><span class="wordmark__latin">LIBERTY CITY POLICE</span><span class="wordmark__arabic">القيادة المركزية</span></a>
      ${mark}
      <div class="header-status"><span class="status-dot"></span> نظام تشغيل داخلي</div>
    </header>
    <main id="main" class="login-layout">
      <section class="intro-panel" aria-labelledby="intro-title">
        <div class="intro-panel__eyebrow"><span></span> نظام القيادة والمتابعة</div>
        <h1 id="intro-title">جاهزون<br /><em>للمهمة.</em></h1>
        <p>منصة القيادة والمتابعة الخاصة بجهاز <strong>LIBERTY CITY POLICE</strong>. إدارة دقيقة، وصول منضبط، وقرار أسرع.</p>
        <div class="intro-panel__meta"><span>SECURE OPERATIONS</span><span>V.02 / 2026</span></div>
      </section>
      <section class="login-panel" aria-labelledby="login-title">
        <div class="panel-kicker">بوابة الأفراد</div><h2 id="login-title">تسجيل الدخول</h2><p class="panel-copy">أدخل بيانات اعتمادك للوصول إلى المقر.</p>
        <form id="login-form" class="login-form"><label for="username">اسم المستخدم</label><input id="username" name="username" type="text" autocomplete="username" placeholder="أدخل اسم المستخدم" required /><label for="password">كلمة المرور</label><input id="password" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required /><button type="submit" class="login-button">دخول آمن ${arrow}</button></form>
        <div class="register-line"><span>ليس لديك حساب؟</span><button type="button" id="register-button">إنشاء حساب</button></div><div class="security-note">${lock}<span>جميع الاتصالات محمية ومراقبة من قيادة الجهاز.</span></div>
      </section>
    </main>
    <footer class="site-footer"><span>LIBERTY CITY POLICE</span><span>المقر الإلكتروني</span></footer>
    <div class="toast" role="status" aria-live="polite"></div>
  </div>
`;

const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) { toast.textContent = message; toast.classList.add('is-visible'); clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4000); }

function renderDashboard() {
  const main = document.querySelector('.login-layout');
  main.className = 'dashboard-layout';
  main.innerHTML = `
    <aside class="dashboard-sidebar">
      <div class="sidebar-label">CONTROL CENTER <span>LC / 01</span></div>
      <div class="sidebar-status"><span class="status-dot"></span><span>النظام يعمل</span><b>ONLINE</b></div>
      <nav class="dashboard-nav" aria-label="لوحة القيادة"><button class="is-active">${icon('grid')}نظرة عامة</button><button>${icon('users')}المتواجدون <b>12</b></button><button>${icon('report')}التقارير <b>04</b></button><button>${icon('building')}الأقسام <b>06</b></button></nav>
      <div class="sidebar-bottom"><div class="sidebar-help">${icon('shield')}<span>جلسة آمنة<br /><b>SECURE SESSION</b></span></div><button class="dashboard-logout" id="logout-button">${icon('logout')}تسجيل الخروج</button></div>
    </aside>
    <section class="dashboard-content">
      <header class="dashboard-topbar"><div><span class="dashboard-kicker">مركز القيادة / الصفحة الرئيسية</span><h2>لوحة المتابعة</h2></div><div class="dashboard-topbar__actions"><span class="sync-time">${icon('clock')} آخر تحديث 11:08</span><button class="icon-button" aria-label="الإشعارات">${icon('bell')}<i></i></button></div></header>
      <div class="dashboard-stats"><div><span>المتواجدون الآن</span><strong>12</strong><small><i></i> متصلين</small></div><div><span>التقارير المفتوحة</span><strong>04</strong><small class="stat-muted">تحتاج متابعة</small></div><div><span>الأقسام النشطة</span><strong>06</strong><small class="stat-blue">النظام مستقر</small></div><div><span>حالة القيادة</span><strong class="stat-online">ONLINE</strong><small>كل العمليات تعمل</small></div></div>
      <div class="dashboard-grid">
        <section class="dashboard-card online-card"><div class="card-heading"><div><span class="card-kicker">LIVE ROSTER</span><h3>المتواجدون الآن</h3></div><span class="card-count">12 ACTIVE</span></div><div class="roster-list"><div class="roster-row"><span class="avatar avatar-blue">CP</span><span><b>CHIF OF PL</b><small>القيادة العليا</small></span><i class="online-pulse"></i><em>متواجد</em></div><div class="roster-row"><span class="avatar avatar-cyan">DC</span><span><b>D. CHIEF OF PL</b><small>نائب قائد الشرطة</small></span><i class="online-pulse"></i><em>متواجد</em></div><div class="roster-row"><span class="avatar avatar-slate">P7</span><span><b>PATROL UNIT 07</b><small>الدوريات الميدانية</small></span><i class="online-pulse"></i><em>متواجد</em></div><div class="roster-row"><span class="avatar avatar-slate">DS</span><span><b>DISPATCH</b><small>غرفة العمليات</small></span><i class="online-pulse"></i><em>متواجد</em></div></div><button class="card-link">عرض قائمة المتواجدين ${arrow}</button></section>
        <section class="dashboard-card reports-card"><div class="card-heading"><div><span class="card-kicker">REPORTS QUEUE</span><h3>التقارير الأخيرة</h3></div><span class="card-count card-count--blue">04 OPEN</span></div><div class="report-list"><div class="report-row"><span class="report-id">#1042</span><span><b>تقرير دورية ميدانية</b><small>منذ 12 دقيقة • قطاع 01</small></span><i class="report-priority"></i></div><div class="report-row"><span class="report-id">#1041</span><span><b>طلب دعم للوحدة</b><small>منذ 27 دقيقة • قطاع 04</small></span><i class="report-priority report-priority--low"></i></div><div class="report-row"><span class="report-id">#1039</span><span><b>محضر متابعة إدارية</b><small>منذ ساعة • القيادة</small></span><i class="report-priority report-priority--done"></i></div></div><button class="card-link">فتح مركز التقارير ${arrow}</button></section>
        <section class="dashboard-card departments-card"><div class="card-heading"><div><span class="card-kicker">DEPARTMENT STATUS</span><h3>الأقسام</h3></div><span class="card-count">06 UNITS</span></div><div class="department-grid"><div><span>${icon('shield')}</span><b>القيادة</b><small>نشط</small></div><div><span>${icon('users')}</span><b>الدوريات</b><small>نشط</small></div><div><span>${icon('report')}</span><b>التحقيقات</b><small>نشط</small></div><div><span>${icon('building')}</span><b>العمليات</b><small>نشط</small></div><div><span>${icon('bell')}</span><b>العلاقات</b><small>متاح</small></div><div><span>${icon('grid')}</span><b>الدعم</b><small>نشط</small></div></div></section>
        <section class="dashboard-card notice-card"><span class="card-kicker">COMMAND NOTICE</span><h3>حافظ على جاهزية الوحدة.</h3><p>راجع التقارير المفتوحة وتأكد من تحديث حالة المناوبة قبل مغادرة النظام.</p><span class="notice-code">LC / POLICE / 02</span></section>
      </div>
    </section>
  `;
  document.querySelector('#logout-button').addEventListener('click', () => { sessionStorage.removeItem('lcp-authenticated'); window.location.reload(); });
}

document.querySelector('#login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const username = String(data.get('username') || '').trim().toLowerCase();
  const password = String(data.get('password') || '').trim();
  if (!new Set(['rex', 'beta']).has(username) || !password) { showToast('تعذر تسجيل الدخول. راجع البيانات وحاول مرة أخرى.'); return; }
  sessionStorage.setItem('lcp-authenticated', 'true');
  renderDashboard();
});
document.querySelector('#register-button').addEventListener('click', () => showToast('التسجيل متاح عن طريق قيادة الجهاز فقط'));
if (sessionStorage.getItem('lcp-authenticated') === 'true') renderDashboard();
