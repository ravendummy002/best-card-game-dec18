// Tidebound rendering: heroes, hands, lanes, cards, mana, log and floaters.
import { AFFINITIES, keywordLabel } from './cards.js';
import { LANES } from './engine.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts) {
  const o = opts || {};
  const el = document.createElement('div');
  el.className = `card ${card.aff}${o.board ? ' board-card' : ''}`;
  if (o.ready) el.classList.add('ready');
  if (o.warded) el.classList.add('warded');
  if (o.selected) el.classList.add('selected');
  if (o.unaffordable) el.classList.add('unaffordable');
  if (o.deal) el.classList.add('deal-in');
  if (o.playIn) el.classList.add('play-in');
  if (card.uid) el.dataset.uid = card.uid;
  const kw = (card.kw || []).map(keywordLabel).join(' · ');
  const stats = card.kind === 'spell'
    ? `<div class="stats"><span class="stat atk" title="Spell">✦</span><span class="stat hp" title="Spell">✦</span></div>`
    : `<div class="stats"><span class="stat atk" title="Attack">${card.atk}</span><span class="stat hp${o.hurt ? ' hurt' : ''}" title="Health">${card.hp}</span></div>`;
  el.innerHTML = `
    <div class="cost" title="Mana cost">${card.cost}</div>
    <div class="aff-chip">${AFFINITIES[card.aff].label}</div>
    <div class="art">${card.icon}</div>
    <div class="name">${card.name}</div>
    <div class="rules">${card.text || ''}</div>
    ${kw ? `<div class="kw">${kw}</div>` : ''}
    ${o.key ? `<div class="key">${o.key}</div>` : ''}
    ${stats}`;
  el.title = `${card.name} — ${AFFINITIES[card.aff].name}, cost ${card.cost}` +
    (card.kind === 'spell' ? `, spell. ${card.text}` : `, ${card.atk} attack / ${card.hp} health. ${card.text || ''}`);
  return el;
}

function heroElement(el, opts) {
  const pct = Math.max(0, Math.min(100, (opts.life / 20) * 100));
  el.innerHTML = `
    <div class="portrait">${opts.icon}</div>
    <div><div class="who">${opts.name}</div>
    <div class="sub">Deck ${opts.deck} · Hand ${opts.hand} · Discard ${opts.discard}</div></div>
    <div class="life"><div class="num">♥ ${opts.life}</div><div class="lbl">LIFE</div>
    <div class="life-bar"><div class="life-fill" style="width:${pct}%"></div></div></div>`;
}

export function renderAll(state, ui) {
  heroElement($('opponent-hero'), {
    icon: '🌊', name: 'The Tide Warden', life: state.foe.life,
    deck: state.foe.deck.length, hand: state.foe.hand.length, discard: state.foe.discard,
  });
  heroElement($('player-hero'), {
    icon: '🏮', name: 'You, Lantern Keeper', life: state.player.life,
    deck: state.player.deck.length, hand: state.player.hand.length, discard: state.player.discard,
  });
  $('turn-label').textContent = state.winner
    ? (state.winner === 'player' ? 'Victory!' : 'Defeat')
    : state.phase === 'player' ? 'Your turn' : 'Warden turn';
  $('turn-sub').textContent = `Turn ${state.turn} · ${state.phase === 'player' ? 'play cards, attack with glowing creatures' : 'the tide is moving…'}`;

  const foeHand = $('opponent-hand');
  foeHand.innerHTML = '';
  state.foe.hand.forEach((card, i) => {
    const back = document.createElement('div');
    back.className = 'card-back';
    back.style.setProperty('--tilt', `${(i - (state.foe.hand.length - 1) / 2) * 4}deg`);
    back.textContent = '🌊';
    back.title = 'A card in the Tide Warden hand';
    foeHand.appendChild(back);
  });

  renderLanes(state, ui);
  renderPlayerHand(state, ui);
  renderMana(state);
  renderLog(state);
  $('end-btn').disabled = state.phase !== 'player' || !!state.winner;
  $('hint').textContent = ui.hint;
}

function renderLanes(state, ui) {
  const lanesEl = $('lanes');
  lanesEl.innerHTML = '';
  state.lanes.forEach((lane, i) => {
    const laneEl = document.createElement('div');
    laneEl.className = 'lane' + (ui.targetLanes.includes(i) ? ' targetable' : '');
    laneEl.dataset.lane = i;
    const name = document.createElement('div');
    name.className = 'lane-name';
    name.textContent = `${['Q', 'W', 'E'][i]} · ${LANES[i]}`;
    laneEl.appendChild(name);
    laneEl.appendChild(slotElement(lane.foe, 'Warden creature', ui));
    const versus = document.createElement('div');
    versus.className = 'versus';
    versus.textContent = lane.player && lane.foe ? '⚔' : '· ✦ ·';
    laneEl.appendChild(versus);
    laneEl.appendChild(slotElement(lane.player, ui.targetLanes.includes(i) ? 'Click to play here' : 'Your creature', ui));
    laneEl.addEventListener('click', () => ui.onLane(i));
    lanesEl.appendChild(laneEl);
  });
}

