// 12 original coastal and deep-water species with realistic biology, fight profiles, and habitat weights.

export const SPECIES = [
  {
    id: 'brook_trout',
    name: 'Brook Speckled Trout',
    latin: 'Salvelinus fontinalis',
    rarity: 'Common',
    minWeightLb: 1.4,
    maxWeightLb: 5.2,
    minLengthIn: 11.0,
    maxLengthIn: 20.5,
    baseValue: 48,
    stamina: 52,
    surgeStrength: 0.34,
    surgeTempo: 1.05,
    spots: ['shallows', 'pier'],
    times: ['dawn', 'golden', 'midday'],
    preferredLures: ['hopper', 'minnow'],
    depthRange: [1.0, 5.5],
    bodyShape: 'trout',
    palette: {
      back: '#2f5348',
      mid: '#688a76',
      belly: '#e7d7b8',
      fin: '#c66542',
      finEdge: '#f8efe0',
      accent: '#d84a38',
      eye: '#e5b84b',
    },
    description: 'Olive-backed stream trout speckled with crimson halos along clear gravel shallows.',
  },
  {
    id: 'sun_perch',
    name: 'Gilded Sun-Perch',
    latin: 'Perca aurata',
    rarity: 'Common',
    minWeightLb: 0.9,
    maxWeightLb: 3.4,
    minLengthIn: 8.5,
    maxLengthIn: 14.8,
    baseValue: 38,
    stamina: 40,
    surgeStrength: 0.28,
    surgeTempo: 1.15,
    spots: ['shallows', 'pier'],
    times: ['midday', 'dawn', 'golden'],
    preferredLures: ['hopper', 'minnow'],
    depthRange: [1.0, 6.0],
    bodyShape: 'perch',
    palette: {
      back: '#5d6c2d',
      mid: '#c8a93f',
      belly: '#f5e2a8',
      fin: '#db7432',
      finEdge: '#ffd285',
      accent: '#2c361d',
      eye: '#f0ca4a',
    },
    description: 'Bright brass flanks barred with olive tiger stripes around reed beds.',
  },
  {
    id: 'harbor_mackerel',
    name: 'Silver Harbor Mackerel',
    latin: 'Scomber portus',
    rarity: 'Common',
    minWeightLb: 1.8,
    maxWeightLb: 6.4,
    minLengthIn: 13.0,
    maxLengthIn: 22.0,
    baseValue: 62,
    stamina: 58,
    surgeStrength: 0.42,
    surgeTempo: 1.35,
    spots: ['pier', 'kelp'],
    times: ['midday', 'dawn', 'golden'],
    preferredLures: ['minnow', 'jig'],
    depthRange: [2.5, 10.5],
    bodyShape: 'mackerel',
    palette: {
      back: '#22536e',
      mid: '#68a2b8',
      belly: '#e7f1f5',
      fin: '#4c758a',
      finEdge: '#b7dce8',
      accent: '#152f45',
      eye: '#ddebf2',
    },
    description: 'Torpedo-shaped swimmer with iridescent teal chevron bands and forked speed tail.',
  },
  {
    id: 'reef_snapper',
    name: 'Crimson Reef Snapper',
    latin: 'Lutjanus rubra',
    rarity: 'Uncommon',
    minWeightLb: 3.5,
    maxWeightLb: 11.8,
    minLengthIn: 15.0,
    maxLengthIn: 26.5,
    baseValue: 105,
    stamina: 74,
    surgeStrength: 0.52,
    surgeTempo: 0.95,
    spots: ['pier', 'kelp'],
    times: ['golden', 'dawn', 'night'],
    preferredLures: ['jig', 'minnow'],
    depthRange: [5.0, 14.5],
    bodyShape: 'snapper',
    palette: {
      back: '#9c2d2e',
      mid: '#d45a4a',
      belly: '#f5b8a4',
      fin: '#e06743',
      finEdge: '#ffe0ba',
      accent: '#70181f',
      eye: '#ffbf38',
    },
    description: 'Deep-bodied scarlet reef hunter prized by harbor chefs for its sweet meat.',
  },
  {
    id: 'ember_koi',
    name: 'Ember Koi Carp',
    latin: 'Cyprinus ignis',
    rarity: 'Uncommon',
    minWeightLb: 4.2,
    maxWeightLb: 13.5,
    minLengthIn: 16.5,
    maxLengthIn: 28.0,
    baseValue: 120,
    stamina: 80,
    surgeStrength: 0.48,
    surgeTempo: 0.85,
    spots: ['shallows'],
    times: ['dawn', 'golden'],
    preferredLures: ['hopper', 'jig'],
    depthRange: [2.0, 7.5],
    bodyShape: 'koi',
    palette: {
      back: '#d44522',
      mid: '#f4ece1',
      belly: '#fcf8f2',
      fin: '#f08643',
      finEdge: '#fff6eb',
      accent: '#1c2026',
      eye: '#f2be49',
    },
    description: 'Ornamental tide-pool carp streaked in vermilion, pearl white, and charcoal ink.',
  },
  {
    id: 'kelp_barracuda',
    name: 'Jade Kelp Barracuda',
    latin: 'Sphyraena viridis',
    rarity: 'Uncommon',
    minWeightLb: 5.5,
    maxWeightLb: 17.2,
    minLengthIn: 22.0,
    maxLengthIn: 38.0,
    baseValue: 145,
    stamina: 92,
    surgeStrength: 0.64,
    surgeTempo: 1.4,
    spots: ['kelp', 'pier'],
    times: ['midday', 'golden'],
    preferredLures: ['minnow', 'jig'],
    depthRange: [4.5, 16.5],
    bodyShape: 'barracuda',
    palette: {
      back: '#28594c',
      mid: '#73a693',
      belly: '#dcebe4',
      fin: '#386e60',
      finEdge: '#9fd4c0',
      accent: '#173830',
      eye: '#f2db5a',
    },
    description: 'Razor-jawed ambush predator hovering motionless inside sunlit kelp corridors.',
  },
  {
    id: 'tiger_muskie',
    name: 'Spotted Tiger Muskie',
    latin: 'Esox tigrinus',
    rarity: 'Rare',
    minWeightLb: 7.5,
    maxWeightLb: 24.0,
    minLengthIn: 25.0,
    maxLengthIn: 43.0,
    baseValue: 185,
    stamina: 110,
    surgeStrength: 0.68,
    surgeTempo: 1.15,
    spots: ['shallows', 'kelp'],
    times: ['dawn', 'golden'],
    preferredLures: ['minnow', 'hopper'],
    depthRange: [3.0, 14.0],
    bodyShape: 'muskie',
    palette: {
      back: '#3b4f2f',
      mid: '#8aa164',
      belly: '#ebe4c7',
      fin: '#a84b36',
      finEdge: '#f2c89b',
      accent: '#232e1a',
      eye: '#f5be42',
    },
    description: 'Long-snouted apex hunter marbled with dark bronze tiger bars.',
  },
  {
    id: 'sword_marlin',
    name: 'Cobalt Sword-Marlin',
    latin: 'Makaira caerulea',
    rarity: 'Rare',
    minWeightLb: 16.0,
    maxWeightLb: 48.0,
    minLengthIn: 34.0,
    maxLengthIn: 62.0,
    baseValue: 245,
    stamina: 132,
    surgeStrength: 0.80,
    surgeTempo: 1.25,
    spots: ['kelp', 'trench'],
    times: ['golden', 'midday'],
    preferredLures: ['minnow', 'jig'],
    depthRange: [5.5, 20.0],
    bodyShape: 'marlin',
    palette: {
      back: '#133a7a',
      mid: '#2d76ba',
      belly: '#dcebf7',
      fin: '#1a4c96',
      finEdge: '#72c5ff',
      accent: '#5ce1ff',
      eye: '#ffd45e',
    },
    description: 'Electric-cobalt billfish famous for blistering sunlit runs off the kelp shelf.',
  },
  {
    id: 'glass_eel',
    name: 'Ghost Glass Eel',
    latin: 'Anguilla vitrea',
    rarity: 'Uncommon',
    minWeightLb: 2.1,
    maxWeightLb: 7.4,
    minLengthIn: 18.0,
    maxLengthIn: 34.0,
    baseValue: 135,
    stamina: 76,
    surgeStrength: 0.54,
    surgeTempo: 1.45,
    spots: ['pier', 'trench'],
    times: ['night', 'dawn'],
    preferredLures: ['glow_squid', 'jig'],
    depthRange: [7.0, 24.0],
    bodyShape: 'eel',
    palette: {
      back: '#5d8ca8',
      mid: '#a6d2e8',
      belly: '#e6f7ff',
      fin: '#88c5e3',
      finEdge: '#ffffff',
      accent: '#52e3ff',
      eye: '#b2f7ff',
    },
    description: 'Translucent ribbon swimmer whose opalescent spine shimmers beneath lantern light.',
  },
  {
    id: 'moon_sturgeon',
    name: 'Moonscale Sturgeon',
    latin: 'Acipenser lunae',
    rarity: 'Rare',
    minWeightLb: 14.0,
    maxWeightLb: 42.0,
    minLengthIn: 30.0,
    maxLengthIn: 56.0,
    baseValue: 235,
    stamina: 140,
    surgeStrength: 0.76,
    surgeTempo: 0.82,
    spots: ['trench', 'kelp'],
    times: ['night', 'dawn'],
    preferredLures: ['jig', 'glow_squid'],
    depthRange: [12.0, 29.0],
    bodyShape: 'sturgeon',
    palette: {
      back: '#314059',
      mid: '#647b9c',
      belly: '#cad6e8',
      fin: '#465a78',
      finEdge: '#b8d3f2',
      accent: '#d6ecff',
      eye: '#dceeff',
    },
    description: 'Armored bottom-cruiser plated with pearl-silver scutes along deep basalt beds.',
  },
  {
    id: 'lantern_angler',
    name: 'Amethyst Lantern Angler',
    latin: 'Lophius lucens',
    rarity: 'Rare',
    minWeightLb: 8.5,
    maxWeightLb: 21.0,
    minLengthIn: 20.0,
    maxLengthIn: 36.0,
    baseValue: 290,
    stamina: 126,
    surgeStrength: 0.82,
    surgeTempo: 0.98,
    spots: ['trench'],
    times: ['night'],
    preferredLures: ['glow_squid', 'jig'],
    depthRange: [17.0, 31.5],
    bodyShape: 'angler',
    palette: {
      back: '#361d4f',
      mid: '#6a3c8c',
      belly: '#9e74bf',
      fin: '#522970',
      finEdge: '#cb99ff',
      accent: '#5dfcff',
      eye: '#72ffff',
    },
    description: 'Deep-trench ambush hunter bearing a glowing cyan-gold esca lantern above its jaws.',
  },
  {
    id: 'golden_coelacanth',
    name: 'Sovereign Golden Coelacanth',
    latin: 'Latimeria aurea',
    rarity: 'Legendary',
    minWeightLb: 22.0,
    maxWeightLb: 58.0,
    minLengthIn: 36.0,
    maxLengthIn: 66.0,
    baseValue: 460,
    stamina: 168,
    surgeStrength: 0.90,
    surgeTempo: 0.92,
    spots: ['trench', 'kelp'],
    times: ['night', 'golden'],
    preferredLures: ['glow_squid', 'jig'],
    depthRange: [19.0, 32.0],
    bodyShape: 'coelacanth',
    palette: {
      back: '#5c4114',
      mid: '#c48f2b',
      belly: '#f7d67e',
      fin: '#8c631c',
      finEdge: '#ffe79e',
      accent: '#fff3c4',
      eye: '#ffeb85',
    },
    description: 'Mythic lobed-fin fossil glowing like hammered harbor gold in the deepest cove trenches.',
  },
];

