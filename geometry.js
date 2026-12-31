// Paired outer and inner rails, in the 82 x 46 coordinate space of the header mark.
// Each stroke owns a contiguous span of the project's contour in the scroll transition.
function monogram() {
  const j = [
    [8, 3, 4.5, 14],
    [41, 3, 25.5, 14],
    [31, 34, 21, 28],
    [21, 43, 17, 31.5],
    [0, 43, 3.8, 31.5],
  ];
  const upper = [
    [40.5, 22.7, 53, 16.5],
    [47, 3, 55, 10.5],
    [73, 3, 65.5, 10.5],
    [80, 10, 68, 12.5],
    [77, 19, 67, 15],
    [71, 22.7, 64.5, 16.5],
  ];
  const lower = [
    [33.7, 43, 47.5, 35],
    [40, 24, 49.6, 29.7],
    [71, 24, 62.4, 29.7],
    [75, 29, 64, 31],
    [72.5, 37, 63.3, 33.5],
    [64, 43, 61, 35],
  ];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const unit = (v) => v.map((x) => x / (Math.hypot(...v) || 1));
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
  const center = (r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const profile = [],
    centers = [],
    data = [],
    triangles = [],
    lines = [],
    watch = [],
    team = [];
  const tau = 2 * Math.PI;
  // A mitered ribbon traces the Bluetooth rune on the face of the watch.
  const rune = [
    [-0.85, 0.71, -0.71, 0.85],
    [0.93, -0.74, 0.61, -0.74],
    [-0.1, -1.56, 0.1, -1.12],
    [-0.1, 1.56, 0.1, 1.12],
    [0.93, 0.74, 0.61, 0.74],
    [-0.85, -0.71, -0.71, -0.85],
  ];
  function wearable(part, t, u, v) {
    if (part === 0) {
      // A rounded-square bezel. The face is recessed below its outer rim.
      const a = t * tau;
      const x = Math.cos(a),
        y = Math.sin(a);
      const r = (2.0 + 0.25 * u) / Math.pow(x ** 4 + y ** 4, 0.25);
      return [r * x, 1.02 * r * y, 0.38 + 0.4 * v];
    }
    if (part === 1) {
      const i = Math.min(4, Math.floor(t * 5));
      const [x, y, a, b] = mix(rune[i], rune[i + 1], t * 5 - i);
      return [(x + a + (x - a) * u) * 0.5, (y + b + (y - b) * u) * 0.5, 0.49 + 0.105 * v];
    }
    // Sweep the strap around the back of the wrist.
    const a = (t - 0.5) * tau;
    const screen = Math.max(0, Math.min(1, (0.69 - Math.abs(a)) * 12));
    return [
      (1.42 + screen * 0.5) * u,
      (3.72 + 0.15 * v) * Math.sin(a),
      -1.94 + (1.86 + 0.15 * v) * Math.cos(a) + screen * 0.15,
    ];
  }
  function figure(part, t, k) {
    const a = k * tau;
    const sign = [0, -1, 1][part];
    const scale = part === 0 ? 1 : 0.77;
    let radius, height;
    if (t < 0.46) {
      const angle = (t / 0.46) * Math.PI;
      radius = 0.78 * Math.sin(angle);
      height = 1.36 + 0.84 * Math.cos(angle);
    } else if (t < 0.5) {
      radius = 0;
      height = 0.52 - (t - 0.46) * 5;
    } else {
      const s = (t - 0.5) * 2;
      radius = 1.53 * Math.sin((Math.min(s * 1.42, 1) * Math.PI) / 2);
      height = 0.3 - 2.17 * (1 - Math.cos((s * Math.PI) / 2)) - 0.28 * s * Math.sin(a) ** 2;
    }
    return [
      sign * 2.42 + scale * radius * Math.cos(a),
      height * scale - (part ? 0.3 : 0),
      (part ? -0.82 : 0.7) + scale * radius * Math.sin(a) * 0.84,
    ];
  }
  const section = [];
  const bevel = 0.104;
  for (let q = 0; q < 4; q++) {
    const x = [1, -1, -1, 1][q],
      y = [1, 1, -1, -1][q];
    const corner = (u, v) => [x * (1 - bevel) + bevel * u, y * (1 - bevel) + bevel * v, u, v, 1];
    for (let k = 0; k <= 6; k++) {
      const a = ((q + k / 6) * Math.PI) / 2;
      section.push(corner(Math.cos(a), Math.sin(a)));
    }
    for (let k = 1; k < 8; k++) {
      const s = (1 - k / 4) * (1 - bevel);
      section.push(
        [
          [s, 1, 0, 1, 0],
          [-1, s, -1, 0, 0],
          [-s, -1, 0, -1, 0],
          [1, -s, 1, 0, 0],
        ][q],
      );
    }
  }
  const width = section.length;
  function stroke(rails, loop, depth, part) {
    const path = [];
    const n = rails.length;
    const at = (i) => rails[(i + n) % n];
    const trim = (a, b) =>
      mix(a, b, Math.min(0.19, 0.88 / Math.hypot(...sub(center(a), center(b)))));
    const start = (i) => (!loop && i === 0 ? at(i) : trim(at(i), at(i - 1)));
    const end = (i) => (!loop && i === n - 1 ? at(i) : trim(at(i), at(i + 1)));
    for (let i = 0; i < n; i++) {
      const a = start(i),
        b = at(i),
        c = end(i);
      if (loop || (i > 0 && i < n - 1)) {
        for (let k = 0; k < 6; k++) {
          const t = k / 6;
          path.push(mix(mix(a, b, t), mix(b, c, t), t));
        }
      }
      if (!loop && i === n - 1) {
        path.push(c);
        break;
      }
      const next = start(i + 1);
      const steps = Math.ceil(Math.hypot(...sub(center(next), center(c))) * 1.75);
      for (let k = 0; k < steps; k++) path.push(mix(c, next, k / steps));
    }
    const size = path.length;
    const sample = (i) => path[loop ? (i + size) % size : Math.max(0, Math.min(i, size - 1))];
    function point(i, u, v) {
      const [a, b, c, d] = sample(i);
      const x = (a + c + (a - c) * u) / 2,
        y = (b + d + (b - d) * u) / 2;
      return [(x - 40) * 0.093, (23 - y) * 0.105, depth + 0.54 * v];
    }
    // The seam is duplicated so each band can unfold into a separate open arc.
    const last = loop ? size : size - 1;
    const rows = loop ? last + 1 : last + 3;
    for (let row = 0; row < rows; row++) {
      const cap = !loop && (row === 0 || row === rows - 1);
      const i = loop ? row : Math.min(last, Math.max(0, row - 1));
      const base = data.length / 8;
      for (let k = 0; k < width; k++) {
        const [u, v, nx, ny, rim] = section[k];
        watch.push(...wearable(part, i / last, u, v));
        team.push(...figure(part, i / last, k / width));
        const p = point(i, u, v);
        const across = sub(point(i, 1, 0), point(i, -1, 0));
        const along = sub(point(i + 1, u, v), point(i - 1, u, v));
        const dp = across.map((w, d) => (d === 2 ? nx * 1.08 : -ny * w));
        const normal = unit(cap ? cross(across, [0, 0, i ? 1 : -1]) : cross(dp, along));
        data.push(...p, ...normal, part, cap ? 0 : rim);
        profile.push(0.5 * u, 0.5 * v, nx, ny);
        centers.push(...point(i, 0, 0));
        const a = base + k,
          b = base + ((k + 1) % width);
        if (cap) {
          if (k > 0 && k < width - 1) triangles.push(base, a, b);
        } else if (i < last) {
          triangles.push(a, b, a + width, a + width, b, b + width);
          if (k % 14 === 3 || k % 14 === 8 || k % 14 === 10 || k % 14 === 12)
            lines.push(a, a + width);
        }
        if (i % 5 === 0 || i === last) lines.push(a, b);
      }
    }
  }
  stroke(j, false, 0.18, 0);
  stroke(upper, true, 0, 1);
  stroke(lower, true, -0.05, 2);
  // Derive a normal field per pose so the light tracks each sculpted surface.
  function withNormals(points) {
    const result = new Float32Array(points.length * 2);
    for (let i = 0; i < triangles.length; i += 3) {
      const ids = triangles.slice(i, i + 3).map((x) => 3 * x);
      const [a, b, c] = ids.map((x) => points.slice(x, x + 3));
      const normal = cross(sub(b, a), sub(c, a));
      for (const id of ids) for (let j = 0; j < 3; j++) result[2 * id + 3 + j] += normal[j];
    }
    for (let i = 0; i < points.length; i += 3) {
      result.set(points.slice(i, i + 3), i * 2);
      result.set(unit(result.slice(i * 2 + 3, i * 2 + 6)), i * 2 + 3);
    }
    return result;
  }
  return {
    data: new Float32Array(data),
    profile: new Float32Array(profile),
    centers: new Float32Array(centers),
    triangles: new Uint32Array(triangles),
    watch: withNormals(watch),
    team: withNormals(team),
    lines: new Uint32Array(lines),
    width,
    count: centers.length / (3 * width),
  };
}
