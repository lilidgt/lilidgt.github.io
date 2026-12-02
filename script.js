console.log('curiosidade matou o gato, pq ta abrindo isso aq?');

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Título: cada letra entra pulando
const pop = document.querySelector('.pop');
if (pop) {
  let n = 0;
  pop.innerHTML = pop.textContent.split(' ').map(w => '<span class="w">' + [...w].map(c => `<i style="--n:${n++}">${c}</i>`).join('') + '</span>').join(' ');
}

// Partes da página aparecem ao rolar
document.querySelectorAll('.grid, .facts').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach(e => seen.observe(e));

// Vídeos tocam só quando estão na tela
const vids = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !calm && !e.target.dataset.stop) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .35 });
document.querySelectorAll('video').forEach(v => vids.observe(v));

document.querySelectorAll('.vbtn').forEach(b => {
  const v = b.parentElement.querySelector('video');
  b.hidden = false;
  const show = () => { b.textContent = v.paused ? 'Tocar vídeo' : 'Pausar vídeo'; };
  b.addEventListener('click', () => { if (v.paused) { v.dataset.stop = ''; v.play(); } else { v.dataset.stop = '1'; v.pause(); } });
  v.addEventListener('play', show); v.addEventListener('pause', show); show();
});

// Pato: muda de humor e pula ao clicar
const moods = ['feliz', 'sono', 'bravo', 'calmo'];
document.querySelectorAll('.duckbtn').forEach(b => {
  let i = 0;
  const d = b.querySelector('.duck');
  b.addEventListener('click', () => {
    d.dataset.m = moods[i++ % moods.length];
    b.closest('.stage')?.classList.add('poked');
    d.classList.remove('jump'); void d.getBoundingClientRect(); d.classList.add('jump');
  });
});

// Pato: os olhos seguem o mouse
if (!calm && matchMedia('(pointer: fine)').matches) {
  const ducks = [...document.querySelectorAll('.duckbtn .duck')];
  addEventListener('pointermove', e => ducks.forEach(d => {
    const r = d.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .43), l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 200) * 9;
    d.querySelector('.eyes').style.transform = `translate(${dx / l * k}px, ${dy / l * k}px)`;
  }), { passive: true });
}
