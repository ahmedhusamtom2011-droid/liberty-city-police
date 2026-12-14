import './styles.css';

const icon = (name, size = 18) => {
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUp: '<path d="m18 15-6-6-6 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    shield: '<path d="M12 3 20 6v5c0 5.4-3.2 8.5-8 10-4.8-1.5-8-4.6-8-10V6l8-3Z"/><path d="m12 7 1.4 3h3.1l-2.5 2 1 3-3-1.8-3 1.8 1-3-2.5-2h3.1L12 7Z"/>',
    radio: '<circle cx="12" cy="12" r="3"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M2.8 2.8a13 13 0 0 0 0 18.4M21.2 2.8a13 13 0 0 1 0 18.4"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M21 16.5v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.7 19.7 0 0 1 1.1 4a2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7 9.7a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 1.9Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    external: '<path d="M14 5h5v5M19 5l-8 8"/><path d="M19 14v3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3"/>',
  };
  return `<svg ${common}>${paths[name] || paths.arrow}</svg>`;
};

const rankRows = [
  ['01', 'Chief of Police', 'Executive Command', 'CP'],
  ['02', 'Deputy', 'Command Staff', 'DP'],
  ['03', 'Captain', 'Division Lead', 'CT'],
  ['04', 'Lieutenant', 'Watch Commander', 'LT'],
  ['05', 'Sergeant', 'Field Supervisor', 'SG'],
  ['06', 'Officer', 'Patrol Unit', 'OF'],
];

const app = document.querySelector('#app');

