const tabs = [...document.querySelectorAll<HTMLElement>('.rtab')];
const figs = [...document.querySelectorAll<HTMLElement>('.rstack figure')];
if (tabs.length) {
  let parado = matchMedia('(prefers-reduced-motion: reduce)').matches, visible = false, i = 0, timer = 0;
  const ir = (n: number) => {
    i = n;
    clearTimeout(timer);
    tabs.forEach((t, k) => {
      t.classList.remove('auto');
      t.classList.toggle('on', k === n);
      t.querySelector('.rhead')?.setAttribute('aria-expanded', String(k === n));
    });
    figs.forEach((f, k) => f.classList.toggle('on', k === n));
    if (!parado && visible) {
      void tabs[n].offsetWidth;
      tabs[n].classList.add('auto');
      timer = window.setTimeout(() => ir((n + 1) % tabs.length), 6500);
    }
  };
  tabs.forEach((t, k) => t.querySelector('.rhead')?.addEventListener('click', () => { parado = true; ir(k); }));
  const sec = document.querySelector('#recorrido');
  if (sec && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; ir(i); }), { threshold: .35 }).observe(sec);
  }
  ir(0);
}
