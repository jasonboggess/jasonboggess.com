const $ = (selector) => document.querySelector(selector);
function smooth(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
const compare = $('.drawing input'),
  sun = $('#sun'),
  saving = $('#saving');
const bars = saving
  ? Array.from({ length: 22 }, (_, i) => {
      const bar = document.createElement('i');
      bar.style.setProperty('--hue', 16 - i * 1.1 + 'deg');
      $('.bars').append(bar);
      return bar;
    })
  : [];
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
if (compare) compare.oninput = () => drawTiger(+compare.value);
if (sun)
  sun.oninput = () => {
    sun.dataset.hour = sun.value;
    updateDay(+sun.value);
  };
if (saving) saving.oninput = () => updateSavings(+saving.value);
compare?.oninput();
sun?.oninput();
saving?.oninput();
const questions = [
  'Can I teach a houseplant to code?',
  'Is a hot dog a sandwich?',
  'How many tiny hats fit on the moon?',
  'Do robots get goosebumps?',
];
let question = 0;
if ($('.random'))
  $('.random').onclick = () => {
    $('.bubble span').textContent = 'Question 0' + (question + 1);
    $('.bubble p').textContent = questions[question];
    question = (question + 1) % questions.length;
  };
$('.random')?.click();
