/* ═══════════════════════════════════════════════════════════
   VICTOR BLESS · Tattoo Artist · Dublin — Main Script
   ═══════════════════════════════════════════════════════════ */
'use strict';

// ─── PRELOADER ────────────────────────────────────────────────
const preloader = document.getElementById('preloader');
const fill      = document.getElementById('preloaderFill');
let pct = 0;
const pTimer = setInterval(() => {
  pct += Math.random() * 18;
  if (pct >= 100) { pct = 100; clearInterval(pTimer); }
  fill.style.width = pct + '%';
}, 80);
window.addEventListener('load', () => {
  setTimeout(() => preloader.classList.add('done'), 300);
});

// ─── CUSTOM CURSOR ────────────────────────────────────────────
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursorDot.style.left = mx + 'px';
  cursorDot.style.top  = my + 'px';
});
(function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  cursorRing.style.left = rx + 'px';
  cursorRing.style.top  = ry + 'px';
  requestAnimationFrame(animRing);
})();

// ─── NAVBAR ───────────────────────────────────────────────────
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mmBackdrop = document.getElementById('mmBackdrop');
const mmClose    = document.getElementById('mmClose');

window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', scrollY > 60));

function openMenu() { hamburger.classList.add('open'); mobileMenu.classList.add('open'); mmBackdrop.classList.add('open'); }
function closeMenu(){ hamburger.classList.remove('open'); mobileMenu.classList.remove('open'); mmBackdrop.classList.remove('open'); }
hamburger.addEventListener('click', openMenu);
mmClose.addEventListener('click', closeMenu);
mmBackdrop.addEventListener('click', closeMenu);
document.querySelectorAll('.mm-link').forEach(l => l.addEventListener('click', closeMenu));

// smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ─── HERO PARALLAX ────────────────────────────────────────────
const heroBg      = document.getElementById('heroBg');
const heroContent = document.getElementById('heroContent');

// Parallax bands
const parallaxBands = document.querySelectorAll('.parallax-band');
parallaxBands.forEach(band => {
  const bg = document.createElement('div');
  bg.className = 'parallax-bg-inner';
  bg.style.backgroundImage = `url('${band.dataset.bg}')`;
  band.insertBefore(bg, band.firstChild);
  band._bgEl = bg;
});

window.addEventListener('scroll', () => {
  const sy = scrollY;

  // Hero bg parallax
  if (heroBg) heroBg.style.transform = `translateY(${sy * 0.3}px)`;
  if (heroContent) {
    heroContent.style.transform = `translateY(${sy * 0.22}px)`;
    heroContent.style.opacity = Math.max(0, 1 - sy / 700);
  }

  // Band parallax
  parallaxBands.forEach(band => {
    const rect = band.getBoundingClientRect();
    const mid  = rect.top + rect.height / 2 - innerHeight / 2;
    if (band._bgEl) band._bgEl.style.transform = `translateY(${mid * 0.2}px)`;
  });
});

// ─── 3D LOGO — mouse-driven tilt + float ─────────────────────
(function init3DLogo() {
  const stage = document.getElementById('logoStage');
  const logo  = document.getElementById('logo3d');
  if (!stage || !logo) return;

  let tx = 0, ty = 0;      // target rotation
  let cx = 0, cy = 0;      // current (eased) rotation
  let active = false;
  let idleTimer;

  // Floating wobble that keeps going even when idle
  let t = 0;

  stage.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width  - 0.5;
    const py = (e.clientY - r.top)  / r.height - 0.5;
    tx =  px * 32;   // rotateY range
    ty = -py * 22;   // rotateX range
    if (!active) {
      active = true;
      logo.style.animation = 'none';   // hand control to JS
    }
    clearInterval(idleTimer);
    clearTimeout(stage._reset);
    stage._reset = setTimeout(() => { active = false; tx = 0; ty = 0; }, 2200);
  });

  stage.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

  (function render() {
    t += 0.012;
    if (active) {
      cx += (tx - cx) * 0.09;
      cy += (ty - cy) * 0.09;
      const floatY = Math.sin(t) * 8;
      logo.style.transform =
        `rotateY(${cx.toFixed(2)}deg) rotateX(${cy.toFixed(2)}deg) translateY(${floatY.toFixed(1)}px)`;
    } else if (logo.style.animation === 'none') {
      // ease back toward 0 then restore CSS float animation
      cx += (0 - cx) * 0.06;
      cy += (0 - cy) * 0.06;
      logo.style.transform =
        `rotateY(${cx.toFixed(2)}deg) rotateX(${cy.toFixed(2)}deg)`;
      if (Math.abs(cx) < 0.3 && Math.abs(cy) < 0.3) {
        logo.style.transform = '';
        logo.style.animation = 'logoFloat 6s ease-in-out infinite';
      }
    }
    requestAnimationFrame(render);
  })();
})();

