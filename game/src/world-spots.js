// Coastal fishing spots (depth contours, terrain props, lighting) and four times of day.

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;
export const WATERLINE_Y = 266;
export const MAX_SCENE_DEPTH_M = 32;

export const TIMES_OF_DAY = [
  {
    id: 'dawn',
    name: 'Dawn',
    clock: '06:15',
    badge: 'Dawn · 06:15',
    skyStops: ['#2b3154', '#725679', '#d2897c', '#f4c794'],
    sunPos: { x: 960, y: 196, radius: 34, isMoon: false },
    sunColor: '#ffe0a8',
    sunGlow: 'rgba(255, 198, 130, 0.42)',
    cloudTint: '#e6b8ad',
    cloudShade: '#695c7c',
    hillFar: '#4c526e',
    hillMid: '#374259',
    hillNear: '#23313d',
    waterSurface: '#4d7e8a',
    waterMid: '#244e5e',
    waterDeep: '#102430',
    beamColor: 'rgba(255, 212, 158, 0.14)',
    lanternStrength: 0.78,
    starAlpha: 0.18,
    ambientType: 'gulls',
    biteGlobalBonus: 1.08,
  },
  {
    id: 'midday',
    name: 'Midday',
    clock: '11:30',
    badge: 'Midday · 11:30',
    skyStops: ['#276ba8', '#5298cc', '#8dc4de', '#d8ecf2'],
    sunPos: { x: 760, y: 88, radius: 28, isMoon: false },
    sunColor: '#fff7d6',
    sunGlow: 'rgba(255, 246, 200, 0.36)',
    cloudTint: '#ffffff',
    cloudShade: '#b4d0e2',
    hillFar: '#597d94',
    hillMid: '#3c6375',
    hillNear: '#274a53',
    waterSurface: '#2e889b',
    waterMid: '#185c75',
    waterDeep: '#0a2d42',
    beamColor: 'rgba(218, 248, 255, 0.17)',
    lanternStrength: 0.12,
    starAlpha: 0,
    ambientType: 'gulls',
    biteGlobalBonus: 0.96,
  },
  {
    id: 'golden',
    name: 'Golden Hour',
    clock: '17:40',
    badge: 'Golden Hour · 17:40',
    skyStops: ['#29294d', '#7c3f58', '#d97648', '#f7be6d'],
    sunPos: { x: 920, y: 204, radius: 40, isMoon: false },
    sunColor: '#ffe294',
    sunGlow: 'rgba(255, 166, 76, 0.52)',
    cloudTint: '#ffcb8c',
    cloudShade: '#7a455a',
    hillFar: '#573d57',
    hillMid: '#3b2e47',
    hillNear: '#242333',
    waterSurface: '#3b6d6e',
    waterMid: '#1b474f',
    waterDeep: '#0c212b',
    beamColor: 'rgba(255, 198, 108, 0.18)',
    lanternStrength: 0.85,
    starAlpha: 0.12,
    ambientType: 'gulls',
    biteGlobalBonus: 1.15,
  },
  {
    id: 'night',
    name: 'Moonlit Night',
    clock: '22:10',
    badge: 'Moonlit Night · 22:10',
    skyStops: ['#080d1d', '#111d38', '#1f3257', '#354f78'],
    sunPos: { x: 890, y: 108, radius: 30, isMoon: true },
    sunColor: '#eff5ff',
    sunGlow: 'rgba(182, 212, 255, 0.36)',
    cloudTint: '#48608a',
    cloudShade: '#1d2b47',
    hillFar: '#16223b',
    hillMid: '#101a2e',
    hillNear: '#09111f',
    waterSurface: '#183652',
    waterMid: '#0d2238',
    waterDeep: '#050e1c',
    beamColor: 'rgba(170, 214, 255, 0.12)',
    lanternStrength: 1.0,
    starAlpha: 0.92,
    ambientType: 'fireflies',
    biteGlobalBonus: 1.05,
  },
];

