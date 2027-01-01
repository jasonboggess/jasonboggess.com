// Every contour is defined in local coordinates of the live project preview.
// Re-sample by distance so each cross-section of the monogram has a stable destination.
const journey = (() => {
  const selector = {
    patents: '.optics svg',
    energy: '#solar',
    chat: '.bubble',
    calculator: '.bars',
    work: '.drawing',
  };
  const tau = 2 * Math.PI;
  const curve = (n, fn) => Array.from({ length: n }, (_, i) => fn((i * tau) / n));
  const ellipse = (x, y, w, h) => curve(220, (a) => [x + w * Math.cos(a), y + h * Math.sin(a)]);
  // Downsampled from the original tiger TSP route. The full-resolution drawing loads near the finale.
  // prettier-ignore
  const tigerRoute=[[1734,68],[1652,120],[1643,116],[1526,106],[1673,243],[1630,142],[1721,323],[1698,411],[1626,392],[1586,311],[1704,303],[1619,284],[1568,169],[1603,158],[1494,226],[1498,101],[1288,77],[1357,57],[1174,125],[1246,79],[1051,126],[1099,64],[1087,384],[1113,290],[1228,213],[1196,251],[1303,352],[1259,477],[1084,465],[1278,572],[1252,600],[1146,568],[1027,670],[1044,678],[1164,616],[1279,699],[1228,734],[1239,828],[1223,1037],[1114,995],[1192,1036],[988,1097],[1060,1075],[1058,930],[1042,921],[1126,900],[1162,790],[1116,746],[1047,824],[950,732],[950,624],[951,580],[853,639],[825,546],[717,645],[735,674],[809,699],[978,812],[886,824],[794,724],[772,747],[696,816],[560,1097],[616,1248],[413,1030],[431,936],[426,1017],[551,1166],[502,1067],[631,913],[604,775],[447,643],[517,640],[582,681],[591,593],[618,596],[841,494],[790,460],[796,361],[884,284],[946,394],[979,400],[1042,609],[1039,501],[1044,354],[955,257],[841,260],[736,282],[702,93],[919,178],[994,206],[938,54],[868,82],[824,181],[747,168],[635,118],[619,164],[487,98],[455,62],[260,81],[137,144],[117,89],[84,95],[124,199],[123,315],[134,253],[246,208],[239,161],[414,151],[555,101],[450,246],[454,336],[585,240],[547,316],[615,271],[523,549],[405,443],[359,359],[429,253],[372,236],[314,295],[296,212],[243,282],[250,341],[213,362],[187,391],[93,524],[143,426],[172,476],[103,656],[86,650],[85,710],[115,864],[173,709],[197,531],[246,493],[332,516],[350,628],[335,537],[406,720],[285,681],[302,788],[161,1014],[317,1057],[461,869],[452,916],[345,916],[357,1048],[376,1163],[360,1303],[406,1316],[301,1412],[159,1415],[325,1269],[178,1349],[83,1294],[244,1247],[226,1221],[336,1240],[108,1014],[130,932],[101,871],[82,1040],[87,1075],[151,1168],[89,1216],[70,1331],[123,1445],[354,1397],[407,1362],[494,1366],[527,1375],[618,1373],[612,1307],[683,1246],[698,1070],[686,1020],[921,1120],[803,1294],[766,1367],[672,1340],[635,1408],[835,1459],[898,1419],[965,1390],[945,1212],[963,1142],[908,1025],[848,1039],[797,983],[920,938],[972,1093],[991,1253],[1015,1240],[1081,1392],[1095,1444],[1104,1299],[1166,1160],[1159,1284],[1324,1172],[1323,1096],[1308,1032],[1264,1044],[1252,914],[1333,717],[1454,799],[1311,899],[1543,861],[1479,656],[1496,615],[1571,777],[1679,641],[1643,619],[1531,569],[1507,508],[1565,463],[1493,516],[1410,582],[1382,687],[1364,551],[1404,322],[1413,98],[1357,140],[1515,315],[1497,301],[1335,379],[1449,417],[1678,462],[1652,512],[1598,546],[1732,514],[1742,724],[1660,670],[1636,763],[1569,785],[1459,880],[1558,945],[1437,912],[1356,929],[1337,1016],[1327,1052],[1417,1065],[1477,1125],[1473,1015],[1518,951],[1667,1108],[1663,951],[1639,848],[1694,886],[1631,859],[1722,984],[1711,1066],[1725,1116],[1675,1172],[1748,1230],[1714,1367],[1658,1350],[1580,1240],[1674,1328],[1621,1198],[1536,1327],[1504,1196],[1623,1114],[1568,1103],[1484,1102],[1334,1250],[1359,1337],[1367,1285],[1443,1319],[1363,1406],[1320,1365],[1194,1288],[1183,1328],[1218,1375],[1289,1459],[1400,1438],[1485,1390],[1423,1355],[1528,1428],[1582,1302],[1613,1425],[1740,1399]];
  function contour(id, ratio) {
    switch (id) {
      case 'patents':
        return ellipse(383 / 600, 0.5, 168 / 600, 168 / 440);
      case 'energy': {
        const pass = Array.from({ length: 174 }, (_, i) => i / 173);
        return [
          ...pass.map((u) => [u, ridge(u, 0.03)]),
          ...pass.reverse().map((u) => [u, ridge(u, 0.44)]),
        ];
      }
      case 'chat':
        return [
          [0.08, 0],
          [0.92, 0],
          [0.98, 0.05],
          [1, 0.16],
          [1, 0.84],
          [0.98, 0.95],
          [0.92, 1],
          [0.24, 1],
          [0.16, 1.16],
          [0.16, 1],
          [0.08, 1],
          [0.02, 0.95],
          [0, 0.84],
          [0, 0.16],
          [0.02, 0.05],
        ];
      case 'calculator': {
        const series = [];
        for (let i = 0; i < 22; i++) {
          const left = i * 0.0455,
            right = left + 0.029,
            top = 1 - ((i + 1) / 22) * Math.sqrt(+saving.value / 150);
          series.push([left, 0.99], [left, top], [right, top], [right, 0.99]);
        }
        return series;
      }
      case 'wearables':
        return curve(240, (a) => {
          const x = 0.171 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.54;
          const y = 0.185 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.54;
          return [0.22 + x + 0.13 * y, 0.507 + (y - 0.13 * x) * ratio];
        });
      case 'thesis':
        return ellipse(0.5, 0.5, 340 / 1100, 340 / 800);
      case 'mole-detective':
        return curve(280, (a) => {
          const r =
            188 +
            26 * Math.cos(3 * a) +
            15 * Math.sin(5 * a) +
            6 * Math.cos(9 * a) +
            3 * Math.sin(19 * a);
          return [0.5 + (r * 1.21 * Math.cos(a)) / 1100, 0.5 + (r * 0.91 * Math.sin(a)) / 730];
        });
      case 'minecraft':
        return [
          [0, 0],
          [0, 12],
          [5, 12],
          [5, 9],
          [16, 9],
          [16, 12],
          [21, 12],
          [21, 0],
          [16, 0],
          [16, 3],
          [15, 3],
          [15, 4],
          [14, 4],
          [14, 5],
          [13, 5],
          [13, 6],
          [12, 6],
          [12, 7],
          [9, 7],
          [9, 6],
          [8, 6],
          [8, 5],
          [7, 5],
          [7, 4],
          [6, 4],
          [6, 3],
          [5, 3],
          [5, 0],
        ].map(([x, z]) => [
          ((500 + (x - 6) * 30) * 1.07 - 160) / 1200,
          ((268 + (x + 6) * 14 - z * 33) * 1.07 + 126) / 960,
        ]);
      case 'catra':
        return ellipse(435 / 1100, 0.5, 133 / 1100, 309 / 730);
      case 'netra':
        return ellipse(0.5, 358 / 730, 318 / 1100, 318 / 730);
      case 'work':
        return tigerRoute.map(([x, y]) => [
          0.5 + (x / 1811 - 0.5) * 1.075,
          0.5 + (y / 1510 - 0.5) * 1.075,
        ]);
    }
  }
  function frameFor(ch) {
    const hero = ch.id === 'home',
      end = ch.id === 'about';
    const sculpture = ch.querySelector('.sculpture');
    const el =
      sculpture ||
      ch.querySelector(hero ? '.scene' : end ? '.signature' : selector[ch.id] || 'canvas');
    const rect = el.getBoundingClientRect();
    const { width: w, height: h } = rect;
    const size = hero || end || sculpture ? w : Math.max(w, h) * 1.26;
    const rgb = ch.dataset.accent
      ?.slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255);
    return {
      x: rect.left + w / 2,
      y: rect.top + h / 2,
      size,
      model: hero || end || !!sculpture,
      watch: ch.id === 'alexa' ? 1 : 0,
      team: ch.dataset.pillar === 'leadership' ? 1 : 0,
      rgb,
      sample(count) {
        const points = contour(ch.id, w / h).map(([x, y]) => [
          ((x - 0.5) * w * 2) / (size * 0.234),
          ((0.5 - y) * h * 2) / (size * 0.234),
        ]);
        points.push(points[0]);
        const lengths = [0];
        for (let i = 1; i < points.length; i++)
          lengths.push(
            lengths[i - 1] +
              Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
          );
        const data = new Float32Array(count * 4);
        let j = 1;
        for (let i = 0; i < count; i++) {
          const d = (lengths.at(-1) * i) / count;
          while (lengths[j] < d) j++;
          const [x, y] = points[j - 1],
            dx = points[j][0] - x,
            dy = points[j][1] - y;
          const len = lengths[j] - lengths[j - 1] || 1,
            t = (d - lengths[j - 1]) / len;
          data.set([x + dx * t, y + dy * t, dy / len, -dx / len], 4 * i);
        }
        return data;
      },
    };
  }
  let frames = [];
  const lerp = (a, b, f) => a + (b - a) * f;
  const original = solid.parentElement;
  function layout() {
    document.body.classList.toggle('static-figures', !render || flow || reduced);
    if (!render || flow || reduced) {
      if (solid.parentElement !== original) original.append(solid);
      solid.removeAttribute('style');
      solid.inert = false;
      solid.tabIndex = viewing.static || !render ? -1 : 0;
      frames = [];
      target = null;
      spin = travel = watchWeight = teamWeight = 0;
      paint();
      setSolidVisible(false);
      return;
    }
    if (solid.parentElement === original) document.querySelector('.stage').append(solid);
    for (const ch of chapters) for (const el of ch.children) el.style.transform = '';
    original.style.transform = desktop.matches ? 'translate(-50%,-50%)' : 'none';
    frames = chapters.map(frameFor);
    solid.style.width = solid.style.height = frames[0].size + 'px';
  }
  function draw(p) {
    if (flow || reduced || !render) return;
    const i = Math.round(p),
      dist = Math.abs(p - i);
    const f = frames[i];
    const isSculpture = f.model;
    const opacity = isSculpture ? 1 : smooth(0.055, 0.21, dist);
    const k = smooth(0.16, 0.5, dist);
    // Topic changes can put either a live demo or a model in the same scroll slot.
    const left = Math.floor(p),
      right = Math.ceil(p);
    const blend = smooth(0.17, 0.83, p - left);
    watchWeight = lerp(frames[left].watch, frames[right].watch, blend);
    teamWeight = lerp(frames[left].team, frames[right].team, blend);
    const size = lerp(f.size, Math.min(innerWidth * 0.76, innerHeight * 0.72), k);
    const x = lerp(f.x, innerWidth / 2, k),
      y = lerp(f.y, innerHeight / 2, k);
    solid.style.transform =
      'translate3d(' +
      (x - size / 2) +
      'px,' +
      (y - size / 2) +
      'px,0) scale(' +
      size / frames[0].size +
      ')';
    solid.style.opacity = opacity;
    solid.style.pointerEvents = p < 0.16 ? 'auto' : 'none';
    solid.tabIndex = p < 0.16 ? 0 : -1;
    solid.inert = p >= 0.16;
    setSolidVisible(isSculpture && dist < 0.1);
    if (opacity === 0) return;
    target = isSculpture ? null : f;
    travel = isSculpture ? 0 : 1 - smooth(0.145, 0.495, dist);
    spin = Math.sin(p * Math.PI);
    paint();
  }
  return {
    layout,
    draw,
    invalidate() {
      if (frames.length) {
        const i = chapters.findIndex((ch) => ch.id === 'calculator');
        if (i >= 0) frames[i] = frameFor(chapters[i]);
      }
    },
  };
})();
