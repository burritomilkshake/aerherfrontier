import { CONFIG } from './config.js';

/* =========================================================================
 * 5. GLOBAL STATE & PERSISTENCE (Safe localStorage + Export/Import)
 * ========================================================================= */
export const STATE = {
  mode: 'HANGAR', // HANGAR | SPACE | DROP | PLANET
  shipIdx: 0,
  planetIdx: 0,
  vehicleIdx: 0,
  credits: 500,
  caught: [], // { species, planet, lb, len, value, rarity, time }
  bestBySpecies: {},
  timeOfDay: 0.32, // 0..1 (0.32 ~ crisp bright noon)
  timeLabelIdx: 1, // 0 Dawn, 1 Noon, 2 Golden, 3 Night
  weather: 0, // 0 Clear, 1 Mist/Precip
  ultraBoost: false,
  pins: [], // [{ x, z, label }] — last pin is active waypoint
  selectedLureIdx: 1,
  saveKey: 'aetherfrontier_save_v1',

  load() {
    try {
      const raw = localStorage.getItem(this.saveKey);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (typeof d.credits === 'number') this.credits = d.credits;
      if (typeof d.shipIdx === 'number') this.shipIdx = Math.min(CONFIG.SHIPS.length - 1, Math.max(0, d.shipIdx));
      if (typeof d.planetIdx === 'number') this.planetIdx = Math.min(CONFIG.PLANETS.length - 1, Math.max(0, d.planetIdx));
      if (Array.isArray(d.caught)) this.caught = d.caught.slice(0, 120);
      if (d.bestBySpecies && typeof d.bestBySpecies === 'object') this.bestBySpecies = d.bestBySpecies;
    } catch (e) {}
  },
  save() {
    try {
      localStorage.setItem(this.saveKey, JSON.stringify({
        credits: this.credits, shipIdx: this.shipIdx, planetIdx: this.planetIdx,
        caught: this.caught.slice(0, 120), bestBySpecies: this.bestBySpecies
      }));
    } catch (e) {}
  },
  reset() {
    this.credits = 500; this.caught = []; this.bestBySpecies = {};
    try { localStorage.removeItem(this.saveKey); } catch (e) {}
  }
};
