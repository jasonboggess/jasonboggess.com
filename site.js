const $ = (selector) => document.querySelector(selector);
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

const compare = $('.drawing input'),
  sun = $('#sun'),
  saving = $('#saving');
const bars = Array.from({ length: 22 }, (_, i) => {
  const bar = document.createElement('i');
  bar.style.setProperty('--hue', 36 - i * 3 + 'deg');
  $('.bars').append(bar);
  return bar;
});
let previousSplit;
function drawTiger(value) {
  if (value === previousSplit) return;
  previousSplit = value;
  $('.drawing').style.setProperty('--pos', value + '%');
  $('.drawing img+img').style.clipPath = 'inset(0 ' + (50 + (50 - value) / 1.075) + '% 0 0)';
  compare.setAttribute('aria-valuetext', Math.round(value) + '% points');
}
function updateDay(t) {
  const x = (t - 6) / 14,
    hr = Math.floor(t);
  const time =
    (hr % 12 || 12) +
    ':' +
    String(Math.round(60 * (t - hr))).padStart(2, '0') +
    (hr < 12 ? ' AM' : ' PM');
  $('#hour').textContent = time;
  $('.energy output').textContent = (8.4 * Math.sin(x * Math.PI) ** 1.5).toFixed(1) + ' kW';
  sun.setAttribute('aria-valuetext', time + ' · ' + $('.energy output').textContent);
  drawSun(x);
}
let previousAmount, previousFraction;
function updateSavings(n, f = 1) {
  if (n === previousAmount && f === previousFraction) return;
  previousAmount = n;
  previousFraction = f;
  $('.cash output').textContent = '$' + Math.round(n * 52 * f).toLocaleString('en-US');
  $('.cash strong').textContent = '$' + n + ' per week';
  saving.setAttribute('aria-valuetext', $('.cash strong').textContent);
  bars.forEach((bar, i) => {
    const k = (i + 1) / bars.length;
    bar.style.height = 100 * k * Math.sqrt(n / 150) * smooth(0, 0.4, f - 0.6 * k) + '%';
  });
}
compare.oninput = () => drawTiger(+compare.value);
sun.oninput = () => {
  sun.dataset.hour = sun.value;
  updateDay(+sun.value);
};
saving.oninput = () => updateSavings(+saving.value);
compare.oninput();
sun.oninput();
saving.oninput();
const questions = [
  'Can I teach a houseplant to code?',
  'Is a hot dog a sandwich?',
  'How many tiny hats fit on the moon?',
  'Do robots get goosebumps?',
];
let question = 0;
$('.random').onclick = () => {
  $('.bubble span').textContent = 'Question 0' + (question + 1);
  $('.bubble p').textContent = questions[question];
  question = (question + 1) % questions.length;
};
$('.random').click();

// One native scroll distance drives the camera, copy, controls and navigation.
const chapters = Array.from(document.querySelectorAll('.chapter'));
const colors = ['#82cbff', '#7adfff', '#ffac58', '#57f4cd', '#c7a3ff', '#82cbff'];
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
const desktop = matchMedia('(min-width:801px), (min-width:641px) and (orientation:landscape)');
let active = -1,
  flow = false,
  unit = 0,
  pending = false;
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
function changeChapter(index) {
  if (index === active) return;
  active = index;
  stops.forEach((stop, i) => {
    if (i === index) stop.setAttribute('aria-current', 'step');
    else stop.removeAttribute('aria-current');
  });
  document.documentElement.style.setProperty('--acid', colors[index]);
  for (const a of document.querySelectorAll('header nav a')) {
    if (
      (a.hash === '#work' && index > 0 && index < last) ||
      (a.hash === '#about' && index === last)
    )
      a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
  step.hidden = !index;
  step.href = stops[(index + 1) % stops.length].hash;
  step.firstElementChild.textContent =
    index === last ? 'Back to top' : index === last - 1 ? 'About' : 'Next project';
  step.lastElementChild.textContent = index === last ? '↑' : '↓';
  footer.classList.toggle('inside', !!index);
  $('.actions').hidden = !!index;
}
function position(el, opacity, transform) {
  el.style.opacity = opacity;
  el.style.transform = reduced || flow ? 'none' : transform;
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
  const phase = progress % 1;
  const flight = smooth(0.13, 0.85, phase);
  if (!reduced && !flow) flyThrough(flight, Math.floor(progress), colors);
  setSolidVisible(flow || progress < 0.72);
  const zoom = reduced || flow ? 0 : smooth(0.01, 0.64, progress);
  if (travel !== zoom) {
    travel = zoom;
    paint();
  }
  chapters.forEach((chapter, i) => {
    const delta = progress - i,
      dist = Math.abs(delta);
    const visible = flow || (reduced ? i === index : dist < 0.72);
    chapter.style.visibility = visible ? 'visible' : 'hidden';
    chapter.inert = !flow && i !== index;
    if (!visible) return;
    const text = chapter.firstElementChild,
      art = chapter.lastElementChild;
    const fade = flow || reduced ? 1 : 1 - smooth(0.22, 0.42, dist);
    art.style.setProperty('--controls', flow || reduced ? 1 : 1 - smooth(0.19, 0.34, dist));
    const move = smooth(0.18, 0.54, dist) * Math.sign(delta);
    position(text, fade, 'translateY(' + -move * 10 + 'svh) scale(' + (1 + move * 0.11) + ')');
    const outgoing = delta > 0;
    const k = outgoing ? smooth(0.09, 0.71, dist) : smooth(0.12, 0.84, dist);
    const alpha =
      flow || reduced
        ? 1
        : outgoing
          ? 1 - smooth(0.29, i === 0 ? 0.56 : 0.54, dist)
          : 1 - smooth(0.28, 0.57, dist);
    const scale = outgoing ? 1 + (i === 0 ? 4.8 : i === 4 ? 0.8 : 2.55) * k * k : 1 - 0.94 * k;
    const wide = desktop.matches;
    const base = i === 0 && wide ? 'translate(-50%,-50%) ' : '';
    const tx = wide ? -k * 23 : 0,
      ty = wide ? 0 : k * 19;
    const transform =
      'translate(' +
      tx +
      'vw,' +
      ty +
      'svh) scale(' +
      scale +
      ') rotate(' +
      (i === 0 ? 0 : move * 9) +
      'deg)';
    position(art, alpha, base + transform);
    if (i === 0 && (reduced || flow)) art.style.transform = wide ? 'translate(-50%,-50%)' : 'none';
    const arrival = flow || reduced ? 1 : smooth(-0.6, -0.14, delta);
    if (i === 1) drawTiger(100 + (+compare.value - 100) * arrival);
    if (i === 2) {
      const t = Math.round((6 + (+sun.value - 6) * arrival) * 4) / 4;
      if (t !== Number(sun.dataset.hour)) {
        updateDay(t);
        sun.dataset.hour = t;
      }
    }
    if (i === 3) updateSavings(+saving.value, arrival);
  });
}
function measure() {
  flow = getComputedStyle($('.stage')).position !== 'fixed';
  unit = (document.documentElement.scrollHeight - innerHeight) / last;
  update();
}
function go(index, instant = false) {
  const top = flow ? scrollY + chapters[index].getBoundingClientRect().top : index * unit;
  window.scrollTo({ top, behavior: reduced || instant ? 'instant' : 'smooth' });
}
function restore() {
  if (['#news', '#bio', '#research', '#contact'].includes(location.hash)) {
    location.replace('archive/2012/' + location.hash);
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
measure();
restore();
