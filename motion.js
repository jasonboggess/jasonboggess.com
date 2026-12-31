const ridge = (u, z) =>
  0.51 +
  0.44 * z +
  0.072 * Math.cos(13 * u + z * 7) +
  0.043 * Math.sin(23 * u - 5 * z) +
  0.018 * Math.cos(49 * u - 9 * z) +
  0.01 * Math.sin(103 * u + 13 * z) -
  0.1 * Math.cos(5 * u + 3 * z);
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
  for (let i = 0; i < 63; i++) {
    const z = (i / 62) ** 1.55;
    const g = c.createLinearGradient(0, 0, 1, 0);
    for (let j = 0; j <= 12; j++) {
      const u = j / 12,
        a = Math.exp(-12 * (u - sx) ** 2);
      // Reflect the sun in a warm band against the cooler ridgelines.
      const highlight = a ** 3;
      const r = 5 + 250 * highlight;
      const green = 112 + 65 * a - 38 * z;
      const blue = 255 - 195 * highlight;
      g.addColorStop(u, 'rgba(' + [r, green, blue, 0.54 + 0.43 * a].join(',') + ')');
    }
    c.beginPath();
    for (let j = 0; j <= 230; j++) {
      const u = j / 230;
      c.lineTo(u, ridge(u, z));
    }
    c.lineTo(1, 1.3);
    c.lineTo(0, 1.3);
    c.closePath();
    c.fillStyle = '#030918';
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
