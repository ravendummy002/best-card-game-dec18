// Tidebound rules engine: turns, mana, lanes, combat, resonance, the Warden AI.
import { buildDeck, cardById } from './cards.js';

export const LANES = ['West Pier', 'Lantern Channel', 'East Reef'];
export const START_LIFE = 20;
export const MAX_MANA = 8;

let uidCounter = 1;
export function makeCreature(card, owner) {
  return {
    uid: uidCounter++, cardId: card.id, name: card.name, aff: card.aff,
    icon: card.icon, cost: card.cost, atk: card.atk, hp: card.hp, maxHp: card.hp,
    kw: [...card.kw], owner, ready: card.kw.includes('rush'),
    warded: card.kw.includes('ward'), justPlayed: true,
  };
}

export function newGame(rng) {
  const rand = rng || Math.random;
  const state = {
    turn: 1, phase: 'player', winner: null,
    player: { life: START_LIFE, mana: 1, maxMana: 1, hand: [], deck: buildDeck(rand), discard: 0 },
    foe: { life: START_LIFE, mana: 1, maxMana: 1, hand: [], deck: buildDeck(rand), discard: 0 },
    lanes: [0, 1, 2].map(() => ({ player: null, foe: null })),
    playedAff: [], resonanceDone: false, log: [], stats: { played: 0, slain: 0, damage: 0 },
  };
  drawCards(state, 'player', 4);
  drawCards(state, 'foe', 4);
  pushLog(state, 'The duel begins. <b>Your move.</b>');
  return state;
}

export function pushLog(state, html) {
  state.log.unshift(html);
  state.log = state.log.slice(0, 6);
}

export function drawCards(state, who, count) {
  const side = state[who];
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0) {
      side.life -= 1;
      pushLog(state, who === 'player' ? 'Your deck is empty — <b>fatigue 1</b>.' : 'The Warden fatigues for <b>1</b>.');
      continue;
    }
    if (side.hand.length >= 7) { side.discard++; continue; }
    side.hand.push(side.deck.pop());
    drawn++;
  }
  checkWinner(state);
  return drawn;
}

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.foe.life <= 0 && state.player.life > 0) state.winner = 'player';
  else if (state.player.life <= 0) state.winner = 'foe';
  if (state.winner) state.phase = 'over';
  return state.winner;
}

function damageCreature(state, creature, amount, events) {
  if (!creature || amount <= 0) return;
  if (creature.warded) {
    creature.warded = false;
    events.push({ type: 'ward', uid: creature.uid, text: 'WARD' });
    pushLog(state, `<b>${creature.name}</b> ward blocks the hit.`);
    return;
  }
  creature.hp -= amount;
  events.push({ type: 'damage', uid: creature.uid, text: `-${amount}` });
}

function sweepDead(state, events) {
  for (const lane of state.lanes) {
    for (const side of ['player', 'foe']) {
      const c = lane[side];
      if (c && c.hp <= 0) {
        events.push({ type: 'die', uid: c.uid, text: '✦' });
        pushLog(state, `<b>${c.name}</b> ${side === 'player' ? 'is lost to the tide' : 'sinks beneath the waves'}.`);
        if (side === 'foe') state.stats.slain++;
        lane[side] = null;
      }
    }
  }
}

export function legalLanes(state, card) {
  if (card.kind === 'spell') return [0, 1, 2];
  return state.lanes.map((l, i) => (l.player ? -1 : i)).filter((i) => i >= 0);
}

export function canAfford(state, who, card) {
  return state[who].mana >= card.cost;
}

// Playing a card: creatures enter a lane, spells resolve at once,
// and a second card of one affinity in a turn triggers Resonance.
export function playCard(state, who, handIndex, laneIndex) {
  const events = [];
  const side = state[who];
  const foeKey = who === 'player' ? 'foe' : 'player';
  const card = side.hand[handIndex];
  if (!card || !canAfford(state, who, card) || state.winner) return events;
  if (card.kind === 'creature' && state.lanes[laneIndex][who]) return events;
  side.hand.splice(handIndex, 1);
  side.mana -= card.cost;
  side.discard++;
  if (who === 'player') state.stats.played++;

  if (card.kind === 'creature') {
    const creature = makeCreature(card, who);
    state.lanes[laneIndex][who] = creature;
    events.push({ type: 'play', uid: creature.uid, lane: laneIndex, who });
    pushLog(state, `${who === 'player' ? 'You play' : 'Warden plays'} <b>${card.name}</b> (${card.atk}/${card.hp}) in ${LANES[laneIndex]}.`);
    if (card.onPlay === 'draw') { drawCards(state, who, 1); events.push({ type: 'info', text: '+1 card' }); }
    if (card.onPlay === 'rally') rally(state, who, events);
  } else {
    events.push({ type: 'spell', who, text: card.name });
    resolveSpell(state, who, foeKey, card, events);
  }

  if (who === 'player' && !state.resonanceDone) {
    if (state.playedAff.includes(card.aff)) {
      state.resonanceDone = true;
      applyResonance(state, card.aff, events);
    } else {
      state.playedAff.push(card.aff);
    }
  }
  sweepDead(state, events);
  checkWinner(state);
  return events;
}

