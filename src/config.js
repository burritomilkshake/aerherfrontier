export const CONFIG = {
  SHIPS: [
    { id: 'vanguard', name: 'Vanguard IV', role: 'Balanced', color: 0x38bdf8, accent: 0xf8fafc, speed: 1.0, fireRate: 0.16, hull: 120, shield: 100, agile: 1.0, shape: 'twin' },
    { id: 'wasp', name: 'Wasp Dart', role: 'Interceptor', color: 0xf59e0b, accent: 0x1e293b, speed: 1.28, fireRate: 0.10, hull: 85, shield: 80, agile: 1.38, shape: 'delta' },
    { id: 'titan', name: 'Titan Hauler', role: 'Heavy Tank', color: 0x94a3b8, accent: 0xef4444, speed: 0.82, fireRate: 0.22, hull: 190, shield: 150, agile: 0.78, shape: 'heavy' },
    { id: 'solstice', name: 'Solstice IX', role: 'Recon Stealth', color: 0x34d399, accent: 0x0f172a, speed: 1.15, fireRate: 0.14, hull: 105, shield: 125, agile: 1.22, shape: 'sleek' }
  ],

  PLANETS: [
    {
      id: 'aurelia', name: 'Aurelia Prime', sub: 'Alpine Peaks & Braided Canyon Rivers',
      gravity: 1.0, waterLevel: 2.0, skyTop: 0x1e4e8c, skyHorizon: 0xaed6f1, fogColor: 0x8ec5e8, fogDensity: 0.0022,
      sunColor: 0xfff7e6, sunInt: 1.35, ambColor: 0x6b8fb3,
      waterColor: 0x0e6b85, waterDeep: 0x063345,
      terrainLow: [0.76, 0.70, 0.56], terrainMid: [0.18, 0.42, 0.21], terrainHigh: [0.39, 0.41, 0.44], terrainPeak: [0.91, 0.94, 0.97],
      floraType: 'pine', floraColor: 0x1e4d2b, floraAccent: 0x2d6a3e,
      archType: 'dam_tower', archColor: 0xcbd5e1,
      riverTemp: 54, riverLength: 10800,
      fish: [
        { name: 'Largemouth Bass', model: 'bass', rarity: 'Rare', minLb: 3.2, maxLb: 14.8, depth: [4, 22], zone: 'any', value: 65, color: '#566b3a', icon: '🐟' },
        { name: 'Musky', model: 'musky', rarity: 'Epic', minLb: 16.0, maxLb: 52.0, depth: [6, 28], zone: 'any', value: 185, color: '#9ea682', icon: '🦈' },
        { name: 'Flathead Catfish', model: 'flathead', rarity: 'Legendary', minLb: 22.0, maxLb: 84.0, depth: [10, 38], zone: 'any', value: 310, color: '#8a6c3e', icon: '🐡' },
        { name: 'Striped Bass', model: 'striper', rarity: 'Legendary', minLb: 46.0, maxLb: 56.0, depth: [10, 36], zone: 'lake_or_spillway', value: 340, color: '#cbd5e1', icon: '🐟' },
        { name: 'Rainbow Trout', rarity: 'Common', minLb: 2.1, maxLb: 7.4, depth: [4, 18], zone: 'any', value: 25, color: '#38bdf8', icon: '🐟' },
        { name: 'Silver Walleye', rarity: 'Uncommon', minLb: 4.0, maxLb: 12.2, depth: [8, 28], zone: 'any', value: 45, color: '#94a3b8', icon: '🐠' },
        { name: 'Giant White Sturgeon', model: 'sturgeon', rarity: 'Legendary', minLb: 280.0, maxLb: 1450.0, depth: [12, 46], zone: 'hoover', value: 1200, color: '#64748b', icon: '🦈' },
        { name: 'Giant Stingray', model: 'stingray', rarity: 'Legendary', minLb: 140.0, maxLb: 680.0, depth: [10, 42], zone: 'hoover', value: 950, color: '#6b5c49', icon: '🪸' }
      ],
      planetOrbColor: 0x2b7cb3, ringColor: null
    }
  ],

  VEHICLES: [
    { id: 'rover', key: '1', name: 'Rover', icon: '🚙', hint: 'WASD Drive • Shift Turbo • Headlights at night' },
    { id: 'bike', key: '2', name: 'Dirtbike', icon: '🏍️', hint: 'WASD Fast Lean • High jump air off dunes & hills' },
    { id: 'plane', key: '3', name: 'Airplane', icon: '✈️', hint: 'W Thrust • A/D Bank • Q/E Climb/Dive' },
    { id: 'boat', key: '4', name: 'Bass Boat', icon: '🛥️', hint: 'LiveScope Active! • F Cast • J Jig • Space Reel' },
    { id: 'jetboat', key: '5', name: 'Jet Boat', icon: '🚤', hint: 'Shallow River Specialist! Dodge rocks → Spillway' },
    { id: 'sub', key: '6', name: 'Submarine', icon: '🤿', hint: 'WASD Cruise • Q/E Dive/Surface • Explore fish below' },
    { id: 'heli', key: '7', name: 'Helicopter', icon: '🚁', hint: 'W/S Forward/Back • A/D Yaw • ▲/▼ or Q/E Vertical Hover (14,000ft)' },
    { id: 'b52', key: '8', name: 'B-52 Bomber', icon: '💣', hint: 'W/S Thrust • A/D Bank • ▲/▼ Climb/Dive • B or Red Button to Drop Bombs!' },
    { id: 'starship', key: '9', name: 'Starship', icon: '🚀', hint: 'W/S Thrust • A/D Turn • ▲/▼ Climb/Dive • U = 30× Hyper-Boost!' },
    { id: 'b2', key: '0', name: 'B-2 Stealth', icon: '🦇', hint: 'W/S Thrust • A/D Bank • ▲/▼ Climb/Dive • F = Rockets • G = NUKE!' }
  ],

  LURES: [
    { id: 'crank',   name: 'Crankbait',    targetDepth: 8,  targets: ['bass', 'trout', 'cod', 'generic'], desc: 'Bass/Trout' },
    { id: 'bucktail',name: 'Bucktail',     targetDepth: 18, targets: ['musky', 'walleye', 'gar'],       desc: 'Musky' },
    { id: 'herring', name: 'Live Herring', targetDepth: 22, targets: ['striper', 'leviathan'],          desc: 'Striper' },
    { id: 'cutshad', name: 'Cut Shad',     targetDepth: 28, targets: ['flathead', 'catfish', 'sturgeon', 'stingray'], desc: 'Flathead/Sturgeon/Ray' }
  ]
};
