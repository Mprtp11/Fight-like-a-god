// Experimental stage looks (menu STAGE button). Look only, no effect on balance.
// FOREST + DISTANCE: the same painted forest, seen the way air works in real life. Near things are clear and full of colour,
// and everything further back is paler, hazier and a touch softer, so the snow peak is the hardest to see. Baked into the
// painting (stage-forest/lab/distance.py), so it costs the phone nothing. A wind gust rolls through every few seconds.
window.STORY_STAGES = (() => {
  const LOOK = { gustEvery: 560, gustLen: 210, water: 0.55, waterFront: 0.25, flag: 0.6 };
  const files = { fd_back: 'forest-far-back.webp', fd_floor: 'forest-far-floor.webp', fd_water: 'forest-far-water.webp' };
  const sheets = [{ key: 'fd_sway_l', file: 'forest-far-sway-l.webp', fw: 274, fh: 270 }, { key: 'fd_sway_r', file: 'forest-far-sway-r.webp', fw: 278, fh: 294 }];
  const make = scene => {
    const { ForestStage } = window.FLG;
    class FarForest extends ForestStage {
      constructor(s) {
        super(s); this.wind = 0; this.tick = 0; this.extra = 0;
        this.view[0].setTexture('fd_back'); this.all.find(o => o.texture.key === 'fs_floor').setTexture('fd_floor');
        this.sway.forEach((o, i) => o.setTexture(sheets[i].key, 0)); this.water.forEach((o, i) => o.setTexture('fd_water').setAlpha(i ? LOOK.waterFront : LOOK.water)); this.flag.setAlpha(LOOK.flag);
      }
      step(focusX) {
        if (this.extra !== undefined) {                 // a gust runs the same movement faster for a moment
          const g = ++this.tick % LOOK.gustEvery, on = g < LOOK.gustLen ? Math.sin(g / LOOK.gustLen * Math.PI) : 0;
          this.wind += (on - this.wind) * 0.08; this.extra += this.wind * 1.5; while (this.extra >= 1) { this.extra--; super.step(focusX); }
        }
        super.step(focusX);
      }
    }
    return new FarForest(scene);
  };
  return { distance: { name: 'FOREST + DISTANCE', images: files, sheets, make } };
})();
