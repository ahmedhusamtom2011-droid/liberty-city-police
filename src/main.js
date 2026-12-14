import './styles.css';

const mark = `
  <span class="mark" aria-hidden="true">
    <span class="mark__glyph">م</span>
  </span>`;

const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`;
const lock = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`;

const app = document.querySelector('#app');
app.innerHTML = `
  <div class="page-shell">
    <div class="top-rule" aria-hidden="true"><span>1</span></div>

    <header class="site-header">
      <a class="wordmark" href="#main" aria-label="Liberty City Police home">
        <span class="wordmark__latin">LIBERTY CITY POLICE</span>
        <span class="wordmark__arabic">القيادة المركزية</span>
      </a>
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
        <div class="panel-kicker">بوابة الأفراد</div>
        <h2 id="login-title">تسجيل الدخول</h2>
        <p class="panel-copy">أدخل بيانات اعتمادك للوصول إلى المقر.</p>
        <form id="login-form" class="login-form">
          <label for="username">اسم المستخدم</label>
          <input id="username" name="username" type="text" autocomplete="username" placeholder="مثال: REX" required />
          <label for="password">كلمة المرور</label>
          <input id="password" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required />
          <button type="submit" class="login-button">دخول آمن ${arrow}</button>
        </form>
        <div class="account-note">
          <div class="account-note__head"><span>حسابات القيادة</span><span class="account-note__line"></span></div>
          <div class="account-row"><span class="account-row__alias">REX</span><span class="account-row__role">CHIF OF PL</span></div>
          <div class="account-row"><span class="account-row__alias">BETA</span><span class="account-row__role">D. CHIEF OF PL</span></div>
        </div>
        <div class="register-line"><span>ليس لديك حساب؟</span><button type="button" id="register-button">إنشاء حساب</button></div>
        <div class="security-note">${lock}<span>جميع الاتصالات محمية ومراقبة من قيادة الجهاز.</span></div>
      </section>
    </main>

    <footer class="site-footer">
      <span>LIBERTY CITY POLICE</span>
      <span>المقر الإلكتروني</span>
    </footer>

    <div class="toast" role="status" aria-live="polite"></div>
  </div>
`;

const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4000);
}

document.querySelector('#login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const username = new FormData(event.currentTarget).get('username');
  showToast(`تم استلام محاولة الدخول للحساب ${username.toString().toUpperCase()}`);
});

document.querySelector('#register-button').addEventListener('click', () => {
  showToast('التسجيل متاح عن طريق قيادة الجهاز فقط');
});
