export const TEXTURES = {
  water: null,
  terrainGrain: null,
  metalHull: null,
  cloudSprite: null,
  nebulaCyan: null,
  nebulaWarm: null,
  planetMaps: {},
  init() {
    // Seamless periodic multi-directional wave/ripple texture
    const wSize = 256;
    const wc = document.createElement('canvas');
    wc.width = wSize; wc.height = wSize;
    const wctx = wc.getContext('2d');
    const imgData = wctx.createImageData(wSize, wSize);
    const data = imgData.data;
    const TAU = Math.PI * 2;
    for (let y = 0; y < wSize; y++) {
      const v = (y / wSize) * TAU;
      for (let x = 0; x < wSize; x++) {
        const u = (x / wSize) * TAU;
        const wx = Math.sin(u * 2 + v * 1) * 0.35 + Math.cos(u * 1 - v * 3) * 0.22;
        const wy = Math.cos(u * 3 - v * 1) * 0.30 + Math.sin(u * 2 + v * 2) * 0.25;
        const uw = u + wx, vw = v + wy;
        const w1 = Math.sin(uw * 3 + vw * 2);
        const w2 = Math.sin(uw * 5 - vw * 4 + 1.3);
        const w3 = Math.cos(uw * 7 + vw * 6 + 2.7);
        const w4 = Math.sin(uw * 11 - vw * 5 + 0.8);
        const w5 = Math.cos(uw * 2 + vw * 9 + 4.1);
        const n = 0.5 + 0.16 * w1 + 0.13 * w2 + 0.09 * w3 + 0.06 * w4 + 0.06 * w5;
        const c = Math.max(0, Math.min(1, n));
        const crest = Math.pow(Math.max(0, c - 0.5) * 2.0, 1.8);
        const r = Math.min(255, Math.round(14 + c * 92 + crest * 120));
        const g = Math.min(255, Math.round(58 + c * 118 + crest * 72));
        const b = Math.min(255, Math.round(88 + c * 122 + crest * 45));
        const idx = (y * wSize + x) * 4;
        data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255;
      }
    }
    wctx.putImageData(imgData, 0, 0);
    this.water = new THREE.CanvasTexture(wc);
    this.water.wrapS = this.water.wrapT = THREE.RepeatWrapping;
    this.water.repeat.set(14, 14);

    // Rich terrain micro-strata, mineral crevices & crisp rock grain texture
    const tc = document.createElement('canvas');
    tc.width = 256; tc.height = 256;
    const tctx = tc.getContext('2d');
    tctx.fillStyle = '#cfcfcf';
    tctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 95; i++) {
      const y = Math.random() * 256;
      const v = i % 3 === 0 ? 115 + Math.floor(Math.random() * 35) : 190 + Math.floor(Math.random() * 48);
      tctx.fillStyle = `rgba(${v},${v},${v},0.34)`;
      tctx.fillRect(0, y, 256, 0.8 + Math.random() * 3.5);
    }
    for (let i = 0; i < 110; i++) {
      const cx = Math.random() * 256, cy = Math.random() * 256;
      const v = 90 + Math.floor(Math.random() * 45);
      tctx.strokeStyle = `rgba(${v},${v},${v},0.38)`;
      tctx.lineWidth = 0.8 + Math.random() * 1.4;
      tctx.beginPath();
      tctx.moveTo(cx, cy);
      tctx.lineTo(cx + (Math.random() - 0.5) * 26, cy + (Math.random() - 0.5) * 14);
      tctx.stroke();
    }
    for (let i = 0; i < 9000; i++) {
      const v = 112 + Math.floor(Math.random() * 136);
      tctx.fillStyle = `rgba(${v},${v},${v},0.56)`;
      tctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2.2, 1 + Math.random() * 2.2);
    }
    this.terrainGrain = new THREE.CanvasTexture(tc);
    this.terrainGrain.wrapS = this.terrainGrain.wrapT = THREE.RepeatWrapping;
    this.terrainGrain.repeat.set(28, 28);

    // Brushed metallic panel texture with seams & rivets
    const mc = document.createElement('canvas');
    mc.width = 256; mc.height = 256;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = '#d8e2ec';
    mctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 2) {
      mctx.fillStyle = i % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)';
      mctx.fillRect(0, i, 256, 1);
    }
    mctx.strokeStyle = 'rgba(15,23,42,0.28)';
    mctx.lineWidth = 2;
    mctx.strokeRect(4, 4, 120, 120); mctx.strokeRect(132, 4, 120, 120);
    mctx.strokeRect(4, 132, 120, 120); mctx.strokeRect(132, 132, 120, 120);
    this.metalHull = new THREE.CanvasTexture(mc);
    this.metalHull.wrapS = this.metalHull.wrapT = THREE.RepeatWrapping;

    // Soft volumetric-style cloud sprite
    const cc = document.createElement('canvas');
    cc.width = 256; cc.height = 128;
    const cctx = cc.getContext('2d');
    const puffs = [[65, 76, 48], [112, 54, 54], [158, 66, 50], [192, 82, 38], [128, 84, 56]];
    puffs.forEach(([px, py, pr]) => {
      const g = cctx.createRadialGradient(px, py - 8, 4, px, py, pr);
      g.addColorStop(0, 'rgba(255,255,255,0.88)');
      g.addColorStop(0.55, 'rgba(235,244,255,0.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      cctx.fillStyle = g;
      cctx.beginPath(); cctx.arc(px, py, pr, 0, Math.PI * 2); cctx.fill();
    });
    this.cloudSprite = new THREE.CanvasTexture(cc);

    // Nebula glow sprites for Space & Hangar
    const mkNebula = (c1, c2) => {
      const nc = document.createElement('canvas'); nc.width = 256; nc.height = 256;
      const nctx = nc.getContext('2d');
      const g = nctx.createRadialGradient(128, 128, 10, 128, 128, 124);
      g.addColorStop(0, c1); g.addColorStop(0.45, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
      nctx.fillStyle = g; nctx.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(nc);
    };
    this.nebulaCyan = mkNebula('rgba(56,189,248,0.34)', 'rgba(37,99,235,0.14)');
    this.nebulaWarm = mkNebula('rgba(245,158,11,0.26)', 'rgba(190,24,93,0.10)');

    // Procedural Continent & Cloud-swirled Planet Maps
    this.planetMaps.aurelia = this.makePlanetMap('#0d5180', '#2b7c3e', '#6d7a5e', 'rgba(255,255,255,0.45)');

    // Scrolling waterfall foam texture for the Great Spillway
    const ffc = document.createElement('canvas'); ffc.width = 128; ffc.height = 256;
    const fctx = ffc.getContext('2d');
    fctx.fillStyle = '#0e7490'; fctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 160; i++) {
      fctx.fillStyle = i % 2 === 0 ? 'rgba(240,249,255,0.72)' : 'rgba(186,230,253,0.42)';
      fctx.fillRect(Math.random() * 124, Math.random() * 256, 2 + Math.random() * 6, 18 + Math.random() * 48);
    }
    this.waterfall = new THREE.CanvasTexture(ffc);
    this.waterfall.wrapS = this.waterfall.wrapT = THREE.RepeatWrapping;

    // Soft contact shadow disc
    const shc = document.createElement('canvas'); shc.width = 64; shc.height = 64;
    const sctx = shc.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    sg.addColorStop(0, 'rgba(0,0,0,0.62)');
    sg.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = sg; sctx.fillRect(0, 0, 64, 64);
    this.shadowDisc = new THREE.CanvasTexture(shc);

    // Seamless Voronoi underwater caustic web
    const caSize = 128;
    const cac = document.createElement('canvas'); cac.width = caSize; cac.height = caSize;
    const caCtx = cac.getContext('2d');
    const caImg = caCtx.createImageData(caSize, caSize);
    const caData = caImg.data;
    const pts = [];
    let crng = 7713;
    const crand = () => { crng = (crng * 1664525 + 1013904223) >>> 0; return crng / 4294967296; };
    for (let i = 0; i < 22; i++) pts.push({ x: crand(), y: crand() });
    for (let y = 0; y < caSize; y++) {
      const ny = y / caSize;
      for (let x = 0; x < caSize; x++) {
        const nx = x / caSize;
        let d1 = 99, d2 = 99;
        for (let i = 0; i < pts.length; i++) {
          let dx = Math.abs(nx - pts[i].x);
          let dy = Math.abs(ny - pts[i].y);
          if (dx > 0.5) dx = 1.0 - dx;
          if (dy > 0.5) dy = 1.0 - dy;
          const d = Math.hypot(dx, dy);
          if (d < d1) { d2 = d1; d1 = d; }
          else if (d < d2) { d2 = d; }
        }
        const edge = Math.max(0, 1.0 - (d2 - d1) * 14.0);
        const glow = Math.pow(edge, 2.2);
        const idx = (y * caSize + x) * 4;
        caData[idx] = 186; caData[idx + 1] = 245; caData[idx + 2] = 255;
        caData[idx + 3] = Math.round(glow * 135);
      }
    }
    caCtx.putImageData(caImg, 0, 0);
    this.caustics = new THREE.CanvasTexture(cac);
    this.caustics.wrapS = this.caustics.wrapT = THREE.RepeatWrapping;
    this.caustics.repeat.set(16, 16);

    // Procedural rough tree bark texture
    const bkc = document.createElement('canvas'); bkc.width = 128; bkc.height = 128;
    const bkCtx = bkc.getContext('2d');
    bkCtx.fillStyle = '#4f3822'; bkCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 180; i++) {
      bkCtx.fillStyle = i % 2 === 0 ? 'rgba(28,18,10,0.45)' : 'rgba(110,82,54,0.38)';
      bkCtx.fillRect(Math.random() * 124, Math.random() * 128, 2 + Math.random() * 3, 14 + Math.random() * 38);
    }
    this.bark = new THREE.CanvasTexture(bkc);
    this.bark.wrapS = this.bark.wrapT = THREE.RepeatWrapping;

    // Procedural river cobble / pebble texture for gravel bars
    const pbc = document.createElement('canvas'); pbc.width = 128; pbc.height = 128;
    const pbCtx = pbc.getContext('2d');
    pbCtx.fillStyle = '#8b8375'; pbCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 220; i++) {
      const v = 105 + Math.floor(Math.random() * 88);
      pbCtx.fillStyle = `rgb(${v},${v - 5},${v - 14})`;
      pbCtx.beginPath();
      pbCtx.ellipse(Math.random() * 128, Math.random() * 128, 2.5 + Math.random() * 5, 2 + Math.random() * 3.5, Math.random() * Math.PI, 0, Math.PI * 2);
      pbCtx.fill();
    }
    this.pebble = new THREE.CanvasTexture(pbc);
    this.pebble.wrapS = this.pebble.wrapT = THREE.RepeatWrapping;
    this.pebble.repeat.set(3, 3);

    // Procedural speckled trout/scale CanvasTexture for 3D fish
    const fsc = document.createElement('canvas'); fsc.width = 128; fsc.height = 64;
    const fsCtx = fsc.getContext('2d');
    fsCtx.fillStyle = '#d8e9f2'; fsCtx.fillRect(0, 0, 128, 64);
    const lg = fsCtx.createLinearGradient(0, 16, 0, 48);
    lg.addColorStop(0, 'rgba(20,55,70,0.22)');
    lg.addColorStop(0.5, 'rgba(255,255,255,0.28)');
    lg.addColorStop(1, 'rgba(255,255,255,0.0)');
    fsCtx.fillStyle = lg; fsCtx.fillRect(0, 14, 128, 36);
    for (let i = 0; i < 95; i++) {
      fsCtx.fillStyle = i % 5 === 0 ? 'rgba(15,23,42,0.52)' : 'rgba(255,255,255,0.34)';
      fsCtx.beginPath(); fsCtx.arc(Math.random() * 128, Math.random() * 44, 0.9 + Math.random() * 1.4, 0, Math.PI * 2); fsCtx.fill();
    }
    this.fishScale = new THREE.CanvasTexture(fsc);
  },
  makePlanetMap(ocean, land, hi, cloud) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = ocean; ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 42; i++) {
      const x = Math.random() * 512, y = 26 + Math.random() * 204, r = 14 + Math.random() * 44;
      ctx.fillStyle = i % 3 === 0 ? hi : land;
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r * 0.75, Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 0.8; ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, 512, 16); ctx.fillRect(0, 240, 512, 16);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, Math.random() * 256, 30 + Math.random() * 55, 6 + Math.random() * 12, (Math.random() - 0.5) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }
};
