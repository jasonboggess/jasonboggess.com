
const pages = {news: 'news2.html', bio: 'bio.html', research: 'research.html', contact: 'contact.html'};
function tab() {
  const key = location.hash.slice(1);
  const active = Object.hasOwn(pages, key) ? key : 'news';
  document.getElementById('contentFrame').src = pages[active];
  for (const link of document.querySelectorAll('#tabRow a')) {
    link.style.backgroundColor = link.hash === '#' + active ? '#4287A2' : '#214451';
  }
}
window.addEventListener('hashchange', tab);
tab();