function slotElement(creature, emptyText, ui) {
  const slot = document.createElement('div');
  slot.className = 'slot';
  if (!creature) {
    slot.innerHTML = `<div class="slot-empty">${emptyText}</div>`;
    return slot;
  }
  const el = cardElement(
    { ...creature, kind: 'creature', text: '' },
    { board: true, ready: creature.ready && creature.owner === 'player' && ui.phase === 'player', warded: creature.warded, playIn: ui.freshUids.has(creature.uid) },
  );
  if (creature.owner === 'player') {
    el.style.cursor = creature.ready ? 'pointer' : 'default';
    el.addEventListener('click', (ev) => { ev.stopPropagation(); ui.onCreature(creature); });
  }
  slot.appendChild(el);
  return slot;
}

function renderPlayerHand(state, ui) {
  const handEl = $('player-hand');
  handEl.innerHTML = '';
  state.player.hand.forEach((card, i) => {
    const el = cardElement(card, {
      selected: ui.selected === i,
      unaffordable: card.cost > state.player.mana || state.phase !== 'player',
      key: String(i + 1),
      deal: ui.dealt,
    });
    el.addEventListener('click', () => ui.onHandCard(i));
    handEl.appendChild(el);
  });
  if (!state.player.hand.length) {
    handEl.innerHTML = '<div class="slot-empty" style="align-self:center">Your hand is empty — end the turn to draw</div>';
  }
}

function renderMana(state) {
  const orbs = $('mana-orbs');
  orbs.innerHTML = `<span id="mana-label">MANA ${state.player.mana}/${state.player.maxMana}</span>`;
  for (let i = 0; i < state.player.maxMana; i++) {
    const orb = document.createElement('span');
    orb.className = 'mana-orb' + (i < state.player.mana ? '' : ' spent');
    orb.textContent = '◆';
    orbs.appendChild(orb);
  }
}

function renderLog(state) {
  $('combat-log').innerHTML = '<div class="log-title">⚓ DUEL LOG</div>' +
    state.log.map((line) => `<div>${line}</div>`).join('');
}

export function showScreen(name) {
  for (const id of ['title-screen', 'game-screen', 'end-screen']) {
    $(id).classList.toggle('hidden', id !== `${name}-screen`);
  }
}

export function renderEnd(state) {
  const won = state.winner === 'player';
  const screen = $('end-screen');
  screen.classList.toggle('loss', !won);
  $('end-lantern').textContent = won ? '🏮' : '🌊';
  $('end-eyebrow').textContent = won ? 'VICTORY · THE COAST IS LIT' : 'DEFEAT · THE TIDE PREVAILS';
  $('end-title').textContent = won ? 'The lanterns rise' : 'The tide takes the light';
  $('end-text').textContent = won
    ? 'The Tide Warden sinks beneath a dawn of paper lanterns. Every pier glows again — because of your hand.'
    : 'One by one the lanterns gutter and go dark. Shuffle up, Keeper: the coast still needs its light.';
  $('end-stats').innerHTML = [
    [state.turn, 'Turns'],
    [`♥ ${Math.max(0, state.player.life)}`, 'Your life'],
    [`♥ ${Math.max(0, state.foe.life)}`, 'Warden life'],
    [state.stats.slain, 'Creatures sunk'],
    [state.stats.damage, 'Damage dealt'],
  ].map(([v, k]) => `<div class="end-stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
}

// Floating combat numbers anchored to a card, a hero, or the board centre.
export function floater(text, kind, anchorEl) {
  const box = $('floaters');
  const el = document.createElement('div');
  el.className = `floater ${kind || ''}`;
  el.textContent = text;
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  if (anchorEl) {
    const r = anchorEl.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 3;
  }
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function elementForUid(uid) {
  return document.querySelector(`[data-uid="${uid}"]`);
}

export function heroElementFor(who) {
  return $(who === 'player' ? 'player-hero' : 'opponent-hero');
}

export function popBanner() {
  const banner = $('turn-banner');
  banner.classList.remove('banner-pop');
  void banner.offsetWidth;
  banner.classList.add('banner-pop');
}