export function getSpeciesById(id) {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}

export function computeSpeciesWeight(species, spotId, timeId, lureId, depthM) {
  let weight = 0.05;
  if (species.spots.includes(spotId)) {
    weight += species.spots[0] === spotId ? 4.5 : 2.2;
  } else {
    return 0;
  }

  if (species.times.includes(timeId)) {
    weight *= species.times[0] === timeId ? 2.4 : 1.45;
  } else {
    weight *= 0.28;
  }

  if (lureId && species.preferredLures.includes(lureId)) {
    weight *= species.preferredLures[0] === lureId ? 2.1 : 1.4;
  } else if (lureId) {
    weight *= 0.65;
  }

  const [minD, maxD] = species.depthRange;
  if (depthM >= minD && depthM <= maxD) {
    weight *= 1.65;
  } else {
    const dist = depthM < minD ? minD - depthM : depthM - maxD;
    weight *= Math.max(0.15, 1 - dist * 0.14);
  }

  return weight;
}

export function pickWeightedSpecies(spotId, timeId, lureId, depthM, rng) {
  const candidates = [];
  let total = 0;
  for (const sp of SPECIES) {
    const w = computeSpeciesWeight(sp, spotId, timeId, lureId, depthM);
    if (w > 0) {
      candidates.push({ sp, w });
      total += w;
    }
  }
  if (candidates.length === 0 || total <= 0) {
    return SPECIES[0];
  }
  let roll = rng() * total;
  for (const entry of candidates) {
    roll -= entry.w;
    if (roll <= 0) return entry.sp;
  }
  return candidates[candidates.length - 1].sp;
}
