const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const conMouse = matchMedia('(hover: hover) and (pointer: fine)').matches && !quieto;

// títulos de sección que suben palabra por palabra (el texto queda igual para lectores de pantalla)
document.querySelectorAll<HTMLElement>('.tit h2, .pcard h2').forEach(h => {
  h.classList.add('palabras', 'rv');
  h.innerHTML = (h.textContent ?? '').trim().split(/\s+/).map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
});

// las listas con tilde entran una por una
document.querySelectorAll<HTMLElement>('.lista').forEach(l => {
  l.classList.add('rv');
  l.querySelectorAll<HTMLElement>('li').forEach((li, k) => li.style.setProperty('--k', String(k)));
});

// aparición suave al bajar
const els = document.querySelectorAll('.rv');
if (quieto || !('IntersectionObserver' in window)) {
  els.forEach(e => e.classList.add('in'));
} else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => io.observe(e));
}

// barra superior: se achica y toma sombra al bajar
const nav = document.querySelector('.nav');
const alBajar = () => nav?.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', alBajar, { passive: true });
alBajar();

const projectColors: Record<string, string> = {
  gestia: '#0B2E33',
  trato: '#14234A',
  servia: '#2C1A48',
  almacen360: '#38251A',
};
const projectButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-project-select]')];
const projectViews = [...document.querySelectorAll<HTMLElement>('[data-project-view]')];
const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

projectButtons.forEach(button => button.addEventListener('click', () => {
  const project = button.dataset.projectSelect;
  const color = project ? projectColors[project] : undefined;
  const view = projectViews.find(candidate => candidate.dataset.projectView === project);
  if (!project || !color || !view) {
    console.error('No se pudo cambiar el proyecto destacado: falta su tema o su vista.');
    return;
  }

  document.documentElement.dataset.project = project;
  projectButtons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
  projectViews.forEach(candidate => { candidate.hidden = candidate !== view; });
  themeColorMeta?.setAttribute('content', color);
}));

// el link de la sección que estás mirando queda marcado
const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav nav a[href^="#"]')];
const secs = links.map(a => document.querySelector<HTMLElement>(a.getAttribute('href')!)).filter((s): s is HTMLElement => !!s);
if (secs.length && 'IntersectionObserver' in window) {
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => so.observe(s));
}

if (conMouse) {
  // botones "magnéticos": siguen un poco al mouse
  document.querySelectorAll<HTMLElement>('.btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 22}px ${((e.clientY - r.top) / r.height - .5) * 14}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  // las tarjetas se iluminan donde pasa el mouse
  document.querySelectorAll<HTMLElement>('.fcard, .vcard').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // portada: las capturas se inclinan hacia el mouse y una luz lo sigue
  const hero = document.querySelector<HTMLElement>('.hero');
  const vis = hero?.querySelector<HTMLElement>('.herovis');
  if (hero && vis) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      vis.style.transform = `perspective(1600px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg)`;
      hero.style.setProperty('--hx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--hy', `${e.clientY - r.top}px`);
    });
    hero.addEventListener('pointerleave', () => { vis.style.transform = ''; });
  }
}
