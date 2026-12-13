// Upgradeable fishing tackle (Rods, Lines, Lures), mechanical modifiers, and Harbor Outfitter economy.

export const RODS = [
  {
    id: 'willow_rod',
    category: 'rod',
    name: 'Willow Fly Rod',
    price: 0,
    castRange: 0.72,
    flex: 1.25,
    reelPower: 0.88,
    tensionDamp: 0.92,
    desc: 'Supple light cane built for gentle cove shallows.',
    stats: { cast: 2, strength: 2, control: 3 },
    color: '#9c7848',
  },
  {
    id: 'split_cane_rod',
    category: 'rod',
    name: 'Split-Cane Surf Rod',
    price: 160,
    castRange: 0.95,
    flex: 0.96,
    reelPower: 1.16,
    tensionDamp: 1.12,
    desc: 'Seasoned bamboo spine with crisp arc and balanced drag.',
    stats: { cast: 4, strength: 4, control: 4 },
    color: '#c78c40',
  },
  {
    id: 'carbon_rod',
    category: 'rod',
    name: 'Carbon Deep-Sea Rod',
    price: 380,
    castRange: 1.18,
    flex: 0.72,
    reelPower: 1.45,
    tensionDamp: 1.35,
    desc: 'High-modulus graphite blank engineered for trench giants.',
    stats: { cast: 5, strength: 5, control: 5 },
    color: '#3a5875',
  },
];

export const LINES = [
  {
    id: 'mono_line',
    category: 'line',
    name: 'Monofilament 8lb',
    price: 0,
    breakStrength: 1.0,
    visibilityStealth: 1.05,
    desc: 'Clear nylon strand ideal for wary trout and shallow perch.',
    stats: { strength: 2, stealth: 4 },
    lineWidth: 1.7,
  },
  {
    id: 'braid_line',
    category: 'line',
    name: 'Braided Silk 22lb',
    price: 110,
    breakStrength: 1.38,
    visibilityStealth: 1.0,
    desc: 'Tightly woven teal silk holding hard against reef and kelp surges.',
    stats: { strength: 4, stealth: 3 },
    lineWidth: 2.2,
  },
  {
    id: 'titanium_line',
    category: 'line',
    name: 'Titanium Leader 45lb',
    price: 290,
    breakStrength: 1.85,
    visibilityStealth: 0.94,
    desc: 'Kink-proof alloy core taming marlin bills and trench jaws.',
    stats: { strength: 5, stealth: 2 },
    lineWidth: 2.6,
  },
];

export const LURES = [
  {
    id: 'hopper',
    category: 'lure',
    name: 'Topwater Hopper',
    price: 0,
    sinkRateMps: 0.35,
    maxTargetDepthM: 5.5,
    attractRadius: 118,
    desc: 'Buoyant cork-wing fly skimming shallow trout and koi lanes.',
    stats: { depth: 1, attract: 3 },
    color: '#e88b3a',
  },
  {
    id: 'minnow',
    category: 'lure',
    name: 'Silver Minnow Plug',
    price: 95,
    sinkRateMps: 1.15,
    maxTargetDepthM: 16.0,
    attractRadius: 148,
    desc: 'Darting flash-lip plug irresistible to barracuda and marlin.',
    stats: { depth: 3, attract: 4 },
    color: '#d4e9f7',
  },
  {
    id: 'jig',
    category: 'lure',
    name: 'Heavy Brass Jig',
    price: 175,
    sinkRateMps: 3.35,
    maxTargetDepthM: 28.0,
    attractRadius: 158,
    desc: 'Weighted hammered spoon dropping swiftly down kelp walls.',
    stats: { depth: 4, attract: 4 },
    color: '#e6b849',
  },
  {
    id: 'glow_squid',
    category: 'lure',
    name: 'Glow Squid Spoon',
    price: 260,
    sinkRateMps: 4.15,
    maxTargetDepthM: 32.0,
    attractRadius: 205,
    desc: 'Phosphor-painted deep lure glowing brightly in abyssal trenches.',
    stats: { depth: 5, attract: 5 },
    color: '#63f5ff',
  },
];

export const ALL_GEAR = [...RODS, ...LINES, ...LURES];

export function createInitialInventory() {
  return {
    owned: new Set(['willow_rod', 'mono_line', 'hopper']),
    equipped: {
      rod: 'willow_rod',
      line: 'mono_line',
      lure: 'hopper',
    },
  };
}

export function getGearById(id) {
  return ALL_GEAR.find((g) => g.id === id) ?? null;
}

export function getEquippedGear(inventory) {
  const rod = RODS.find((r) => r.id === inventory.equipped.rod) ?? RODS[0];
  const line = LINES.find((l) => l.id === inventory.equipped.line) ?? LINES[0];
  const lure = LURES.find((u) => u.id === inventory.equipped.lure) ?? LURES[0];
  return { rod, line, lure };
}

export function computeTackleStats(inventory) {
  const { rod, line, lure } = getEquippedGear(inventory);
  return {
    rod,
    line,
    lure,
    maxCastDistancePx: Math.round(670 * rod.castRange),
    minCastDistancePx: 145,
    reelSpeedPx: 165 * rod.reelPower,
    breakMargin: line.breakStrength * rod.tensionDamp,
    sinkRateMps: lure.sinkRateMps,
    maxTargetDepthM: lure.maxTargetDepthM,
    attractRadius: lure.attractRadius * line.visibilityStealth,
  };
}

export function buyOrEquipGear(inventory, gearId, purseGold) {
  const item = getGearById(gearId);
  if (!item) return { ok: false, gold: purseGold, action: 'missing' };

  if (inventory.owned.has(item.id)) {
    inventory.equipped[item.category] = item.id;
    return { ok: true, gold: purseGold, action: 'equipped', item };
  }

  if (purseGold < item.price) {
    return { ok: false, gold: purseGold, action: 'insufficient', item };
  }

  inventory.owned.add(item.id);
  inventory.equipped[item.category] = item.id;
  return {
    ok: true,
    gold: purseGold - item.price,
    action: 'bought',
    item,
  };
}
