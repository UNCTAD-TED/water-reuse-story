// Every export carries water · scroll story
// One body of water (a particle field) takes a new form at each step. Native scroll gives a float `f`
// (step index + progress to the next). Everything reads from it: the particle morph, the fixed stage
// (text, line art, labels, photo reveals walk in and out with the scroll), the HUD and autoplay.
import * as THREE from 'three';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth < 820;
// Lighter settings for phones and modest laptops: fewer particles and a lower render resolution
const LOW = isMobile() || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const N = isMobile() ? 4200 : LOW ? 7000 : 11000;
const rand = Math.random;
const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const WALK = .55;   // how far (in drawing units) a scene travels as it enters or leaves

/* ---------- Palette ---------- */
const C = {
  white: [.95, .98, 1], cyan: [.5, .9, 1], aqua: [.3, .68, .98], deep: [.2, .4, .9],
  indigo: [.45, .42, 1], ochre: [1, .6, .22], rust: [.9, .36, .2], mist: [.52, .7, .86],
  dim: [.2, .34, .5], amber: [1, .56, .18]
};
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const one = (...cs) => cs[rand() * cs.length | 0];

/* ---------- Line icons (24×24) ---------- */
const ICON = {
  shirt: 'M8.5 3 4 5.5 5.5 9.5 7.5 8.5V20h9V8.5l2 1L20 5.5 15.5 3c-.6 1.6-2 2.4-3.5 2.4S9.1 4.6 8.5 3z',
  hide: 'M7 3.5c1.7.9 3.3.9 5 0 1.7.9 3.3.9 5 0-.6 2.4.2 4 2 5-1.7 1.9-1.7 4.4 0 6.2-1.8 1-2.6 2.6-2 5-1.7-.9-3.3-.9-5 0-1.7-.9-3.3-.9-5 0 .6-2.4-.2-4-2-5 1.7-1.8 1.7-4.3 0-6.2 1.8-1 2.6-2.6 2-5z',
  wheat: 'M12 21V8M12 8c-1.8-.9-2.7-2.6-2.7-4.6 1.8.2 2.7 1.9 2.7 4.6zm0 0c1.8-.9 2.7-2.6 2.7-4.6-1.8.2-2.7 1.9-2.7 4.6zm0 4.5c-2-.6-3.6-2-3.8-3.9 2 0 3.5 1.4 3.8 3.9zm0 0c2-.6 3.6-2 3.8-3.9-2 0-3.5 1.4-3.8 3.9zm0 4.5c-2-.6-3.6-2-3.8-3.9 2 0 3.5 1.4 3.8 3.9zm0 0c2-.6 3.6-2 3.8-3.9-2 0-3.5 1.4-3.8 3.9z',
  rack: 'M5 3.5h14v5H5zM5 9.5h14v5H5zM5 15.5h14v5H5zM8 6h.01M8 12h.01M8 18h.01M12 6h4M12 12h4M12 18h4',
  sprout: 'M12 20v-7M12 13c0-3.6-2.6-5.8-6.6-5.8 0 3.6 2.6 5.8 6.6 5.8zm0-2.2c0-3.6 2.6-5.8 6.6-5.8 0 3.6-2.6 5.8-6.6 5.8zM4 20h16',
  city: 'M3 20.5h18M5 20.5V10h5v10.5M10 20.5V4h6v16.5M16 20.5V13h3.5v7.5M7 13h1M7 16h1M12.5 7h1.5M12.5 10h1.5M12.5 13h1.5M12.5 16h1.5',
  factory: 'M3 20.5V11l5 3v-3l5 3v-3l5 3V4.5h3v16zM6.5 17.5h2M11.5 17.5h2M16.5 17.5h2',
  percent: 'M18.5 5.5 5.5 18.5M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.2 5.2l-5.3 5.3a1.6 1.6 0 0 0 2.3 2.3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.3-.4-.4-2.3z',
  chart: 'M4 20.5h16M7 17v-4M12 17V8M17 17v-6.5M5.5 9.5 10 6l3.5 2.5L19 4'
};

