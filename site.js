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
// In the short tour each pillar has a single slot, followed by the line-art finale.
// A topic replaces the content of its slot without adding scroll distance.
const chapters = Array.from(document.querySelectorAll('.chapter')).filter((chapter) => {
  chapter.hidden =
    !fullTour && !['home', 'alexa', 'leadership', 'energy', 'work', 'about'].includes(chapter.id);
  return !chapter.hidden;
});
const topicMap = $('#topics');
const openTopics = $('#open-topics');
openTopics.setAttribute('aria-haspopup', 'dialog');
openTopics.addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  topicMap.showModal();
  syncAnimation();
});
topicMap.addEventListener('close', syncAnimation);
topicMap.addEventListener('click', (e) => {
  const bounds = topicMap.getBoundingClientRect();
  const outside =
    e.clientX < bounds.left ||
    e.clientX > bounds.right ||
    e.clientY < bounds.top ||
    e.clientY > bounds.bottom;
  if (e.target.closest('a') || (e.target === topicMap && outside)) topicMap.close();
});
const colors = chapters.map((chapter) => chapter.dataset.accent || '#41beff');
const rail = $('.rail'),
  step = $('#step'),
  footer = $('footer');
function setStop(link, chapter) {
  link.href = '#' + chapter.id;
  link.setAttribute('aria-label', chapter.getAttribute('aria-label'));
  chapter.style.setProperty('--acid', chapter.dataset.accent || '#41beff');
}
const stops = chapters.map((chapter) => {
  const link = document.createElement('a');
  setStop(link, chapter);
  rail.append(link);
  return link;
});
rail.style.setProperty('--chapter-count', chapters.length);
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
  const nextChapter = chapters[next];
  const heading = {
    experience: 'Professional work',
    leadership: 'How I Lead',
    personal: 'Personal projects',
  };
  step.firstElementChild.textContent =
    nextChapter.dataset.pillar !== chapter.dataset.pillar && nextChapter.dataset.pillar
      ? heading[nextChapter.dataset.pillar]
      : labels[nextChapter.id] || (nextChapter.id === 'work' ? 'Line art' : 'Next topic');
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
  if (flow) setSolidVisible(index === 0);
  changeChapter(index);
  if (!flow && progress > last - 2.8) loadTiger();
  // In document flow the controls draw on input. Scrolling only updates navigation.
  if (flow && !refreshFlow) return;
  refreshFlow = false;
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
let refreshFlow = true;
function measure() {
  refreshFlow = true;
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
function visit(hash, instant = false, focusTopic = false) {
  const target = document.getElementById(hash.slice(1));
  if (!target?.matches('.chapter')) return;
  let index = chapters.indexOf(target);
  if (index < 0) {
    if (target.hasAttribute('data-extended')) {
      location.reload();
      return;
    }
    index = chapters.findIndex((ch) => ch.dataset.pillar === target.dataset.pillar);
    chapters[index].hidden = true;
    target.hidden = false;
    chapters[index] = target;
    colors[index] = target.dataset.accent;
    setStop(stops[index], target);
    active = -1;
    measure();
    if (!reduced) target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280 });
  }
  go(index, instant);
  if (focusTopic) {
    const focus = () =>
      target.querySelector('.topics a[aria-current]')?.focus({ preventScroll: true });
    if (flow || index === active || reduced) {
      update();
      focus();
    } else window.addEventListener('scrollend', focus, { once: true });
  }
}
function restore() {
  if (['#news', '#bio', '#research', '#contact'].includes(location.hash)) {
    location.replace('archive/2012/' + location.hash);
    return;
  }
  visit(location.hash || '#home', true);
}
document.addEventListener('click', (e) => {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (!document.getElementById(anchor.hash.slice(1))?.matches('.chapter')) return;
  e.preventDefault();
  if (anchor.hash !== location.hash) history.pushState(null, '', anchor.hash);
  visit(anchor.hash, false, !!anchor.closest('.topics,dialog') && e.detail === 0);
});
history.scrollRestoration = 'manual';
window.addEventListener('popstate', restore);
window.addEventListener('keydown', (e) => {
  if (
    topicMap.open ||
    e.defaultPrevented ||
    e.target.matches('input,select') ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey
  )
    return;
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
window.addEventListener('motionchange', () => {
  const index = active;
  reduced = viewing.reduced;
  prepareRenderer();
  togglePause(reduced);
  sizeObserver.disconnect();
  if (!viewing.static) sizeObserver.observe(homeScene);
  active = -1;
  measure();
  go(index, true);
  update();
});
window.addEventListener('resize', measure);
document.fonts.ready.then(measure);
document.querySelector('.random').addEventListener('click', measure);
measure();
restore();
