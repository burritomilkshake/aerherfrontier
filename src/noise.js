/* =========================================================================
 * 4A. DETERMINISTIC NOISE, RIVER SPLINE & EROSION HEIGHTFIELD
 *     Self-contained core of Section 4 (no Section 7 dependencies).
 *     River spans z = 0 (Lower Lake Mouth) to z = -10,800m (Great Spillway!)
 *     At ~16 m/s jet boat speed, traveling the whole river takes ~11.2 min.
 * ========================================================================= */
export function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
// Fast 2D Perlin-style gradient noise with quintic smoothstep (zero blocky artifacts!)
export function _gradDot(ix, iz, dx, dz) {
  const h = hash2(ix, iz) * 6.28318530718;
  return Math.cos(h) * dx + Math.sin(h) * dz;
}
export function valueNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
  const v = zf * zf * zf * (zf * (zf * 6 - 15) + 10);
  const a = _gradDot(xi, zi, xf, zf);
  const b = _gradDot(xi + 1, zi, xf - 1, zf);
  const c = _gradDot(xi, zi + 1, xf, zf - 1);
  const d = _gradDot(xi + 1, zi + 1, xf - 1, zf - 1);
  const n = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  return n * 0.5 + 0.5; // normalized ~0..1
}
// Rotated-octave FBM (eliminates axis-aligned ridge banding)
export function fbm(x, z, oct = 3) {
  let val = 0, amp = 0.5, norm = 0;
  let px = x, pz = z;
  for (let i = 0; i < oct; i++) {
    val += amp * valueNoise(px, pz);
    norm += amp;
    const nx = (0.80 * px - 0.60 * pz) * 2.04 + 13.7;
    const nz = (0.60 * px + 0.80 * pz) * 2.04 + 7.3;
    px = nx; pz = nz;
    amp *= 0.5;
  }
  return norm > 0 ? val / norm : 0.5;
}
// Ridged Multifractal Noise: sharp natural alpine spines & eroded sweeping valleys
export function ridgedMF(x, z, oct = 3) {
  let sum = 0, amp = 0.55, weight = 1.0, norm = 0;
  let px = x, pz = z;
  for (let i = 0; i < oct; i++) {
    let n = 1.0 - Math.abs(valueNoise(px, pz) * 2.0 - 1.0);
    n = n * n * weight;
    weight = Math.max(0.15, Math.min(1.0, n * 1.65));
    sum += n * amp;
    norm += amp;
    const nx = (0.80 * px + 0.60 * pz) * 2.08 + 19.1;
    const nz = (-0.60 * px + 0.80 * pz) * 2.08 + 11.4;
    px = nx; pz = nz;
    amp *= 0.48;
  }
  return norm > 0 ? sum / norm : 0;
}
// Smooth domain warping helper: twists coordinates for natural sweeping ridges & valleys
export function domainWarp(x, z, strength = 1.35) {
  const qx = fbm(x, z, 2) - 0.5;
  const qz = fbm(x + 5.2, z + 1.3, 2) - 0.5;
  return [x + qx * strength, z + qz * strength];
}

/* -------------------------------------------------------------------------
 * 3D Catmull-Rom River Spline (10.8 km Lower Lake → Great Spillway Dam)
 * Pre-samples 1,081 stations (every 10m) for O(1) heightmap queries.
 * Channel naturally:
 *   - WIDENS at sharp bends (high curvature κ)
 *   - NARROWS in straight chutes (low curvature κ)
 *   - SCOURS deeper along outer cutbanks & shallower on inner gravel bars
 * ------------------------------------------------------------------------- */
