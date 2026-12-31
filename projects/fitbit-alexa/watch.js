const controls = document.querySelector('.requests');
const watch = document.querySelector('.voice-demo');
const value = watch.querySelector('#value');
const caption = watch.querySelector('#caption');
const request = watch.querySelector('#request');
const statusText = watch.querySelector('.voice-status');
const examples = {
  weather: ['what’s the weather?', '72°F', 'Partly cloudy'],
  timer: ['set a 30-second timer.', '0:30', 'Timer'],
  alarm: ['set an alarm for 7 AM.', '7:00', 'AM · Alarm set'],
};
let interval;

controls.addEventListener('click', (event) => {
  const selected = event.target.closest('button');
  if (!selected) return;
  clearInterval(interval);
  const action = selected.dataset.action;
  for (const button of controls.children) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  const [question, result, label] = examples[action];
  request.textContent = '“Alexa, ' + question + '”';
  watch.dataset.view = action;
  value.textContent = result;
  caption.textContent = label;
  statusText.textContent = 'Simulation. ' + request.textContent + ' ' + result + ' ' + label;
  for (const wave of watch.querySelector('.waves').getAnimations()) {
    wave.currentTime = 0;
    wave.play();
  }
  if (action !== 'timer') return;
  const deadline = Date.now() + 30000;
  interval = setInterval(() => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    value.textContent = '0:' + String(seconds).padStart(2, '0');
    if (!seconds) {
      clearInterval(interval);
      caption.textContent = 'Time’s up';
      statusText.textContent = 'Simulation. Time’s up.';
    }
  }, 250);
});
controls.hidden = false;
