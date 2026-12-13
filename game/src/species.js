// The eight things that can take the lure at Dusk Pier, common to legendary.
// depth: where it cruises (0 shallow .. 1 deep); deeper casts meet rarer fish.
export const SPECIES = [
  { id:'sardine',  name:'Silver Sardine', rarity:'Common',    weight:[0.2,0.8],  coins:6,   depth:0.15, size:34, body:'#c7d7e8', belly:'#f2f7fc', fin:'#7fa6c9', stripe:'#5b84ad', strength:0.5, chance:30 },
  { id:'mackerel', name:'Striped Mackerel',rarity:'Common',   weight:[0.5,1.6],  coins:11,  depth:0.3,  size:46, body:'#4f9db8', belly:'#dff3f2', fin:'#2c6e8c', stripe:'#174a63', strength:0.8, chance:24 },
  { id:'snapper',  name:'Ember Snapper',  rarity:'Uncommon',  weight:[0.8,2.6],  coins:20,  depth:0.45, size:54, body:'#e86a4e', belly:'#ffd9b0', fin:'#b23c26', stripe:'#8f2a18', strength:1.1, chance:17 },
  { id:'grouper',  name:'Moss Grouper',   rarity:'Uncommon',  weight:[1.5,4.5],  coins:34,  depth:0.65, size:66, body:'#6d8f57', belly:'#d8e4b8', fin:'#46603a', stripe:'#33482a', strength:1.5, chance:12 },
  { id:'tuna',     name:'Bluefin Tuna',   rarity:'Rare',      weight:[3,9],      coins:62,  depth:0.55, size:78, body:'#2e5fa3', belly:'#e8f1fb', fin:'#1b3d6e', stripe:'#f0c94e', strength:2.0, chance:8 },
  { id:'eel',      name:'Lantern Eel',    rarity:'Rare',      weight:[1,3.2],    coins:78,  depth:0.85, size:86, body:'#3d2f6e', belly:'#8f7fd6', fin:'#241a4a', stripe:'#ffd94e', strength:1.7, chance:5, eel:true },
  { id:'koi',      name:'Golden Koi',     rarity:'Legendary', weight:[2,5],      coins:180, depth:0.4,  size:70, body:'#f5b921', belly:'#fff0b8', fin:'#e07b1f', stripe:'#fff7d6', strength:2.3, chance:2.5, glow:true },
  { id:'boot',     name:'Old Boot',       rarity:'Junk',      weight:[0.4,0.4],  coins:1,   depth:0.9,  size:40, body:'#7a5230', belly:'#5a3a20', fin:'#4a2e18', stripe:'#c9a86a', strength:0.3, chance:1.5, boot:true },
];

// Pick a species for a bite: cast depth and bait quality shift the odds.
export function pickSpecies(rand, depth01, baitLevel) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const depthFit = 1 - Math.abs(s.depth - depth01) * 0.75;
    const rareBoost = (s.coins >= 60 ? 1 + baitLevel * 0.9 : 1);
    const w = Math.max(0.05, s.chance * depthFit * rareBoost);
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollCatch(rand, species) {
  const [lo, hi] = species.weight;
  const kg = lo + rand() * (hi - lo);
  const coins = Math.max(1, Math.round(species.coins * (0.6 + kg / hi)));
  return { species, kg, coins };
}
