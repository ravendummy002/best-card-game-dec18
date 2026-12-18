// Tidebound card pool: four affinities, creatures and spells, all original.
// cost / attack / health are the readable numbers printed on every card.
export const AFFINITIES = {
  tide:  { label: '● TIDE',  name: 'Tide',  resonance: 'draw a card' },
  ember: { label: '▲ EMBER', name: 'Ember', resonance: 'deal 2 to the Warden' },
  gale:  { label: '◆ GALE',  name: 'Gale',  resonance: 'your creatures gain +1 attack' },
  stone: { label: '■ STONE', name: 'Stone', resonance: 'heal 3 life' },
};

export const CARD_POOL = [
  // Tide — flow, draw, leech
  { id: 'kelp-sprite', name: 'Kelp Sprite', aff: 'tide', kind: 'creature', cost: 1, atk: 2, hp: 1, icon: '🧚', kw: [], text: 'A giggle in the shallows.' },
  { id: 'lantern-eel', name: 'Lantern Eel', aff: 'tide', kind: 'creature', cost: 2, atk: 2, hp: 3, icon: '🐍', kw: ['leech'], text: 'Leech: its bite mends you.' },
  { id: 'harbour-warden', name: 'Harbour Warden', aff: 'tide', kind: 'creature', cost: 3, atk: 2, hp: 5, icon: '🦀', kw: ['guard'], text: 'Guard: foes must fight it first.' },
  { id: 'pearl-diver', name: 'Pearl Diver', aff: 'tide', kind: 'creature', cost: 3, atk: 3, hp: 3, icon: '🤿', kw: [], text: 'On play: draw a card.', onPlay: 'draw' },
  { id: 'abyss-choir', name: 'Abyss Choir', aff: 'tide', kind: 'creature', cost: 5, atk: 4, hp: 6, icon: '🐙', kw: ['leech'], text: 'Leech. It sings the deep awake.' },
  { id: 'second-tide', name: 'Second Tide', aff: 'tide', kind: 'spell', cost: 2, icon: '🌊', kw: [], text: 'Draw 2 cards.', spell: 'draw2' },
  { id: 'mending-rain', name: 'Mending Rain', aff: 'tide', kind: 'spell', cost: 2, icon: '🌧️', kw: [], text: 'Heal 5 life.', spell: 'heal5' },
  // Ember — burst and rush
  { id: 'cinder-imp', name: 'Cinder Imp', aff: 'ember', kind: 'creature', cost: 1, atk: 3, hp: 1, icon: '👺', kw: ['rush'], text: 'Rush: attacks at once.' },
  { id: 'forge-hound', name: 'Forge Hound', aff: 'ember', kind: 'creature', cost: 2, atk: 3, hp: 2, icon: '🐺', kw: [], text: 'It fetches sparks, not sticks.' },
  { id: 'ash-duellist', name: 'Ash Duellist', aff: 'ember', kind: 'creature', cost: 3, atk: 4, hp: 3, icon: '⚔️', kw: ['rush'], text: 'Rush. First blood, every time.' },
  { id: 'magma-tortoise', name: 'Magma Tortoise', aff: 'ember', kind: 'creature', cost: 4, atk: 3, hp: 6, icon: '🐢', kw: ['guard'], text: 'Guard. Slow, warm, immovable.' },
  { id: 'phoenix-keeper', name: 'Phoenix Keeper', aff: 'ember', kind: 'creature', cost: 6, atk: 6, hp: 6, icon: '🦅', kw: ['rush'], text: 'Rush. Dawn on wings.' },
  { id: 'spark-lance', name: 'Spark Lance', aff: 'ember', kind: 'spell', cost: 2, icon: '🔥', kw: [], text: 'Deal 3 damage to the Warden.', spell: 'burn3' },
  { id: 'lantern-flare', name: 'Lantern Flare', aff: 'ember', kind: 'spell', cost: 4, icon: '💥', kw: [], text: 'Deal 2 to every enemy creature.', spell: 'flare' },
  // Gale — speed and buffs
  { id: 'gull-scout', name: 'Gull Scout', aff: 'gale', kind: 'creature', cost: 1, atk: 1, hp: 2, icon: '🕊️', kw: [], text: 'On play: draw a card.', onPlay: 'draw' },
  { id: 'kite-rider', name: 'Kite Rider', aff: 'gale', kind: 'creature', cost: 2, atk: 3, hp: 2, icon: '🪁', kw: ['rush'], text: 'Rush. The wind signs her sails.' },
  { id: 'storm-herald', name: 'Storm Herald', aff: 'gale', kind: 'creature', cost: 4, atk: 4, hp: 4, icon: '🦉', kw: [], text: 'On play: your creatures +1 attack.', onPlay: 'rally' },
  { id: 'cloud-whale', name: 'Cloud Whale', aff: 'gale', kind: 'creature', cost: 6, atk: 5, hp: 8, icon: '🐋', kw: ['ward'], text: 'Ward: blocks the first hit.' },
  { id: 'tailwind', name: 'Tailwind', aff: 'gale', kind: 'spell', cost: 1, icon: '💨', kw: [], text: 'Your creatures gain +1 attack.', spell: 'rally' },
  { id: 'sky-lantern', name: 'Sky Lantern', aff: 'gale', kind: 'creature', cost: 3, atk: 3, hp: 4, icon: '🏮', kw: ['ward'], text: 'Ward. It refuses to go out.' },
  // Stone — walls and weight
  { id: 'pebble-golem', name: 'Pebble Golem', aff: 'stone', kind: 'creature', cost: 1, atk: 1, hp: 3, icon: '🗿', kw: ['guard'], text: 'Guard. Small. Stubborn.' },
  { id: 'cliff-badger', name: 'Cliff Badger', aff: 'stone', kind: 'creature', cost: 2, atk: 2, hp: 4, icon: '🦡', kw: [], text: 'It digs where the sea cannot.' },
  { id: 'bell-tower', name: 'Bell Tower', aff: 'stone', kind: 'creature', cost: 4, atk: 2, hp: 8, icon: '🔔', kw: ['guard', 'ward'], text: 'Guard + Ward. It tolls for the tide.' },
  { id: 'granite-drake', name: 'Granite Drake', aff: 'stone', kind: 'creature', cost: 5, atk: 5, hp: 6, icon: '🐲', kw: [], text: 'Mountains remember flying.' },
  { id: 'lighthouse', name: 'The Lighthouse', aff: 'stone', kind: 'creature', cost: 7, atk: 7, hp: 9, icon: '🗼', kw: ['guard', 'ward'], text: 'Guard + Ward. The last light stands.' },
  { id: 'quarry-blast', name: 'Quarry Blast', aff: 'stone', kind: 'spell', cost: 3, icon: '🧨', kw: [], text: 'Deal 4 to the strongest enemy.', spell: 'blast' },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

// A 30-card deck: two copies of the early game, one of each finisher,
// shuffled with the supplied random source so staged scenes stay stable.
export function buildDeck(rng) {
  const recipe = [
    'kelp-sprite', 'kelp-sprite', 'cinder-imp', 'cinder-imp', 'gull-scout', 'pebble-golem',
    'lantern-eel', 'forge-hound', 'kite-rider', 'cliff-badger', 'second-tide', 'spark-lance',
    'harbour-warden', 'pearl-diver', 'ash-duellist', 'sky-lantern', 'tailwind', 'mending-rain',
    'magma-tortoise', 'storm-herald', 'bell-tower', 'quarry-blast', 'lantern-flare',
    'abyss-choir', 'granite-drake', 'phoenix-keeper', 'cloud-whale', 'lighthouse',
    'lantern-eel', 'ash-duellist',
  ];
  const deck = recipe.map((id) => ({ ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function keywordLabel(kw) {
  return { rush: 'Rush', guard: 'Guard', leech: 'Leech', ward: 'Ward' }[kw] || kw;
}
