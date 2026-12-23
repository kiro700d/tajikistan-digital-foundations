// 3D-сцена: тысячи частиц, которые собираются в разные фигуры.
const Scene = (() => {
  const canvas = document.getElementById('scene');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
  const calm = window.calm;
  let raf = 0;
  const tick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
  if (!gl) return { to() {} };

  // N частиц в обычных фигурах, ALL в здании: ему нужно больше мелких точек
  const N = innerWidth < 700 ? 5500 : 11000, ALL = innerWidth < 700 ? 18000 : 46000;
  const R = Math.random, TAU = Math.PI * 2;
  const ball = (r, x = 0, y = 0, z = 0) => {
    const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u);
    return [x + r * s * Math.cos(a), y + r * u, z + r * s * Math.sin(a)];
  };
  const seg = (a, b, w = .015) => { const t = R(); return a.map((v, i) => v + (b[i] - v) * t + (R() - .5) * w); };
  const tilt = ([x, y, z], a, b) => {
    const y1 = y * Math.cos(a) - z * Math.sin(a), z1 = y * Math.sin(a) + z * Math.cos(a);
    return [x * Math.cos(b) - y1 * Math.sin(b), x * Math.sin(b) + y1 * Math.cos(b), z1];
  };
  // Фигура из рисунка: рисуем на холсте 200×200 и берём закрашенные точки
  const drawn = (paint, depth = .22) => {
    const c = document.createElement('canvas'); c.width = c.height = 200;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = '#000'; paint(g);
    const d = g.getImageData(0, 0, 200, 200).data, on = [];
    for (let i = 0; i < 40000; i++) if (d[i * 4 + 3] > 128) on.push(i);
    return () => { const i = on[R() * on.length | 0]; return [((i % 200) + R() - 100) / 85, (100 - (i / 200 | 0) - R()) / 85, (R() < .5 ? -1 : 1) * depth * (R() < .8 ? 1 : R())]; };
  };
  const hex = Array.from({ length: 6 }, (_, i) => [Math.sin(i * TAU / 6) * 1.08, Math.cos(i * TAU / 6) * 1.08, 0]);
  const team = [[0, .85, 0], [-1.05, -.6, .3], [-.35, -.6, -.3], [.35, -.6, .3], [1.05, -.6, -.3]];

  const arcs = Array.from({ length: 13 }, () => { const p = ball(1); let q; do q = ball(1); while (Math.hypot(...p.map((c, n) => c - q[n])) > 1.5); return [p, q]; });

  const building = Building(ALL);
  const makers = {
    building: true,
    // Планета с орбитами
    globe: (i) => {
      if (i < N * .66) {
        const k = i / (N * .66), y = 1 - 2 * k, s = Math.sqrt(1 - y * y), a = i * 2.39996;
        return [s * Math.cos(a), y, s * Math.sin(a)];
      }
      if (i < N * .82) {
        // Дуги связи над поверхностью
        const [p, q] = arcs[i % arcs.length], u = R(), w = 1 - u, v = p.map((c, n) => c * w + q[n] * u), l = Math.hypot(...v), h = 1 + Math.sin(u * Math.PI) * .28;
        return v.map((c) => c / l * h);
      }
      const ring = i % 3, a = R() * TAU, r = [1.28, 1.45, 1.62][ring] + (R() - .5) * .02;
      return tilt([r * Math.cos(a), 0, r * Math.sin(a)], [.5, -.9, 1.25][ring], [.3, -.5, .9][ring]);
    },
    // Восходящая спираль
    spiral: (i) => {
      if (i < N * .7) { const u = R(), a = u * TAU * 3, r = 1.15 - u * .65 + (R() - .5) * .3; return [r * Math.cos(a), u * 2.5 - 1.25, r * Math.sin(a)]; }
      if (i < N * .85) { const a = R() * TAU; return [.05 * Math.cos(a), R() * 2.7 - 1.25, .05 * Math.sin(a)]; }
      return ball(.17, 0, 1.45, 0);
    },
    // Шесть систем вокруг ядра
    network: (i) => {
      if (i < N * .22) return ball(.38);
      const p = hex[i % 6];
      if (i < N * .72) return ball(.27, ...p);
      return R() < .5 ? seg([0, 0, 0], p) : seg(p, hex[(i % 6 + 1) % 6]);
    },
    // Волна
    wave: () => { const x = (R() - .5) * 6, z = (R() - .5) * 3; return [x, Math.sin(x * 1.7) * .26 + Math.cos(z * 2.4 + x) * .22, z]; },
    // Документы
    papers: (i) => {
      const s = i % 3, z = (s - 1) * .5, ox = (s - 1) * -.22, oy = (s - 1) * .12, r = R();
      if (r < .35) { const side = R() * 4 | 0, t = R() * 2 - 1; return [ox + (side < 2 ? t * .75 : side === 2 ? -.75 : .75), oy + (side < 2 ? (side ? 1.02 : -1.02) : t * 1.02), z]; }
      if (r < .55) return [ox + (R() - .5) * 1.5, oy + (R() - .5) * 2.04, z];
      const l = R() * 7 | 0; return [ox - .55 + R() * (l === 6 ? .6 : 1.1), oy + .72 - l * .23 + (R() - .5) * .035, z];
    },
    // Структура
    tree: (i) => {
      if (i < N * .25) return ball(.36, ...team[0]);
      const p = team[1 + i % 4];
      return i < N * .75 ? ball(.27, ...p) : seg(team[0], p);
    },
    bubble: drawn((g) => {
      g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath();
      g.moveTo(40, 30); g.lineTo(160, 30); g.quadraticCurveTo(180, 30, 180, 50); g.lineTo(180, 115); g.quadraticCurveTo(180, 135, 160, 135);
      g.lineTo(95, 135); g.lineTo(55, 175); g.lineTo(58, 135); g.lineTo(40, 135); g.quadraticCurveTo(20, 135, 20, 115); g.lineTo(20, 50); g.quadraticCurveTo(20, 30, 40, 30); g.closePath(); g.stroke();
      [62, 100, 138].forEach((x) => { g.beginPath(); g.arc(x, 83, 11, 0, TAU); g.fill(); });
    }),
    question: drawn((g) => { g.font = '700 215px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 100, 108); }),
    pin: drawn((g) => {
      g.beginPath(); g.moveTo(100, 188); g.bezierCurveTo(70, 140, 40, 115, 40, 75); g.arc(100, 75, 60, Math.PI, 0); g.bezierCurveTo(160, 115, 130, 140, 100, 188); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(100, 75, 25, 0, TAU); g.fill();
    }),
  };
  const cache = {};
  const shape = (name) => cache[name] || (cache[name] = (() => {
    if (name === 'building') return building.pos;
    const a = new Float32Array(ALL * 3);
    for (let i = 0; i < ALL; i++) a.set(makers[name](i % N), i * 3);
    return a;
  })());

  const vs = `attribute vec3 a,b,r,tone,x;uniform float t,time,aspect,size,px,house,build;uniform vec2 rot,pos;varying float s;varying vec3 hue;
    void main(){
      float k=smoothstep(0.,1.,clamp(t*1.6-mix(r.x,x.z,build)*.6,0.,1.)),e=sin(k*3.14159);
      vec3 p=mix(a,b,k)+(r-.5)*e*1.7;
      float w=rot.x+e*1.4,c=cos(w),n=sin(w);p=vec3(p.x*c+p.z*n,p.y,p.z*c-p.x*n);
      c=cos(rot.y);n=sin(rot.y);p=vec3(p.x,p.y*c-p.z*n,p.y*n+p.z*c);
      p+=mix(.018,.0022,house)*sin(time*vec3(1.1,.9,1.3)+r*40.);
      p.y+=house*x.y*.026*sin(time*4.2-x.y*7.);
      p=p*size+vec3(pos,0.);
      float d=4.-p.z;
      gl_Position=vec4(p.x*2./aspect,p.y*2.,0.,d);
      float more=mix(1.,house,x.x);
      gl_PointSize=px*mix(.7+r.y*r.y*2.6,.95+r.y*r.y*.85,house)*4./d*step(.01,more);
      s=clamp(1.25-(d-3.)*.42,.18,1.)*(.55+.45*sin(time*1.6+r.z*30.));
      // Здание светится ровно, по нему проходит волна света
      float ray=(b.x+b.y*.35-(mod(time*.55,5.)-2.5))*4.5;
      s=mix(s,(.86+.14*sin(time*1.6+r.z*30.))*clamp(1.6-(d-3.)*.6,.3,1.)+.5*exp(-ray*ray),house)*more;
      hue=mix(mix(vec3(.42,.72,1.),vec3(1.),clamp(s,0.,1.)),tone,house);
    }`;
  const fs = `precision mediump float;varying float s;varying vec3 hue;uniform float alpha,fade;
    void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(hue,smoothstep(.5,.12,d)*alpha*(s<=0.?0.:mix(.25,.05,fade)+.75*s));}`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return { to() {} }; }
  gl.useProgram(prog);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  const U = Object.fromEntries(['t', 'time', 'aspect', 'size', 'px', 'rot', 'pos', 'alpha', 'house', 'build', 'fade'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const attr = (name, data) => {
    const buf = gl.createBuffer(), loc = gl.getAttribLocation(prog, name);
    const set = (d) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); };
    set(data); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    return set;
  };
  const rand = Float32Array.from({ length: ALL * 3 }, R);
  // Для каждой точки: лишняя ли она в обычных фигурах, место на флаге, очередь при стройке снизу вверх
  const extra = new Float32Array(ALL * 3);
  for (let i = 0; i < ALL; i++) extra.set([i < N ? 0 : 1, building.wave[i], Math.min(1, Math.max(0, (building.pos[i * 3 + 1] + 1.25) / 2.7 * .85 + R() * .15))], i * 3);
  // Старт: частицы разбросаны и слетаются в первую фигуру
  let from = Float32Array.from({ length: ALL * 3 }, () => (R() - .5) * 7), to = shape('building'), name = 'building', t = 0;
  const setA = attr('a', from), setB = attr('b', to);
  attr('r', rand); attr('tone', building.color); attr('x', extra);

  const cur = { x: 0, y: 0, size: 1, alpha: 0, house: 0 }, goal = { side: 'right', dim: 1 };
  let mx = 0, my = 0, sx = 0, sy = 0, spin = 0, last = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });

  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (calm.matches) tick();
  };
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    const still = calm.matches, aspect = innerWidth / innerHeight, narrow = innerWidth < 900;
    const home = name === 'building';
    t = still ? 1 : Math.min(1, t + dt / (home ? 3 : 1.7));
    const flat = name === 'wave', small = goal.side === 'top', top = small || goal.side === 'hero';
    const g = narrow
      ? { x: 0, y: flat ? -1.1 : top ? -.78 : 0, size: flat ? .8 : Math.min(.78, aspect * 1.25) }
      : { x: flat ? 0 : (goal.side === 'left' ? -1 : 1) * aspect * .98, y: flat ? (small ? -.35 : -1) : small ? .22 : 0, size: flat ? 1.5 : small ? .95 : 1.12 };
    if (home && narrow) { g.size = Math.min(.72, aspect * 1.1); g.y = small ? -.82 : -1.03; }
    if (home && !narrow) { g.x = aspect * (small ? 1.01 : 1.15); g.size = Math.min(small ? .86 : 1, aspect * (small ? .57 : .44)); g.y = small ? -.88 + g.size * 1.33 : -.1; }
    g.house = home ? 1 : 0;
    g.alpha = narrow && !top ? .28 : goal.dim;
    const ease = still ? 1 : 1 - Math.exp(-dt * 2.6);
    for (const k in cur) cur[k] += (g[k] - cur[k]) * ease;
    sx += (mx - sx) * .05; sy += (my - sy) * .05; if (!still) spin += dt;
    // Плоские фигуры покачиваются, объёмные вращаются
    const sway = ['question', 'pin', 'bubble', 'papers', 'network', 'tree', 'wave'].includes(name);
    const ry = home ? -.27 + Math.sin(spin * .32) * .17 : sway ? Math.sin(spin * .5) * .5 : spin * .22;
    gl.uniform1f(U.t, t); gl.uniform1f(U.time, spin); gl.uniform1f(U.aspect, aspect);
    gl.uniform1f(U.size, cur.size); gl.uniform1f(U.px, canvas.height / 300); gl.uniform1f(U.alpha, cur.alpha);
    // Зданию нужны точные цвета (золото, флаг), остальным фигурам – свечение
    if (cur.house > .5) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.uniform1f(U.house, cur.house < .002 ? 0 : cur.house); gl.uniform1f(U.fade, cur.house); gl.uniform1f(U.build, home ? 1 : 0);
    gl.uniform2f(U.rot, ry + sx * .9, (home ? .1 : .18) + sy * (home ? .3 : .6) + (flat ? .25 : 0)); gl.uniform2f(U.pos, cur.x, cur.y);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, cur.house > .002 ? ALL : N);
    if (!still) tick();
  };
  addEventListener('resize', resize);
  resize();
  tick();

  return {
    to(next, side = 'right', dim = 1) {
      goal.side = side; goal.dim = dim;
      if (next !== name && makers[next]) {
        // Начинаем с того места, где частицы находятся сейчас
        const now = new Float32Array(ALL * 3), queue = name === 'building' ? extra : rand, q = name === 'building' ? 2 : 0;
        for (let i = 0; i < ALL; i++) {
          let k = Math.min(1, Math.max(0, t * 1.6 - queue[i * 3 + q] * .6)); k = k * k * (3 - 2 * k);
          for (let j = i * 3; j < i * 3 + 3; j++) now[j] = from[j] + (to[j] - from[j]) * k;
        }
        from = now; to = shape(next); name = next; t = 0;
        setA(from); setB(to);
      }
      if (calm.matches) tick();
    },
  };
})();
