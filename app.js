// Isi nomor WhatsApp toko (format 628xxxxxxxxxx). Kosong = pengguna memilih kontak sendiri.
const WA_NUMBER = '';
const waUrl = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

document.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

const buttons = document.querySelectorAll('[data-filter]');
buttons.forEach(btn => btn.addEventListener('click', () => {
  buttons.forEach(b => b.setAttribute('aria-pressed', b === btn));
  document.querySelectorAll('.item').forEach(i => { i.hidden = btn.dataset.filter !== 'all' && i.dataset.cat !== btn.dataset.filter; });
}));

const form = document.getElementById('order');
const t = new Date();
form.elements.Tanggal.min = new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
form.addEventListener('submit', e => {
  e.preventDefault();
  const lines = [...new FormData(form)].filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v}`);
  window.open(waUrl(`Halo, saya mau pesan bunga.\n${lines.join('\n')}`), '_blank', 'noopener');
});

document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', () => document.querySelector(`[data-filter="${a.dataset.go}"]`).click()));

// Slider hero: crossfade, geser jari, garis indikator, putar otomatis.
const slider = document.querySelector('.slider');
const slides = [...slider.querySelectorAll('.slide')];
let index = 0;
const dots = slides.map((_, i) => {
  const d = document.createElement('button');
  d.type = 'button';
  d.setAttribute('aria-label', `Slide ${i + 1}`);
  d.addEventListener('click', () => go(i));
  slider.querySelector('.dots').append(d);
  return d;
});
function go(i) {
  index = (i + slides.length) % slides.length;
  slides.forEach((s, n) => { s.classList.toggle('is-active', n === index); s.inert = n !== index; });
  dots.forEach((d, n) => d.setAttribute('aria-current', n === index));
}
go(0);

let startX = null;
slider.addEventListener('pointerdown', e => { startX = e.clientX; });
slider.addEventListener('pointerup', e => {
  if (startX !== null && Math.abs(e.clientX - startX) > 50) go(index + (e.clientX < startX ? 1 : -1));
  startX = null;
});

const play = slider.querySelector('.play');
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const label = () => { play.textContent = paused ? '▶' : '❚❚'; play.setAttribute('aria-label', paused ? 'Putar slider' : 'Jeda slider'); };
let timer;
const schedule = () => { clearInterval(timer); timer = setInterval(() => { if (!paused && !document.hidden && !slider.querySelector('.slide :focus-visible')) go(index + 1); }, 6500); };
play.addEventListener('click', () => { paused = !paused; label(); });
slider.addEventListener('click', schedule);
label();
schedule();

// Konten muncul halus saat digulir.
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.filter(e => e.isIntersecting).forEach((e, n) => {
    e.target.style.transitionDelay = `${n * 90}ms`;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0.12 });
  document.querySelectorAll('.perks li, section h2, .card, form, .steps li, details').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// Tombol WhatsApp melayang disembunyikan selama hero terlihat.
const float = document.querySelector('.float');
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => float.classList.toggle('is-hidden', e.isIntersecting), { threshold: 0.25 }).observe(slider);

const header = document.querySelector('header');
addEventListener('scroll', () => header.classList.toggle('is-stuck', scrollY > 40), { passive: true });
