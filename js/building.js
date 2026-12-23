// Здание на проспекте Рудаки, собранное из точек. Размеры сняты с фотографий фасада.
// X от оси здания, Y от земли, Z к зрителю. Левая половина повторяет правую.
const Building = (count) => {
  const R = Math.random, K = .0052, MID = 235, WHITE = 3, GLASS = 5;
  // Стена, золото, красный, белый, зелёный, стекло, площадь
  const TONES = [[.62, .74, 1], [1, .76, .25], [1, .1, .14], [1, .97, .9], [.1, .85, .32], [.42, .76, 1], [.3, .55, 1]];
  const parts = [];
  const add = (weight, make) => parts.push([weight, make]);
  const both = () => (R() < .5 ? -1 : 1);
  const within = (a, b) => a + R() * (b - a);
  // Плоскость фасада, заполненная точками
  const wall = (x0, x1, y0, y1, z, density, color) => add((x1 - x0) * (y1 - y0) * density, () => [both() * within(x0, x1), within(y0, y1), z, color]);
  // Карниз: яркие полосы по фасаду и по боку
  const cornice = (x0, x1, y, h, z, side) => {
    add((x1 - x0) * 1.5, () => [both() * within(x0, x1), y + (R() < .5 ? 0 : h) + R() * 1.4, z + 3, WHITE]);
    if (side) add(side * 1.1, () => [both() * x1, y + (R() < .5 ? 0 : h) + R() * 1.4, z - R() * side, WHITE]);
  };
  // Окно, при желании с аркой. Рама ярче стекла
  const pane = (x, w, y0, y1, z, arch) => {
    const r = w / 2, top = arch ? y1 - r : y1;
    add(w * (y1 - y0) * .13 + (w + y1 - y0) * .34, () => {
      // Большая часть точек идёт на раму, остальные на стекло
      if (R() < .6) {
        const p = R() * (w + (top - y0) * 2 + w), side = p < w ? 0 : p < w + top - y0 ? 1 : p < w + (top - y0) * 2 ? 2 : 3;
        const a = R() * Math.PI, at = side === 0 ? [within(-r, r), y0] : side === 1 ? [-r, within(y0, top)] : side === 2 ? [r, within(y0, top)] : arch ? [Math.cos(a) * r, top + Math.sin(a) * r] : [within(-r, r), top];
        return [both() * (x + at[0]), at[1], z, GLASS];
      }
      let dx = within(-r, r), y = within(y0, y1);
      if (arch && y > top && Math.hypot(dx, y - top) > r) { const a = R() * Math.PI; dx = Math.cos(a) * r; y = top + Math.sin(a) * r; }
      return [both() * (x + dx), y, z, GLASS];
    });
  };
  const upright = (x, y0, y1, z, weight = .55) => add((y1 - y0) * weight, () => [both() * (x + (R() - .5) * 1.4), within(y0, y1), z, WHITE]);
  const column = (x, r, y0, y1, z) => {
    add((y1 - y0) * r * .42, () => { const a = within(-1, 1) * Math.PI / 2; return [both() * x + Math.sin(a) * r, within(y0, y1), z + Math.cos(a) * r, WHITE]; });
    add(r * 9, () => { const low = R() < .4; return [both() * x + within(-1.6, 1.6) * r, low ? y0 + R() * 4 : y1 - R() * 6, z + within(-1, 1.4) * r, WHITE]; });
  };

  // ---------- Крылья и угловые корпуса ----------
  const D = 105;
  const rows = Array.from({ length: 10 }, (_, i) => 138 + i * 17);
  const windows = (xs, z) => xs.forEach((x) => {
    rows.forEach((y) => pane(x, 9, y, y + 11, z));
    pane(x, 9, 318, 338, z, true); pane(x, 9, 92, 114, z, true); pane(x, 9, 53, 67, z); pane(x, 9, 24, 41, z, true);
  });
  windows([194, 179, 162, 144, 126, 110], 0);
  windows([252, 234], 16);
  [270, 215].forEach((x) => { pane(x, 10, 134, 305, 16); pane(x, 9, 318, 342, 16, true); pane(x, 9, 92, 116, 16, true); });
  [202, 224, 243, 261, 280, 287].forEach((x) => upright(x, 0, 362, 17));
  [118, 135, 153, 171, 187].forEach((x) => upright(x, 132, 308, 1, .34));
  cornice(100, 200, 80, 5, 0); cornice(100, 200, 126, 6, 0); cornice(100, 200, 308, 7, 0); cornice(100, 200, 346, 6, 0);
  [80, 126, 308].forEach((y) => cornice(200, 292, y, 6, 18, D + 20));
  cornice(200, 292, 358, 10, 18, D + 20); cornice(206, 286, 378, 3, 14, D);
  // Балюстрада
  add(150, () => [both() * (102 + (R() * 24 | 0) * 4), within(352, 364), 0, WHITE]);
  wall(100, 200, 0, 350, -1, .012, 0); wall(200, 288, 0, 362, 15, .012, 0);
  // Боковые стены
  add(420, () => [both() * 288, within(0, 362), 16 - R() * D, 0]);
  [18, 40, 62, 84].forEach((d) => [...rows, 318, 92, 53, 24].forEach((y) => add(9, () => [both() * 288, y + R() * 13, 16 - d + (R() - .5) * 9, GLASS])));
  [0, D].forEach((d) => upright(288, 0, 362, 16 - d));

  // ---------- Башни у ротонды ----------
  [135, 178, 221, 264].forEach((y) => pane(75, 19, y, y + 38, 14)); pane(75, 19, 316, 346, 14, true); pane(75, 21, 374, 398, 10);
  [55, 63, 88, 97].forEach((x) => upright(x, 125, 400, 15, .8));
  cornice(54, 100, 308, 6, 16, 40); cornice(54, 100, 352, 8, 16, 40); cornice(54, 100, 402, 9, 14, 60);
  wall(54, 98, 125, 402, 13, .014, 0);

  // ---------- Ротонда ----------
  const bow = (x) => 18 + 30 * Math.sqrt(Math.max(0, 1 - (x / 58) ** 2));
  const ring = (y, h, r, weight) => add(weight, () => { const a = within(-1, 1) * Math.PI / 2; return [Math.sin(a) * r, y + (R() < .5 ? 0 : h) + R() * 1.5, 18 + Math.cos(a) * r * .55, WHITE]; });
  [0, 30].forEach((x) => pane(x, x ? 13 : 19, 152, 345, bow(x) - 10));
  [16, 44].forEach((x) => column(x, 5.2, 150, 352, bow(x)));
  ring(354, 6, 58, 190); ring(366, 5, 58, 170);
  [0, 17.5, 34].forEach((x) => pane(x, 11, 376, 414, bow(x) - 2, true));
  [8.7, 26, 43].forEach((x) => upright(x, 374, 416, bow(x)));
  ring(418, 7, 58, 190); ring(432, 3, 52, 140);
  add(110, () => { const x = within(-16, 16); return [x, within(436, 440 + 14 * Math.sqrt(1 - (x / 16) ** 2)), 38, WHITE]; });
  add(55, () => { const a = R() * 6.283, r = Math.sqrt(R()) * 5; return [Math.cos(a) * r, 445 + Math.sin(a) * r, 41, 1]; });

  // ---------- Флаг ----------
  add(80, () => [(R() - .5) * 1.4, within(454, 520), 30, WHITE]);
  const flag = parts.length;
  add(420, () => { const v = R(); return [1.5 + R() * 44, 520 - v * 23, 30, v < .286 ? 2 : v < .714 ? 3 : 4]; });

  // ---------- Портик ----------
  const F = 62;
  cornice(0, 108, 122, 5, F, F); cornice(0, 108, 149, 4, F, F);
  wall(0, 108, 127, 149, F, .06, 0);
  // Строки надписи на фронтоне
  add(75, () => { const low = R() < .5; return [within(-1, 1) * (low ? 40 : 21), (low ? 133 : 141) + R() * 3.6, F + 1, 1]; });
  [60, 98].forEach((x) => column(x, 7, 10, 121, F - 8));
  pane(82, 18, 3, 110, 18, true); pane(0, 31, 36, 94, 18, true); pane(42, 20, 36, 68, 18, true);
  [0, 42].forEach((x) => add(38, () => { const dx = within(-7, 7); return [both() * (x + dx), within(1, 20 + Math.sqrt(49 - dx * dx)), 19, 1]; }));
  [22, 64].forEach((x) => upright(x, 0, 116, 19));

  // ---------- Ступени и площадь ----------
  for (let i = 0; i < 6; i++) add(78, () => [both() * R() * (104 + i * 5), -i * 3.4, F + 4 + i * 7, WHITE]);
  add(230, () => [both() * within(100, 296), within(-3, 3), 20, WHITE]);
  // Цифровые круги на земле расходятся от здания
  [330, 380].forEach((r, i) => add(210 - i * 45, () => { const a = (R() * 150 | 0) / 150 * 6.283; return [Math.cos(a) * r, -22, Math.sin(a) * r * .62 - 20, 6]; }));

  let sum = 0;
  const steps = parts.map(([w]) => (sum += w));
  const pos = new Float32Array(count * 3), color = new Float32Array(count * 3), wave = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const w = R() * sum; let lo = 0, hi = steps.length - 1;
    while (lo < hi) { const m = lo + hi >> 1; if (steps[m] < w) lo = m + 1; else hi = m; }
    const [x, y, z, tone] = parts[lo][1]();
    pos.set([x * K, (y - MID) * K, (z - 20) * K], i * 3);
    color.set(TONES[tone], i * 3);
    wave[i] = lo === flag ? x / 46 : 0;
  }
  return { pos, color, wave };
};
