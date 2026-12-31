// Three EXPERIMENTAL story stages, drawn entirely in code as moving layouts (stand-ins for painted art).
// Look only, no effect on balance. Game px (1280 x 720), feet line 610. The floor never moves.
// Each stage tells its story as the fight goes on: `s` runs 0 to 1 with the most hurt fighter's lost health, and resets each round.
window.STORY_STAGES = (() => {
  const W = 1280, H = 720, P = 20, CX = 640, CY = 610, RM = 883;
  const LEAN = 9, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;

  // ---- wide-lens bend: straight layout point -> bent screen point
  let LENS = 0.9, m0 = 1; const lens = k => { LENS = k; m0 = 1 / (1 + k * (CX / RM) ** 2); }, mag = r2 => m0 * (1 + LENS * r2 / (RM * RM));   // forest = 0.9; each stage sets its own
  const bend = (x, y) => {
    const dx = x - CX, dy = y - CY; let ox = dx, oy = dy;
    for (let i = 0; i < 40; i++) { const m = mag(ox * ox + oy * oy); ox = (ox + dx / m) / 2; oy = (oy + dy / m) / 2; }
    return { x: CX + ox, y: CY + oy, k: 1 / mag(ox * ox + oy * oy) };
  };

  // ---- drawing helpers
  const rng = seed => { let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; return { R, r: (a, b) => a + (b - a) * R() }; };
  const vg = (c, y0, y1, ...st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach((q, i) => g.addColorStop(i / (st.length - 1), q)); return g; };
  const poly = (c, pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const puff = (c, x, y, rx, ry, rgb, a) => {
    c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  };
  const ridge = (q, pts, rough) => {
    let a = pts; for (let k = 0; k < 6; k++) { const b = []; for (let i = 0; i < a.length - 1; i++) { const u = a[i], v = a[i + 1], d = v[0] - u[0]; b.push(u, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2 + q.r(-1, 1) * Math.abs(d) * rough]); } b.push(a[a.length - 1]); a = b; } return a;
  };
  const wash = (c, q, n, light, dark, a) => {        // uneven watercolour washes, only on what is already painted
    c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < n; i++) puff(c, q.r(-20, W + 20), q.r(0, H), q.r(40, 170), q.r(14, 60), q.R() > .5 ? light : dark, a);
    c.globalCompositeOperation = 'source-over';
  };
  const strokes = (c, q, n, x0, x1, y0, y1, col, len, slope = .15) => {   // broken ink lines, only on what is painted
    c.globalCompositeOperation = 'source-atop'; c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { let x = q.r(x0, x1), y = q.r(y0, y1); c.lineWidth = q.r(.8, 2.4); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += q.r(-.5, 1) * len * slope; y += q.r(.1, .4) * len; c.lineTo(x, y); } c.stroke(); }
    c.globalCompositeOperation = 'source-over';
  };

  class Base {
    constructor(scene, id, k) { lens(k); this.k = k; this.scene = scene; this.id = id; this.f = 0; this.lean = 0; this.s = 0; this.all = []; this.slide = []; }
    tex(key, w, h, fn) { key = this.id + key; if (!this.scene.textures.exists(key)) { const t = this.scene.textures.createCanvas(key, w, h); fn(t.getContext(), t); t.refresh(); } return key; }
    // full-width painted layer, bent by the lens
    layer(name, depth, fn, bent = true) {
      const w = W + 2 * P, key = this.tex(name, w, H, (c) => {
        if (!bent) { c.save(); c.translate(P, 0); fn(c); c.restore(); return; }
        // near edge pieces are drawn with spare room outside the frame, because the bend pulls it in
        const M = name === 'edge' ? 160 : 0, sw = w + 2 * M, sh = H + M, cv = M ? Object.assign(document.createElement('canvas'), { width: sw, height: sh }) : c.canvas, d = M ? cv.getContext('2d') : c;
        d.save(); d.translate(P + M, M); fn(d); d.restore();
        const a = d.getImageData(0, 0, sw, sh).data, out = c.createImageData(w, H), o = out.data, row = sw * 4;
        for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
          const dx = x - P - CX, dy = y - CY, m = mag(dx * dx + dy * dy), sx = clamp(CX + dx * m + P + M, 0, sw - 1.01), sy = clamp(CY + dy * m + M, 0, sh - 1.01);
          const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, i = (y0 * sw + x0) * 4, j = (y * w + x) * 4;
          const w0 = (1 - fx) * (1 - fy) * a[i + 3], w1 = fx * (1 - fy) * a[i + 7], w2 = (1 - fx) * fy * a[i + row + 3], w3 = fx * fy * a[i + row + 7], T = w0 + w1 + w2 + w3;
          if (T > 0) { for (let k = 0; k < 3; k++) o[j + k] = (a[i + k] * w0 + a[i + 4 + k] * w1 + a[i + row + k] * w2 + a[i + row + 4 + k] * w3) / T; o[j + 3] = T; }
        }
        c.putImageData(out, 0, 0);
      });
      const im = this.scene.add.image(-P, 0, key).setOrigin(0, 0).setDepth(depth); this.all.push(im); if (bent) this.slide.push([im, -P]); return im;
    }
    spr(key, depth, ox = .5, oy = .5) { const im = this.scene.add.image(-999, -999, this.id + key).setOrigin(ox, oy).setDepth(depth); this.all.push(im); return im; }
    at(o, x, y, scale = 1) { const b = bend(x, y); o.setPosition(b.x - this.lean * LEAN, b.y); if (o.sx0 === undefined) o.setScale(scale * b.k); return b; }
    step(focusX) {
      lens(this.k); this.f++; this.lean += (clamp((focusX - 640) / 400, -1, 1) - this.lean) * .05;
      const { p1, p2 } = this.scene, hurt = p1 && p2 ? Math.max(1 - p1.hp / p1.c.hp, 1 - p2.hp / p2.c.hp) : 0;
      this.s += (clamp(hurt, 0, 1) - this.s) * .03;
      this.slide.forEach(([o, x]) => { o.x = x - this.lean * LEAN; });
      this.move(this.f, this.s);
    }
    // flat floor: paving in perspective + front face courses. Same lines as the forest so nothing about footing changes.
    floor(o) {
      const q = rng(o.seed);
      this.layer('floor', .4, c => {
        c.fillStyle = vg(c, 594, 644, ...o.top); c.fillRect(-P, 594, W + 2 * P, 50);
        const at = (x, y) => 640 + (x - 640) * (y - 330) / 314;
        o.rows.forEach((y, i) => {
          if (!i) return; const y0 = o.rows[i - 1];
          for (let x = -900, n = 0; x < 2200; n++) {
            const w = o.slab * q.r(1 - o.vary, 1 + o.vary), a = [[at(x, y0), y0], [at(x + w, y0), y0], [at(x + w, y), y], [at(x, y), y]];
            if (q.R() > .45) poly(c, a, q.R() > .5 ? o.hi : o.lo);
            c.strokeStyle = o.line; c.lineWidth = 1.3; c.beginPath(); c.moveTo(...a[0]); c.lineTo(...a[3]); c.stroke(); x += w;
          }
          c.beginPath(); c.moveTo(-P, y); c.lineTo(W + P, y); c.stroke();
        });
        c.fillStyle = o.lip; c.fillRect(-P, 644, W + 2 * P, 9); c.fillStyle = o.joint; c.fillRect(-P, 653, W + 2 * P, 67);
        const hh = 67 / o.courses;
        for (let j = 0; j < o.courses; j++) for (let x = -P - q.r(0, o.brick); x < W + P;) {
          const w = o.brick * q.r(1 - o.bvary, 1 + o.bvary); c.fillStyle = o.faces[Math.floor(q.R() * o.faces.length)]; c.fillRect(x + 1.5, 654.5 + j * hh, w - 3, hh - 2.5);
          c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x + 1.5, 654.5 + j * hh, w - 3, 2.2); x += w;
        }
        wash(c, q, 70, o.wl, o.wd, .16); o.extra?.(c, q);
        c.fillStyle = vg(c, 653, 720, 'rgba(10,18,24,.10)', 'rgba(10,18,24,.34)'); c.fillRect(-P, 653, W + 2 * P, 67);
      }, false);
    }
    destroy() { this.all.forEach(o => o.destroy()); this.all = []; this.slide = []; }
  }

  // =====================================================================
  // 1. THE SHORE BEFORE LANKA (Hanuman). He burned the island city; now the floating-stone bridge has reached it.
  //    As health falls: the city's smoke thickens and embers wake in its windows.
  // =====================================================================
  class Shore extends Base {
    constructor(scene) {
      super(scene, 'st_shore_', .3); const q = rng(11), HZ = 404;
      this.layer('sky', 0, c => {
        c.fillStyle = vg(c, 0, HZ, '#7f9b9f', '#a9bfbd', '#e3e8dd'); c.fillRect(-P, 0, W + 2 * P, H);
        for (let i = 0; i < 90; i++) { const y = q.r(-10, 250), k = 1 - y / 330; puff(c, q.r(-60, 1340), y, q.r(70, 230) * k, q.r(12, 34) * k, q.R() > .5 ? '95,121,127' : '205,217,212', .3); }
      });
      this.layer('isle', .1, c => {
        const lit = '#8da3a1', mid = '#76908f', dk = '#5d7a7c';
        const wall = (x0, x1, y0, y1) => { c.fillStyle = lit; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = mid; c.fillRect(x0 + (x1 - x0) * .62, y0, (x1 - x0) * .38, y1 - y0); c.fillStyle = lit; for (let x = x0; x < x1 - 4; x += 9) c.fillRect(x, y0 - 4, 5, 5); c.fillStyle = dk; for (let x = x0 + 8; x < x1 - 6; x += 13) c.fillRect(x, y0 + 8, 3.5, 8); };
        const spire = (x, w, y, h) => {                       // stepped temple tower with a bell dome and finial
          for (let i = 0; i < 5; i++) { const k = 1 - i * .16, yy = y - i * h * .13; c.fillStyle = lit; c.fillRect(x - w * k / 2, yy - h * .13, w * k, h * .13 + 1); c.fillStyle = mid; c.fillRect(x + w * k * .12, yy - h * .13, w * k * .38, h * .13 + 1); c.fillStyle = dk; c.fillRect(x - w * k / 2 - 2, yy - 2, w * k + 4, 2); }
          const t = y - h * .65, r = w * .2; c.fillStyle = lit; c.beginPath(); c.moveTo(x - r * 1.3, t); c.quadraticCurveTo(x - r * 1.2, t - h * .17, x, t - h * .2); c.quadraticCurveTo(x + r * 1.2, t - h * .17, x + r * 1.3, t); c.fill(); poly(c, [[x - 2.5, t - h * .18], [x + 2.5, t - h * .18], [x, t - h * .38]], dk);
        };
        c.translate(-95, 0); const rock = ridge(q, [[715, HZ + 8], [750, 384], [800, 356], [860, 336], [1010, 332], [1080, 352], [1135, 386], [1175, HZ + 8]], .16);
        spire(935, 86, 322, 176); spire(872, 48, 322, 92); spire(1000, 52, 322, 108); spire(1052, 36, 342, 68);
        wall(842, 1034, 318, 346); wall(812, 1078, 338, 366);
        // broken, burned corner of the city
        poly(c, [[1078, 366], [1078, 338], [1086, 346], [1092, 341], [1100, 356], [1110, 353], [1114, 370]], mid);
        rock.push([1175, HZ + 14], [715, HZ + 14]); poly(c, rock, vg(c, 332, HZ + 8, '#7b9493', '#a3b7b2')); 
        strokes(c, q, 110, 720, 1170, 340, 400, 'rgba(74,101,104,.4)', 40); wash(c, q, 60, '220,228,220', '80,106,110', .12);
        for (let i = 0; i < 20; i++) puff(c, q.r(690, 1200), HZ + q.r(-2, 8), q.r(50, 110), q.r(6, 14), '224,232,225', .5);
      });
      this.tex('smoke', 90, 90, c => { for (let i = 0; i < 9; i++) puff(c, 45 + q.r(-15, 15), 45 + q.r(-15, 15), q.r(18, 30), q.r(18, 30), '72,88,94', .26); });
      this.tex('ember', 24, 24, c => { puff(c, 12, 12, 12, 12, '226,176,138', .75); puff(c, 12, 12, 4, 4, '250,228,200', 1); });
      this.smoke = [[842, 250, 22], [1000, 346, 15], [776, 290, 11]].flatMap(([x, y, n], j) => Array.from({ length: n }, (_, i) => Object.assign(this.spr('smoke', .09 + (j ? .02 : 0)), { x0: x, y0: y, t0: i / n, j })));
      this.embers = [[810, 334], [840, 282], [877, 334], [905, 300], [935, 353], [775, 354], [995, 356], [823, 354]].map(([x, y], i) => Object.assign(this.spr('ember', .12), { x0: x, y0: y, i }));
      this.layer('sea', .14, c => {
        c.fillStyle = vg(c, HZ, 600, '#c9d6d0', '#afc4bf', '#8daaaa'); c.fillRect(-P, HZ, W + 2 * P, 330);
        c.save(); c.beginPath(); c.rect(-P, HZ, W + 2 * P, 330); c.clip(); wash(c, q, 130, '222,232,226', '116,149,152', .12);
        for (let i = 0; i < 260; i++) { const t = q.R() ** 1.7, y = HZ + 4 + t * 190; c.strokeStyle = q.R() > .5 ? 'rgba(235,241,235,.38)' : 'rgba(104,138,142,.30)'; c.lineWidth = 1 + t * 2; const x = q.r(-20, 1300), w = 12 + t * 90; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 2 - t * 4, x + w, y); c.stroke(); }
        c.restore();
      });
      this.tex('swell', 180, 14, c => { const g = c.createLinearGradient(0, 0, 180, 0); g.addColorStop(0, 'rgba(242,246,240,0)'); g.addColorStop(.5, 'rgba(242,246,240,.8)'); g.addColorStop(1, 'rgba(242,246,240,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(90, -4, 180, 9); c.quadraticCurveTo(90, 5, 0, 9); c.fill(); });
      this.swells = Array.from({ length: 34 }, (_, i) => Object.assign(this.spr('swell', .15), { x0: (i * 397) % 1300, t: ((i * .618) % 1) ** 1.5, p: i * 1.9 }));
      // floating stones: the bridge, from the near left water to the island gate
      for (let v = 0; v < 4; v++) this.tex('stone' + v, 100, 56, c => {
        const z = rng(40 + v * 7), top = [[8, 26], [22 + z.r(0, 8), 12 + z.r(0, 5)], [52, 8 + z.r(0, 5)], [80, 12 + z.r(0, 6)], [93, 25]], bot = [[90, 38], [66, 46], [34, 46], [10, 38]];
        puff(c, 50, 44, 49, 11, '78,112,116', .55); poly(c, [...top, ...bot], '#839793'); poly(c, [...top, [66, 29], [30, 30]], '#b3c1b9'); strokes(c, z, 12, 12, 88, 10, 40, 'rgba(82,104,104,.5)', 16, .6);
        c.strokeStyle = 'rgba(238,244,238,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(5, 41); c.quadraticCurveTo(50, 54, 95, 41); c.stroke();
      });
      this.stones = Array.from({ length: 58 }, (_, i) => { const t = Math.floor(i / 2) / 28; return Object.assign(this.spr('stone' + (i * 5) % 4, .16 + (1 - t) * .01 + (i % 2) * .0002), { t, side: i % 2, p: i * 1.3 }); });
      this.layer('edge', .3, c => {                            // dark rocks frame the edges, low
        const rockAt = (pts, col) => { const a = ridge(q, pts, .12); a.push([pts[pts.length - 1][0], 720], [pts[0][0], 720]); poly(c, a, col); };
        rockAt([[-40, 380], [20, 392], [66, 440], [92, 500], [150, 560], [196, 600]], '#4f6d70'); rockAt([[-40, 470], [40, 488], [84, 540], [130, 600]], '#3f5c61');
        rockAt([[1120, 602], [1168, 556], [1212, 536], [1246, 486], [1320, 474]], '#4f6d70'); strokes(c, q, 140, -20, 1300, 380, 600, 'rgba(38,60,66,.45)', 44, .4); wash(c, q, 50, '150,172,168', '34,54,60', .16);
        // leaning palm trunk on the right
        c.strokeStyle = '#4a6466'; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const t = i / 25, x = 1290 - 66 * t * t, y = 560 - 430 * t; c.lineWidth = 25 - 11 * t; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 15); c.stroke(); c.strokeStyle = i % 2 ? '#4a6466' : '#58736f'; }
      });
      this.tex('frond', 230, 110, c => {                       // one palm frond, stem at the left middle
        c.strokeStyle = '#46645f'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, 40); c.quadraticCurveTo(110, 4, 218, 66); c.stroke();
        for (let i = 2; i < 34; i++) { const t = i / 34, x = 4 + 212 * t, y = 40 * (1 - t) ** 2 + 8 * t * (1 - t) + 66 * t * t; c.strokeStyle = i % 3 ? '#4d6e66' : '#668579'; c.lineWidth = 4; const l = 46 * Math.sin(t * 2.6 + .4); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y + l * .4, x + 20, y + l); c.stroke(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - l * .3, x + 28, y - l * .32); c.stroke(); }
      });
      this.fronds = [2.95, 2.5, 3.4, 3.8, 1.95, .55, 5.9, 5.1].map((a, i) => Object.assign(this.spr('frond', .31, .02, .38), { a, i, sx0: 1 }).setFlipY(Math.cos(a) < 0).setScale(.74 + (i % 3) * .08));
      this.floor({ seed: 5, rows: [594, 602, 613, 627, 644], slab: 120, vary: .35, top: ['#a3aea6', '#b9beb2'], hi: 'rgba(206,210,196,.45)', lo: 'rgba(126,146,144,.4)', line: 'rgba(92,114,114,.75)', lip: '#c3c8bb', joint: '#4f6467', courses: 3, brick: 104, bvary: .3, faces: ['#81918d', '#768986', '#8c9891', '#6d827f'], wl: '226,232,222', wd: '80,108,110',
        extra: (c, z) => { for (let i = 0; i < 26; i++) puff(c, z.r(0, 1280), z.r(597, 640), z.r(30, 100), z.r(2, 5), '218,230,228', .5); } });   // wet sheen
      this.step(640);
    }
    move(f, s) {
      const kk = .45 + .75 * s;
      this.smoke.forEach(o => { const t = (o.t0 + f / 620) % 1, h = o.j ? 150 : 215, b = this.at(o, o.x0 - 175 * t ** 1.5 + Math.sin(f / 60 + o.t0 * 20) * 8 * t, o.y0 - h * t, (.22 + 1.5 * t) * (.75 + .45 * s)); o.setAlpha(Math.min(1, t * 9) * (1 - t) ** .8 * kk).setRotation(t * 2 + o.t0 * 6); });
      this.embers.forEach(o => { this.at(o, o.x0, o.y0, .8 + .5 * s); o.setAlpha(clamp(s * 9 - o.i, 0, 1) * (.75 + .25 * Math.sin(f / 9 + o.i * 2))); });
      this.swells.forEach(o => { const x = (o.x0 + f * (.12 + o.t * .4)) % 1400 - 60, ph = Math.sin(f / 70 + o.p); const b = this.at(o, x, 410 + o.t * 178 - ph * 3 * o.t, .3 + o.t * 1.2); o.setAlpha(.12 + .5 * (.5 + .5 * ph)).setRotation((b.x - 640) * -.00016 * (1 - o.t)); });
      this.stones.forEach(o => { const u = 1 - o.t, d = u ** 1.9, w = 8 + 74 * d; this.at(o, 742 - 590 * d ** .8 - 80 * Math.sin(u * Math.PI) + (o.side ? .5 : -.5) * w * 1.02, 409 + 165 * d + (o.side ? 3 * d : 0) + Math.sin(f / 46 + o.p) * 3.4 * d * (1 + s), w / 92); o.setRotation(Math.sin(f / 58 + o.p) * .05 * d); });
      this.fronds.forEach(o => { const gust = Math.sin(f / 52 + o.i * .7) * .05 + Math.sin(f / 19 + o.i) * .015; const b = bend(1220, 116); o.setPosition(b.x - this.lean * LEAN, b.y).setRotation(o.a + gust - .06); });
    }
  }

  // =====================================================================
  // 2. FIVE FINGER MOUNTAIN (Wukong). The mountain that held him for 500 years, at the instant it burst.
  //    As health falls: the crack widens and the hanging rubble climbs.
  // =====================================================================
  class Mountain extends Base {
    constructor(scene) {
      super(scene, 'st_mount_', .55); const q = rng(23);
      this.layer('sky', 0, c => {
        c.fillStyle = vg(c, 0, 460, '#b9b3a6', '#d5cfc1', '#efeadf'); c.fillRect(-P, 0, W + 2 * P, H);
        for (let i = 0; i < 70; i++) puff(c, q.r(-60, 1340), q.r(0, 330), q.r(120, 300), q.r(8, 22), q.R() > .5 ? '246,242,232' : '166,160,150', .2);
      });
      this.layer('far', .05, c => { [[372, '#cdc8bb', .16], [408, '#c0bcaf', .14]].forEach(([y, col, k]) => { const a = ridge(q, [[-40, y - 40], [160, y - 70], [330, y], [640, y + 10], [930, y - 6], [1110, y - 84], [1320, y - 30]], k); a.push([1320, 620], [-40, 620]); poly(c, a, vg(c, y - 90, y + 90, col, '#e6e1d5')); }); });
      const fingers = [[418, 292, 84], [842, 286, 82], [508, 236, 96], [742, 228, 96], [628, 196, 108]];
      this.layer('mount', .1, c => {
        fingers.forEach(([x, y, w], n) => {
          const L = [], Rr = []; for (let i = 0; i <= 16; i++) { const t = i / 16, half = w / 2 * (Math.min(1, Math.sqrt(t * 5.5)) + (t > .5 ? (t - .5) * 1.1 : 0)) * (1 - .06 * Math.sin(t * 14)), yy = y + t * (470 - y); L.push([x - half + q.r(-3, 3), yy]); Rr.push([x + half + q.r(-3, 3), yy]); }
          poly(c, [...L, ...Rr.slice().reverse()], vg(c, y, 470, '#8f897d', '#a39d90', '#cfc9bb'));
          const sh = Rr.map((p, i) => [x + (p[0] - x) * (.2 + .12 * Math.sin(i * 1.3)), p[1]]); poly(c, [...sh, ...Rr.slice().reverse()], 'rgba(92,88,82,.30)');
          c.strokeStyle = 'rgba(82,78,72,.55)'; c.lineWidth = 2; [L, Rr].forEach(a => { c.beginPath(); a.slice(0, 13).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); });
          for (const t of [.27, .52]) { c.strokeStyle = 'rgba(82,78,72,.38)'; c.beginPath(); c.moveTo(x - w * .42, y + t * (470 - y)); c.quadraticCurveTo(x, y + t * (470 - y) + 13, x + w * .42, y + t * (470 - y) - 2); c.stroke(); }    // finger joints
          c.fillStyle = 'rgba(118,126,106,.85)'; for (let i = 0; i < 16; i++) { const a = q.r(-1, 1); c.beginPath(); c.ellipse(x + a * w * .33, y + 6 + a * a * 24 + q.r(-3, 3), q.r(5, 11), q.r(3, 6), 0, 0, 7); c.fill(); }
        });
        strokes(c, q, 230, 340, 920, 170, 440, 'rgba(76,72,66,.32)', 46, .12); wash(c, q, 110, '232,226,212', '104,98,90', .13);
        const foot = ridge(q, [[230, 478], [330, 446], [460, 432], [790, 430], [930, 448], [1030, 478]], .1); foot.push([1030, 520], [230, 520]); poly(c, foot, vg(c, 415, 475, '#aaa497', '#ddd7ca'));
        // the hollow where he was pinned
        c.fillStyle = '#6f6a61'; c.beginPath(); c.ellipse(628, 478, 66, 46, 0, Math.PI, 0); c.fill(); c.fillStyle = '#57534c'; c.beginPath(); c.ellipse(632, 479, 50, 36, 0, Math.PI, 0); c.fill();
      });
      // the crack: jagged light, scaled sideways by the story
      const zc = rng(77), jag = Array.from({ length: 15 }, (_, i) => [zc.r(-1, 1) * (3 + i * .5) + (i % 5 === 4 ? 9 : 0) - (i % 7 === 5 ? 7 : 0), i * 17.5]), half = i => .4 + (i / 14) ** 1.3 * 11 + (i % 3 === 1 ? 1.6 : 0);
      this.tex('crack', 90, 250, c => {
        const side = k => [...jag.map(([x, y], i) => [45 + x - half(i) * k, y]), ...jag.slice().reverse().map(([x, y], i) => [45 + x + half(14 - i) * k, y + 3])];
        c.strokeStyle = 'rgba(70,66,60,.8)'; c.lineWidth = 2; [[4, -26, 34], [6, 28, 40], [8, -34, 20], [10, 34, 52], [12, -30, 44]].forEach(([i, dx, dy]) => { const [x, y] = jag[i]; if (y + dy > 248) return; c.beginPath(); c.moveTo(45 + x, y); c.lineTo(45 + x + dx * .45, y + dy * .3); c.lineTo(45 + x + dx, y + dy); c.stroke(); });
        poly(c, side(1.5), '#5d5850'); poly(c, side(1), '#fbf8ec');
      });
      this.tex('glow', 220, 330, c => { puff(c, 110, 165, 110, 165, '255,252,238', .85); });
      this.glow = this.spr('glow', .125); this.crack = this.spr('crack', .12, .5, 0); this.crack.sx0 = 1;
      for (let v = 0; v < 4; v++) this.tex('rub' + v, 60, 50, c => { const z = rng(90 + v * 5), a = Array.from({ length: 8 }, (_, i) => [30 + Math.cos(i / 8 * TAU) * z.r(17, 28), 25 + Math.sin(i / 8 * TAU) * z.r(13, 22)]); poly(c, a, '#7b756a'); poly(c, [a[4], a[5], a[6], a[7], [34, 24], [24, 28]], '#cdc6b7'); poly(c, [a[0], a[1], a[2], [33, 27]], '#625d54'); });
      this.rub = Array.from({ length: 30 }, (_, i) => { const z = rng(300 + i * 17); z.R(); const a = z.r(-1, 1), y = z.R(); return Object.assign(this.spr('rub' + i % 4, i % 5 ? .13 : .16), { x0: 628 + Math.sign(a) * (24 + Math.abs(a) ** 1.2 * 270), y0: 440 - y * 290, size: z.r(.22, .7) * (i % 5 ? 1 : 1.5), p: i * 2.1, rise: z.r(.4, 1), turn: z.r(0, 6) }); });
      // the torn paper seal, still pinned to the summit
      for (let k = 0; k < 8; k++) this.tex('seal' + k, 74, 128, c => {
        const w = y => Math.sin(y / 17 - k * TAU / 8) * 9 * (y / 118) ** 1.2 + y * .12, L = [], Q = []; for (let y = 0; y <= 112; y += 4) { L.push([18 + w(y), 6 + y]); Q.push([46 + w(y) - (y > 84 ? (y - 84) * .55 : 0), 6 + y]); }
        poly(c, [...L, ...Q.reverse()], '#f4efdf'); c.strokeStyle = '#8d8778'; c.lineWidth = 1.5; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#8b8069';
        c.lineCap = 'round'; c.strokeStyle = 'rgba(139,128,105,.75)'; c.beginPath(); for (let y = 16; y < 88; y += 3) c.lineTo(32 + w(y) + Math.sin(y / 4.2) * 7 * (1 - y / 130), y); c.stroke(); c.lineWidth = 2; [12, 92].forEach(y => { c.beginPath(); c.moveTo(24 + w(y), y); c.lineTo(40 + w(y) - (y > 84 ? 5 : 0), y); c.stroke(); });
      });
      this.seal = this.spr('seal0', .17, .43, .05);
      this.layer('plain', .2, c => {
        [[490, '#dcd6c9', '#e9e4d9'], [518, '#d3cdbf', '#e4dfd3'], [556, '#c6c1b3', '#d6d1c4']].forEach(([y, a0, b0], n) => {
          const e = 26 + n * 26, a = ridge(q, [[-40, y - e], [150, y - e * .8], [400, y], [880, y + 4], [1130, y - e * .8], [1320, y - e]], .05); a.push([1320, 620], [-40, 620]); poly(c, a, vg(c, y - e, y + 70, a0, b0));
          for (let i = 0; i < 9; i++) { const x = q.r(-20, 1300), u = Math.abs(x - 640) / 640; if (q.R() > .1 + u) continue; const h = q.r(5, 10) * (1 + n * .5), y1 = y + 8 - u * e, b = ridge(q, [[x - h * 2.4, y1], [x - h * 1.3, y1 - h * .9], [x + h * .2, y1 - h * 1.3], [x + h * 1.5, y1 - h * .6], [x + h * 2.6, y1]], .2); poly(c, b, ['#c6c0b2', '#b9b3a5', '#aaa698'][n]); poly(c, [b[20], b[32], b[44], [x + h * .4, y1 - h * .5]], 'rgba(238,233,221,.55)'); }
        });
        wash(c, q, 80, '246,242,234', '176,170,158', .12);
      });
      this.tex('dust', 560, 90, c => { for (let i = 0; i < 16; i++) puff(c, 150 + q.r(0, 260), 45 + q.r(-10, 10), q.r(80, 150), q.r(18, 32), '242,237,226', .28); });
      this.dust = [0, 1, 2].map(i => Object.assign(this.spr('dust', .21), { x0: i * 620, y0: [452, 498, 556][i] }));
      this.layer('edge', .3, c => {
        // an old peach tree, five centuries tall, on the left
        const limb = (x, y, a, l, w, d) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, mx = (x + x2) / 2 + q.r(-9, 9), my = (y + y2) / 2 + q.r(-9, 9); c.strokeStyle = '#5c5a50'; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, x2, y2); c.stroke(); c.strokeStyle = 'rgba(140,136,122,.5)'; c.lineWidth = w * .22; c.beginPath(); c.moveTo(x - w * .2, y); c.quadraticCurveTo(mx - w * .2, my, x2 - w * .15, y2); c.stroke(); if (d) { limb(x2, y2, a - q.r(.25, .65), l * .74, w * .64, d - 1); limb(x2, y2, a + q.r(.25, .7), l * .72, w * .58, d - 1); } else tips.push([x2, y2]); };
        const tips = []; poly(c, [[-14, 604], [16, 552], [30, 470], [40, 400], [66, 400], [62, 480], [70, 550], [112, 604]], '#5c5a50'); limb(53, 404, -1.42, 92, 26, 3); limb(54, 420, -.72, 84, 18, 3); limb(52, 402, -1.95, 70, 18, 2);
        tips.forEach(([x, y]) => { for (let i = 0; i < 44; i++) { c.fillStyle = ['#7a8169', '#8a9077', '#6a725d'][i % 3]; const a = q.r(0, TAU), d = q.r(0, 44); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * .7, q.r(6, 12), q.r(2.5, 4.5), q.r(-.9, .9), 0, 7); c.fill(); } });
        // split boulders on the right
        [[[1118, 604], [1140, 520], [1186, 470], [1226, 452], [1238, 604]], [[1228, 604], [1236, 420], [1262, 372], [1330, 352], [1330, 604]]].forEach((a, i) => { poly(c, a, i ? '#736f65' : '#858075'); poly(c, i ? [[1262, 372], [1330, 352], [1330, 400], [1278, 416]] : [[1140, 520], [1186, 470], [1226, 452], [1222, 488], [1180, 506]], '#a8a295'); });
        strokes(c, q, 70, 1118, 1300, 380, 590, 'rgba(66,62,56,.5)', 40, .4); wash(c, q, 50, '206,200,186', '62,60,54', .13);
        for (let i = 0; i < 30; i++) { const L = i % 2, x = L ? q.r(-20, 150) : q.r(1110, 1300); c.strokeStyle = i % 3 ? '#7d8069' : '#96967e'; c.lineWidth = 2; for (let k = -2; k < 3; k++) { c.beginPath(); c.moveTo(x, 604); c.quadraticCurveTo(x + k * 3, 592, x + k * 7, 604 - q.r(12, 30)); c.stroke(); } }
      });
      this.floor({ seed: 9, rows: [594, 604, 618, 644], slab: 170, vary: .5, top: ['#bdb6a7', '#cdc6b7'], hi: 'rgba(226,220,206,.5)', lo: 'rgba(164,156,142,.35)', line: 'rgba(120,113,102,.7)', lip: '#d6d0c1', joint: '#6b665c', courses: 4, brick: 62, bvary: .1, faces: ['#9a9386', '#8f897d', '#a39c8e', '#877f74'], wl: '240,234,222', wd: '118,110,98',
        extra: (c, z) => { c.strokeStyle = 'rgba(92,86,76,.7)'; for (const x0 of [330, 905]) { let x = x0, y = 594; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); while (y < 644) { x += z.r(-22, 22); y += z.r(5, 10); c.lineTo(x, y); } c.stroke(); } } });
      this.step(640);
    }
    move(f, s) {
      const b = bend(628, 214), open = .55 + 1.5 * s + .04 * Math.sin(f / 24); this.crack.setPosition(b.x - this.lean * LEAN, b.y).setScale(open * b.k, .94 * b.k);
      this.at(this.glow, 628, 360, .9 + .35 * s); this.glow.setAlpha(.3 + .55 * s + .05 * Math.sin(f / 31));
      this.rub.forEach(o => { const lift = (8 + 78 * s) * o.rise; this.at(o, o.x0 + (o.x0 - 628) * .16 * s, o.y0 - lift + Math.sin(f / 74 + o.p) * 5 * o.rise, o.size); o.setRotation(o.turn + f * .0016 * (o.p % 2 > 1 ? 1 : -1) * (1 + 2 * s)); });
      this.seal.setTexture(this.id + 'seal' + Math.floor(f / 7) % 8); this.at(this.seal, 512, 288, .95); this.seal.setRotation(-.12 + Math.sin(f / 40) * .1);
      this.dust.forEach((o, i) => { const x = (o.x0 + f * (.2 + i * .13)) % 1900 - 310; this.at(o, x, o.y0, 1); o.setAlpha(.8); });
    }
  }

  // =====================================================================
  // 3. THE LAST LAMPS (every god). A drowned city of forgotten temples. One lamp for each person who still prays.
  //    As health falls: the lamps go out one by one. At a K.O. one is left.
  // =====================================================================
  class Lamps extends Base {
    constructor(scene) {
      super(scene, 'st_lamps_', .55); const q = rng(37), WL = 446, MX = 640, has = k => scene.textures.exists(k);
      this.painted = has('lamps_back') && has('lamps_floor'); this.sway = []; this.boats = has('lamps_boat') && has('lamps_flames');
      if (this.painted) {                                     // the painting (already bent), else the code-drawn stand-in
        const add = (k, x, y, d) => { const o = scene.add.image(x, y, k).setOrigin(0, 0).setDepth(d); this.all.push(o); return o; };
        this.slide.push([add('lamps_back', -13, -12, 0), -13]); add('lamps_floor', 0, 593, .4);
        for (const [k, x] of [['lamps_roots_l', 96], ['lamps_roots_r', 1085]]) if (has(k)) { const o = add(k, x - 13, -12, .01); this.slide.push([o, x - 13]); this.sway.push(o); }
      } else {
      this.layer('sky', 0, c => {
        c.fillStyle = vg(c, 0, WL, '#1d3444', '#33566a', '#7d9fac'); c.fillRect(-P, 0, W + 2 * P, H); puff(c, MX, 236, 520, 300, '176,205,212', .5);
        for (let i = 0; i < 60; i++) puff(c, q.r(-60, 1340), q.r(20, 330), q.r(110, 300), q.r(7, 20), q.R() > .55 ? '150,182,192' : '24,46,60', .2);
      });
      this.tex('moon', 150, 150, c => { c.fillStyle = '#dfe9e6'; c.beginPath(); c.arc(75, 75, 70, 0, 7); c.fill(); [[52, 56, 20], [92, 90, 26], [102, 46, 11], [62, 106, 13]].forEach(([x, y, r]) => puff(c, x, y, r, r * .8, '146,174,180', .55)); });
      this.moon = this.spr('moon', .05); this.moon.setPosition(MX, 236);
      this.layer('city', .1, c => {
        const A = '#4b6c7b', B = '#3b5a69', D = '#2f4b5a';
        const shade = (x, w, y0, y1) => { c.fillStyle = 'rgba(28,48,60,.30)'; c.fillRect(x, y0, w, y1 - y0); };
        // far pale row
        for (let i = 0; i < 26; i++) { const x = q.r(150, 1130), h = q.r(20, 74) * (.5 + Math.abs(x - 640) / 640), w = q.r(16, 38); if (Math.abs(x - 640) < 90) continue; c.fillStyle = 'rgba(112,148,160,.62)'; c.fillRect(x, WL - h, w, h); poly(c, [[x - 3, WL - h], [x + w + 3, WL - h], [x + w / 2, WL - h - w * .7]], 'rgba(112,148,160,.62)'); }
        // Indian shikhara, left
        const sh = (x, w, top, base) => { const L = [], Rr = []; for (let i = 0; i <= 14; i++) { const t = i / 14, h = w / 2 * (.2 + .8 * Math.sin(t * Math.PI / 2) ** .8); L.push([x - h, top + t * (base - top)]); Rr.push([x + h, top + t * (base - top)]); } poly(c, [...L, ...Rr.slice().reverse()], A); poly(c, [...Rr.map((p, i) => [x + (p[0] - x) * .3, p[1]]), ...Rr.slice().reverse()], B); c.strokeStyle = D; c.lineWidth = 1.6; for (let i = 1; i < 14; i++) { c.beginPath(); c.moveTo(...L[i]); c.lineTo(...Rr[i]); c.stroke(); } c.fillStyle = B; c.beginPath(); c.ellipse(x, top - 3, w * .15, 8, 0, 0, 7); c.fill(); poly(c, [[x - 3, top - 8], [x + 3, top - 8], [x, top - 32]], B); };
        sh(286, 116, 226, WL + 10); sh(206, 74, 306, WL + 10); 
        // Chinese pagoda, sinking to one side
        c.save(); c.translate(446, WL + 8); c.rotate(-.085); for (let i = 0; i < 5; i++) { const y = -i * 38, w = 82 - i * 11; c.fillStyle = A; c.fillRect(-w * .34, y - 30, w * .68, 32); shade(w * .06, w * .28, y - 30, y + 2); c.fillStyle = D; c.beginPath(); c.moveTo(-w * .74, y - 27); c.quadraticCurveTo(-w * .42, y - 31, -w * .26, y - 43); c.lineTo(w * .26, y - 43); c.quadraticCurveTo(w * .42, y - 31, w * .74, y - 27); c.lineTo(w * .4, y - 25); c.lineTo(-w * .4, y - 25); c.fill(); } poly(c, [[-3, -194], [3, -194], [0, -226]], D); c.restore();
        // Egyptian obelisk and pylon gate
        poly(c, [[822, WL + 8], [828, 262], [836, 246], [844, 262], [850, WL + 8]], A); poly(c, [[838, WL + 8], [837, 248], [844, 262], [850, WL + 8]], B);
        [[884, 966], [1002, 1084]].forEach(([a, b], i) => { poly(c, [[a, WL + 8], [a + 12, 298 + i * 6], [b - 12, 298 + i * 6], [b, WL + 8]], A); poly(c, [[a + 50, WL + 8], [a + 48, 298 + i * 6], [b - 12, 298 + i * 6], [b, WL + 8]], B); c.fillStyle = D; c.fillRect(a + 7, 291 + i * 6, b - a - 14, 8); }); c.fillStyle = B; c.fillRect(962, 350, 44, 22);
        // broken Greek columns
        [[1112, 330], [1140, 306], [1168, 352]].forEach(([x, y]) => { c.fillStyle = A; c.fillRect(x, y, 15, WL + 8 - y); shade(x + 9, 6, y, WL + 8); c.fillStyle = B; c.fillRect(x - 4, y - 5, 23, 6); });
        strokes(c, q, 200, 160, 1190, 240, 440, 'rgba(26,46,58,.38)', 34, .3); wash(c, q, 90, '122,158,168', '32,54,66', .13);
        c.fillStyle = vg(c, 360, WL + 6, 'rgba(150,182,190,0)', 'rgba(150,182,190,.72)'); c.fillRect(-P, 360, W + 2 * P, WL - 354);
      });
      this.layer('water', .15, c => {
        c.fillStyle = vg(c, WL, 598, '#90b0ba', '#6d929f', '#476877'); c.fillRect(-P, WL, W + 2 * P, 300); c.save(); c.beginPath(); c.rect(-P, WL, W + 2 * P, 300); c.clip();
        [[286, 100, 150], [446, 66, 130], [836, 24, 140], [925, 78, 105], [1043, 78, 100]].forEach(([x, w, h]) => { c.fillStyle = vg(c, WL, WL + h, 'rgba(52,80,94,.5)', 'rgba(52,80,94,0)'); c.fillRect(x - w / 2, WL, w, h); });
        for (let i = 0; i < 260; i++) { const t = q.R() ** 1.5, y = WL + 3 + t * 150, w = 10 + t * 80; c.strokeStyle = q.R() > .5 ? 'rgba(196,218,220,.26)' : 'rgba(40,66,80,.28)'; c.lineWidth = 1 + t * 1.6; const x = q.r(-20, 1300); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); } wash(c, q, 70, '176,204,210', '40,66,80', .12); c.restore();
      });
      }
      this.tex('glit', 80, 6, c => { puff(c, 40, 3, 40, 3, '232,242,240', 1); });
      this.glit = Array.from({ length: 34 }, (_, i) => Object.assign(this.spr('glit', .16), { t: i / 34, p: i * 2.4 }));
      this.tex('halo', 128, 128, c => { puff(c, 64, 64, 64, 64, '242,172,92', .5); puff(c, 64, 64, 24, 24, '255,214,146', .75); });
      this.tex('refl', 24, 90, c => { puff(c, 12, 30, 10, 60, '246,204,142', .7); });
      this.tex('bowl', 60, 34, c => { c.fillStyle = '#2f4652'; c.beginPath(); c.moveTo(6, 12); c.quadraticCurveTo(30, 40, 54, 12); c.quadraticCurveTo(30, 20, 6, 12); c.fill(); c.fillStyle = '#5d7884'; c.beginPath(); c.ellipse(30, 13, 24, 5, 0, 0, 7); c.fill(); });
      for (let k = 0; k < 5; k++) this.tex('flame' + k, 24, 44, c => { const d = [-2, 1, 3, 0, -3][k], h = [0, 4, 1, 5, 2][k]; c.fillStyle = '#efb768'; c.beginPath(); c.moveTo(12 + d, 2 + h); c.quadraticCurveTo(22, 24, 12, 42); c.quadraticCurveTo(2, 24, 12 + d, 2 + h); c.fill(); c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(12, 31, 4, 9, 0, 0, 7); c.fill(); });
      this.tex('wisp', 40, 90, c => { for (let i = 0; i < 9; i++) puff(c, 20 + Math.sin(i * .9) * 8, 84 - i * 9, 6 + i, 8, '206,222,224', .35); });
      const N = 24, z = rng(4321), spots = [];     // scatter: each lamp takes the emptiest of 14 random spots
      for (let i = 0; i < N; i++) { let best = null; for (let k = 0; k < 14; k++) { const p = [z.R(), z.R()], d = Math.min(9, ...spots.map(o => Math.hypot((o[0] - p[0]) * 2.6, o[1] - p[1]) + Math.min(.12, Math.abs(o[0] - p[0]) * 2))); if (!best || d > best[2]) best = [...p, d]; } spots.push(best); }
      this.lamps = Array.from({ length: N }, (_, i) => {
        const t = spots[i][1] ** 1.25;
        const L = { x0: 130 + spots[i][0] * 1010, y0: 462 + 108 * t, k: .30 + .55 * t, p: i * 1.7, order: (i * 7) % N, lit: 1, out: 999 };
        L.refl = this.spr('refl', .165, .5, 0); L.bowl = this.spr('bowl', .166 + t * .01, .5, .4); L.fl = this.spr('flame0', .167 + t * .01, .5, 1); if (this.boats) { L.bowl.setTexture('lamps_boat').setOrigin(.525, .72); L.fl.setTexture('lamps_flames', 0).setOrigin(.5, .96); } L.halo = this.spr('halo', .1655); L.wisp = this.spr('wisp', .18, .5, 1); return L; });
      this.lamps.find(l => l.order === N - 1).last = true;
      this.tex('mist', 560, 80, c => { for (let i = 0; i < 16; i++) puff(c, 150 + q.r(0, 260), 40 + q.r(-10, 10), q.r(80, 150), q.r(14, 28), '178,204,210', .2); });
      this.mist = [0, 1, 2].map(i => Object.assign(this.spr('mist', .19), { x0: i * 610, y0: [440, 470, 520][i] }));
      if (!this.painted) this.layer('edge', .3, c => {
        const pillar = (x, w, top) => {
          c.fillStyle = '#233c49'; c.fillRect(x - w / 2, top, w, 610 - top); c.fillStyle = '#345360'; c.fillRect(x - w / 2 + (x < 640 ? w * .62 : 0), top, w * .38, 610 - top); c.fillStyle = 'rgba(128,162,172,.5)'; c.fillRect(x + (x < 640 ? w / 2 - 4 : -w / 2), top, 4, 610 - top);
          for (let y = top + 40; y < 600; y += 92) { c.fillStyle = '#1c323e'; c.fillRect(x - w * .58, y, w * 1.16, 16); c.fillStyle = 'rgba(128,162,172,.35)'; c.fillRect(x - w * .58, y, w * 1.16, 3); for (let k = 0; k < 5; k++) { c.fillStyle = '#1c323e'; c.beginPath(); c.ellipse(x - w * .4 + k * w * .2, y + 34, w * .07, 13, 0, 0, 7); c.fill(); } }
          poly(c, [[x - w * .8, 610], [x - w * .62, 572], [x + w * .62, 572], [x + w * .8, 610]], '#2a4552');
        };
        pillar(40, 86, -160); pillar(1244, 86, -160); poly(c, [[1130, 606], [1140, 540], [1152, 552], [1164, 530], [1178, 546], [1186, 606]], '#2b4754'); 
        strokes(c, q, 130, -20, 1300, 0, 600, 'rgba(12,28,36,.5)', 50, .3); wash(c, q, 60, '92,126,138', '12,28,36', .16);
      });
      this.tex('root', 60, 330, c => { const z = rng(8); for (let i = 0; i < 6; i++) { let x = 12 + i * 7; const len = z.r(130, 320); c.strokeStyle = i % 2 ? '#1f3641' : '#2e4a55'; c.lineWidth = z.r(2, 5); c.beginPath(); c.moveTo(x, 0); for (let y = 20; y < len; y += 22) { x += z.r(-4, 4); c.lineTo(x, y); } c.stroke(); } });
      this.roots = this.painted ? [] : [[96, 0], [140, 1.4], [6, 2.2], [1186, .6], [1146, 2.7], [1276, 1]].map(([x, p], i) => Object.assign(this.spr('root', .31, .5, 0), { x0: x, p, sx0: 1 }).setScale(i % 2 ? .8 : 1.05, [.8, .5, .95, .75, .5, .9][i]));
      if (!this.painted) this.floor({ seed: 15, rows: [594, 603, 615, 629, 644], slab: 88, vary: .02, top: ['#5d7d8a', '#7393a0'], hi: 'rgba(146,176,184,.3)', lo: 'rgba(52,78,92,.35)', line: 'rgba(38,60,72,.75)', lip: '#86a4ae', joint: '#1f343f', courses: 2, brick: 88, bvary: 0, faces: ['#3f5b68', '#3a5562', '#45626f'], wl: '160,190,198', wd: '32,54,66',
        extra: c => { c.strokeStyle = 'rgba(142,172,180,.42)'; c.lineWidth = 2; for (let x = 24; x < 1280; x += 44) { c.beginPath(); c.moveTo(x, 681); c.quadraticCurveTo(x - 9, 670, x, 659); c.quadraticCurveTo(x + 9, 670, x, 681); c.moveTo(x, 681); c.quadraticCurveTo(x - 20, 680, x - 19, 666); c.moveTo(x, 681); c.quadraticCurveTo(x + 20, 680, x + 19, 666); c.stroke(); } } });   // lotus frieze
      this.step(640);
    }
    move(f, s) {
      const N = this.lamps.length, dead = Math.floor(clamp(s * 1.03, 0, 1) * (N - 1) + .02);
      this.glit.forEach(o => { const w = 14 + o.t * 90; this.at(o, 640 + Math.sin(f / 50 + o.p) * w * .4, 449 + o.t * 138, .35 + o.t * 1.2); o.setAlpha(.18 + .5 * Math.max(0, Math.sin(f / 26 + o.p * 1.7))); });
      this.lamps.forEach(L => {
        const lit = L.last || L.order >= dead; if (!lit && L.lit > .95) L.out = 0; L.lit += ((lit ? 1 : 0) - L.lit) * .06; L.out++;
        const x = L.x0 + Math.sin(f / 170 + L.p) * 14, y = L.y0 + Math.sin(f / 52 + L.p) * 2 * L.k, fl = .85 + .15 * Math.sin(f / 7 + L.p * 3) * Math.sin(f / 11 + L.p);
        const b = this.at(L.bowl, x, y, L.k * (this.boats ? .5 : 1)), up = this.boats ? 13 * L.k * b.k : 0; L.bowl.setRotation(Math.sin(f / 60 + L.p) * .05);
        L.refl.setPosition(L.bowl.x, L.bowl.y + 6 * L.k).setScale(L.k * b.k, Math.min(L.k * b.k * (.8 + .1 * Math.sin(f / 14 + L.p)), Math.max(.05, (584 - L.bowl.y) / 90)))      /* stops at the water's edge */.setAlpha(L.lit * .75);
        if (this.boats) L.fl.setFrame([0, 1, 0, 2][Math.floor(f / 9 + L.p) % 4]); else L.fl.setTexture(this.id + 'flame' + Math.floor(f / 6 + L.p) % 5);
        L.fl.setPosition(L.bowl.x, L.bowl.y - up).setScale(L.k * b.k * (this.boats ? .42 : .72) * Math.max(.01, L.lit)).setAlpha(L.lit);
        L.halo.setPosition(L.bowl.x, L.bowl.y - 14 * L.k - up * .8).setScale(L.k * 1.15 * fl * (L.last ? 1 + .5 * s : 1)).setAlpha(L.lit * .8);
        const w = L.out / 110; L.wisp.setPosition(L.bowl.x, L.bowl.y - w * 16).setScale(L.k * .8, L.k * (.4 + w * .7)).setAlpha(w < 1 ? Math.sin(w * Math.PI) * .75 : 0);
      });
      this.mist.forEach((o, i) => { this.at(o, (o.x0 + f * (.16 + i * .08)) % 1880 - 300, o.y0, 1); o.setAlpha(.8); });
      this.sway.forEach((o, i) => o.setFrame((Math.floor(f / 11) + i * 9) % 24));
      this.roots.forEach(o => { const b = bend(o.x0, -4); o.setPosition(b.x - this.lean * LEAN, b.y).setRotation(Math.sin(f / 85 + o.p) * .035); });
    }
  }
  return { shore: { name: 'THE SHORE BEFORE LANKA', make: s => new Shore(s) }, mountain: { name: 'FIVE FINGER MOUNTAIN', make: s => new Mountain(s) }, lamps: { name: 'THE LAST LAMPS', images: { lamps_back: 'lamps-back.webp', lamps_floor: 'lamps-floor.webp', lamps_boat: 'lamps-boat.webp' }, sheets: [{ key: 'lamps_flames', file: 'lamps-flames.webp', fw: 51, fh: 70 }, { key: 'lamps_roots_l', file: 'lamps-roots-l.webp', fw: 104, fh: 235 }, { key: 'lamps_roots_r', file: 'lamps-roots-r.webp', fw: 130, fh: 235 }], make: s => new Lamps(s) } };
})();
