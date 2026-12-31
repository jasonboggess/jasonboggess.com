const filters = document.querySelector('.filters');
const tiles = document.querySelectorAll('.tiles li');
filters.hidden = false;
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const topic = selected.textContent.trim();
  for (const button of filters.children) button.setAttribute('aria-pressed', button === selected);
  for (const tile of tiles)
    tile.hidden = topic !== 'All' && !tile.dataset.topics.split(' ').includes(topic);
  for (const section of document.querySelectorAll('.collection'))
    section.hidden = !section.querySelector('li:not([hidden])');
});