function rally(state, who, events) {
  let buffed = 0;
  for (const lane of state.lanes) {
    const c = lane[who];
    if (c) { c.atk += 1; buffed++; events.push({ type: 'info', uid: c.uid, text: '+1 ⚔' }); }
  }
  if (buffed) pushLog(state, `<b>Rally:</b> ${buffed} creature${buffed > 1 ? 's' : ''} gain +1 attack.`);
}

function applyResonance(state, aff, events) {
  events.push({ type: 'resonance', aff, text: 'RESONANCE' });
  if (aff === 'tide') { drawCards(state, 'player', 1); pushLog(state, '<b>Tide Resonance:</b> draw a card.'); }
  if (aff === 'ember') { state.foe.life -= 2; state.stats.damage += 2; events.push({ type: 'hero-damage', who: 'foe', text: '-2' }); pushLog(state, '<b>Ember Resonance:</b> 2 damage to the Warden.'); }
  if (aff === 'gale') { rally(state, 'player', events); pushLog(state, '<b>Gale Resonance:</b> your creatures surge.'); }
  if (aff === 'stone') { state.player.life = Math.min(START_LIFE, state.player.life + 3); events.push({ type: 'hero-heal', who: 'player', text: '+3' }); pushLog(state, '<b>Stone Resonance:</b> heal 3 life.'); }
}

function resolveSpell(state, who, foeKey, card, events) {
  const me = state[who];
  const foe = state[foeKey];
  pushLog(state, `${who === 'player' ? 'You cast' : 'Warden casts'} <b>${card.name}</b>.`);
  if (card.spell === 'draw2') drawCards(state, who, 2);
  if (card.spell === 'heal5') { me.life = Math.min(START_LIFE, me.life + 5); events.push({ type: 'hero-heal', who, text: '+5' }); }
  if (card.spell === 'burn3') { foe.life -= 3; if (who === 'player') state.stats.damage += 3; events.push({ type: 'hero-damage', who: foeKey, text: '-3' }); }
  if (card.spell === 'rally') rally(state, who, events);
  if (card.spell === 'flare') {
    for (const lane of state.lanes) damageCreature(state, lane[foeKey], 2, events);
  }
  if (card.spell === 'blast') {
    let best = null;
    for (const lane of state.lanes) {
      const c = lane[foeKey];
      if (c && (!best || c.atk > best.atk)) best = c;
    }
    if (best) damageCreature(state, best, 4, events);
    else { foe.life -= 2; events.push({ type: 'hero-damage', who: foeKey, text: '-2' }); }
  }
}

// Combat: a ready creature fights the creature opposite it; Guard in any
// lane must be answered first; an open lane strikes the hero directly.
export function guardBlocks(state, defenderKey, laneIndex) {
  const guards = state.lanes.map((l, i) => (l[defenderKey] && l[defenderKey].kw.includes('guard') ? i : -1)).filter((i) => i >= 0);
  return guards.length > 0 && !guards.includes(laneIndex);
}

export function attackLane(state, who, laneIndex) {
  const events = [];
  const foeKey = who === 'player' ? 'foe' : 'player';
  const attacker = state.lanes[laneIndex][who];
  if (!attacker || !attacker.ready || state.winner) return events;
  if (guardBlocks(state, foeKey, laneIndex)) {
    events.push({ type: 'blocked', lane: laneIndex, text: 'GUARD!' });
    return events;
  }
  attacker.ready = false;
  const defender = state.lanes[laneIndex][foeKey];
  events.push({ type: 'attack', uid: attacker.uid, lane: laneIndex, who });
  if (defender) {
    damageCreature(state, defender, attacker.atk, events);
    damageCreature(state, attacker, defender.atk, events);
    pushLog(state, `<b>${attacker.name}</b> (${attacker.atk}) clashes with <b>${defender.name}</b> (${defender.atk}).`);
  } else {
    state[foeKey].life -= attacker.atk;
    if (who === 'player') state.stats.damage += attacker.atk;
    events.push({ type: 'hero-damage', who: foeKey, text: `-${attacker.atk}` });
    pushLog(state, `<b>${attacker.name}</b> strikes ${foeKey === 'foe' ? 'the Warden' : 'you'} for <b>${attacker.atk}</b>.`);
  }
  if (attacker.kw.includes('leech') && attacker.hp > 0) {
    state[who].life = Math.min(START_LIFE, state[who].life + attacker.atk);
    events.push({ type: 'hero-heal', who, text: `+${attacker.atk}` });
  }
  sweepDead(state, events);
  checkWinner(state);
  return events;
}

