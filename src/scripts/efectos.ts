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
const projectViews = [...document.querySelectorAll<HTMLElement>('[data-project-view]')];
const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const hero = document.querySelector<HTMLElement>('.hero');
const previousProject = document.querySelector<HTMLButtonElement>('[data-project-previous]');
const nextProject = document.querySelector<HTMLButtonElement>('[data-project-next]');
let activeProjectIndex = projectViews.findIndex(view => view.classList.contains('is-active'));
if (activeProjectIndex < 0 && projectViews.length) activeProjectIndex = 0;
let projectRotation: number | undefined;
let projectTransitioning = false;
const projectFadeDuration = 1500;

const stopProjectRotation = () => {
  if (projectRotation !== undefined) {
    clearInterval(projectRotation);
    projectRotation = undefined;
  }
};

const activateProject = (index: number): boolean => {
  const incoming = projectViews[index];
  const project = incoming?.dataset.projectView;
  const color = project ? projectColors[project] : undefined;
  if (!incoming || !project || !color) {
    console.error('No se pudo mostrar el proyecto destacado: falta su tema o su vista.');
    stopProjectRotation();
    return false;
  }

  if (index === activeProjectIndex) return true;
  if (projectTransitioning) return false;

  const outgoing = projectViews[activeProjectIndex];
  if (!outgoing) {
    console.error('No se pudo mostrar el proyecto destacado: no hay una vista activa.');
    stopProjectRotation();
    return false;
  }

  projectTransitioning = true;
  incoming.classList.add('is-active');
  incoming.setAttribute('aria-hidden', 'false');
  outgoing.setAttribute('aria-hidden', 'true');
  if (previousProject) previousProject.disabled = true;
  if (nextProject) nextProject.disabled = true;

  const easing = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  const fadeIn = incoming.animate(
    [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: projectFadeDuration, easing, fill: 'both' },
  );
  const fadeOut = outgoing.animate(
    [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-12px)' }],
    { duration: projectFadeDuration, easing, fill: 'both' },
  );

  document.documentElement.dataset.project = project;
  themeColorMeta?.setAttribute('content', color);
  activeProjectIndex = index;
  window.setTimeout(() => {
    outgoing.classList.remove('is-active');
    fadeIn.cancel();
    fadeOut.cancel();
    if (previousProject) previousProject.disabled = false;
    if (nextProject) nextProject.disabled = false;
    projectTransitioning = false;
  }, projectFadeDuration);
  return true;
};

const startProjectRotation = () => {
  stopProjectRotation();
  if (projectViews.length < 2 || document.hidden || hero?.matches(':hover') || (hero && hero.contains(document.activeElement))) return;
  projectRotation = window.setInterval(() => {
    activateProject((activeProjectIndex + 1) % projectViews.length);
  }, 14000);
};

if (projectViews.length > 1) {
  activateProject(activeProjectIndex);
  const moveProject = (direction: -1 | 1) => {
    stopProjectRotation();
    if (activateProject((activeProjectIndex + direction + projectViews.length) % projectViews.length)) {
      startProjectRotation();
    }
  };
  previousProject?.addEventListener('click', () => moveProject(-1));
  nextProject?.addEventListener('click', () => moveProject(1));
  hero?.addEventListener('pointerenter', stopProjectRotation);
  hero?.addEventListener('pointerleave', startProjectRotation);
  hero?.addEventListener('focusin', stopProjectRotation);
  hero?.addEventListener('focusout', () => window.setTimeout(startProjectRotation, 0));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopProjectRotation();
    else startProjectRotation();
  });
  startProjectRotation();
}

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
  document.querySelectorAll<HTMLElement>('.fcard, .vcard, .producto-card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
      if (c.matches('.producto-card')) {
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--rx', `${-y * 3}deg`);
        c.style.setProperty('--ry', `${x * 3}deg`);
      }
    });
    c.addEventListener('pointerleave', () => {
      c.style.removeProperty('--rx');
      c.style.removeProperty('--ry');
    });
  });

  // portada: las capturas se inclinan hacia el mouse y una luz lo sigue
  const hero = document.querySelector<HTMLElement>('.hero');
  const vis = hero?.querySelector<HTMLElement>('.herovis');
  const heroPlane = hero?.querySelector<HTMLElement>('.hero-plane');
  if (hero && vis) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      vis.style.transform = `perspective(1600px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg)`;
      heroPlane?.style.setProperty('--px', String(x));
      heroPlane?.style.setProperty('--py', String(y));
      hero.style.setProperty('--hx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--hy', `${e.clientY - r.top}px`);
    });
    hero.addEventListener('pointerleave', () => { vis.style.transform = ''; });
  }
}
