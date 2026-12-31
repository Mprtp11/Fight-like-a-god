// Experimental stages. Look only, no effect on balance. Game px (1280 x 720), feet line 610. The floor never moves.
// THE STOLEN SUN: young Hanuman leapt at the sun, thinking it was a fruit, and the world went dark.
// As the most hurt fighter loses health, the sun is eaten away. The light changes on the stage AND on both fighters. Resets each round.
window.STORY_STAGES = (() => {
  const SUN = { x: 452, y: 292, r: 92, lean: 9, start: 0.08, full: 0.9 };      // start / full: lost health where the bite begins / is total
  // light keys: warm day, copper dusk at half, blue eclipse. body / edge = colours put on the fighters
  const KEYS = ['day', 'dusk', 'dark'], BODY = [0xfff6e8, 0xf2c6a4, 0x93a5dc], EDGE = [0xffe9bd, 0xffc98a, 0xcfe4ff];
  const ART = ['back', 'floor', 'mid', 'front'], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const rgb = (a, b, t) => [16, 8, 0].reduce((o, k) => o | Math.round(mix(a >> k & 255, b >> k & 255, t)) << k, 0);

  const key = (c, d) => d < 0.5 ? rgb(c[0], c[1], d * 2) : rgb(c[1], c[2], d * 2 - 1);

  class StolenSun {
    constructor(scene) {
      this.scene = scene; this.f = 0; this.s = 0; this.lean = 0; this.all = []; this.copies = {};
      const im = (k, x, y, d) => { const o = scene.add.image(x, y, k).setOrigin(0, 0).setDepth(d); this.all.push(o); return o; };
      const pair = (k, x, y, d) => KEYS.map((n, i) => im('sun_' + k + '_' + n, x, y, d + i * 0.001));
      this.back = pair('back', -20, 0, 0);
      this.disc = scene.textures.exists('sun_disc') ? scene.textures.get('sun_disc') : scene.textures.createCanvas('sun_disc', 200, 200);
      this.sun = im('sun_disc', 0, 0, 0.05).setOrigin(0.5); this.corona = im('sun_corona', 0, 0, 0.04).setOrigin(0.5);
      this.mid = pair('mid', -20, 320, 0.1); this.front = pair('front', -20, 320, 0.2); this.floor = pair('floor', 0, 582, 0.4);
      if (!scene.textures.exists('sun_shade')) { const t = scene.textures.createCanvas('sun_shade', 256, 256), c = t.getContext(), g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(8,14,26,1)'); g.addColorStop(0.55, 'rgba(8,14,26,.55)'); g.addColorStop(1, 'rgba(8,14,26,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); t.refresh(); }
      this.step(640);
    }
    paintSun(bite) {                                   // the bite slides in from the upper right
      const c = this.disc.getContext(), R = SUN.r, off = (1 - bite) * R * 2.15, g = c.createRadialGradient(100, 100, 0, 100, 100, R);
      c.clearRect(0, 0, 200, 200); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#fff2d6'); c.fillStyle = g; c.beginPath(); c.arc(100, 100, R, 0, 7); c.fill();
      c.globalCompositeOperation = 'source-atop'; const t = this.dark; c.fillStyle = '#' + rgb(0xb4c0b4, 0x0a1022, clamp(t * 3, 0, 1)).toString(16).padStart(6, '0');
      c.beginPath(); c.arc(100 + off * 0.9, 100 - off * 0.436, R * 1.012, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; this.disc.refresh();
    }
    step(focusX) {
      const f = ++this.f, { p1, p2 } = this.scene, hurt = p1 && p2 ? Math.max(1 - p1.hp / p1.c.hp, 1 - p2.hp / p2.c.hp) : 0;
      this.lean += (clamp((focusX - 640) / 400, -1, 1) - this.lean) * 0.05; this.s += (hurt - this.s) * 0.035;
      const bite = clamp((this.s - SUN.start) / (SUN.full - SUN.start), 0, 1), d = this.dark = bite * bite * (3 - 2 * bite) * mix(0.75, 1, bite), L = this.lean * SUN.lean;
      const lay = (p, x) => { p.forEach(o => { o.x = x; }); glow(p); }, glow = p => { p[1].setAlpha(clamp(d * 2, 0, 1)); p[2].setAlpha(clamp(d * 2 - 1, 0, 1)); };
      lay(this.back, -20 - L * 0.5); lay(this.mid, -20 - L * 0.75 + Math.sin(f / 520) * 9); lay(this.front, -20 - L + Math.sin(f / 390 + 2) * 9); glow(this.floor);
      this.sun.setPosition(SUN.x - L * 0.5, SUN.y); if (Math.abs(bite - (this.bite ?? -1)) > 0.002 || f < 3) { this.bite = bite; this.paintSun(bite); }
      this.corona.setPosition(this.sun.x, SUN.y).setAlpha(clamp((bite - 0.72) / 0.28, 0, 1) * (0.94 + 0.06 * Math.sin(f / 47))).setScale(1 + 0.012 * Math.sin(f / 90)).setRotation(Math.sin(f / 700) * 0.05);
    }
    // the same sun lights the fighters: overall tint, a lit edge on the sun's side, a long shadow towards us
    light(scene) {
      const d = this.dark, body = key(BODY, d), edge = key(EDGE, d);
      for (const side of [0, 1]) {
        const s = scene.sprites[side], c = this.copies[side] ||= ['rim', 'shadow'].map(() => { const o = scene.add.sprite(0, 0, 'sun_disc'); this.all.push(o); return o; }), on = s && s.visible;
        c.forEach(o => o.setVisible(!!on)); if (!on) continue;
        const [rim, shadow] = c, dx = clamp((this.sun.x - s.x) / 260, -1, 1);
        rim.setTexture(s.texture.key, s.frame.name).setOrigin(s.originX, s.originY).setFlipX(s.flipX).setPosition(s.x + dx * 1.8, s.y - 1).setScale(s.scaleX, s.scaleY).setRotation(s.rotation).setDepth(s.depth - 0.01).setTintFill(edge).setAlpha(mix(0.6, 0.8, d));
        const p = side ? scene.p2 : scene.p1, air = clamp((610 - p.y) / 260, 0, 1);
        shadow.setTexture('sun_shade').setPosition(p.x - dx * 34, 624).setScale(p.c.w * 2.9 / 256 * (1 - air * 0.4), 46 / 256).setRotation(0).setDepth(9).setAlpha(mix(0.42, 0.62, d) * (1 - air * 0.7));
        if (!s.isTinted) s.setTint(body);
      }
    }
    destroy() { this.all.forEach(o => o.destroy()); this.all = []; }
  }
  const images = { sun_corona: 'sun-corona.webp' }; ART.forEach(k => KEYS.forEach(n => { images['sun_' + k + '_' + n] = `sun-${k}-${n}.webp`; }));
  return { sun: { name: 'THE STOLEN SUN', images, make: s => new StolenSun(s) } };
})();
