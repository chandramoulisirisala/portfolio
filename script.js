// ===== Helpers =====
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

// ===== Theme (persist) =====
(function initTheme(){
  const saved = localStorage.getItem('theme');
  const theme = saved || (prefersLight ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', theme);
})();

$('#themeToggle')?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// ===== Mobile nav =====
const navToggle = $('#navToggle');
const navList = $('#navList');

navToggle?.addEventListener('click', () => {
  const isOpen = navList.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

// Close nav on link click (mobile)
$$('#navList a').forEach(a => {
  a.addEventListener('click', () => {
    if (navList.classList.contains('is-open')) {
      navList.classList.remove('is-open');
      navToggle?.setAttribute('aria-expanded', 'false');
    }
  });
});

// ===== Scroll progress + back-to-top =====
const progressBar = $('#progressBar');
const toTop = $('#toTop');

window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
  if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, scrolled*100))}%`;

  if (toTop) {
    if (h.scrollTop > 700) toTop.classList.add('is-show');
    else toTop.classList.remove('is-show');
  }
});

toTop?.addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));

// ===== Reveal on scroll =====
const revealEls = $$('.reveal');
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }
  }
}, { threshold: 0.12 });

revealEls.forEach(el => io.observe(el));

// ===== Projects: filter =====
const pills = $$('.pill');
const projects = $$('#projectGrid .proj');

function setActivePill(btn){
  pills.forEach(p => p.classList.remove('is-active'));
  btn.classList.add('is-active');
}

pills.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.getAttribute('data-filter');
    setActivePill(btn);

    projects.forEach(card => {
      const tags = (card.getAttribute('data-tags') || '').split(',').map(s => s.trim());
      const show = filter === 'all' || tags.includes(filter);
      card.classList.toggle('hidden', !show);
    });
  });
});

// ===== Modal: project details =====
const modal = $('#modal');
const modalOverlay = $('#modalOverlay');
const modalClose = $('#modalClose');
const modalContent = $('#modalContent');

const DETAILS = {
  p1: {
    title: 'Multi-Sensor Data Acquisition Application (Android)',
    stack: 'Android Sensor Framework • Java',
    bullets: [
      'Implemented real-time acquisition of accelerometer, proximity, light, and motion sensors using Android Sensor APIs.',
      'Designed event-driven logic to process, validate, and smooth sensor streams for activity detection.',
      'Built visualization views to analyze motion + environmental patterns and verify sensor behavior in real time.'
    ],
    outcome: 'Demonstrated systems thinking: streaming data → validation → feature extraction → insight.'
  },
  p2: {
    title: 'Raspberry Pi–Based Smart Sensor Monitoring & Dashboard',
    stack: 'Raspberry Pi • GPIO • DAQ',
    bullets: [
      'Integrated 5+ environmental sensors via GPIO and periodic acquisition.',
      'Added validation logic to improve reliability during continuous operation (lab measured 95%+ reads).',
      'Implemented structured logging and monitoring to support debugging and fault analysis.'
    ],
    outcome: 'Built an end-to-end sensing pipeline ready for monitoring use cases.'
  },
  p3: {
    title: 'AI-Enabled Smart Thermostat System',
    stack: 'Sensors • Decision Logic • Low-Power',
    bullets: [
      'Developed closed-loop control logic using temperature, motion, and ambient-light sensors.',
      'Improved response latency by ~40% via optimized sampling + event triggers.',
      'Applied low-power strategies, reducing idle power consumption by ~25% (project measurement).'
    ],
    outcome: 'Delivered a smart automation prototype with measurable performance gains.'
  },
  p4: {
    title: 'Printed Microstrip Patch Antenna Design for 5G (HFSS)',
    stack: 'HFSS • S-Parameters • VSWR',
    bullets: [
      'Designed and simulated a compact microstrip patch antenna for sub-6 GHz 5G.',
      'Optimized impedance matching; achieved VSWR < 2 and improved return loss.',
      'Validated bandwidth and radiation patterns for multi-band communication use cases.'
    ],
    outcome: 'RF fundamentals + simulation workflow for antenna performance validation.'
  },
  p5: {
    title: 'Smart Parking Monitoring & Control System (Embedded IoT)',
    stack: 'Arduino • ESP8266/ESP32 • Sensors • Actuation',
    bullets: [
      'Built real-time slot occupancy detection using IR sensors and periodic state validation.',
      'Integrated connectivity module for reporting + monitoring, and automation logic for gate control.',
      'Designed for extensibility (camera monitoring, additional slot sensors, alerts).'
    ],
    outcome: 'Demonstrated sensing + connectivity + actuation in an IoT automation system.'
  }
};

function openModal(key){
  const d = DETAILS[key];
  if (!d || !modal || !modalContent) return;

  modalContent.innerHTML = `
    <div class="badge" style="margin-bottom:.5rem;">PROJECT DETAILS</div>
    <h3>${d.title}</h3>
    <p class="small" style="margin-top:.35rem;"><b>Stack:</b> ${d.stack}</p>
    <div class="divider"></div>
    <ul class="list">
      ${d.bullets.map(b => `<li>${b}</li>`).join('')}
    </ul>
    <div class="divider"></div>
    <p><b>Outcome:</b> ${d.outcome}</p>
    <p class="small">Tip: press <span class="kbd">Esc</span> to close.</p>
  `;

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal(){
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

$$('[data-open]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.getAttribute('data-open')));
});

modalOverlay?.addEventListener('click', closeModal);
modalClose?.addEventListener('click', closeModal);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ===== Copy message =====
const copyBtn = $('#copyBtn');
copyBtn?.addEventListener('click', async () => {
  const text = $('#copyText')?.innerText || '';
  try{
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied ✓';
    setTimeout(() => copyBtn.textContent = 'Copy', 1200);
  }catch{
    copyBtn.textContent = 'Copy failed';
    setTimeout(() => copyBtn.textContent = 'Copy', 1200);
  }
});

// ===== Footer year =====
const y = $('#year');
if (y) y.textContent = String(new Date().getFullYear());