// ─── HERO CANVAS — particle system ────────────────────────────
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let W, H;
  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize();
  window.addEventListener('resize', resize);

  const COLS = ['#C5A059','#D32F2F','#e8dfc8'];
  const pts = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random() + 0.5,
    vx: (Math.random() - 0.5) * 0.0002,
    vy: -(Math.random() * 0.0004 + 0.0001),
    r: Math.random() * 1.8 + 0.3,
    col: COLS[Math.floor(Math.random() * COLS.length)],
    a: Math.random() * 0.5 + 0.1,
  }));

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -0.05) { p.y = 1.1; p.x = Math.random(); }
      if (p.x < 0 || p.x > 1) p.vx *= -1;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col + Math.round(p.a * 200).toString(16).padStart(2, '0');
      ctx.fill();
    });

    // Rope wave lines
    for (let l = 0; l < 4; l++) {
      ctx.beginPath();
      const opacity = 0.04 + l * 0.01;
      ctx.strokeStyle = l % 2 === 0 ? `rgba(197,160,89,${opacity})` : `rgba(211,47,47,${opacity})`;
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 5) {
        const y = H * (.3 + l * .15) + Math.sin(x * .005 + t + l * 1.2) * H * .08;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    t += 0.006;
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── STYLES CANVAS — 3D wireframe ────────────────────────────
(function initStylesCanvas() {
  const canvas = document.getElementById('stylesCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize();
  window.addEventListener('resize', resize);

  const verts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  function proj(x,y,z,rx,ry,cx,cy) {
    const cy2=Math.cos(ry),sy=Math.sin(ry); let nx=x*cy2-z*sy,nz=x*sy+z*cy2;
    const cx2=Math.cos(rx),sx=Math.sin(rx); let ny=y*cx2-nz*sx;nz=y*sx+nz*cx2;
    const f=600/(600+nz+300);
    return {x:cx+nx*f,y:cy+ny*f,s:f};
  }
  const shapes=[
    {cx:.12,cy:.25,sz:60,sp:.007,ph:0,col:'#C5A059'},
    {cx:.88,cy:.75,sz:45,sp:.009,ph:1.5,col:'#D32F2F'},
    {cx:.5, cy:.5, sz:80,sp:.005,ph:2.5,col:'#C5A059'},
    {cx:.2, cy:.8, sz:35,sp:.011,ph:.8, col:'#1B5E20'},
    {cx:.8, cy:.2, sz:55,sp:.008,ph:3.1,col:'#D32F2F'},
  ];
  let t=0;
  function draw() {
    ctx.clearRect(0,0,W,H);
    shapes.forEach(s => {
      const a=t*s.sp+s.ph;
      const cx=s.cx*W,cy=s.cy*H;
      const pv=verts.map(v=>proj(v[0]*s.sz,v[1]*s.sz,v[2]*s.sz,a*.7,a,cx,cy));
      edges.forEach(([i,j]) => {
        const a2=(pv[i].s+pv[j].s)*.5;
        ctx.beginPath();ctx.moveTo(pv[i].x,pv[i].y);ctx.lineTo(pv[j].x,pv[j].y);
        ctx.strokeStyle=s.col+Math.round(a2*55).toString(16).padStart(2,'0');
        ctx.lineWidth=a2*1.8;ctx.stroke();
      });
    });
    t++;
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── GALLERY DATA ─────────────────────────────────────────────
// Verified tattoo photography (Pexels CDN — stable direct URLs)
const PX = (id, w = 700, h = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;

const galleryItems = [
  { title:'Full Arm Sleeve',  style:'traditional', label:'Old School Traditional', url:PX(1461816) },
  { title:'Inked Portrait',   style:'neo',         label:'Neo-Traditional',         url:PX(7203739) },
  { title:'Peacock in Colour',style:'colour',      label:'Full Colour',             url:PX(2231633) },
  { title:'Bold Linework',    style:'blackwork',   label:'Blackwork',               url:PX(12038947) },
  { title:'Fine Detail',      style:'fineline',    label:'Fine Line',               url:PX(2181245) },
  { title:'Sleeve Study',     style:'neo',         label:'Neo-Traditional',         url:PX(8184242) },
  { title:'Classic Ink',      style:'traditional', label:'Old School Traditional',  url:PX(3851326) },
  { title:'Dark Geometry',    style:'blackwork',   label:'Blackwork',               url:PX(8382447) },
  { title:'Delicate Lines',   style:'fineline',    label:'Fine Line',               url:PX(7005673) },
  { title:'Vivid Colour',     style:'colour',      label:'Full Colour',             url:PX(2183132) },
  { title:'Detailed Sleeve',  style:'traditional', label:'Old School Traditional',  url:PX(12639945) },
  { title:'Studio Work',      style:'neo',         label:'Neo-Traditional',         url:PX(2183131) },
];

let currentLbItems = [], lbIdx = 0;

function buildGallery(filter = 'all') {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = '';
  const items = filter === 'all' ? galleryItems : galleryItems.filter(d => d.style === filter);
  items.forEach((d, i) => {
    const el = document.createElement('div');
    el.className = 'gallery-item';
    el.style.transitionDelay = (i * 0.05) + 's';
    el.innerHTML = `
      <img src="${d.url}" alt="${d.title}" loading="lazy" />
      <div class="gallery-overlay">
        <div class="view-btn">⊕</div>
        <h4>${d.title}</h4>
        <span>${d.label}</span>
      </div>`;
    el.addEventListener('click', () => openLightbox(i, items));
    // 3D tilt
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-6px) scale(1.02)`;
    });
    el.addEventListener('mouseleave', () => el.style.transform = '');
    grid.appendChild(el);
  });
}

buildGallery();

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    buildGallery(btn.dataset.filter);
  });
});

// Lightbox
function openLightbox(i, items) {
  currentLbItems = items; lbIdx = i;
  renderLb();
  document.getElementById('lightbox').classList.add('active');
  document.getElementById('lbOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  document.getElementById('lightbox').classList.remove('active');
  document.getElementById('lbOverlay').classList.remove('active');
  document.body.style.overflow = '';
}
function renderLb() {
  const d = currentLbItems[lbIdx];
  const img = document.getElementById('lbImg');
  img.src = d.url; img.alt = d.title;
  document.getElementById('lbTitle').textContent = d.title;
  document.getElementById('lbStyle').textContent  = d.label;
}
document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbOverlay').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => { lbIdx = (lbIdx - 1 + currentLbItems.length) % currentLbItems.length; renderLb(); });
document.getElementById('lbNext').addEventListener('click', () => { lbIdx = (lbIdx + 1) % currentLbItems.length; renderLb(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft')  { lbIdx = (lbIdx - 1 + currentLbItems.length) % currentLbItems.length; renderLb(); }
  if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % currentLbItems.length; renderLb(); }
});

// ─── STYLE BARS ───────────────────────────────────────────────
const styleObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in-view'); });
}, { threshold: 0.25 });
document.querySelectorAll('.style-card').forEach(c => styleObs.observe(c));

// ─── TESTIMONIALS ─────────────────────────────────────────────
(function initTestimonials() {
  const track = document.getElementById('testimonialTrack');
  const dotsEl = document.getElementById('testimonialDots');
  const cards  = track.querySelectorAll('.testimonial-card');
  const tPrev  = document.getElementById('tPrev');
  const tNext  = document.getElementById('tNext');
  let cur = 0, auto;

  const perSlide = () => window.innerWidth < 768 ? 1 : window.innerWidth < 1100 ? 2 : 3;
  const maxIdx   = () => Math.max(0, cards.length - perSlide());

  // Build dots
  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIdx(); i++) {
      const d = document.createElement('div');
      d.className = 't-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(d);
    }
  }
  buildDots();
  window.addEventListener('resize', buildDots);

  function goTo(idx) {
    cur = Math.min(Math.max(0, idx), maxIdx());
    const w = cards[0].offsetWidth + 24;
    track.style.transform = `translateX(-${cur * w}px)`;
    dotsEl.querySelectorAll('.t-dot').forEach((d, i) => d.classList.toggle('active', i === cur));
  }
  function next() { goTo(cur >= maxIdx() ? 0 : cur + 1); }
  function prev() { goTo(cur <= 0 ? maxIdx() : cur - 1); }

  tNext.addEventListener('click', () => { next(); resetAuto(); });
  tPrev.addEventListener('click', () => { prev(); resetAuto(); });

  function startAuto() { auto = setInterval(next, 4200); }
  function resetAuto() { clearInterval(auto); startAuto(); }
  startAuto();

  track.addEventListener('mouseenter', () => clearInterval(auto));
  track.addEventListener('mouseleave', startAuto);

  // Touch swipe
  let touchX = 0;
  track.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive:true });
  track.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { diff > 0 ? next() : prev(); resetAuto(); }
  });
})();

// ─── SCROLL REVEAL ────────────────────────────────────────────
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObs.observe(el);
});

// ─── BOOKING FORM ─────────────────────────────────────────────
document.getElementById('bookingForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  btn.innerHTML = '<span>Sending...</span>';
  btn.disabled = true;
  setTimeout(() => {
    this.style.display = 'none';
    document.getElementById('formSuccess').classList.add('show');
    showToast('✓ Enquiry sent successfully!');
  }, 1200);
});

window.resetForm = function() {
  const form = document.getElementById('bookingForm');
  form.reset(); form.style.display = '';
  document.getElementById('formSuccess').classList.remove('show');
  const btn = document.getElementById('submitBtn');
  btn.innerHTML = '<span>Send Enquiry</span><svg viewBox="0 0 24 24" fill="none" width="18" height="18"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  btn.disabled = false;
};

// ─── TOAST ────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

// ─── ACTIVE NAV HIGHLIGHT ─────────────────────────────────────
const sections = document.querySelectorAll('section[id], div[id]');
window.addEventListener('scroll', () => {
  const y = scrollY + 140;
  sections.forEach(s => {
    const link = document.querySelector(`.nav-links a[href="#${s.id}"]`);
    if (link) link.style.color = (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) ? 'var(--gold)' : '';
  });
});

console.log('%c⚜ Victor Bless Tattoo Artist · Dublin', 'color:#C5A059;font-size:16px;font-family:serif;font-weight:bold;');