export const RIVER = (() => {
  const LENGTH = 10800;
  const SAMPLES = 1080; // 10m resolution along full river

  // Sculpted 3D Catmull-Rom control points (x, y, z)
  const ctrlPts = [];
  const numCtrl = 28;
  for (let i = 0; i <= numCtrl; i++) {
    const t = i / numCtrl;
    const z = -t * LENGTH;
    // Dramatic sweeping canyon S-bends interspersed with tight straight chutes
    const x = Math.sin(t * Math.PI * 6.5) * 280
            + Math.sin(t * Math.PI * 13.0 + 1.2) * 110
            + Math.cos(t * Math.PI * 3.0) * 145 * t;
    // Subtle 3D elevation profile (falls gently toward the Lower Lake)
    const y = (t * 0.45);
    ctrlPts.push(new THREE.Vector3(x, y, z));
  }

  const spline = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.55);

  // Pre-sample position, tangent, curvature, variable half-width, base depth & bend sign
  const table = new Array(SAMPLES + 1);
  const pts = spline.getPoints(SAMPLES);
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    const p = pts[i];
    const pPrev = pts[Math.max(0, i - 2)];
    const pNext = pts[Math.min(SAMPLES, i + 2)];
    const tanA = new THREE.Vector2(p.x - pPrev.x, p.z - pPrev.z).normalize();
    const tanB = new THREE.Vector2(pNext.x - p.x, pNext.z - p.z).normalize();
    // Signed turn curvature (cross product of consecutive unit tangents)
    const cross = tanA.x * tanB.y - tanA.y * tanB.x;
    const curvature = Math.min(1.0, Math.abs(cross) * 14.0);
    const bendDir = cross >= 0 ? 1 : -1;

    const z = -t * LENGTH;
    // Alternating river regime: shallow sandy flats (3–5 ft) ↔ wide deep rock-ledge pools (21–31 ft)
    const regimeWave = Math.sin(z * 0.0042) * 0.5 + 0.5;
    const isDeepPool = regimeWave > 0.58;
    let poolBlend = Math.max(0, Math.min(1, (regimeWave - 0.35) / 0.45));

    // Channel widens naturally at bends AND across deep ledge pools
    let hw = 20.0 + curvature * 20.0 + poolBlend * 14.0;
    // Shallow sandbar ~ -1.1m (~3.6 ft) → Deep rock-ledge hole ~ -7.2m to -9.4m (~24–31 ft!)
    const shallowDepth = -1.05 - Math.abs(Math.sin(z * 0.015)) * 0.65;
    const deepDepth = -6.9 - curvature * 2.2 - (isDeepPool ? 0.9 : 0.0);
    let baseDepth = shallowDepth * (1 - poolBlend) + deepDepth * poolBlend;

    // Blend into huge Lower Lake at mouth (z > -280)
    if (z > -280) {
      const lakeBlend = Math.max(0, Math.min(1, (z + 280) / 280));
      hw = hw * (1 - lakeBlend) + 245 * lakeBlend;
      baseDepth = baseDepth * (1 - lakeBlend) + (-15.5) * lakeBlend;
    }
    // Open into a COLOSSAL 5× Waterfall Caldera Lake (~2.2 km wide × 2.7 km long, ~38 ft deep!)
    const distToFalls = Math.abs(z - (-3850));
    if (distToFalls < 1350) {
      const tLake = Math.max(0, 1.0 - distToFalls / 1350);
      const fallsLakeBlend = tLake * tLake * (3 - 2 * tLake);
      hw = hw * (1 - fallsLakeBlend) + 1100 * fallsLakeBlend;
      baseDepth = baseDepth * (1 - fallsLakeBlend) + (-11.6) * fallsLakeBlend;
      poolBlend = Math.max(poolBlend, fallsLakeBlend);
    }

    // Blend into deep Trophy Plunge Pool below the Great Spillway (z < -LENGTH + 300)
    if (z < -LENGTH + 300) {
      const spBlend = Math.max(0, Math.min(1, (-LENGTH + 300 - z) / 300));
      hw = hw * (1 - spBlend) + 72 * spBlend;
      baseDepth = baseDepth * (1 - spBlend) + (-13.5) * spBlend;
    }

    table[i] = { x: p.x, y: p.y, z: p.z, hw, baseDepth, curvature, bendDir, poolBlend };
  }

  function sample(z) {
    const t = Math.max(0, Math.min(1, -z / LENGTH));
    const f = t * SAMPLES;
    const i0 = Math.floor(f);
    const i1 = Math.min(SAMPLES, i0 + 1);
    const a = f - i0;
    const s0 = table[i0], s1 = table[i1];
    return {
      x: s0.x + (s1.x - s0.x) * a,
      y: s0.y + (s1.y - s0.y) * a,
      hw: s0.hw + (s1.hw - s0.hw) * a,
      baseDepth: s0.baseDepth + (s1.baseDepth - s0.baseDepth) * a,
      curvature: s0.curvature + (s1.curvature - s0.curvature) * a,
      poolBlend: s0.poolBlend + (s1.poolBlend - s0.poolBlend) * a,
      bendDir: s0.bendDir
    };
  }

  return {
    LENGTH,
    sample,
    centerX(z) { return sample(z).x; },
    halfWidth(z) { return sample(z).hw; },
    bedDepth(x, z) {
      const s = sample(z);
      const relX = (x - s.x) / Math.max(1, s.hw); // -1..+1 across channel
      const absR = Math.min(1, Math.abs(relX));
      // Shallow sandy flats stay gently sloped (3–5 ft), deep pools carve dramatic stepped rock ledges (20–31 ft)!
      const bankProfile = s.poolBlend > 0.45
        ? (absR < 0.42 ? 1.0 : absR < 0.72 ? 0.62 : Math.max(0, (1.0 - absR) / 0.28 * 0.55)) // terraced rock ledge drop-off!
        : Math.max(0, 1.0 - absR * absR * 0.92); // gentle broad shallow sandbar
      const outerBias = 1.0 + (relX * s.bendDir) * s.curvature * 0.35;
      const depth = s.baseDepth * bankProfile * Math.max(0.6, outerBias);
      // Guarantee minimum ~3 ft (0.9m) navigable shallow sandy flat inside the main channel
      return absR < 0.85 ? Math.min(-0.9, depth) : depth;
    },
    currentSpeed(x, z) {
      if (this.isLake(z)) return 0.25;
      const s = sample(z);
      const relX = (x - s.x) / Math.max(1, s.hw);
      // Stronger current in narrow chutes & rapids; calm slackwater eddies on inner bends!
      const widthFactor = Math.max(0.45, Math.min(1.6, 26.0 / Math.max(14, s.hw)));
      const isInnerEddy = (relX * s.bendDir < -0.25) && s.curvature > 0.25;
      if (isInnerEddy) return 0.45; // Slackwater eddy — prime spot to hold & fish!
      return (this.isRapid(z) ? 4.4 : 2.1) * widthFactor;
    },
    isRapid(z) {
      if (z > -450 || z < -LENGTH + 220) return false;
      const s = sample(z);
      // Rapids naturally form in narrower, straighter high-velocity chutes!
      return s.curvature < 0.28 && (Math.sin(z * 0.0085) * 0.5 + 0.5) > 0.58;
    },
    isSpillway(z) { return z < -LENGTH + 340; },
    isLake(z) { return z > -240; },
    zoneName(x, z) {
      const s = sample(z);
      const dist = Math.abs(x - s.x);
      if (this.isSpillway(z) && dist < 82) return 'SPILLWAY';
      if (Math.abs(z - (-3850)) < 1250 && dist < s.hw) return 'FALLS LAKE';
      if (this.isLake(z) && dist < s.hw) return 'DEEP LAKE';
      if (this.isRapid(z) && dist < s.hw + 5) return 'RAPIDS';
      if (dist < s.hw) return 'RIVER';
      return 'LAND';
    },
    riverRocksAround(px, pz) {
      // Sparse deterministic boulders along the river corridor (wide, clean channel)
      const rocks = [];
      const step = 115;
      const minZ = Math.floor((pz - 190) / step) * step;
      const maxZ = Math.ceil((pz + 190) / step) * step;
      for (let z = minZ; z <= maxZ; z += step) {
        if (z > -380 || z < -LENGTH + 220) continue;
        const s = sample(z);
        const isRap = this.isRapid(z);
        const count = isRap ? 1 : (hash2(z * 0.07, 3.7) > 0.72 ? 1 : 0);
        for (let i = 0; i < count; i++) {
          const r1 = hash2(z * 0.13, i * 17.3);
          const r2 = hash2(z * 0.27, i * 5.7);
          const side = r1 < 0.5 ? -1 : 1;
          const offset = side * s.hw * (0.28 + Math.abs(r1 - 0.5) * 0.92);
          const x = s.x + offset;
          const rz = z + (r2 - 0.5) * 32;
          const rad = 1.5 + hash2(z, i * 9.1) * 2.1;
          rocks.push({ x, z: rz, r: rad });
        }
      }
      return rocks;
    }
  };
})();

