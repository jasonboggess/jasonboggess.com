
const slides = document.querySelectorAll('.slide');
let current = 0;
for (const button of document.querySelectorAll('.prev, .next')) {
  button.onclick = event => {
    event.preventDefault();
    current = (current + (button.classList.contains('next') ? 1 : -1) + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.style.display = i === current ? 'block' : 'none');
  };
}