app.innerHTML = `
  <div class="site-shell">
    <div class="top-strip">
      <div class="top-strip__inner">
        <span class="live-dot"></span>
        <span>DISPATCH STATUS: OPERATIONAL</span>
        <span class="top-strip__divider"></span>
        <span>PRECINCT 01 — LIBERTY CITY</span>
        <span class="top-strip__right">EMERGENCY <strong>911</strong></span>
      </div>
    </div>

    <header class="site-header">
      <a class="brand" href="#top" aria-label="Liberty City Police home">
        <span class="brand__mark">${icon('shield', 27)}</span>
        <span class="brand__text"><b>LIBERTY CITY</b><small>POLICE DEPARTMENT</small></span>
      </a>
      <button class="menu-toggle" aria-label="Open navigation" aria-expanded="false">${icon('menu', 22)}</button>
      <nav class="main-nav" aria-label="Primary navigation">
        <a class="nav-link is-active" href="#top">Home</a>
        <a class="nav-link" href="#command">Command</a>
        <a class="nav-link" href="#ranks">Ranks</a>
        <a class="nav-link" href="#news">Briefing</a>
        <a class="nav-link" href="#join">Join us</a>
        <a class="nav-link nav-link--contact" href="#contact">Contact ${icon('arrow', 15)}</a>
      </nav>
    </header>

    <main id="top">
      <section class="hero section-pad">
        <div class="hero__content reveal">
          <p class="eyebrow"><span class="eyebrow__line"></span> LIBERTY CITY POLICE <span class="eyebrow__year">EST. 1987</span></p>
          <h1>Order.<br /><em>Integrity.</em><br />Service.</h1>
          <p class="hero__lede">A safer Liberty City starts with people willing to stand for it. Our officers protect the streets with discipline, transparency, and resolve.</p>
          <div class="hero__actions">
            <a class="button button--primary" href="#join">Join the department ${icon('arrow', 17)}</a>
            <a class="text-link" href="#command">Meet command ${icon('arrow', 16)}</a>
          </div>
          <div class="hero__footnote"><span class="footnote-dot"></span> Serving every neighborhood. Every shift. Every day.</div>
        </div>

        <div class="command-console reveal reveal--delay">
          <div class="console__header"><span><span class="live-dot"></span> COMMAND CONSOLE</span><span>LC / 01</span></div>
          <div class="console__main">
            <div class="console__radar"><div class="radar-ring radar-ring--one"></div><div class="radar-ring radar-ring--two"></div><div class="radar-cross radar-cross--h"></div><div class="radar-cross radar-cross--v"></div><span class="radar-sweep"></span><span class="radar-blip radar-blip--one"></span><span class="radar-blip radar-blip--two"></span><span class="radar-center">${icon('shield', 26)}</span></div>
            <div class="console__readout"><p class="label">ACTIVE DUTY</p><strong>12,480</strong><span>OFFICERS & CIVILIAN STAFF</span><div class="readout-rule"><i></i></div><p class="label label--small">CITY COVERAGE</p><div class="coverage"><strong>98.7%</strong><span>+2.4% <b>↗</b></span></div></div>
          </div>
          <div class="console__metrics"><div><span>RESPONSE AVG.</span><b>04:18 <small>MIN</small></b></div><div><span>OPEN CASES</span><b>1,204</b></div><div><span>COMMUNITY TRUST</span><b>94.2%</b></div></div>
          <div class="console__footer"><span>${icon('radio', 15)} LIVE FEED CONNECTED</span><span>SYNC 09:30:46</span></div>
        </div>
      </section>

      <div class="ticker"><div class="ticker__track"><span>KEEP THE CITY MOVING</span><i>✦</i><span>PROTECT WITH PURPOSE</span><i>✦</i><span>LIBERTY CITY POLICE</span><i>✦</i><span>KEEP THE CITY MOVING</span><i>✦</i><span>PROTECT WITH PURPOSE</span><i>✦</i></div></div>

      <section id="command" class="section section-pad command-section">
        <div class="section-heading reveal"><div class="section-kicker"><span>01</span><i></i><span>COMMAND STRUCTURE</span></div><h2>Leadership with<br /><em>purpose.</em></h2><p>Clear direction. Accountable decisions. The people leading Liberty City Police set the standard every unit follows.</p></div>
        <div class="leadership-grid">
          <article class="leader-card leader-card--chief reveal"><div class="leader-card__top"><span class="status-tag"><span class="live-dot"></span> ACTIVE COMMAND</span><span class="leader-card__index">A / 01</span></div><div class="leader-card__portrait portrait--chief"><span class="portrait-initials">CP</span><div class="portrait-grid"></div></div><div class="leader-card__meta"><p class="label">ACCOUNT BETA</p><h3>CHIEF OF<br />POLICE</h3><p class="leader-name">Executive Command <span>•</span> Department Lead</p></div><div class="leader-card__quote">“The badge is a promise to show up when it matters most.”</div><div class="leader-card__footer"><span>COMMAND TIER 01</span>${icon('arrow', 17)}</div></article>
          <article class="leader-card leader-card--deputy reveal reveal--delay"><div class="leader-card__top"><span class="status-tag status-tag--muted"><span class="live-dot"></span> ON DUTY</span><span class="leader-card__index">A / 02</span></div><div class="leader-card__portrait portrait--deputy"><span class="portrait-initials">RX</span><div class="portrait-grid"></div></div><div class="leader-card__meta"><p class="label">ACCOUNT REX</p><h3>DEPUTY</h3><p class="leader-name">Command Staff <span>•</span> Field Operations</p></div><div class="leader-card__quote">“Consistency in the small moments creates safety in the big ones.”</div><div class="leader-card__footer"><span>COMMAND TIER 02</span>${icon('arrow', 17)}</div></article>
        </div>
      </section>

      <section id="ranks" class="section section-pad ranks-section">
        <div class="section-heading section-heading--wide reveal"><div class="section-kicker"><span>02</span><i></i><span>THE LADDER</span></div><h2>Every rank carries<br /><em>responsibility.</em></h2><p>One department, one standard. Explore the chain of command that keeps every patrol unit moving in the same direction.</p></div>
        <div class="rank-list reveal">
          <div class="rank-list__header"><span>RANK</span><span>POSITION</span><span>ROLE</span><span>CODE</span></div>
          ${rankRows.map(([n, rank, role, code], i) => `<div class="rank-row ${i === 0 ? 'rank-row--highlight' : ''}"><span class="rank-number">${n}</span><span class="rank-name">${rank}${i === 0 ? '<b>TOP COMMAND</b>' : ''}</span><span class="rank-role">${role}</span><span class="rank-code">${code}</span><span class="rank-arrow">${icon('arrow', 16)}</span></div>`).join('')}
        </div>
      </section>

      <section id="news" class="section section-pad briefing-section">
        <div class="section-heading section-heading--wide reveal"><div class="section-kicker"><span>03</span><i></i><span>PUBLIC BRIEFING</span></div><div class="heading-row"><h2>From the<br /><em>department.</em></h2><a class="text-link" href="#news">View all updates ${icon('arrow', 16)}</a></div></div>
        <div class="news-grid">
          <article class="news-card news-card--featured reveal"><div class="news-card__image image--training"><span class="image-stamp">FIELD NOTES / 014</span><span class="image-cross">+</span></div><div class="news-card__body"><div class="news-meta"><span>OPERATIONS</span><span>14 JUN 2026</span></div><h3>Night shift protocol<br />gets a citywide upgrade.</h3><p>New coordination standards bring precinct teams closer to the neighborhoods they serve.</p><a href="#contact" class="arrow-link">Read briefing ${icon('arrow', 15)}</a></div></article>
          <article class="news-card reveal reveal--delay"><div class="news-card__top"><span class="news-card__type">COMMUNITY</span><span>08 JUN 2026</span></div><div class="news-card__number">02</div><h3>Meet your precinct.<br />Know your neighbors.</h3><p>Join this month's open station hours and speak directly with your local officers.</p><a href="#contact" class="arrow-link">Read briefing ${icon('arrow', 15)}</a></article>
          <article class="news-card reveal reveal--delay-2"><div class="news-card__top"><span class="news-card__type">RECRUITMENT</span><span>01 JUN 2026</span></div><div class="news-card__number">03</div><h3>Applications are open<br />for the next academy.</h3><p>Bring your focus, your courage, and your reason. The city needs all three.</p><a href="#join" class="arrow-link">Start an application ${icon('arrow', 15)}</a></article>
        </div>
      </section>

      <section id="join" class="join-section section-pad">
        <div class="join-section__inner"><div class="join-copy reveal"><div class="section-kicker"><span>04</span><i></i><span>RECRUITMENT DIVISION</span></div><h2>Your next shift<br />starts <em>here.</em></h2><p>We are looking for calm under pressure, respect in every interaction, and the discipline to do the right thing when no one is watching.</p><a class="button button--light" href="#application">Start your application ${icon('arrow', 17)}</a></div><div class="join-steps reveal reveal--delay"><div class="step"><span>01</span><div><b>SUBMIT</b><p>Tell us what drives you.</p></div></div><div class="step"><span>02</span><div><b>REVIEW</b><p>We look at the whole person.</p></div></div><div class="step"><span>03</span><div><b>SERVE</b><p>Train hard. Serve well.</p></div></div><div class="join-steps__seal">${icon('shield', 30)}<span>LC<br />PD</span></div></div></div>
      </section>

      <section id="contact" class="section section-pad contact-section">
        <div class="section-heading reveal"><div class="section-kicker"><span>05</span><i></i><span>OPEN CHANNEL</span></div><h2>Stay in<br /><em>contact.</em></h2><p>For non-emergency assistance, press, community programs, or recruitment questions, our desk is ready.</p></div>
        <div class="contact-layout"><div class="contact-info reveal"><a class="contact-line" href="tel:911"><span class="contact-icon">${icon('phone', 18)}</span><span><small>EMERGENCY</small><b>911</b></span><span class="contact-line__arrow">${icon('arrow', 16)}</span></a><a class="contact-line" href="mailto:desk@libertycitypd.gov"><span class="contact-icon">${icon('mail', 18)}</span><span><small>GENERAL DESK</small><b>desk@libertycitypd.gov</b></span><span class="contact-line__arrow">${icon('arrow', 16)}</span></a><div class="contact-line"><span class="contact-icon">${icon('pin', 18)}</span><span><small>HEADQUARTERS</small><b>1 Justice Plaza, Liberty City</b></span></div><div class="contact-hours"><span>${icon('clock', 16)}</span><span><b>DESK HOURS</b><br />Mon–Fri, 08:00–18:00</span><span class="contact-hours__status"><i class="live-dot"></i> OPEN NOW</span></div></div><form id="application" class="application-form reveal reveal--delay"><div class="form-header"><span class="status-tag"><span class="live-dot"></span> APPLICATION INTAKE</span><span>FORM / 001</span></div><h3>Tell us why you’re<br /><em>ready to serve.</em></h3><label>Full name<input required name="name" placeholder="Your name" /></label><label>Preferred division<select name="division"><option>Patrol operations</option><option>Community relations</option><option>Investigations</option><option>Support services</option></select></label><label>Why Liberty City Police?<textarea required name="message" rows="3" placeholder="A few words about your reason to serve..."></textarea></label><button class="button button--primary button--full" type="submit">Send application inquiry ${icon('arrow', 17)}</button><p class="form-note">No account required. A recruitment officer will follow up.</p></form></div>
      </section>
    </main>

    <footer class="site-footer"><div class="footer-top"><a class="brand" href="#top"><span class="brand__mark">${icon('shield', 27)}</span><span class="brand__text"><b>LIBERTY CITY</b><small>POLICE DEPARTMENT</small></span></a><p>Order. Integrity. Service.</p><a class="back-top" href="#top">BACK TO TOP ${icon('arrowUp', 15)}</a></div><div class="footer-bottom"><span>© <span id="year"></span> Liberty City Police Department</span><span>Built for the city. <b>LC / PD</b></span></div></footer>
    <div class="toast" role="status" aria-live="polite"><span class="toast__icon">${icon('check', 17)}</span><span><b>Inquiry received.</b><small>Recruitment will be in touch shortly.</small></span></div>
  </div>
`;

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.innerHTML = icon(isOpen ? 'close' : 'menu', 22);
});
document.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.innerHTML = icon('menu', 22);
}));

document.querySelector('#application').addEventListener('submit', (event) => {
  event.preventDefault();
  const toast = document.querySelector('.toast');
  toast.classList.add('is-visible');
  event.target.reset();
  window.setTimeout(() => toast.classList.remove('is-visible'), 5000);
});

document.querySelector('#year').textContent = new Date().getFullYear();
const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (entry.isIntersecting) entry.target.classList.add('is-visible');
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
