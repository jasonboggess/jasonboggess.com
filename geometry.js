// Sweep a rounded rectangular section around one closed, threefold-symmetric path.
function trefoil() {
  const add = (a, b) => a.map((v, i) => v + b[i]),
    sub = (a, b) => a.map((v, i) => v - b[i]);
  const mul = (a, s) => a.map((v) => v * s),
    length = (a) => Math.hypot(...a);
  const unit = (a) => mul(a, 1 / length(a)),
    dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
  const mix = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
  const points = [],
    path = [],
    profile = [];
  for (let s = 0; s < 3; s++) {
    let angle = (2 * s * Math.PI) / 3,
      c = Math.cos(angle),
      d = Math.sin(angle);
    for (const [x, y, z] of [
      [-1.5, 2.25, -1.08],
      [-0.75, 3.13, -0.6],
      [0.75, 3.13, 0.6],
      [1.5, 2.25, 1.08],
      [0.866, -0.5, 0],
    ]) {
      points.push([x * c - y * d, x * d + y * c, z]);
    }
  }
  const joints = points.map((p, i) => {
    const before = unit(sub(p, points[(i + 14) % 15]));
    const after = unit(sub(points[(i + 1) % 15], p));
    const tangent = unit(add(before, after)),
      bend = unit(sub(after, before));
    const side = unit(cross(tangent, [0, 0, 1])),
      up = cross(side, tangent);
    const stretch = (v) => add(v, mul(bend, dot(v, bend) * (1 / dot(tangent, after) - 1)));
    const angle = 0.075;
    const A = stretch(add(mul(side, Math.cos(angle)), mul(up, Math.sin(angle))));
    const B = stretch(add(mul(side, -Math.sin(angle)), mul(up, Math.cos(angle))));
    return [p, A, B];
  });
  // Round the miters in the moving coordinate frame to keep the
  // inner and outer profiles continuous, including across the seam.
  const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const corners = joints.map((b, i) => {
    const prev = joints[(i + 14) % 15],
      next = joints[(i + 1) % 15];
    return [
      blend(b, prev, 0.1 / length(sub(b[0], prev[0]))),
      b,
      blend(b, next, 0.1 / length(sub(b[0], next[0]))),
    ];
  });
  corners.forEach(([a, b, c], i) => {
    for (let j = 0; j < 8; j++) {
      const u = j / 8;
      path.push(blend(blend(a, b, u), blend(b, c, u), u));
    }
    const next = corners[(i + 1) % 15][0];
    const steps = 4 * Math.ceil(length(sub(next[0], c[0])) / 0.46);
    for (let j = 0; j < steps; j++) path.push(blend(c, next, j / steps));
  });
  const half = 0.55,
    bevel = 0.046;
  for (let i = 0; i < 4; i++) {
    const side = (i * Math.PI) / 2;
    const c = Math.cos(side),
      d = Math.sin(side);
    for (let j = 0; j <= 8; j++) {
      const a = side + (j * Math.PI) / 16,
        nx = Math.cos(a),
        ny = Math.sin(a);
      profile.push([
        (c - d) * (half - bevel) + nx * bevel,
        (c + d) * (half - bevel) + ny * bevel,
        nx,
        ny,
        1,
      ]);
    }
    for (let j = 1; j < 10; j++) {
      const u = (1 - j / 5) * (half - bevel);
      profile.push([c * u - d * half, d * u + c * half, -d, c, 0]);
    }
  }
  const centers = [],
    profileData = [],
    data = [],
    tris = [],
    edges = [];
  const count = path.length,
    width = profile.length;

  for (let i = 0; i < count; i++) {
    const [center, a, b] = path[i],
      prev = path[(i + count - 1) % count],
      next = path[(i + 1) % count];
    const samples = [];
    for (let h = 0; h < count; h += 3) {
      const away = Math.abs(h - i);
      if (Math.min(away, count - away) > 24 && length(sub(path[h][0], center)) < 4.5)
        samples.push(path[h][0]);
    }
    for (let j = 0; j < width; j++) {
      const [u, v, x, y, edge] = profile[j];
      const offset = ([origin, A, B]) => add(origin, add(mul(A, u), mul(B, v)));
      const p = offset(path[i]);
      const tangent = add(unit(sub(p, offset(prev))), unit(sub(offset(next), p)));
      const normal = unit(cross(tangent, add(mul(b, x), mul(a, -y))));
      let ao = 0;
      for (const other of samples) {
        const X = other[0] - p[0],
          Y = other[1] - p[1],
          Z = other[2] - p[2];
        const sq = X * X + Y * Y + Z * Z;
        const side = X * normal[0] + Y * normal[1] + Z * normal[2];
        if (side > 0) ao = Math.max(ao, side / (0.28 + sq) ** 1.5);
      }
      centers.push(...center);
      profileData.push(u, v, x, y);
      data.push(...p, ...normal, Math.exp(-ao * 1.64), edge);
      const start = i * width,
        end = ((i + 1) % count) * width,
        k = (j + 1) % width;
      tris.push(start + j, start + k, end + j, end + j, start + k, end + k);
      if (j % 18 === 4 || j % 18 === 9 || j % 18 === 13) edges.push(start + j, end + j);
      if (i % 4 === 0) edges.push(start + j, start + k);
    }
  }
  return {
    centers: new Float32Array(centers),
    profile: new Float32Array(profileData),
    count,
    width,
    data: new Float32Array(data),
    triangles: new Uint32Array(tris),
    lines: new Uint32Array(edges),
  };
}
