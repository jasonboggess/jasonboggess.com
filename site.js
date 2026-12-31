const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Denver',
  hour: 'numeric',
  minute: '2-digit',
});
function setClock() {
  $('.place time').textContent = clock.format(new Date());
}
setClock();
setInterval(setClock, 15000);

// One native scroll distance drives the camera, copy, controls and navigation.
const fullTour =
  new URLSearchParams(location.search).get('tour') === 'all' ||
  document.getElementById(location.hash.slice(1))?.hasAttribute('data-extended');
const chapters = Array.from(document.querySelectorAll('.chapter')).filter((chapter) => {
  chapter.hidden = !fullTour && chapter.hasAttribute('data-extended');
  return !chapter.hidden;
});
const teamIndex = chapters.findIndex((chapter) => chapter.id === 'leadership');
const colors = chapters.map((chapter) => chapter.dataset.accent || '#95f86d');
const rail = $('.rail'),
  step = $('#step'),
  footer = $('footer');
const stops = chapters.map((chapter, i) => {
  const link = document.createElement('a');
  link.href = '#' + chapter.id;
  link.setAttribute('aria-label', chapter.getAttribute('aria-label'));
  rail.append(link);
  chapter.style.setProperty('--acid', colors[i]);
  return link;
});
const last = chapters.length - 1;
document.documentElement.style.setProperty('--journey', last * 140 + 'svh');
const desktop = matchMedia('(min-width:801px), (min-width:641px) and (orientation:landscape)');
let active = -1,
  flow = false,
  unit = 0,
  pending = false;
function changeChapter(index) {
  if (index === active) return;
  active = index;
  stops.forEach((stop, i) => {
    if (i === index) stop.setAttribute('aria-current', 'step');
    else stop.removeAttribute('aria-current');
  });
  document.documentElement.style.setProperty('--acid', colors[index]);
  const chapter = chapters[index];
  for (const a of document.querySelectorAll('header nav [data-pillar]')) {
    if (a.dataset.pillar === chapter.dataset.pillar) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
  step.hidden = !index;
  const next = (index + 1) % stops.length;
  step.href = stops[next].hash;
  const labels = {
    home: 'Back to top',
    about: 'About',
    leadership: 'How I Lead',
    energy: 'Personal projects',
    thesis: 'Research',
  };
  step.firstElementChild.textContent = labels[chapters[next].id] || 'Next project';
  step.lastElementChild.textContent = index === last ? '↑' : '↓';
  footer.classList.toggle('inside', !!index);
  $('.actions').hidden = index > 0 && (!chapter.querySelector('.sculpture') || reduced || flow);
}
function position(el, opacity, transform) {
  el.style.opacity = opacity;
  el.style.transform = reduced || flow || !render ? 'none' : transform;
}
function update() {
  pending = false;
  let progress = clamp(scrollY / Math.max(1, unit), 0, last);
  if (flow) {
    progress = chapters.reduce(
      (current, ch, i) => (ch.getBoundingClientRect().top < innerHeight * 0.5 ? i : current),
      0,
    );
  }
  const index = Math.round(progress);
  changeChapter(index);
  if (!flow && progress > last - 2.8) loadTiger();
  journey.draw(progress);
  chapters.forEach((chapter, i) => {
    const delta = progress - i,
      dist = Math.abs(delta);
    const still = reduced || !render;
    const visible = flow || (still ? i === index : dist < 0.72);
    chapter.style.visibility = visible ? 'visible' : 'hidden';
    chapter.inert = !flow && i !== index;
    if (!visible) return;
    const text = chapter.firstElementChild,
      art = chapter.lastElementChild;
    const fade = flow || still ? 1 : 1 - smooth(0.13, 0.39, dist);
    art.style.setProperty('--controls', flow || still ? 1 : 1 - smooth(0.06, 0.23, dist));
    const move = smooth(0.12, 0.47, dist) * Math.sign(delta);
    position(text, fade, 'translateY(' + -move * 9 + 'svh)');
    const alpha = flow || still ? 1 : 1 - smooth(0.11, 0.265, dist);
    art.style.opacity = alpha;
    if (i === 0) art.style.transform = desktop.matches ? 'translate(-50%,-50%)' : 'none';
    const arrival = flow || still ? 1 : smooth(-0.32, -0.06, delta);
    experiments.get(chapter.id)?.(arrival);
    if (chapter.id === 'work') drawTiger(100 + (+compare.value - 100) * arrival);
    if (chapter.id === 'energy') {
      const t = Math.round((6 + (+sun.value - 6) * arrival) * 4) / 4;
      if (t !== Number(sun.dataset.hour)) {
        updateDay(t);
        sun.dataset.hour = t;
      }
    }
    if (chapter.id === 'calculator') updateSavings(+saving.value, arrival);
  });
}
function loadTiger() {
  for (const img of document.querySelectorAll('.drawing img[data-src]')) {
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  }
}
// In the short-screen layout sections scroll in normal document flow.
if ('IntersectionObserver' in window) {
  const preload = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && flow) {
        loadTiger();
        preload.disconnect();
      }
    },
    { rootMargin: '100% 0px' },
  );
  preload.observe($('.drawing'));
} else loadTiger();
saving.addEventListener('input', journey.invalidate);
function measure() {
  flow = getComputedStyle($('.stage')).position !== 'fixed';
  journey.layout();
  unit = (document.documentElement.scrollHeight - innerHeight) / last;
  update();
}
function go(index, instant = false) {
  if (index >= last - 2) loadTiger();
  const top = flow ? scrollY + chapters[index].getBoundingClientRect().top : index * unit;
  window.scrollTo({ top, behavior: reduced || instant ? 'instant' : 'smooth' });
}
function restore() {
  if (['#news', '#bio', '#research', '#contact'].includes(location.hash)) {
    location.replace('archive/2012/' + location.hash);
    return;
  }
  // A legacy deep link may be entered while the shorter tour is already open.
  if (document.getElementById(location.hash.slice(1))?.matches('.chapter[hidden]')) {
    location.reload();
    return;
  }
  const to = stops.findIndex((a) => a.hash === location.hash);
  if (to !== -1) go(to, true);
  else if (!location.hash && active > 0) go(0, true);
}
document.addEventListener('click', (e) => {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const to = stops.findIndex((a) => a.hash === anchor.hash);
  if (to === -1) return;
  e.preventDefault();
  if (anchor.hash !== location.hash) history.pushState(null, '', anchor.hash);
  go(to);
});
window.addEventListener('popstate', restore);
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.target.matches('input') || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape') go(0);
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    go(clamp(active + (e.key === 'ArrowRight' ? 1 : -1), 0, last));
  }
});
window.addEventListener(
  'scroll',
  () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  },
  { passive: true },
);
window.addEventListener('resize', measure);
document.fonts.ready.then(measure);
document.querySelector('.random').addEventListener('click', measure);
measure();
restore();