export const SPOTS = [
  {
    id: 'shallows',
    index: 1,
    name: 'Misty Pine Shallows',
    shortName: 'Pine Shallows',
    maxDepthM: 8.5,
    subtitle: 'Sheltered gravel flats & reed beds',
    waterTint: 'rgba(72, 168, 152, 0.12)',
    kelpCount: 7,
    kelpHeight: 74,
    hasPierPilings: false,
    hasRuins: false,
    clarity: 0.95,
    seabedColor: '#364a46',
    seabedHighlight: '#4c665a',
    rockCount: 6,
    contour(x) {
      const t = x / WORLD_WIDTH;
      return 6.0 + Math.sin(t * 5.2) * 0.9 + Math.max(0, t - 0.35) * 2.4;
    },
  },
  {
    id: 'pier',
    index: 2,
    name: 'Lantern Pier Reef',
    shortName: 'Lantern Pier',
    maxDepthM: 14.5,
    subtitle: 'Weathered timber pilings & barnacled ledges',
    waterTint: 'rgba(42, 146, 158, 0.14)',
    kelpCount: 10,
    kelpHeight: 112,
    hasPierPilings: true,
    hasRuins: false,
    clarity: 0.86,
    seabedColor: '#2d3f47',
    seabedHighlight: '#415a63',
    rockCount: 9,
    contour(x) {
      const t = x / WORLD_WIDTH;
      return 7.8 + Math.sin(t * 7.5 + 0.6) * 1.1 + t * 5.4;
    },
  },
  {
    id: 'kelp',
    index: 3,
    name: 'Golden Kelp Drop',
    shortName: 'Kelp Drop',
    maxDepthM: 22.0,
    subtitle: 'Sunlit kelp canyon & pelagic current',
    waterTint: 'rgba(44, 138, 118, 0.16)',
    kelpCount: 18,
    kelpHeight: 205,
    hasPierPilings: false,
    hasRuins: false,
    clarity: 0.82,
    seabedColor: '#243a38',
    seabedHighlight: '#35544e',
    rockCount: 11,
    contour(x) {
      const t = x / WORLD_WIDTH;
      const shelf = t < 0.36 ? 9.5 + t * 8 : 12.4 + (t - 0.36) * 14.2;
      return Math.min(22.0, shelf + Math.sin(t * 9.1) * 1.2);
    },
  },
  {
    id: 'trench',
    index: 4,
    name: 'Abyssal Moon Trench',
    shortName: 'Moon Trench',
    maxDepthM: 32.0,
    subtitle: 'Bioluminescent basalt drop-off & sunken shrine',
    waterTint: 'rgba(24, 52, 108, 0.22)',
    kelpCount: 9,
    kelpHeight: 155,
    hasPierPilings: false,
    hasRuins: true,
    clarity: 0.72,
    seabedColor: '#192238',
    seabedHighlight: '#2b395c',
    rockCount: 13,
    contour(x) {
      const t = x / WORLD_WIDTH;
      const drop = t < 0.25 ? 11.5 + t * 14 : 15.0 + Math.pow((t - 0.25) / 0.75, 0.85) * 16.5;
      return Math.min(32.0, drop + Math.cos(t * 6.8) * 1.0);
    },
  },
];

export function getSpotById(spotId) {
  return SPOTS.find((s) => s.id === spotId) ?? SPOTS[0];
}

export function getTimeById(timeId) {
  return TIMES_OF_DAY.find((t) => t.id === timeId) ?? TIMES_OF_DAY[0];
}

export function depthMetersToY(depthM, maxDepthM = MAX_SCENE_DEPTH_M) {
  const effectiveMax = Math.max(10, maxDepthM);
  const clamped = Math.max(0, Math.min(effectiveMax, depthM));
  const playableHeight = WORLD_HEIGHT - WATERLINE_Y - 22;
  return WATERLINE_Y + 8 + (clamped / effectiveMax) * playableHeight;
}

export function yToDepthMeters(y, maxDepthM = MAX_SCENE_DEPTH_M) {
  const effectiveMax = Math.max(10, maxDepthM);
  const playableHeight = WORLD_HEIGHT - WATERLINE_Y - 22;
  const norm = Math.max(0, Math.min(1, (y - (WATERLINE_Y + 8)) / playableHeight));
  return norm * effectiveMax;
}
