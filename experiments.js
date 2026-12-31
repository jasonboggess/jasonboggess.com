// Original isometric print preview. Project each visible face in depth order.
function printPreview(slider) {
  const canvas = document.querySelector('#print-preview');
  const ctx = canvas.getContext('2d');
  const cubes = [];
  const point = (x, y, z) => [500 + (x - y) * 30, 268 + (x + y) * 14 - z * 33];
  function polygon(corners, fill, stroke) {
    ctx.beginPath();
    corners.forEach(([x, y, z]) => ctx.lineTo(...point(x, y, z)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  // A stepped arch between two towers. Each entry specifies a horizontal slice.
  for (let x = 0; x < 21; x++)
    for (let y = 0; y < 7; y++) {
      const end = Math.min(x, 20 - x);
      for (let z = 0; z < 12; z++) {
        const tower = end < 5 && (z < 9 || end === 0 || end === 4 || y === 0 || y === 6);
        const crenel = (x + y) % 2 === 0;
        const opening = end >= 5 && z >= Math.min(7, 3 + end - 5) && z <= 7;
        const rail = (y === 1 || y === 5) && z === 8;
        const window = end === 2 && z >= 5 && z <= 7;
        if ((tower && !window && (z < 11 || crenel)) || ((opening || rail) && y >= 1 && y <= 5))
          cubes.push([x, y, z]);
      }
    }
  cubes.sort(([a, b, c], [x, y, z]) => a + b + c - x - y - z);
  let previous;
  return (f) => {
    const layer = Math.max(1, Math.round(f * slider.value));
    if (layer === previous) return;
    previous = layer;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(1.07, 0, 0, 1.07, -160, 126);
    ctx.lineWidth = 1.1;
    for (let i = -2; i < 23; i++)
      for (let j = -2; j < 9; j++) {
        polygon(
          [
            [i, j, 0],
            [i + 1, j, 0],
            [i + 1, j + 1, 0],
            [i, j + 1, 0],
          ],
          '#04151b',
          '#145365',
        );
      }
    for (const [x, y, z] of cubes) {
      if (z >= layer) continue;
      const a = [x, y, z + 1],
        b = [x + 1, y, z + 1],
        c = [x + 1, y + 1, z + 1],
        d = [x, y + 1, z + 1];
      const e = [x + 1, y + 1, z];
      const hue = 218 - z * 2.7 + x * 0.65;
      const tone = (l) => 'hsl(' + hue + ' 84% ' + l + '%)';
      polygon([d, c, e, [x, y + 1, z]], tone(24 + z * 1.8), '#072b43');
      polygon([b, c, e, [x + 1, y, z]], tone(11 + z * 1.7), '#062135');
      polygon([a, b, c, d], z === layer - 1 ? '#c5edff' : tone(51 + z * 1.5), '#227eff');
    }
    const output = document.querySelector('[for="layers"]');
    output.textContent = 'Layer ' + layer + ' / 12';
    slider.setAttribute('aria-valuetext', output.textContent);
  };
}

// Synthetic anatomy and a fixed noise field. Noise amplitude falls with 1/sqrt(N)
// to illustrate averaging of aligned frames, independent of the thesis data.
function retinalPreview(slider) {
  const canvas = document.querySelector('#fundus');
  const c = canvas.getContext('2d');
  let seed = 101;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  c.save();
  c.translate(550, 400);
  const disk = c.createRadialGradient(-90, -20, 18, 0, 0, 340);
  ['#ffcc74', '#ff7737', '#e74a28', '#b52125', '#500e25', '#140813'].forEach((color, i) =>
    disk.addColorStop(i / 5, color),
  );
  c.fillStyle = disk;
  c.beginPath();
  c.arc(0, 0, 340, 0, Math.PI * 2);
  c.fill();
  c.clip();
  const disc = c.createRadialGradient(-99, 0, 0, -99, 0, 65);
  disc.addColorStop(0, '#fffbd4');
  disc.addColorStop(0.6, '#ffe08d');
  disc.addColorStop(1, '#ffbc4c00');
  c.fillStyle = disc;
  c.fillRect(-168, -70, 140, 140);
  function vein(x, y, a, width, steps, depth) {
    for (let i = 0; i < steps; i++) {
      const oldX = x,
        oldY = y;
      a += (rand() - 0.5) * 0.36;
      if (depth === 0 && i < 13) a += Math.cos(a) * -Math.sign(a) * 0.011;
      x += Math.cos(a) * 12;
      y += Math.sin(a) * 12;
      c.beginPath();
      c.moveTo(oldX, oldY);
      c.lineTo(x, y);
      c.lineCap = 'round';
      c.lineWidth = width * (1 - i / steps) + 0.7;
      c.strokeStyle = depth === 0 ? '#6e1824' : '#821627b0';
      c.stroke();
      if (depth < 3 && i % 5 === 3)
        vein(
          x,
          y,
          a + (rand() < 0.5 ? -1 : 1) * (0.45 + rand() * 0.65),
          width * 0.48,
          Math.ceil(steps * 0.52),
          depth + 1,
        );
    }
  }
  for (const side of [-1, 1]) {
    for (const a of [0.78, 1.36, 1.97, 2.74]) vein(-99, 0, side * a, 5 + rand() * 6, 33, 0);
  }
  c.restore();
  c.lineWidth = 1.5;
  for (let i = 0; i < 120; i++) {
    const a = (i * Math.PI) / 60,
      r = i % 10 ? 361 : 378;
    c.strokeStyle = i % 10 ? '#883d42' : '#ffb879';
    c.beginPath();
    c.moveTo(550 + 352 * Math.cos(a), 400 + 352 * Math.sin(a));
    c.lineTo(550 + r * Math.cos(a), 400 + r * Math.sin(a));
    c.stroke();
  }
  const noise = document.createElement('canvas');
  noise.width = noise.height = 340;
  const n = noise.getContext('2d'),
    pixels = n.createImageData(340, 340);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const v = rand() * 255;
    pixels.data.set([v, v, v, 255], i);
  }
  n.putImageData(pixels, 0, 0);
  const base = document.createElement('canvas');
  base.width = 1100;
  base.height = 800;
  base.getContext('2d').drawImage(canvas, 0, 0);
  let previous;
  return (f) => {
    const count = Math.max(1, Math.round(1 + (slider.value - 1) * f * f));
    if (previous === count) return;
    previous = count;
    c.clearRect(0, 0, 1100, 800);
    c.drawImage(base, 0, 0);
    c.save();
    c.beginPath();
    c.arc(550, 400, 340, 0, 2 * Math.PI);
    c.clip();
    c.globalAlpha = 0.78 / Math.sqrt(count);
    c.imageSmoothingEnabled = false;
    c.drawImage(noise, 210, 60, 680, 680);
    c.restore();
    const label = count + (count === 1 ? ' frame' : ' frames');
    document.querySelector('[for="frames"]').textContent = label;
    slider.setAttribute('aria-valuetext', label);
  };
}
const experiments = new Map();
for (const [id, build] of [
  ['layers', printPreview],
  ['frames', retinalPreview],
]) {
  const slider = document.getElementById(id);
  if (!slider) continue;
  let renderDemo;
  const paintDemo = (progress) => {
    if (!renderDemo) renderDemo = build(slider);
    renderDemo(progress);
  };
  slider.oninput = () => paintDemo(1);
  experiments.set(slider.closest('section').id, paintDemo);
  if (document.body.classList.contains('detail')) paintDemo(1);
}