/* -------------------------------------------------------------------------
 * Hydraulic & Thermal Erosion Simulation Pass (EROSION_MAP)
 * Tileable 128×128 heightfield simulation run ONCE on startup:
 *   1. Particle-based Hydraulic Erosion (12,000 simulated raindrop agents)
 *      flows downhill, carves branching gullies & drainage channels, and
 *      deposits alluvial fans on valley floors.
 *   2. Thermal Erosion / Talus Slumping (6 iterations) slumps steep cliff
 *      faces beyond the angle of repose into rocky talus debris aprons.
 * Adds seamlessly to getTerrainHeight() BEFORE river/road carving so every
 * landmark, bridge, lake, and river remains 100% accurate and intact!
 * ------------------------------------------------------------------------- */
export const EROSION_MAP = (() => {
  const N = 128;
  const TILE_M = 1600.0;
  const hOrig = new Float32Array(N * N);
  const h = new Float32Array(N * N);
  const delta = new Float32Array(N * N);
  const talus = new Float32Array(N * N);
  let built = false;

  const sampleTileBase = (gx, gz) => {
    const tx = ((gx % N) + N) % N;
    const tz = ((gz % N) + N) % N;
    const x = (tx / N) * TILE_M;
    const z = (tz / N) * TILE_M;
    const [wx, wz] = domainWarp(x * 0.0028, z * 0.0028, 1.55);
    const valley = fbm(wx, wz, 3);
    const ridge = ridgedMF(wx * 1.45, wz * 1.45, 3);
    const mMask = Math.max(0, Math.min(1, (valley - 0.32) / 0.42));
    const mSmooth = mMask * mMask * (3 - 2 * mMask);
    return (valley * 52 - 6) + ridge * (28 + mSmooth * 96);
  };

  const ensureBuilt = () => {
    if (built) return;
    built = true;
    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) {
        const i = z * N + x;
        const v = sampleTileBase(x, z);
        hOrig[i] = v;
        h[i] = v;
      }
    }

    // 1) Particle-based Hydraulic Erosion (branching gullies, rills & channels)
    let rng = 42197;
    const rand = () => { rng = (rng * 1664525 + 1013904223) >>> 0; return rng / 4294967296; };
    const droplets = 12000;
    const maxSteps = 28;
    const inertia = 0.28;
    const sedCapFactor = 3.2;
    const minSlope = 0.02;
    const erodeSpeed = 0.28;
    const depositSpeed = 0.24;
    const evaporate = 0.04;
    const gravity = 4.0;

    for (let d = 0; d < droplets; d++) {
      let px = rand() * (N - 1);
      let pz = rand() * (N - 1);
      let dirX = 0, dirZ = 0, speed = 1.0, water = 1.0, sediment = 0.0;

      for (let st = 0; st < maxSteps; st++) {
        const ix = Math.floor(px), iz = Math.floor(pz);
        const fx = px - ix, fz = pz - iz;
        const x0 = ((ix % N) + N) % N, x1 = (x0 + 1) % N;
        const z0 = ((iz % N) + N) % N, z1 = (z0 + 1) % N;

        const h00 = h[z0 * N + x0], h10 = h[z0 * N + x1];
        const h01 = h[z1 * N + x0], h11 = h[z1 * N + x1];
        const curH = h00 * (1 - fx) * (1 - fz) + h10 * fx * (1 - fz) + h01 * (1 - fx) * fz + h11 * fx * fz;
        const gradX = (h10 - h00) * (1 - fz) + (h11 - h01) * fz;
        const gradZ = (h01 - h00) * (1 - fx) + (h11 - h10) * fx;

        dirX = dirX * inertia - gradX * (1 - inertia);
        dirZ = dirZ * inertia - gradZ * (1 - inertia);
        const dLen = Math.hypot(dirX, dirZ) || 1.0;
        dirX /= dLen; dirZ /= dLen;

        const npx = px + dirX, npz = pz + dirZ;
        const nix = Math.floor(npx), niz = Math.floor(npz);
        const nfx = npx - nix, nfz = npz - niz;
        const nx0 = ((nix % N) + N) % N, nx1 = (nx0 + 1) % N;
        const nz0 = ((niz % N) + N) % N, nz1 = (nz0 + 1) % N;
        const newH = h[nz0 * N + nx0] * (1 - nfx) * (1 - nfz) + h[nz0 * N + nx1] * nfx * (1 - nfz)
                   + h[nz1 * N + nx0] * (1 - nfx) * nfz + h[nz1 * N + nx1] * nfx * nfz;

        const dh = newH - curH;
        const cap = Math.max(-dh, minSlope) * speed * water * sedCapFactor;

        if (sediment > cap || dh > 0) {
          const amt = dh > 0 ? Math.min(dh, sediment) : (sediment - cap) * depositSpeed;
          sediment -= amt;
          h[z0 * N + x0] += amt * (1 - fx) * (1 - fz);
          h[z0 * N + x1] += amt * fx * (1 - fz);
          h[z1 * N + x0] += amt * (1 - fx) * fz;
          h[z1 * N + x1] += amt * fx * fz;
        } else {
          const amt = Math.min((cap - sediment) * erodeSpeed, -dh);
          sediment += amt;
          h[z0 * N + x0] -= amt * (1 - fx) * (1 - fz);
          h[z0 * N + x1] -= amt * fx * (1 - fz);
          h[z1 * N + x0] -= amt * (1 - fx) * fz;
          h[z1 * N + x1] -= amt * fx * fz;
        }

        speed = Math.sqrt(Math.max(0.01, speed * speed + Math.max(-dh, 0) * gravity));
        water *= (1 - evaporate);
        px = npx; pz = npz;
        if (water < 0.04) break;
      }
    }

    // 2) Thermal Erosion Pass (slumps steep cliffs into rocky talus debris slopes)
    const talusLimit = 1.65;
    const tmp = new Float32Array(N * N);
    for (let it = 0; it < 6; it++) {
      tmp.set(h);
      for (let z = 0; z < N; z++) {
        const zU = (z - 1 + N) % N, zD = (z + 1) % N;
        for (let x = 0; x < N; x++) {
          const xL = (x - 1 + N) % N, xR = (x + 1) % N;
          const i = z * N + x;
          const hc = tmp[i];
          const nIdx = [z * N + xL, z * N + xR, zU * N + x, zD * N + x];
          let maxDiff = 0, totalExcess = 0;
          const diffs = [0, 0, 0, 0];
          for (let k = 0; k < 4; k++) {
            const df = hc - tmp[nIdx[k]];
            if (df > talusLimit) {
              diffs[k] = df;
              if (df > maxDiff) maxDiff = df;
              totalExcess += df;
            }
          }
          if (totalExcess > 0) {
            const slide = 0.42 * (maxDiff - talusLimit);
            h[i] -= slide;
            for (let k = 0; k < 4; k++) {
              if (diffs[k] > 0) {
                const add = slide * (diffs[k] / totalExcess);
                h[nIdx[k]] += add;
                talus[nIdx[k]] += add;
              }
            }
          }
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      delta[i] = Math.max(-18, Math.min(14, h[i] - hOrig[i]));
    }
  };

  const sampleBilinear = (arr, x, z) => {
    const gx = ((x / TILE_M) * N) % N;
    const gz = ((z / TILE_M) * N) % N;
    const wx = gx < 0 ? gx + N : gx;
    const wz = gz < 0 ? gz + N : gz;
    const x0 = Math.floor(wx) % N, x1 = (x0 + 1) % N;
    const z0 = Math.floor(wz) % N, z1 = (z0 + 1) % N;
    const fx = wx - Math.floor(wx), fz = wz - Math.floor(wz);
    return arr[z0 * N + x0] * (1 - fx) * (1 - fz)
         + arr[z0 * N + x1] * fx * (1 - fz)
         + arr[z1 * N + x0] * (1 - fx) * fz
         + arr[z1 * N + x1] * fx * fz;
  };

  return {
    sampleDelta(x, z) { ensureBuilt(); return sampleBilinear(delta, x, z); },
    sampleTalus(x, z) { ensureBuilt(); return sampleBilinear(talus, x, z); }
  };
})();