export function readyCreatures(state, who) {
  return state.lanes.map((l, i) => (l[who] && l[who].ready ? i : -1)).filter((i) => i >= 0);
}

export function startTurn(state, who) {
  const side = state[who];
  if (state.turn > 1) side.maxMana = Math.min(MAX_MANA, side.maxMana + 1);
  side.mana = side.maxMana;
  for (const lane of state.lanes) {
    const c = lane[who];
    if (c) { c.ready = true; c.justPlayed = false; }
  }
  drawCards(state, who, 1);
}

export function endPlayerTurn(state) {
  state.phase = 'foe';
  state.playedAff = [];
  state.resonanceDone = false;
  pushLog(state, 'The Warden stirs beneath the water…');
}

// The Tide Warden: plays its best affordable cards into threatened lanes,
// burns when ahead, then attacks with everything ready, Guard-aware.
export function wardenStep(state) {
  const events = [];
  if (state.winner) return events;
  const foe = state.foe;
  let guard = 0;
  while (guard++ < 6) {
    const affordable = foe.hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => canAfford(state, 'foe', card))
      .sort((a, b) => b.card.cost - a.card.cost);
    if (!affordable.length) break;
    const pick = affordable[0];
    if (pick.card.kind === 'spell') {
      if (pick.card.spell === 'heal5' && foe.life > 12) break;
      events.push(...playCard(state, 'foe', pick.index, 0));
    } else {
      const empty = state.lanes.map((l, i) => (l.foe ? -1 : i)).filter((i) => i >= 0);
      if (!empty.length) break;
      const threatened = empty.find((i) => state.lanes[i].player && state.lanes[i].player.atk >= 3);
      events.push(...playCard(state, 'foe', pick.index, threatened !== undefined ? threatened : empty[0]));
    }
    if (state.winner) return events;
  }
  for (const laneIndex of readyCreatures(state, 'foe')) {
    if (!guardBlocks(state, 'player', laneIndex)) {
      events.push(...attackLane(state, 'foe', laneIndex));
      if (state.winner) return events;
    }
  }
  // A ready creature still blocked by Guard elsewhere attacks the Guard lane.
  for (const laneIndex of readyCreatures(state, 'foe')) {
    const guardLane = state.lanes.findIndex((l) => l.player && l.player.kw.includes('guard'));
    if (guardLane >= 0 && guardLane !== laneIndex && !state.lanes[laneIndex].player) continue;
    events.push(...attackLane(state, 'foe', laneIndex));
    if (state.winner) return events;
  }
  state.turn++;
  state.phase = 'player';
  state.playedAff = [];
  state.resonanceDone = false;
  startTurn(state, 'player');
  pushLog(state, `<b>Turn ${state.turn}.</b> Your lanterns burn brighter (${state.player.maxMana} mana).`);
  return events;
}

export function stagedState(kind) {
  // Rich deterministic scenes for screenshots, built from the real rules.
  let seed = 42;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const state = newGame(rng);
  const put = (who, lane, id, ready) => {
    const c = makeCreature({ ...cardById(id) }, who);
    c.ready = !!ready; c.justPlayed = false;
    state.lanes[lane][who] = c;
    return c;
  };
  state.turn = 6;
  state.player.life = kind === 'loss' ? 0 : 14;
  state.foe.life = kind === 'win' ? 0 : 11;
  state.player.maxMana = 6; state.player.mana = 3;
  state.foe.maxMana = 6; state.foe.mana = 2;
  put('foe', 0, 'harbour-warden', false);
  put('foe', 1, 'ash-duellist', true);
  put('foe', 2, 'cloud-whale', false);
  put('player', 0, 'magma-tortoise', true);
  put('player', 1, 'sky-lantern', true);
  put('player', 2, 'abyss-choir', true);
  state.player.hand = ['phoenix-keeper', 'spark-lance', 'pearl-diver', 'tailwind', 'bell-tower']
    .map((id) => ({ ...cardById(id) }));
  state.foe.hand = ['cinder-imp', 'second-tide', 'granite-drake', 'gull-scout']
    .map((id) => ({ ...cardById(id) }));
  state.log = [
    '<b>Sky Lantern</b> strikes the Warden for <b>3</b>.',
    '<b>Ember Resonance:</b> 2 damage to the Warden.',
    'You play <b>Abyss Choir</b> (4/6) in East Reef.',
    'Warden plays <b>Cloud Whale</b> (5/8) in East Reef.',
    '<b>Turn 6.</b> Your lanterns burn brighter (6 mana).',
  ];
  state.player.deck = state.player.deck.slice(0, 16);
  state.foe.deck = state.foe.deck.slice(0, 15);
  state.player.discard = 6;
  state.foe.discard = 7;
  state.stats = { played: 11, slain: 4, damage: 19 };
  if (kind === 'win' || kind === 'loss') {
    state.winner = kind === 'win' ? 'player' : 'foe';
    state.phase = 'over';
  }
  return state;
}
