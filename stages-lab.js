// Experimental stage looks (menu STAGE button). Look only, no effect on balance. Game px (1280 x 720).
// FOREST + DEPTH: the same painted forest shot like a camera focused on the fighters.
//   blur   the valley sits slightly out of focus; a heavy hit or a K.O. pulls focus hard onto the fighters, then it eases back
//   near   out-of-focus branches and leaves pass between the camera and the fight
//   wind   a gust rolls through every few seconds: branches, leaves and fog all speed up together
window.STORY_STAGES = (() => {
  const LOOK = { blur: 0.6, hitBlur: 1.6, gustEvery: 560, gustLen: 210, nearLean: 46, nearLeaves: 5 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const make = scene => {
    const { ForestStage, CONFIG } = window.FLG;
    class DepthForest extends ForestStage {
      constructor(s) {
        super(s); this.scene = s; this.punch = 0; this.wind = 0; this.tick = 0; const add = (k, x, y, d) => { const o = s.add.image(x, y, k).setDepth(d); this.all.push(o); return o; };
        if (s.renderer.type === Phaser.WEBGL) {                    // the whole valley goes through one blur; the floor and fighters stay sharp
          this.lens = s.add.layer().setDepth(0); const far = [...new Set([...this.view, ...this.mist, ...this.clouds, ...this.fog])];
          this.lens.add(far); this.blur = this.lens.postFX.addBlur(1, 2, 2, LOOK.blur, 0xffffff, 4);
        }
        if (!s.textures.exists('fd_leaf')) { const t = s.textures.createCanvas('fd_leaf', 90, 60), c = t.getContext(); c.filter = 'blur(6px)'; c.fillStyle = '#4d6257'; c.beginPath(); c.moveTo(16, 30); c.quadraticCurveTo(45, 6, 74, 30); c.quadraticCurveTo(45, 54, 16, 30); c.fill(); t.refresh(); }
        this.near = [add('fd_near_l', -200, 96, 20).setOrigin(0, 0.4), add('fd_near_r', 1450, 110, 20).setOrigin(1, 0.4)];
        this.big = Array.from({ length: LOOK.nearLeaves }, (_, i) => Object.assign(add('fd_leaf', 0, 0, 20), { n: i }));
        this.ready = true; this.step(640);
      }
      step(focusX) {
        if (!this.ready) return super.step(focusX);
        const s = this.scene, L = LOOK, n = ++this.tick, g = n % L.gustEvery, on = g < L.gustLen ? Math.sin(g / L.gustLen * Math.PI) : 0;
        this.wind += (on - this.wind) * 0.08; this.extra = (this.extra || 0) + this.wind * 1.5;
        while (this.extra >= 1) { this.extra--; super.step(focusX); }      // a gust runs the same movement faster
        super.step(focusX);
        const big = s.hitstop > 0 && s.hitstopTotal >= CONFIG.hitstop.heavy, ko = [s.p1, s.p2].some(p => p && p.state === 'ko');
        this.punch = big || ko ? Math.min(1, this.punch + 0.34) : this.punch * 0.93;
        if (this.blur) this.blur.strength = L.blur + (L.hitBlur - L.blur) * this.punch;
        this.near.forEach((o, i) => { const q = i ? 1 : -1; o.x = (i ? 1450 : -200) - this.lean * L.nearLean + Math.sin(n / 70 + i) * 4 + this.wind * 16; o.setRotation(q * -0.03 + Math.sin(n / 58 + i * 2) * 0.018 + this.wind * 0.05); });
        this.big.forEach(o => {
          o.px = (o.px ?? o.n * 337) + 1.1 + this.wind * 7; const t = o.px % 1900, k = Math.floor(o.px / 1900) + o.n * 3;
          o.setPosition(t - 200 - this.lean * 30, 150 + (k * 173) % 330 + t * 0.12 + Math.sin(t / 90 + k) * 34).setRotation(Math.sin(t / 60 + k) * 1.4).setScale(0.8 + (k % 3) * 0.3, 0.35 + 0.45 * Math.abs(Math.cos(t / 70 + k))).setAlpha(0.6);
        });
      }
      destroy() { super.destroy(); this.lens?.destroy(); }
    }
    return new DepthForest(scene);
  };
  return { depth: { name: 'FOREST + DEPTH', images: { fd_near_l: 'forest-near-l.webp', fd_near_r: 'forest-near-r.webp' }, make } };
})();
