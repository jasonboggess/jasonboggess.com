// Draw a synthetic day. All values here are illustrative, independent of the house.
const solar = document.querySelector('#solar');
const sky = solar?.getContext('2d');
function drawSun(x) {
  const c = sky,
    w = solar.width,
    h = solar.height;
  const day = Math.sin(Math.PI * x),
    sx = 0.17 + 0.66 * x,
    sy = 0.6 - 0.34 * day;
  c.setTransform(w, 0, 0, h, 0, 0);
  c.clearRect(0, 0, 1, 1);
  c.save();
  c.scale(1, w / h);
  const y = (sy * h) / w;
  const halo = c.createRadialGradient(sx, y, 0.07, sx, y, 0.44);
  halo.addColorStop(0, '#ff9223');
  halo.addColorStop(0.18, '#f74b13b0');
  halo.addColorStop(0.56, '#b020232c');
  halo.addColorStop(1, '#71123d00');
  c.fillStyle = halo;
  c.fillRect(0, 0, 1, 1);
  const disk = c.createLinearGradient(0, y - 0.115, 0, y + 0.115);
  disk.addColorStop(0, '#fffadb');
  disk.addColorStop(0.48, '#ffcd54');
  disk.addColorStop(1, '#ff4925');
  c.fillStyle = disk;
  c.beginPath();
  c.arc(sx, y, 0.115, 0, 2 * Math.PI);
  c.fill();
  c.strokeStyle = '#ffca824a';
  c.lineWidth = 0.0009;
  for (const r of [0.126, 0.16, 0.205]) {
    c.beginPath();
    c.arc(sx, y, r, 0, 2 * Math.PI);
    c.stroke();
  }
  c.restore();
  // Sample a ridgeline in perspective, drawing from the back to the foreground.
  const ridge = (u, z) =>
    0.51 +
    0.44 * z +
    0.072 * Math.cos(13 * u + z * 7) +
    0.043 * Math.sin(23 * u - 5 * z) +
    0.018 * Math.cos(49 * u - 9 * z) +
    0.01 * Math.sin(103 * u + 13 * z) -
    0.1 * Math.cos(5 * u + 3 * z);
  for (let i = 0; i < 63; i++) {
    const z = (i / 62) ** 1.55;
    const g = c.createLinearGradient(0, 0, 1, 0);
    for (let j = 0; j <= 12; j++) {
      const u = j / 12,
        a = Math.exp(-12 * (u - sx) ** 2);
      g.addColorStop(
        u,
        'hsla(' +
          (252 + 133 * a - 34 * z) +
          ',98%,' +
          (56 + 20 * a - 22 * z) +
          '%,' +
          (0.45 + 0.48 * a) +
          ')',
      );
    }
    c.beginPath();
    for (let j = 0; j <= 230; j++) {
      const u = j / 230;
      c.lineTo(u, ridge(u, z));
    }
    c.lineTo(1, 1.3);
    c.lineTo(0, 1.3);
    c.closePath();
    c.fillStyle = '#080715';
    c.fill();
    c.lineWidth = 0.0016 + 0.001 * z;
    c.strokeStyle = g;
    c.stroke();
  }
  c.globalCompositeOperation = 'destination-in';
  const mask = c.createLinearGradient(0, 0, 1, 0);
  for (const a of [0, 0.24, 0.76, 1]) mask.addColorStop(a, a === 0 || a === 1 ? '#0000' : '#000');
  c.fillStyle = mask;
  c.fillRect(0, 0, 1, 1);
  const bottom = c.createLinearGradient(0, 0, 0, 1);
  bottom.addColorStop(0.68, '#000');
  bottom.addColorStop(0.96, '#0000');
  c.fillStyle = bottom;
  c.fillRect(0, 0, 1, 1);
  c.globalCompositeOperation = 'source-over';
}

// Rings expand past the camera on the same scroll timeline as the artwork.
const tunnel = document.querySelector('#ribbons');
const ink = tunnel?.getContext('2d');
function flyThrough(fraction, index, colors) {
  const fade = Math.sin(Math.PI * fraction) ** 2;
  tunnel.style.opacity = fade;
  if (fade < 0.001) return;
  const w = tunnel.clientWidth,
    h = tunnel.clientHeight,
    ratio = Math.min(devicePixelRatio, 1.5);
  if (tunnel.width !== Math.round(w * ratio) || tunnel.height !== Math.round(h * ratio)) {
    tunnel.width = Math.round(w * ratio);
    tunnel.height = Math.round(h * ratio);
  }
  ink.setTransform(ratio, 0, 0, ratio, 0, 0);
  ink.clearRect(0, 0, w, h);
  const size = Math.hypot(w, h) * 0.55;
  ink.translate(w * (0.5 + 0.14 * Math.cos(4 * fraction + index)), h * 0.46);
  const grad = ink.createLinearGradient(-0.45 * w, -0.2 * h, 0.45 * w, 0.25 * h);
  grad.addColorStop(0, colors[index]);
  grad.addColorStop(0.5, '#894bff');
  grad.addColorStop(1, colors[index + 1]);
  ink.strokeStyle = grad;
  for (let i = 0; i < 84; i++) {
    const z = i / 84,
      r = size * Math.pow(0.022, 1 - z) * Math.pow(9, fraction - 0.42);
    ink.globalAlpha = 0.66 * Math.sin(z * Math.PI) ** 1.5;
    ink.lineWidth = 0.65 + (1.4 * r) / size;
    ink.beginPath();
    for (let j = 0; j <= 128; j++) {
      const a = (j / 128) * Math.PI * 2,
        offset = z * 6 + 2 * fraction + index;
      const radius = r * (1 + 0.19 * Math.sin(3 * a + offset) + 0.08 * Math.sin(5 * a - offset));
      ink.lineTo(
        radius * Math.cos(a) + w * (0.53 - z) * 0.34,
        radius * Math.sin(a) + h * 0.13 * Math.sin(offset),
      );
    }
    ink.closePath();
    ink.stroke();
  }
}