/* ---------- Photo traces: lines follow each photo's real structure (image pixel coordinates) ---------- */
const TRACE = {
  dye: {
    marks: [[342, 345, 30], [425, 833, 22], [109, 425, 14]],
    guides: [[[0, 198], [1122, 198]], [[0, 429], [1122, 440]], [[0, 640], [1122, 600]], [[249, 0], [249, 1402]], [[398, 0], [398, 1402]], [[367, 0], [367, 1402]], [[109, 425], [0, 457]]],
    lines: [
      [[54, 0], [54, 195]], [[158, 0], [158, 195]], [[249, 0], [249, 208]], [[0, 198], [249, 198]], [[398, 0], [398, 416]],
      [[0, 206], [253, 226], [344, 272], [367, 339]], [[0, 256], [244, 267], [308, 299], [317, 348]], [[317, 348], [367, 339]],
      [[344, 353], [380, 498], [407, 724], [425, 833]], [[366, 350], [400, 498], [428, 724], [445, 833]],
      [[109, 425], [434, 414], [1122, 439]], [[109, 425], [0, 457]], [[118, 443], [1122, 457]], [[118, 443], [100, 633]],
      [[100, 640], [600, 622], [1122, 600]],
      [[109, 579], [100, 769], [86, 977]], [[145, 579], [272, 579], [380, 652], [507, 815], [724, 805]], [[724, 805], [905, 869], [1122, 914]],
      [[208, 634], [253, 815], [299, 1041]], [[434, 1041], [724, 1113], [1122, 1204]], [[543, 905], [815, 977], [1122, 1041]], [[588, 1312], [860, 1267], [1122, 1312]],
      [[1122, 308], [995, 507], [796, 742]], [[1122, 579], [959, 751]], [[652, 118], [507, 181], [380, 362]], [[905, 0], [869, 425]]
    ]
  },
  hall: {
    marks: [[566, 167, 18], [566, 1258, 26]],
    guides: [[[566, 167], [0, 0]], [[566, 167], [1125, 0]], [[566, 167], [0, 750]], [[566, 167], [1125, 750]], [[566, 167], [0, 1500]], [[566, 167], [1125, 1500]],
      [[566, 167], [280, 1500]], [[566, 167], [850, 1500]], [[0, 167], [1125, 167]], [[566, 0], [566, 1500]]],
    lines: [
      [[0, 48], [1125, 48]], [[466, 167], [673, 167]], [[481, 244], [666, 244]], [[466, 167], [481, 244]], [[673, 167], [666, 244]],
      [[0, 244], [466, 185]], [[0, 100], [474, 159]], [[1125, 244], [673, 185]], [[1125, 96], [666, 159]],
      [[89, 104], [89, 511]], [[192, 230], [192, 503]], [[303, 230], [303, 480]], [[344, 240], [344, 420]],
      [[1021, 222], [1021, 592]], [[932, 230], [932, 560]], [[858, 240], [858, 450]], [[814, 250], [814, 420]],
      [[551, 326], [525, 888]], [[585, 326], [596, 888]],
      [[292, 1169], [355, 940]], [[451, 1154], [463, 947]], [[444, 740], [503, 518]],
      [[651, 1154], [636, 947]], [[807, 1154], [740, 962]], [[614, 740], [607, 533]],
      [[89, 1258], [1006, 1258]], [[533, 1251], [533, 1500]],
      [[481, 895], [622, 895]], [[481, 895], [444, 1258]], [[622, 895], [666, 1258]], [[289, 877], [481, 877]],
      [[740, 895], [1125, 884]], [[740, 936], [1125, 932]], [[0, 522], [385, 518]],
      [[851, 755], [1125, 755], [1125, 873], [851, 873], [851, 755]], [[130, 614], [252, 614], [252, 740], [130, 740], [130, 614]],
      [[0, 1258], [96, 1088]], [[1125, 1347], [1006, 1103]]
    ]
  }
};
// Catmull-Rom through the points, written as cubic Béziers
function curve(pts) {
  if (pts.length < 3) return `M${pts[0]}L${pts.slice(1).join('L')}`;
  let d = `M${pts[0]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += `C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2}`;
  }
  return d;
}

/* ---------- Shape sampling (draw on a 2D canvas, keep the lit pixels) ---------- */
const SZ = 512;
const cv = document.createElement('canvas'); cv.width = cv.height = SZ;
const g = cv.getContext('2d', { willReadFrequently: true });
const X = x => (x + 1) / 2 * SZ, Y = y => (1 - y) / 2 * SZ, R = r => r * SZ / 2;
function sample(draw) {
  g.clearRect(0, 0, SZ, SZ); g.save();
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineCap = 'round';
  draw(g); g.restore();
  const d = g.getImageData(0, 0, SZ, SZ).data, pts = [];
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) if (d[(y * SZ + x) * 4 + 3] > 110) pts.push(x, y);
  return pts;
}
function fill(out, pts, n, col, z = .07) {
  const m = pts.length / 2; if (!m) return;
  for (let i = 0; i < n; i++) {
    const j = (rand() * m | 0) * 2;
    const x = (pts[j] + rand()) / SZ * 2 - 1, y = 1 - (pts[j + 1] + rand()) / SZ * 2;
    out.push([x, y, (rand() - .5) * z, 0, typeof col === 'function' ? col(x, y) : col]);
  }
}
const n = f => Math.round(N * f);
const P = (out, x, y, z, flow, col, opacity = 1) => out.push([x, y, z, flow, col, opacity]);
// flow codes: 0 static · (0,50) falls by that length · 100+L drifts right with a ripple · 200+L rolls right as a wave · -2 orbits a figure-eight
function finish(out) {
  while (out.length > N) out.splice(rand() * out.length | 0, 1);
  // Keep the morph slots, but only draw half of the scattered backdrop dots.
  const foregroundCount = out.length;
  while (out.length < N) {
    const opacity = (out.length - foregroundCount) % 2 === 0 ? 1 : 0;
    P(out, -3.6 + rand() * 6.2, -3.6 + rand() * 6.2, (rand() - .5) * 3, 0, mixc(C.dim, C.mist, rand() * .4), opacity);
  }
  out.forEach(p => { p.k = p[1] + (rand() - .5) * .5; });
  out.sort((a, b) => b.k - a.k);
  const pos = new Float32Array(N * 4), col = new Float32Array(N * 4);
  out.forEach((p, i) => { pos.set([p[0], p[1], p[2], p[3]], i * 4); col.set([...p[4], p[5] ?? 1], i * 4); });
  return { pos, col };
}
function dropPath(g, s = 1, ox = 0, oy = 0) {
  g.beginPath(); g.moveTo(X(ox), Y(oy + .98 * s));
  g.bezierCurveTo(X(ox + .16 * s), Y(oy + .62 * s), X(ox + .64 * s), Y(oy + .18 * s), X(ox + .64 * s), Y(oy - .26 * s));
  g.arc(X(ox), Y(oy - .26 * s), R(.64 * s), 0, Math.PI);
  g.bezierCurveTo(X(ox - .64 * s), Y(oy + .18 * s), X(ox - .16 * s), Y(oy + .62 * s), X(ox), Y(oy + .98 * s));
  g.closePath();
}

const shapes = {
  droplet() {
    const o = [];
    fill(o, sample(g => { dropPath(g, .92, 0, .06); g.fill(); }), n(.6), (x, y) => rand() < .08 ? C.white : mixc(C.deep, C.cyan, clamp((y + .85) / 1.8 + gauss() * .08)));
    fill(o, sample(g => { dropPath(g, .92, 0, .06); g.lineWidth = 2.5; g.stroke(); }), n(.18), () => one(C.white, C.cyan));
    fill(o, sample(g => { g.lineWidth = 9; g.beginPath(); g.arc(X(-.24), Y(-.12), R(.36), Math.PI * 1.06, Math.PI * 1.42); g.stroke(); }), n(.05), C.white);
    fill(o, sample(g => { g.lineWidth = 1.6; [[.75, .07], [1.05, .1], [1.35, .13]].forEach(([rx, ry]) => { g.beginPath(); g.ellipse(X(0), Y(-.98), R(rx), R(ry), 0, 0, Math.PI * 2); g.stroke(); }); }), n(.07), () => mixc(C.aqua, C.mist, rand()));
    return finish(o);
  },
  wave() {
    const o = [];
    [[.26, 0], [.2, -.1], [.14, -.2]].forEach(([f, dy], k) => {
      for (let i = 0; i < n(f); i++) P(o, -3.8, -1.0 + dy + gauss() * .012, (rand() - .5) * .3, 206.8, k === 0 ? (rand() < .3 ? C.white : C.cyan) : mixc(C.aqua, C.mist, rand() * .6 + k * .2));
    });
    for (let i = 0; i < n(.12); i++) P(o, -3.8 + rand() * 6.8, -1.35 + rand() * .5, (rand() - .5), 0, mixc(C.mist, C.dim, rand()), i % 2 === 0 ? 1 : 0);
    return finish(o);
  },
  shirt() {
    const o = [];
    const path = g => {
      const pts = [[-.32, .8], [-.9, .44], [-.7, .16], [-.5, .3], [-.5, -.86], [.5, -.86], [.5, .3], [.7, .16], [.9, .44], [.32, .8]];
      g.beginPath(); g.moveTo(X(.22), Y(.8)); g.quadraticCurveTo(X(0), Y(.56), X(-.22), Y(.8));
      pts.forEach(([x, y]) => g.lineTo(X(x), Y(y))); g.closePath();
    };
    fill(o, sample(g => { path(g); g.fill(); }), n(.6), (x, y) => Math.sin(x * 90) > .93 ? C.cyan : mixc(C.indigo, C.deep, (Math.sin(y * 55) + 1) / 2 * .8 + rand() * .2));
    fill(o, sample(g => { path(g); g.lineWidth = 2.4; g.stroke(); }), n(.2), () => one(C.white, C.cyan));
    [-.36, -.13, .1, .32, .44].forEach(x => { for (let i = 0; i < n(.009); i++) P(o, x + gauss() * .008, -.88, (rand() - .5) * .04, .34, mixc(C.cyan, C.aqua, rand())); });
    return finish(o);
  },
  streams() {
    const o = [];
    [-.72, -.24, .24, .72].forEach(cx => {
      for (let i = 0; i < n(.13); i++) P(o, cx + gauss() * .016, .95, (rand() - .5) * .05, 1.55, rand() < .3 ? C.white : mixc(C.cyan, C.aqua, rand()));
      for (let i = 0; i < n(.06); i++) P(o, cx + gauss() * .085, -.64 + gauss() * .014, (rand() - .5) * .05, 0, mixc(C.aqua, C.cyan, rand()));
    });
    return finish(o);
  },
  rain() {
    const o = [];
    for (let i = 0; i < n(.94); i++) P(o, -3.6 + rand() * 6.2, 2.6, (rand() - .5) * 2.4, 6.2, mixc(C.mist, C.dim, rand()));
    return finish(o);
  },
  river() {
    const o = [];
    for (let i = 0; i < n(.44); i++) { const y = -.24 - Math.pow(rand(), .8) * .48; P(o, -1.3, y, (rand() - .5) * .2, 103.9, mixc(one(C.aqua, C.mist, C.cyan), C.dim, rand() * .6)); }
    for (let i = 0; i < n(.3); i++) P(o, -.45, -.24 - Math.abs(gauss()) * .08, (rand() - .5) * .15, 102.1, one(C.ochre, C.rust, C.ochre, C.amber));
    for (let i = 0; i < n(.05); i++) P(o, -.455 + gauss() * .01, -.08, 0, .18, one(C.ochre, C.rust));
    return finish(o);
  },
  membrane() {
    const o = [];
    [.5, .1, -.3].forEach(y => { for (let i = 0; i < n(.02); i++) P(o, -.78 + rand() * 1.56, y + gauss() * .006, (rand() - .5) * .04, 0, C.white); });
    for (let i = 0; i < n(.06); i++) P(o, gauss() * .04, 1.22, (rand() - .5) * .05, .3, one(C.ochre, C.rust, C.indigo));
    for (let i = 0; i < n(.12); i++) P(o, -.74 + rand() * 1.48, .9, (rand() - .5) * .06, .38, one(C.ochre, C.rust, C.indigo));
    for (let i = 0; i < n(.12); i++) P(o, -.76 + rand() * 1.52, .515 + Math.abs(gauss()) * .035, (rand() - .5) * .06, 0, one(C.ochre, C.rust, C.indigo, C.ochre));
    for (let i = 0; i < n(.08); i++) P(o, -.74 + rand() * 1.48, .48, (rand() - .5) * .06, .36, rand() < .3 ? C.indigo : C.aqua);
    for (let i = 0; i < n(.05); i++) P(o, -.76 + rand() * 1.52, .112 + Math.abs(gauss()) * .02, (rand() - .5) * .05, 0, one(C.indigo, C.aqua));
    for (let i = 0; i < n(.06); i++) P(o, -.74 + rand() * 1.48, .08, (rand() - .5) * .06, .36, mixc(C.aqua, C.cyan, rand()));
    for (let i = 0; i < n(.03); i++) P(o, -.76 + rand() * 1.52, -.29 + Math.abs(gauss()) * .012, (rand() - .5) * .05, 0, C.mist);
    for (let i = 0; i < n(.06); i++) P(o, -.74 + rand() * 1.48, -.32, (rand() - .5) * .05, .18, rand() < .4 ? C.white : C.cyan);
    for (let i = 0; i < n(.1); i++) P(o, gauss() * .025, -.5, (rand() - .5) * .05, .46, rand() < .4 ? C.white : C.cyan);
    return finish(o);
  },
  ring() {
    const o = [];
    const arc = (f0, f1, cnt, colf) => { for (let i = 0; i < cnt; i++) { const f = f0 + rand() * (f1 - f0), a = f * Math.PI * 2, r = .72 + rand() * .14; P(o, r * Math.sin(a), r * Math.cos(a), (rand() - .5) * .06, 0, colf(f)); } };
    arc(0, .7, n(.62), () => rand() < .3 ? C.white : C.cyan);
    arc(.7, .8, n(.07), f => mixc(C.cyan, C.aqua, (f - .7) / .1));
    arc(.8, 1, n(.035), () => C.dim);
    for (let i = 0; i < n(.05); i++) { const a = rand() * Math.PI * 2; P(o, .58 * Math.sin(a), .58 * Math.cos(a), 0, 0, C.dim); }
    return finish(o);
  },
  bigtext() {
    const o = [];
    const pts = sample(g => {
      let size = R(.62); g.font = `600 ${size}px "Source Sans 3", "Source Sans Pro", system-ui, sans-serif`;
      const w = g.measureText('$272bn').width; if (w > SZ * .92) { size *= SZ * .92 / w; g.font = `600 ${size}px "Source Sans 3", "Source Sans Pro", system-ui, sans-serif`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$272bn', X(0), Y(-.06));
    });
    fill(o, pts, n(.74), (x, y) => rand() < .2 ? C.white : mixc(C.cyan, C.deep, clamp((.3 - y) * .9 + rand() * .2)));
    return finish(o);
  },
  bars() {
    const o = [];
    const vals = [6.4, 3.6, 2.5, 2.7], xs = [-.66, -.22, .22, .66], tot = vals.reduce((a, b) => a + b);
    vals.forEach((v, k) => {
      const h = v / 6.4 * 1.4, cnt = n(.5 * v / tot);
      for (let i = 0; i < cnt; i++) {
        const col = k === 0 ? (rand() < .06 ? C.white : one(C.amber, C.ochre, C.rust)) : k === 3 ? (rand() < .2 ? C.white : C.cyan) : mixc(C.dim, C.mist, rand());
        P(o, xs[k] - .12 + rand() * .24, -.7 + rand() * h, (rand() - .5) * .08, 0, col);
      }
    });
    return finish(o);
  },
  levers() {
    const o = [];
    [-.66, 0, .66].forEach(cx => {
      for (let i = 0; i < n(.17); i++) { const a = rand() * Math.PI * 2, r = .27 + gauss() * .008; P(o, cx + r * Math.cos(a), .05 + r * Math.sin(a), (rand() - .5) * .04, 0, rand() < .3 ? C.white : C.cyan); }
      for (let i = 0; i < n(.05); i++) { const a = rand() * Math.PI * 2, r = .3 + Math.abs(gauss()) * .06; P(o, cx + r * Math.cos(a), .05 + r * Math.sin(a), (rand() - .5) * .1, 0, mixc(C.aqua, C.dim, rand())); }
    });
    return finish(o);
  },
  loop() {
    const o = [];
    for (let i = 0; i < n(.82); i++) P(o, gauss() * .03, gauss() * .03, gauss() * .04, -2, rand() < .25 ? C.white : mixc(C.cyan, C.aqua, rand()));
    return finish(o);
  }
};

/* ---------- Steps and tints ---------- */
const steps = $$('.step');
const last = steps.length - 1;
const TINT = {   // [deep, light] water colours per chapter
  ocean: [[.012, .09, .18], [.13, .5, .82]],
  murk: [[.03, .065, .1], [.2, .34, .44]],
  teal: [[.006, .09, .15], [.08, .52, .72]],
  indigo: [[.016, .06, .17], [.16, .38, .8]]
};

/* ---------- Three.js ---------- */
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
let DPR = Math.min(devicePixelRatio, LOW ? 1 : 1.5);
renderer.setPixelRatio(DPR);
renderer.autoClear = false;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, .1, 100);
cam.position.set(0, 0, 10);
const visH = () => 2 * 10 * Math.tan(THREE.MathUtils.degToRad(17.5));

// Background: slow folding currents, a soft pointer wake and click ripples
const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bgScene = new THREE.Scene();
const bgU = {
  uTime: { value: 0 }, uAspect: { value: 1 },
  uDeep: { value: new THREE.Vector3(...TINT.ocean[0]) }, uLight: { value: new THREE.Vector3(...TINT.ocean[1]) },
  uHover: { value: new THREE.Vector3(-9, -9, 0) },
  uWake: { value: [0, 1, 2].map(() => new THREE.Vector4(-9, -9, 0, 0)) },
  uRip: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, -1, 0)) }
};
bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: bgU, depthTest: false, depthWrite: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `
    precision highp float; varying vec2 vUv;
    uniform float uTime,uAspect; uniform vec3 uDeep,uLight,uHover; uniform vec4 uWake[3]; uniform vec4 uRip[3];
    float hash(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
    void main(){
      vec2 p=vec2(vUv.x*uAspect,vUv.y); float glow=0.;
      // Rotate the sampled water around the pointer, with the twist fading outward.
      vec2 offset=p-uHover.xy;
      float curl=.60*uHover.z*exp(-dot(offset,offset)*11.);
      float cs=cos(curl), sn=sin(curl);
      p=uHover.xy+mat2(cs,-sn,sn,cs)*offset;
      // The moving pointer also pulls a short wake behind the curl.
      for(int i=0;i<3;i++){ vec2 o=p-uWake[i].xy; vec2 pull=uWake[i].zw*.60; float env=exp(-dot(o,o)*7.);
        vec2 swirl=vec2(-o.y,o.x)*dot(o,pull)*6.; p+=env*(pull*.9+swirl); glow+=env*length(pull)*.8; }
      // click: a slow, low ring like a drop landing
      for(int i=0;i<3;i++){ float age=uRip[i].z, big=uRip[i].w; if(age<0.||age>mix(3.5,9.,big)) continue; vec2 o=p-uRip[i].xy;
        // big = a spontaneous drop: it spreads across the whole screen and fades slowly
        float front=length(o)-age*mix(.22,.32,big); float band=exp(-front*front*mix(260.,140.,big));
        float wave=sin(front*mix(55.,38.,big))*band*exp(-age*mix(1.1,.42,big));
        p+=normalize(o+1e-5)*wave*mix(.034,.014,big); glow+=wave*mix(.16,.06,big)+band*exp(-age*1.5)*(1.-big)*.12; }
      // Advect the light across the view while the two noise fields bend the bands.
      float t=uTime*.033;
      vec2 drift=vec2(t*.52,-t*.27);
      vec2 q=vec2(fbm(p*.9+vec2(0.,t)),fbm(p*.9+vec2(5.2,-t)));
      vec2 fl=p+q*.8-drift;
      fl.x+=.14*sin(fl.y*4.2+t*2.3); fl.y+=.12*cos(fl.x*3.6-t*1.9);
      float current=sin(fl.x*3.4+fl.y*4.4+t*1.4);
      float folds=sin(fl.y*7.-fl.x*3.2+current*1.6-t*1.1);
      float channel=smoothstep(-.55,.9,current);
      float light=pow(max(0.,folds),5.)*(.25+.75*channel);
      float depth=smoothstep(0.,1.,vUv.y);
      vec3 col=mix(uDeep,uLight,channel*.6+depth*.22);
      col=mix(col,mix(uLight,vec3(.7,.93,1.),.45),clamp(light*.5,0.,.6));
      col+=vec3(.5,.82,1.)*glow*.25;
      col*=mix(.6,1.06,depth*.75+.25);
      float v=length(vUv-.5); col*=1.-v*v*.8;
      gl_FragColor=vec4(col,1.);
    }`
})));

// Particles
const geo = new THREE.BufferGeometry();
const aA = new THREE.BufferAttribute(new Float32Array(N * 4), 4), aB = new THREE.BufferAttribute(new Float32Array(N * 4), 4);
const cA = new THREE.BufferAttribute(new Float32Array(N * 4), 4), cB = new THREE.BufferAttribute(new Float32Array(N * 4), 4);
const aR = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) aR[i] = rand();
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
geo.setAttribute('aA', aA); geo.setAttribute('aB', aB); geo.setAttribute('cA', cA); geo.setAttribute('cB', cB);
geo.setAttribute('aR', new THREE.BufferAttribute(aR, 4));
const pU = {
  uT: { value: 0 }, uTime: { value: 0 }, uPix: { value: renderer.getPixelRatio() },
  uSize: { value: (isMobile() ? 2.4 : 2.5) * Math.max(.85, Math.min(1.3, innerHeight / 900)) },
  uMouse: { value: new THREE.Vector2(99, 99) }, uRip: { value: new THREE.Vector2(99, 99) }, uRipT: { value: -1 },
  uDim: { value: 1 }, uSwirl: { value: reduce ? 0 : 1 }, uWalk: { value: reduce ? 0 : WALK }
};
const points = new THREE.Points(geo, new THREE.ShaderMaterial({
  uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec4 aA,aB,aR,cA,cB;
    uniform float uT,uTime,uPix,uSize,uRipT,uDim,uSwirl,uWalk; uniform vec2 uMouse,uRip;
    varying vec3 vC; varying float vA;
    vec4 place(vec4 a,float r){
      vec3 p=a.xyz; float fade=1.;
      if(a.w>150.){ float L=a.w-200.; float tr=mod(uTime*(.05+.06*r)+r*L*9.,L); p.x+=tr;
        p.y+=.07*sin(p.x*2.2+uTime*.8+a.y*9.)+.02*sin(p.x*6.+uTime*1.7);
        fade=smoothstep(0.,.06*L,tr)*(1.-smoothstep(.88*L,L,tr)); }
      else if(a.w>50.){ float L=a.w-100.; float tr=mod(uTime*(.07+.1*r)+r*L*9.,L); p.x+=tr;
        p.y+=.012*sin(p.x*5.+uTime*1.3+r*6.); fade=smoothstep(0.,.05*L,tr)*(1.-smoothstep(.8*L,L,tr)); }
      else if(a.w>.001){ float tr=mod(uTime*(.07+.2*r)+r*a.w*9.,a.w); p.y-=tr; fade=smoothstep(0.,.06*a.w,tr)*(1.-smoothstep(.85*a.w,a.w,tr)); }
      else if(a.w<-1.5){ float s=6.28318*fract(r+uTime*.016); float sn=sin(s),cs=cos(s),d=1.+sn*sn;
        p.xy+=vec2(.98*cs/d,1.25*.98*sn*cs/d); }
      return vec4(p,fade);
    }
    void main(){
      float d=aR.w*.38; float t=smoothstep(d,d+.62,uT);
      vec4 A=place(aA,aR.x), B=place(aB,aR.x);
      A.y+=uT*uWalk; B.y-=(1.-uT)*uWalk;          // leaving shape rises, arriving shape comes up from below
      vec3 p=mix(A.xyz,B.xyz,t); float fade=mix(A.w,B.w,t);
      float mid=sin(t*3.14159)*uSwirl;
      p.xy+=mid*.2*vec2(sin(aR.y*40.+uTime*.6+p.y*3.),cos(aR.z*40.+uTime*.5+p.x*3.));
      p.z+=mid*(aR.y-.5)*1.4;
      p+=.007*vec3(sin(uTime*(.6+aR.y)+aR.x*30.),cos(uTime*(.5+aR.z)+aR.y*30.),0.);
      vec2 dm=p.xy-uMouse; float l=length(dm);
      p.xy+=dm/(l+1e-4)*.07*exp(-l*l*10.);
      if(uRipT>=0.){ vec2 dr=p.xy-uRip; float lr=length(dr); float fr=lr-uRipT*1.6;
        p.xy+=dr/(lr+1e-4)*.2*exp(-fr*fr*40.)*exp(-uRipT*1.2); }
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=uSize*(.45+aR.z*1.1)*uPix*(10./-mv.z);
      vC=mix(cA.rgb,cB.rgb,t); vA=(.42+.45*aR.y)*uDim*fade*mix(cA.a,cB.a,t);
    }`,
  fragmentShader: `
    varying vec3 vC; varying float vA;
    void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d); gl_FragColor=vec4(vC,a*a*vA); }`
}));
points.frustumCulled = false;
scene.add(points);

