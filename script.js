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

// Sons: criados no navegador, só depois de um clique
const sound = (() => {
  let ctx, on = true;
  try { on = localStorage.getItem('sons') !== 'nao'; } catch {}
  const ready = () => {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const env = (c, t, vol, len) => {
    const g = c.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .015);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    g.connect(c.destination);
    return g;
  };
  const tone = (c, t, from, to, len, vol, type = 'sine') => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    o.connect(env(c, t, vol, len));
    o.start(t); o.stop(t + len + .02);
  };
  // Quack: som áspero que passa por dois filtros, como a "boca" do pato
  const quack = (c, t, f = 290, len = .19, vol = .3) => {
    const o = c.createOscillator(), out = env(c, t, vol, len);
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * .85, t);
    o.frequency.linearRampToValueAtTime(f, t + .035);
    o.frequency.exponentialRampToValueAtTime(f * .62, t + len);
    [[1150, 5, 1], [2350, 7, .5]].forEach(([hz, q, v]) => {
      const b = c.createBiquadFilter(), g = c.createGain();
      b.type = 'bandpass'; b.Q.value = q; g.gain.value = v;
      b.frequency.setValueAtTime(hz * .8, t);
      b.frequency.linearRampToValueAtTime(hz, t + .05);
      b.frequency.linearRampToValueAtTime(hz * .65, t + len);
      o.connect(b).connect(g).connect(out);
    });
    o.start(t); o.stop(t + len + .02);
  };
  const list = {
    feliz: (c, t) => { quack(c, t, 310, .14); quack(c, t + .16, 350, .18); },
    sono: (c, t) => quack(c, t, 190, .42, .22),
    bravo: (c, t) => [0, .12, .24].forEach(d => quack(c, t + d, 250, .12, .34)),
    calmo: (c, t) => quack(c, t),
    clique: (c, t) => tone(c, t, 420, 720, .09, .07),
    nuvem: (c, t) => tone(c, t, 240, 110, .22, .12),
    sol: (c, t) => [660, 880, 1320].forEach((f, i) => tone(c, t + i * .07, f, f, .3, .06, 'triangle')),
    liga: (c, t) => quack(c, t, 320, .15),
  };
  return {
    list,
    get on() { return on; },
    set on(v) { on = v; try { localStorage.setItem('sons', v ? 'sim' : 'nao'); } catch {} },
    play(n) { if (!on) return; try { const c = ready(); list[n](c, c.currentTime + .01); } catch {} },
  };
})();
document.querySelectorAll('.snd').forEach(b => {
  b.hidden = false;
  b.setAttribute('aria-pressed', sound.on);
  b.addEventListener('click', () => { sound.on = !sound.on; b.setAttribute('aria-pressed', sound.on); sound.play('liga'); });
});
document.querySelectorAll('.btn, .card, .feature, .next').forEach(b => b.addEventListener('click', () => sound.play('clique')));
document.querySelectorAll('.cl').forEach(e => e.addEventListener('click', () => sound.play('nuvem')));
document.querySelector('.sun')?.addEventListener('click', () => sound.play('sol'));

// Skills: no celular, tocar mostra onde cada uma foi usada
document.querySelectorAll('button.chip').forEach(b => b.addEventListener('click', () => {
  const was = b.classList.contains('open');
  document.querySelectorAll('button.chip.open').forEach(x => x.classList.remove('open'));
  if (!was) { b.classList.add('open'); sound.play('clique'); }
}));
document.addEventListener('click', e => { if (!e.target.closest('button.chip')) document.querySelectorAll('button.chip.open').forEach(x => x.classList.remove('open')); });

// Pato: muda de humor e pula ao clicar
const moods = ['feliz', 'sono', 'bravo', 'calmo'];
document.querySelectorAll('.duckbtn').forEach(b => {
  let i = 0;
  const d = b.querySelector('.duck');
  b.addEventListener('click', () => {
    d.dataset.m = moods[i++ % moods.length];
    sound.play(d.dataset.m);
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
