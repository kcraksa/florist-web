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

// Slider hero: geser, panah, titik, dan putar otomatis.
const track = document.querySelector('.track');
const slides = [...track.children];
const current = () => Math.round(track.scrollLeft / track.clientWidth);
const go = i => track.scrollTo({ left: ((i + slides.length) % slides.length) * track.clientWidth, behavior: 'smooth' });
const dots = slides.map((_, i) => {
  const d = document.createElement('button');
  d.type = 'button';
  d.setAttribute('aria-label', `Slide ${i + 1}`);
  d.addEventListener('click', () => go(i));
  document.querySelector('.dots').append(d);
  return d;
});
const mark = () => slides.forEach((s, i) => { dots[i].setAttribute('aria-current', i === current()); s.inert = i !== current(); });
track.addEventListener('scroll', mark, { passive: true });
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => go(current() + Number(b.dataset.step))));
mark();

const play = document.querySelector('.play');
const slider = document.querySelector('.slider');
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const label = () => { play.textContent = paused ? '▶' : '❚❚'; play.setAttribute('aria-label', paused ? 'Putar slider' : 'Jeda slider'); };
play.addEventListener('click', () => { paused = !paused; label(); });
label();
setInterval(() => { if (!paused && !slider.querySelector('.track:hover, .track :focus') && !document.hidden) go(current() + 1); }, 5000);