/* ---------- Fixed stage: move each step's content into one layer that we drive from scroll ---------- */
const stage = $('#stage');
const NS = 'http://www.w3.org/2000/svg';
const iconSvg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const scenes = steps.map((el, i) => {
  const sc = document.createElement('div'); sc.className = 'scene'; sc.dataset.i = i;
  const copy = $('.copy', el) || $('.card', el), frame = $('.frame', el), art = $('.art', el);
  const layer = document.createElement('div'); layer.className = 'artlayer';
  if (art) {
    art.setAttribute('viewBox', '-3 -2 6 4'); art.setAttribute('aria-hidden', 'true');
    art.innerHTML = `<g transform="scale(1,-1)">${art.innerHTML}</g>`;
    $$('.ink path, .ink circle', art).forEach(p => { if (!p.dataset.dash && !p.closest('[data-dash]')) p.setAttribute('pathLength', 1); });
    layer.append(art);
  }
  const tags = $$('.tags span', el).map(s => {
    s.classList.add('tag');
    if (s.dataset.icon) s.insertAdjacentHTML('afterbegin', iconSvg(s.dataset.icon));
    layer.append(s); return s;
  });
  if (copy) sc.append(copy);
  if (frame) { frame.insertAdjacentHTML('beforeend', '<i class="scanline"></i>'); sc.append(frame); }
  sc.append(layer); stage.append(sc);
  // split headings for typographic entrances
  // letters animate one by one, but each word stays on one line
  $$('.split', sc).forEach(h => { let k = 0; h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="wd">${[...w].map(c => `<span class="ch" style="transition-delay:${k++ * 28}ms">${c}</span>`).join('')}</span>`).join(' '); });
  $$('.words', sc).forEach(h => {
    const wrap = node => [...node.childNodes].map(c => c.nodeType === 3
      ? c.textContent.split(/(\s+)/).map(w => w.trim() ? `<span class="w"><span>${w}</span></span>` : w).join('')
      : `<em>${wrap(c)}</em>`).join('');
    h.innerHTML = wrap(h);
    $$('.w>span', h).forEach((s, k) => s.style.transitionDelay = (k * 90 + 100) + 'ms');
  });
  return { el, sc, copy, frame, layer, art, tags, i, chapter: el.classList.contains('chapter'), reveal: el.classList.contains('reveal') };
});

// Photo traces
scenes.filter(s => s.reveal).forEach(S => {
  const img = $('img', S.frame), svg = $('.lines', S.frame), T = TRACE[S.el.dataset.trace];
  const w = +img.dataset.w, h = +img.dataset.h;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  const sw = w / 520;
  const mk = (d, cls, width) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', 1); p.setAttribute('stroke-dasharray', '1 1'); p.setAttribute('stroke-dashoffset', 1); p.setAttribute('stroke-width', width); if (cls) p.setAttribute('class', cls); svg.append(p); return p; };
  S.guides = T.guides.map(pts => mk(curve(pts), 'g', sw * .7));
  S.lines = T.lines.map(pts => mk(curve(pts), '', sw * 1.15));
  S.marks = T.marks.map(([x, y, r]) => mk(`M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0M${x - r * 1.8},${y}H${x + r * 1.8}M${x},${y - r * 1.8}V${y + r * 1.8}`, 'm', sw * .9));
});

/* ---------- Layout ---------- */
let L = { sx: 0, sy: 0, s: 1, vw: 1, vh: 1, px: 100 };
let anchors = [];
const toScreen = (x, y) => {
  const v = new THREE.Vector3(L.sx + x * L.s, L.sy + y * L.s, 0).project(cam);
  return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
};
function layout() {
  renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  bgU.uAspect.value = cam.aspect;
  const vh = visH(), vw = vh * cam.aspect;
  if (isMobile()) L = { s: Math.min(vw * .26, vh * .15), sx: -vw * .02, sy: vh * .22, vw, vh };
  else L = { s: Math.min(vh * .32, vw * .19), sx: vw * .2, sy: -vh * .01, vw, vh };
  points.position.set(L.sx, L.sy, 0); points.scale.setScalar(L.s);
  const [ox, oy] = toScreen(0, 0); L.px = toScreen(1, 0)[0] - ox;
  stage.style.setProperty('--walk', (WALK * L.px) + 'px');
  scenes.forEach(S => {
    S.sc.style.setProperty('--walk', (WALK * L.px * (reduce ? 0 : 1)) + 'px');
    if (S.art) {
      Object.assign(S.art.style, { left: (ox - 3 * L.px) + 'px', top: (oy - 2 * L.px) + 'px', width: (6 * L.px) + 'px', height: (4 * L.px) + 'px' });
      const u = 1 / L.px;
      $$('path, circle', S.art).forEach(p => {
        p.style.strokeWidth = (p.closest('.membr') ? 1.6 : 1.25) * u;
        const dash = p.dataset.dash || p.closest('[data-dash]')?.dataset.dash;
        if (dash) p.style.strokeDasharray = dash.split(' ').map(v => v * u).join(' ');
      });
    }
    S.tags.forEach(t => { const [x, y] = toScreen(+t.dataset.x, +t.dataset.y); t.style.left = x + 'px'; t.style.top = y + 'px'; });
  });
  anchors = steps.map(el => {
    const top = el.getBoundingClientRect().top + scrollY;
    return top + Math.max(0, (el.offsetHeight - innerHeight) / 2);
  });
  scenes.forEach(S => { S.top = S.el.getBoundingClientRect().top + scrollY; S.len = Math.max(1, S.el.offsetHeight - innerHeight); });
}

/* ---------- Shape buffers ---------- */
const built = {}; let pair = [-1, -1];
const shapeOf = i => built[steps[clamp(i, 0, last)].dataset.shape];
function setPair(k) {
  const a = shapeOf(k), b = shapeOf(k + 1);
  aA.array.set(a.pos); cA.array.set(a.col); aB.array.set(b.pos); cB.array.set(b.col);
  aA.needsUpdate = aB.needsUpdate = cA.needsUpdate = cB.needsUpdate = true;
  pair = [k, k + 1];
}

/* ---------- HUD ---------- */
$('#tot').textContent = String(last).padStart(2, '0');
const segs = $('#segs');
steps.forEach((step, i) => {
  const segment = document.createElement('button');
  segment.type = 'button';
  segment.classList.toggle('ch', step.classList.contains('chapter'));
  const heading = scenes[i].sc.querySelector('h1, h2, .lead-in');
  const title = (heading?.textContent || step.dataset.ch || '').replace(/\s+/g, ' ').trim();
  segment.title = title || `Slide ${String(i).padStart(2, '0')}`;
  segment.setAttribute('aria-label', 'Go to ' + segment.title);
  segment.addEventListener('click', () => jumpTo(i));
  segs.append(segment);
});
const segEls = [...segs.children];
function countUp(el) {
  const to = +el.dataset.to, dec = +el.dataset.dec, t0 = performance.now(), dur = reduce ? 1 : 1500;
  const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const tick = now => { const t = clamp((now - t0) / dur), e = 1 - Math.pow(2, -10 * t); el.textContent = fmt(to * (t >= 1 ? 1 : e)); if (t < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/* ---------- Scroll → story position ---------- */
let f = 0;
function progress() {
  const y = scrollY;
  if (y <= anchors[0]) return 0;
  for (let k = 0; k < anchors.length - 1; k++) if (y < anchors[k + 1]) return k + (y - anchors[k]) / (anchors[k + 1] - anchors[k]);
  return last;
}
let lastNear = -1;
function updateStage(k, T, endFade) {
  scenes.forEach((S, i) => {
    let o, op;
    if (i === k) { o = -T; op = 1 - smooth(.06, .46, T); }
    else if (i === k + 1) { o = 1 - T; op = smooth(.54, .94, T); }
    else { o = i < k ? -1 : 1; op = 0; }
    if (i === last && endFade > 0) { o = -endFade; op *= 1 - smooth(0, .8, endFade); }
    if (reduce) o = 0;
    const vis = op > .005;
    S.sc.style.visibility = vis ? 'visible' : 'hidden';
    if (vis) { S.sc.style.opacity = op.toFixed(3); S.sc.style.setProperty('--o', o.toFixed(4)); }
    S.sc.classList.toggle('vis', op > .4);
    const on = op > .55;
    if (on && !S.sc.classList.contains('on')) { S.sc.classList.add('on'); $$('.num:not(.done)', S.sc).forEach(nm => { nm.classList.add('done'); countUp(nm); }); }
    else if (!on && op < .05) S.sc.classList.remove('on');
    if (S.reveal && vis) drawReveal(S);
  });
}
function drawReveal(S) {
  const p = clamp((scrollY - S.top) / S.len);
  const draw = smooth(0, .3, p), m = S.lines.length;
  S.guides.forEach((l, i) => l.setAttribute('stroke-dashoffset', 1 - clamp(draw * 2.2 - i * .06)));
  S.lines.forEach((l, i) => l.setAttribute('stroke-dashoffset', 1 - clamp(draw * 1.7 - .25 - i / m * .45)));
  S.marks.forEach((l, i) => l.setAttribute('stroke-dashoffset', 1 - clamp(draw * 2 - .4 - i * .1)));
  const st = S.frame.style;
  st.setProperty('--clip', smooth(.24, .46, p).toFixed(3));
  st.setProperty('--img', smooth(.26, .5, p).toFixed(3));
  st.setProperty('--lines', (1 - .9 * smooth(.42, .58, p)).toFixed(3));
}
const sources = $('#sources');
const hud = $('.hud');
let inSources = false;
function updateHUD() {
  const showingSources = sources.getBoundingClientRect().top < innerHeight * .65;
  if (showingSources !== inSources) {
    inSources = showingSources;
    hud.classList.toggle('sources-mode', inSources);
    $('#prev').setAttribute('aria-label', inSources ? 'Back to top' : 'Previous');
  }
  const near = Math.round(f);
  if (near !== lastNear) {
    lastNear = near;
    $('#cur').textContent = String(near).padStart(2, '0');
    $('#chap').textContent = steps[near].dataset.ch || '';
    $('#prev').disabled = near === 0;
    segEls.forEach((segment, i) => {
      if (i === near) segment.setAttribute('aria-current', 'step');
      else segment.removeAttribute('aria-current');
    });
    $('#next span').textContent = near >= last ? 'Sources' : near === 0 ? 'Begin' : 'Next';
    $('#next').setAttribute('aria-label', near >= last ? 'Sources' : 'Next');
  }
  segEls.forEach((s, j) => s.style.setProperty('--p', clamp(f - j + 1).toFixed(3)));
}

/* ---------- Navigation: scroll, next/prev, keys, autoplay ---------- */
let lenis = null;
if (window.Lenis && !reduce) lenis = new window.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: .9, anchors: { offset: -120 } });
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// Autoplay glides like a slow, steady scroll so the morphs, line drawings and photo reveals play out in full
const glide = t => .5 - .5 * Math.cos(Math.PI * t);
// Adjacent navigation glides so readers can see the particles re-form.
function go(i, dur, easing = glide) {
  i = clamp(i, 0, last);
  if (dur == null) dur = scenes[i].reveal ? 3.3 : scenes[i].chapter ? 2 : 2.5;
  if (lenis) lenis.scrollTo(anchors[i], { duration: dur, easing, force: true });
  else scrollTo({ top: anchors[i], behavior: reduce ? 'auto' : 'smooth' });
}
function jumpTo(i) {
  if (!Number.isFinite(anchors[i])) return;
  stopPlay();
  if (lenis) lenis.scrollTo(anchors[i], { immediate: true, force: true });
  else scrollTo({ top: anchors[i], behavior: 'instant' });
}
const nextIdx = () => Math.floor(f + .08) + 1, prevIdx = () => Math.ceil(f - .08) - 1;
$('#next').onclick = () => {
  stopPlay();
  if (Math.round(f) < last) go(nextIdx());
  else if (lenis) lenis.scrollTo(sources, { force: true });
  else sources.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
};
$('#prev').onclick = () => { stopPlay(); go(inSources ? 0 : prevIdx()); };
$('.brand').onclick = e => { e.preventDefault(); stopPlay(); go(0); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (inSources) return;
  if (e.key === ' ' && e.target.closest?.('button,a')) return;
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); stopPlay(); go(nextIdx()); }
  else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); stopPlay(); go(inSources ? 0 : prevIdx()); }
});

const NARRATION_RATE = 1.15;

/* ---------- Narration: recorded clips (Kokoro v1.0, voice "Heart"), played during autoplay only, never on manual next/back ---------- */
const voice = (() => {
  const btn = $('#voice'), clip = new Audio();
  clip.preload = 'auto';
  clip.volume = 1; // The existing clips are already mastered at 105%.
  clip.defaultPlaybackRate = NARRATION_RATE;
  const revisions = { s1: '20261208b', s2: '20261208c', s4: '20261209-heart', s5: '20261209-heart', s7: '20261209-heart', s10: '20261209-heart', s11: '20261209-heart', s14: '20261209-heart', s15: '20261209-heart', s16: '20261209-heart' };
  const src = S => `assets/voice/${S.el.id}.m4a?v=${revisions[S.el.id] ?? '20261208'}`;
  let on = localStorage.getItem('water-voice') !== 'off', run = 0;
  const render = () => { if (!btn) return; btn.setAttribute('aria-pressed', on); btn.title = on ? 'Narration on during autoplay' : 'Narration off'; btn.setAttribute('aria-label', on ? 'Turn narration off' : 'Turn narration on'); };
  const stop = () => { run++; clip.onended = clip.onerror = null; clip.pause(); };
  // play a scene's clip; done(ok) fires once when it ends (or fails)
  const say = (S, done) => {
    stop(); const id = run;
    if (!on || !S.el.dataset.say) { done(false); return; }
    let fin = false;
    const finish = ok => { if (fin || id !== run) return; fin = true; clearTimeout(guard); done(ok); };
    // safety net in case the browser never reports the end of the clip
    const guard = setTimeout(() => finish(true), 40000);
    clip.onended = () => finish(true); clip.onerror = () => finish(false);
    if (!clip.src.endsWith(src(S))) clip.src = src(S);
    clip.currentTime = 0; clip.muted = false;
    clip.playbackRate = NARRATION_RATE;

    clip.play().catch(() => finish(false));
  };
  // fetch the next clip while the current scene plays
  const warm = S => { if (on && S && S.el.dataset.say) fetch(src(S)).catch(() => {}); };
  // phones only allow sound after a tap, so the autoplay tap unlocks the narration player
  const unlock = () => { if (!on) return; clip.muted = true; clip.src = src(scenes[0]); clip.play().then(() => { if (clip.muted) { clip.pause(); clip.muted = false; } }).catch(() => { clip.muted = false; }); };
  if (btn) btn.addEventListener('click', () => { on = !on; localStorage.setItem('water-voice', on ? 'on' : 'off'); render(); if (!on) { pendingNarration = null; stop(); if (playing) { clearTimeout(timer); timer = setTimeout(() => tickPlay(false, autoplayTarget), 1500); } } else unlock(); });
  render();
  return { say, stop, unlock, warm, get on() { return on; } };
})();

let playing = false, timer = 0, autoplayTarget = 0;
let pendingNarration = null;
const playBtn = $('#play');
function setPlay(v) {
  playing = v; playBtn.setAttribute('aria-pressed', v);
  $('.ico', playBtn).textContent = v ? '❚❚' : '▶'; $('.lbl', playBtn).textContent = v ? 'Pause' : 'Autoplay';
  clearTimeout(timer); pendingNarration = null; voice.stop(); ocean.duck(v);
  if (!v) return;
  // starting from the opening: read the opening first, then move on
  autoplayTarget = Math.round(f);
  if (voice.on && f < .05) {
    voice.say(scenes[0], () => tickPlay(false, 0));
    voice.warm(scenes[1]);
  } else {
    voice.unlock();
    tickPlay(true);
  }
}
function stopPlay() { if (playing) setPlay(false); }
function tickPlay(first, cur = Math.round(f)) {
  if (!playing) return;
  if (cur >= last) { setPlay(false); return; }
  const nx = first && Math.abs(f - cur) > .05 ? Math.ceil(f) : cur + 1;
  const S = scenes[nx];
  // travel time: long enough to watch the transition; reveals take longest so the lines draw before the photo resolves
  const move = S.reveal ? 8 : S.chapter ? 3.8 : 5;
  pendingNarration = null;
  autoplayTarget = nx;
  const transitionEndsAt = performance.now() + move * 1000;
  go(nx, move, glide);
  if (voice.on && S.el.dataset.say) {
    pendingNarration = () => voice.say(S, () => {
      if (!playing) return;
      const remaining = transitionEndsAt - performance.now();
      if (remaining > 0) timer = setTimeout(() => tickPlay(false, nx), remaining);
      else tickPlay(false, nx);
    });
    voice.warm(scenes[nx + 1]);
  } else {
    // without narration, reading time scales with the amount of text in the scene
    const words = (S.copy?.innerText || '').split(/\s+/).filter(Boolean).length;
    const hold = nx === last ? 0 : S.chapter ? 2.4 : clamp(words / 4.2, 3.5, 9);
    timer = setTimeout(() => tickPlay(false, nx), (move + hold) * 1000);
  }
}
playBtn.onclick = () => setPlay(!playing);
$$('[data-play]').forEach(b => b.onclick = () => setPlay(true));
['wheel', 'touchstart'].forEach(ev => addEventListener(ev, e => { if (!e.target.closest?.('button,a,.segs')) stopPlay(); }, { passive: true }));

/* ---------- Pointer: wake follows the cursor, click sends a ripple ---------- */
const mouse = { x: -9, y: -9, wx: 99, wy: 99, on: false };
const followers = [.09, .055, .035].map(rate => ({ rate, x: -9, y: -9, px: 0, py: 0 }));
const ripples = [];
const clock = new THREE.Clock();
addEventListener('pointermove', e => {
  mouse.on = true;
  mouse.x = e.clientX / innerWidth * cam.aspect; mouse.y = 1 - e.clientY / innerHeight;
  mouse.wx = (e.clientX / innerWidth * 2 - 1) * L.vw / 2; mouse.wy = (1 - e.clientY / innerHeight * 2) * L.vh / 2;
  if (followers[0].x < -5) followers.forEach(fl => { fl.x = mouse.x; fl.y = mouse.y; });
}, { passive: true });
document.addEventListener('pointerleave', () => { mouse.on = false; });
addEventListener('pointerdown', e => {
  if (e.target.closest('a,button')) return;
  const bx = e.clientX / innerWidth * cam.aspect, by = 1 - e.clientY / innerHeight;
  const wx = (e.clientX / innerWidth * 2 - 1) * L.vw / 2, wy = (1 - e.clientY / innerHeight * 2) * L.vh / 2;
  ripples.unshift({ bx, by, lx: (wx - L.sx) / L.s, ly: (wy - L.sy) / L.s, t0: clock.getElapsedTime(), big: 0 });
  ripples.length = Math.min(ripples.length, 3);
});
// A drop lands somewhere on its own every 9–20 s and its ring crosses the whole screen
(function drop() {
  setTimeout(() => {
    if (!reduce && !document.hidden) {
      const u = rand(), v = .1 + rand() * .8;
      ripples.unshift({ bx: u * cam.aspect, by: v, lx: 99, ly: 99, t0: clock.getElapsedTime(), big: 1 });
      ripples.length = Math.min(ripples.length, 3);
    }
    drop();
  }, 9000 + rand() * 11000);
})();

/* ---------- Loop ---------- */
const tintDeep = new THREE.Vector3(), tintLight = new THREE.Vector3(), mTarget = new THREE.Vector2();
const flows = scenes.flatMap(S => S.art ? $$('.flow path', S.art).map(p => ({ p, S })) : []);
// If frames run slow on this machine, drop the render resolution (at most twice) so it stays smooth
const perf = { t: 0, n: 0, sum: 0, steps: 0 };
function adapt(now) {
  if (perf.steps >= 2 || document.hidden) { perf.t = now; return; }
  const dt = perf.t ? now - perf.t : 16; perf.t = now;
  if (dt > 200) return;   // ignore pauses (tab switches, alerts)
  perf.sum += dt; perf.n++;
  if (perf.n < 90) return;
  const avg = perf.sum / perf.n; perf.sum = perf.n = 0;
  if (avg > 24 && DPR > .6) { DPR = Math.max(.6, DPR * .72); renderer.setPixelRatio(DPR); pU.uPix.value = DPR; layout(); perf.steps++; }
  else if (avg <= 24) perf.steps = 2;
}
function frame(now) {
  adapt(now || performance.now());
  const time = clock.getElapsedTime();
  if (lenis) lenis.raf(time * 1000);
  f = progress();
  const k = Math.min(Math.floor(f), last - 1), frac = clamp(f - k);
  if (k !== pair[0]) setPair(k);
  const T = reduce ? (frac < .5 ? 0 : 1) : smooth(.1, .9, frac);
  const endFade = clamp((scrollY - anchors[last]) / (innerHeight * .7));
  pU.uT.value = T;
  pU.uTime.value = reduce ? time * .2 : time;
  bgU.uTime.value = reduce ? 0 : time;

  const sa = steps[k].dataset, sb = steps[k + 1].dataset;
  const ta = TINT[sa.tint] || TINT.ocean, tb = TINT[sb.tint] || TINT.ocean;
  tintDeep.set(...ta[0].map((v, i) => lerp(v, tb[0][i], T))); tintLight.set(...ta[1].map((v, i) => lerp(v, tb[1][i], T)));
  bgU.uDeep.value.lerp(tintDeep, .08); bgU.uLight.value.lerp(tintLight, .08);
  const dimOf = s => s === 'rain' ? .4 : s === 'wave' ? .9 : 1;
  pU.uDim.value = lerp(dimOf(sa.shape), dimOf(sb.shape), T) * (1 - endFade * .75);

  followers.forEach((fl, i) => {
    const ox = fl.x, oy = fl.y;
    if (mouse.on) { fl.x += (mouse.x - fl.x) * fl.rate; fl.y += (mouse.y - fl.y) * fl.rate; }
    fl.px = lerp(fl.px, clamp((fl.x - ox) * .9, -.025, .025), .04); fl.py = lerp(fl.py, clamp((fl.y - oy) * .9, -.025, .025), .04);
    bgU.uWake.value[i].set(fl.x, fl.y, fl.px, fl.py);
  });
  const hover = bgU.uHover.value;
  if (mouse.on && !reduce) {
    hover.x = followers[0].x;
    hover.y = followers[0].y;
  }
  hover.z = lerp(hover.z, mouse.on && !reduce ? 1 : 0, .3);
  mTarget.set(mouse.on ? (mouse.wx - L.sx) / L.s : 99, mouse.on ? (mouse.wy - L.sy) / L.s : 99);
  pU.uMouse.value.lerp(mTarget, mouse.on ? .15 : 1);
  bgU.uRip.value.forEach((v, i) => { const r = ripples[i]; v.set(r ? r.bx : 0, r ? r.by : 0, r ? time - r.t0 : -1, r ? r.big : 0); });
  const cr = ripples.find(r => !r.big); if (cr) { pU.uRip.value.set(cr.lx, cr.ly); pU.uRipT.value = time - cr.t0; } else pU.uRipT.value = -1;

  // a slight sway; kept small so the line art stays registered with the particles
  points.rotation.x = lerp(points.rotation.x, Math.sin(time * .2) * .015, .05);
  points.rotation.y = lerp(points.rotation.y, Math.sin(time * .17) * .025, .05);

  updateStage(k, T, endFade);
  if (pendingNarration && scenes[autoplayTarget].sc.classList.contains('vis')) {
    const start = pendingNarration;
    pendingNarration = null;
    if (voice.on) start();
  }
  if (!reduce) flows.forEach(({ p, S }) => { if (S.sc.style.visibility === 'visible') p.style.strokeDashoffset = (-time * 22 / L.px).toFixed(4); });
  updateHUD();
  renderer.clear();
  renderer.render(bgScene, bgCam);
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}



/* ---------- Ambient ocean sound: starts on the first interaction if the browser blocks audio ---------- */
const ocean = (() => {
  const audio = document.getElementById('waves'), btn = document.getElementById('sound');
  if (!audio || !btn) return { duck() {} };
  const BROWSING_VOLUME = .12, AUTOPLAY_VOLUME = .03;
  let on = localStorage.getItem('water-sound') !== 'off', fadeId = 0, ducked = false;
  const fade = (to, ms, done) => {
    cancelAnimationFrame(fadeId);
    const from = audio.volume, t0 = performance.now();
    const step = now => { const t = Math.min(1, (now - t0) / ms); audio.volume = Math.min(1, Math.max(0, from + (to - from) * t)); if (t < 1) fadeId = requestAnimationFrame(step); else done && done(); };
    fadeId = requestAnimationFrame(step);
  };
  const level = () => ducked ? AUTOPLAY_VOLUME : BROWSING_VOLUME;
  const start = () => { if (!on || document.hidden) return; if (audio.preload !== 'auto') audio.preload = 'auto'; audio.volume = audio.paused ? 0 : audio.volume; audio.play().then(() => fade(level(), 2500)).catch(() => {}); };
  const stop = () => fade(0, 600, () => audio.pause());
  const render = () => { btn.setAttribute('aria-pressed', on); btn.title = on ? 'Sound on' : 'Sound off'; btn.setAttribute('aria-label', on ? 'Turn ocean sound off' : 'Turn ocean sound on'); };
  btn.addEventListener('click', () => { on = !on; localStorage.setItem('water-sound', on ? 'on' : 'off'); render(); on ? start() : stop(); });
  const first = e => { if (e.target.closest && e.target.closest('#sound')) return; start(); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => removeEventListener(ev, first)); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, first, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  render(); start();
  return { duck(v) { if (ducked === v) return; ducked = v; if (on && !audio.paused) fade(level(), 700); } };
})();

/* ---------- Start ---------- */
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('600 120px "Source Sans 3"'), document.fonts.load('400 20px "Source Sans 3"')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  new Set(steps.map(s => s.dataset.shape)).forEach(name => { built[name] = shapes[name](); });
  layout();
  setPair(0);
  addEventListener('resize', layout);
  new ResizeObserver(() => layout()).observe(document.body);
  if (location.hash) {
    const i = steps.findIndex(s => '#' + s.id === location.hash);
    const jump = () => { layout(); if (i > 0) { scrollTo(0, anchors[i]); if (lenis) lenis.scrollTo(anchors[i], { immediate: true, force: true }); } };
    jump(); setTimeout(jump, 350);
  }
  requestAnimationFrame(frame);
})();
