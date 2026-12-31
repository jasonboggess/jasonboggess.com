// Interactive illustrations. All geometry is in a 1100 x 730 design space.
(() => {
  const tau = 2 * Math.PI;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function stroke(c, points, color, width = 2) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function disk(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    disk(c, x, y, r, g);
  }
  function ramp(c, x, y, w, h, ...colors) {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function box(c, x, y, w, h, r, color) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
  }
  function title(c, x, y, t, size, color) {
    c.font = '600 ' + size + 'px Inter, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = color;
    c.fillText(t, x, y);
  }
  function watch(root, c, draw) {
    const send = root.querySelector('#reply'),
      connect = root.querySelector('#connection'),
      status = root.querySelector('output');
    const azure = '#39bfff',
      amber = '#ff8b40';
    let online = true,
      queued = false,
      delivered = false,
      flight = 0,
      frame;
    function sync() {
      cancelAnimationFrame(frame);
      if (queued) delivered = false;
      flight = delivered ? 2 : 0;
      if (!online) {
        status.textContent = queued ? 'Reply queued' : 'Disconnected';
        draw();
        return;
      }
      if (!queued) {
        status.textContent = 'Connected';
        draw();
        return;
      }
      status.textContent = 'Sending…';
      const start = performance.now();
      function tick(t) {
        flight = motion.matches ? 2 : Math.min(2, (t - start) / 810);
        if (flight < 2) frame = requestAnimationFrame(tick);
        else {
          delivered = true;
          queued = false;
          send.disabled = false;
          status.textContent = 'Delivered';
        }
        draw();
      }
      tick(start);
    }
    send.onclick = () => {
      queued = true;
      send.disabled = true;
      sync();
    };
    connect.onclick = () => {
      online = !online;
      connect.textContent = online ? 'Disconnect' : 'Reconnect';
      sync();
    };
    const rim = ramp(
      c,
      0,
      -220,
      150,
      430,
      '#131a24',
      '#728799',
      '#efffff',
      '#535f74',
      '#11121e',
      '#8c96aa',
      '#3f4953',
      '#101520',
    );
    function device(x, y, w, h, r, angle) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      box(c, -w / 2, -h / 2, w, h, r, rim);
      box(c, 9 - w / 2, 9 - h / 2, w - 18, h - 18, r - 9, '#080b11');
      box(
        c,
        18 - w / 2,
        18 - h / 2,
        w - 36,
        h - 36,
        r - 18,
        ramp(c, -140, -210, 180, 410, '#21323e', '#080b11', '#131324'),
      );
    }
    function path(back, t) {
      return [415 + 278 * t, 365 + (back ? 1 : -1) * (37 + 74 * Math.sin(Math.PI * t))];
    }
    return (f) => {
      glow(c, 266, 350, 265, '#008aff44');
      glow(c, 821, 377, 275, '#ff550033');
      for (const back of [false, true]) {
        const color = back ? amber : azure;
        stroke(
          c,
          Array.from({ length: 61 }, (_, i) => path(back, i / 60)),
          online ? color + '78' : '#555a64',
          3,
        );
        const t = back ? 2 - flight : flight;
        if (online && t > 0 && t < 1) {
          const [x, y] = path(back, t);
          glow(c, x, y, 67, color);
          disk(c, x, y, 11, 'white');
        } else if (online) {
          for (let i = 1; i <= 5; i++) disk(c, ...path(back, i / 6), 5, color);
        }
      }
      c.save();
      c.translate(242, 370);
      c.rotate(-0.13);
      box(
        c,
        -125,
        -352,
        250,
        704,
        63,
        ramp(c, -125, 0, 250, 0, '#102534', '#2f6295', '#173b63', '#09212e'),
      );
      for (let i = -324; i < 328; i += 10)
        stroke(
          c,
          [
            [-113, i],
            [113, i],
          ],
          '#03131e58',
          4,
        );
      box(c, 169, -75, 32, 74, 13, rim);
      c.restore();
      device(242 - 42 * (1 - f), 370, 377, 406, 106, -0.13);
      title(c, 0, -110, '10:08', 35, 'white');
      title(c, 0, -26, 'Coffee?', 46, 'white');
      box(c, -120, 19, 240, 82, 41, azure);
      title(c, 0, 73, 'On my way', 34, '#04132d');
      title(
        c,
        0,
        151,
        delivered ? 'Delivered' : queued ? (online ? 'Sending…' : 'Queued') : 'Quick reply',
        26,
        azure,
      );
      c.restore();
      device(868 + 42 * (1 - f), 365, 357, 639, 69, 0.087);
      box(c, -54, -283, 108, 29, 15, '#020304');
      title(c, 0, -167, 'Messages', 41, 'white');
      box(c, -138, -102, 174, 77, 28, '#343851');
      title(c, -51, -51, 'Coffee?', 32, 'white');
      if (flight >= 1) {
        box(c, -83, -7, 221, 77, 28, amber);
        title(c, 27, 44, 'On my way', 32, '#290f01');
      }
      title(c, 0, 221, online ? 'Connected' : 'Offline', 30, online ? azure : '#ffad8e');
      box(c, -60, 270, 120, 7, 4, 'white');
      c.restore();
    };
  }
  function netra(root, c, draw) {
    const slider = root.querySelector('input'),
      axis = root.querySelector('button'),
      status = root.querySelector('output');
    let angle = 0;
    slider.oninput = draw;
    // Give touch users a small snap zone without trapping keyboard steps at zero.
    slider.onpointerup = () => {
      if (Math.abs(+slider.value) <= 4) {
        slider.value = 0;
        draw();
      }
    };
    axis.onclick = () => {
      angle = (angle + 45) % 180;
      slider.value = angle % 90 ? 47 : -52;
      draw();
    };
    return (f) => {
      const gap = Math.round(+slider.value + (1 - f) * 80);
      const aligned = gap === 0;
      const label = angle + '° · ' + (aligned ? 'Aligned' : Math.abs(gap) + ' px apart');
      status.textContent = label;
      slider.setAttribute('aria-valuetext', label);
      c.translate(550, 358);
      c.rotate((angle * Math.PI) / 180);
      glow(c, 0, 0, 365, aligned ? '#028cff55' : '#3185a944');
      disk(
        c,
        0,
        0,
        321,
        ramp(c, -215, -245, 430, 490, '#98b4c4', '#0b1824', '#415063', '#000818', '#7897ba'),
      );
      disk(c, 0, 0, 316, '#071018');
      disk(c, 0, 0, 267, '#152736');
      disk(c, 0, 0, 265, '#02070c');
      for (let i = 0; i < 144; i++) {
        stroke(
          c,
          [
            [0, -306],
            [0, i % 12 ? -294 : -275],
          ],
          i % 12 ? '#506277' : '#defff3',
          i % 12 ? 2 : 4,
        );
        c.rotate(tau / 144);
      }
      for (let i = -200; i <= 200; i += 20) {
        const top = Math.sqrt(265 ** 2 - i ** 2);
        stroke(
          c,
          [
            [i, -top],
            [i, top],
          ],
          '#456b802d',
          1,
        );
        stroke(
          c,
          [
            [-top, i],
            [top, i],
          ],
          '#456b802d',
          1,
        );
      }
      for (const side of [-1, 1]) {
        stroke(
          c,
          [
            [side * 135, 0],
            [side * 237, 0],
          ],
          '#989fab',
          2,
        );
        stroke(
          c,
          [
            [0, side * 192],
            [0, side * 238],
          ],
          '#989fab',
          2,
        );
      }
      c.globalCompositeOperation = 'lighter';
      for (const side of [-1, 1]) {
        const x = (side * gap) / 2;
        const color = side === -1 ? '#ff3447' : '#00ffa6';
        c.shadowBlur = 40;
        c.shadowColor = color;
        box(c, x - 6, -163, 12, 326, 6, color);
      }
    };
  }
  function catra(root, c, draw) {
    const slider = root.querySelector('input'),
      status = root.querySelector('output');
    slider.oninput = draw;
    const lens = new Path2D();
    lens.ellipse(435, 365, 133, 309, 0, 0, tau);
    const glass = ramp(c, 292, 230, 281, 15, '#78e7ff', '#24517c', '#132a47', '#325483', '#a3efff');
    // Position and spread of each patch also drive the transmitted light.
    const patches = [
      [400, 225, 86],
      [459, 476, 63],
      [419, 531, 36],
    ];
    return (f) => {
      const y = 97 + 5.36 * Number(slider.value) * f;
      let light = 1;
      for (const [, mid, r] of patches)
        light *= 1 - 0.84 * Math.exp(-(((mid - y) / (0.57 * r)) ** 2));
      const label = Math.round(light * 100) + '% at target';
      status.textContent = label;
      slider.setAttribute('aria-valuetext', label);
      glow(c, 435, 365, 365, '#1479ff40');
      for (let i = 0; i <= 20; i++) {
        const yy = 97 + i * 26.8;
        stroke(
          c,
          [
            [48, yy],
            [i % 5 ? 65 : 81, yy],
          ],
          '#99b6c5',
        );
        stroke(
          c,
          [
            [105, yy],
            [435, yy],
            [970, 365],
          ],
          '#8aefff27',
          1.6,
        );
      }
      c.fillStyle = glass;
      c.fill(lens);
      c.lineWidth = 4;
      c.strokeStyle = '#bcf7ff';
      c.stroke(lens);
      c.save();
      c.clip(lens);
      for (let i = -5; i <= 5; i++) {
        c.beginPath();
        c.ellipse(435 + i * 18, 365, 128, 309, 0, 0, tau);
        c.strokeStyle = '#bdedff38';
        c.lineWidth = 1.5;
        c.stroke();
      }
      for (const [x, mid, r] of patches) {
        glow(c, x, mid, r * 1.35, '#c4ecffcd');
        for (let i = 1; i <= 220; i++) {
          const radius = r * Math.sqrt(i / 220);
          disk(
            c,
            x + radius * Math.sin(i * 2.4),
            mid + radius * Math.cos(i * 2.4),
            1.6 + (i % 4),
            '#f3ffff46',
          );
        }
      }
      c.restore();
      stroke(
        c,
        [
          [970, 95],
          [970, 635],
        ],
        '#555669',
        4,
      );
      for (let i = 0; i < 65; i++) {
        const yy = y + (365 - y) * 0.6 + Math.sin(i * 2.4) * 285;
        stroke(
          c,
          [
            [436, y],
            [783, yy],
          ],
          ramp(c, 436, y, 347, 0, 'rgba(255,192,70,' + (1 - light) * 0.52 + ')', '#ffb24400'),
          2,
        );
      }
      c.shadowColor = '#ffad20';
      c.shadowBlur = 20;
      stroke(
        c,
        [
          [50, y],
          [435, y],
        ],
        '#ffcb51',
        13,
      );
      stroke(
        c,
        [
          [50, y],
          [435, y],
        ],
        '#fffbee',
        4,
      );
      c.globalAlpha = light;
      stroke(
        c,
        [
          [435, y],
          [970, 365],
        ],
        '#ffcc58',
        10,
      );
      stroke(
        c,
        [
          [435, y],
          [970, 365],
        ],
        '#ffffff',
        3,
      );
      c.shadowBlur = 0;
      glow(c, 970, 365, 115, '#ffc557');
      disk(c, 970, 365, 15, '#ffffff');
    };
  }
  function registration(root, c, draw) {
    const canvas = c.canvas,
      status = root.querySelector('output');
    const shifts = [
      [147, -97],
      [-183, 56],
      [79, 132],
      [-104, -118],
    ];
    let [x, y] = shifts[0],
      index = 0,
      drag,
      frame;
    const contour = new Path2D();
    for (let i = 0; i < 512; i++) {
      const a = (tau * i) / 512;
      const r =
        188 +
        26 * Math.cos(3 * a) +
        15 * Math.sin(5 * a) +
        6 * Math.cos(9 * a) +
        3 * Math.sin(19 * a);
      contour.lineTo(r * 1.21 * Math.cos(a), r * 0.91 * Math.sin(a));
    }
    contour.closePath();
    function move(dx, dy) {
      x = Math.round(Math.max(-219, Math.min(219, dx)));
      y = Math.round(Math.max(-152, Math.min(152, dy)));
      draw();
    }
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      cancelAnimationFrame(frame);
      canvas.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, x, y];
    };
    canvas.onpointermove = (e) => {
      if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
      const scale = canvas.width / canvas.getBoundingClientRect().width;
      move(drag[2] + (e.clientX - drag[0]) * scale, drag[3] + (e.clientY - drag[1]) * scale);
    };
    canvas.onlostpointercapture = () => {
      drag = null;
      if (Math.hypot(x, y) < 20) move(0, 0);
    };
    root.querySelector('#align').onclick = () => {
      cancelAnimationFrame(frame);
      const start = performance.now(),
        dx = x,
        dy = y;
      function tick(t) {
        const k = motion.matches ? 0 : Math.max(0, 1 - (t - start) / 540) ** 3;
        move(dx * k, dy * k);
        if (k) frame = requestAnimationFrame(tick);
      }
      tick(start);
    };
    root.querySelector('#shift').onclick = () => {
      cancelAnimationFrame(frame);
      index = (index + 1) % shifts.length;
      move(...shifts[index]);
    };
    return (f) => {
      const fixed = !x && !y;
      status.textContent = fixed ? 'Aligned' : x + ' px / ' + y + ' px';
      c.translate(550, 365);
      for (let i = -12; i <= 12; i++)
        for (let j = -8; j <= 8; j++) disk(c, i * 40, j * 40, 2, '#454855');
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          stroke(
            c,
            [
              [a * 405, b * 312],
              [a * 470, b * 312],
              [a * 470, b * 247],
            ],
            '#c6cbd3',
            4,
          );
        }
      function ink(dx, dy, color) {
        c.save();
        c.translate(dx, dy);
        glow(c, 0, 0, 310, color + '35');
        c.fillStyle = color + '34';
        c.fill(contour);
        c.strokeStyle = color;
        for (let i = 0; i < 18; i++) {
          c.lineWidth = i ? 1.6 : 6;
          c.stroke(contour);
          c.scale(0.942, 0.942);
          c.rotate(0.028);
        }
        stroke(
          c,
          [
            [-33, 0],
            [33, 0],
          ],
          'white',
          5,
        );
        stroke(
          c,
          [
            [0, -33],
            [0, 33],
          ],
          'white',
          5,
        );
        c.restore();
      }
      ink(0, 0, fixed ? '#35baff' : '#ff8854');
      c.globalCompositeOperation = 'lighter';
      if (!fixed) ink(x * f, y * f, '#38bfff');
    };
  }
  // Build each illustration once, only as it enters the viewport.
  for (const [id, build] of Object.entries({
    wearables: watch,
    netra,
    catra,
    'mole-detective': registration,
  })) {
    const root = document.querySelector('#' + id + ' .lab');
    if (!root) continue;
    const c = root.querySelector('canvas').getContext('2d');
    let render,
      arrival = 1;
    function draw() {
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      c.save();
      render(arrival);
      c.restore();
    }
    function show(progress) {
      if (render && arrival === progress) return;
      arrival = progress;
      if (!render) render = build(root, c, draw);
      draw();
    }
    experiments.set(id, show);
    if (document.body.classList.contains('detail')) show(1);
  }
})();
