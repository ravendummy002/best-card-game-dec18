// Tidebound entry point: screens, mouse + keyboard input, turn flow,
// staged screenshot scenes (#shot=title|table|win|loss) and boot.
import { cardById } from './cards.js';
import { attackLane, canAfford, endPlayerTurn, legalLanes, newGame, playCard, stagedState, startTurn, wardenStep } from './engine.js';
import { cardElement, elementForUid, floater, heroElementFor, popBanner, renderAll, renderEnd, showScreen } from './render.js';
import { isMuted, setMuted, sfx, startAmbience } from './audio.js';
import { sparkBurst, startSea } from './sea.js';

const $ = (id) => document.getElementById(id);
let state = null;
let selected = -1;
let busy = false;
let dealt = false;
const freshUids = new Set();

function hintText() {
  if (!state || state.winner) return '';
  if (state.phase !== 'player') return 'The Tide Warden is playing…';
  if (selected >= 0) {
    const card = state.player.hand[selected];
    if (!card) return 'Select a card in your hand.';
    if (card.kind === 'spell') return `${card.name}: click any lane (or press Enter) to cast.`;
    return `${card.name}: click a glowing lane (Q / W / E) to play it there.`;
  }
  const ready = state.lanes.some((l) => l.player && l.player.ready);
  return ready
    ? 'Click a glowing creature to attack, play a card, or end your turn (Space).'
    : 'Select a card in your hand (keys 1–6), or end your turn (Space).';
}

function ui() {
  const card = selected >= 0 ? state.player.hand[selected] : null;
  return {
    selected,
    phase: state.phase,
    dealt,
    freshUids,
    hint: hintText(),
    targetLanes: card && state.phase === 'player' && canAfford(state, 'player', card)
      ? legalLanes(state, card) : [],
    onHandCard: selectHandCard,
    onLane: clickLane,
    onCreature: clickCreature,
  };
}

function refresh() {
  renderAll(state, ui());
  dealt = false;
  freshUids.clear();
}

function presentEvents(events) {
  for (const ev of events) {
    if (ev.type === 'play') { freshUids.add(ev.uid); sfx.play(); }
    if (ev.type === 'spell') { sfx.spell(); floater(ev.text, 'info'); }
    if (ev.type === 'attack') {
      sfx.attack();
      const el = elementForUid(ev.uid);
      if (el) {
        el.style.setProperty('--lunge', ev.who === 'player' ? '-30px' : '30px');
        el.classList.add('attack-lunge');
      }
    }
    if (ev.type === 'damage' || ev.type === 'ward') {
      floater(ev.text, '', elementForUid(ev.uid));
    }
    if (ev.type === 'hero-damage') {
      sfx.hurt();
      const hero = heroElementFor(ev.who);
      hero.classList.remove('hit'); void hero.offsetWidth; hero.classList.add('hit');
      floater(ev.text, '', hero);
    }
    if (ev.type === 'hero-heal') { sfx.heal(); floater(ev.text, 'heal', heroElementFor(ev.who)); }
    if (ev.type === 'info') floater(ev.text, 'info', ev.uid ? elementForUid(ev.uid) : null);
    if (ev.type === 'resonance') { sfx.resonance(); floater('✦ RESONANCE ✦', 'info'); sparkBurst($('sea'), 46); }
    if (ev.type === 'blocked') floater('🛡 GUARD blocks!', 'info');
    if (ev.type === 'die') floater('✦ sunk ✦', 'info', elementForUid(ev.uid));
  }
}

function afterAction(events) {
  presentEvents(events);
  refresh();
  if (state.winner) setTimeout(showEnd, 900);
}

function selectHandCard(index) {
  if (busy || !state || state.phase !== 'player' || state.winner) return;
  startAmbience();
  const card = state.player.hand[index];
  if (!card) return;
  if (!canAfford(state, 'player', card)) {
    floater(`Needs ${card.cost} mana`, 'info');
    sfx.hurt();
    return;
  }
  selected = selected === index ? -1 : index;
  sfx.select();
  refresh();
}

function clickLane(laneIndex) {
  if (busy || !state || state.phase !== 'player' || state.winner || selected < 0) return;
  const card = state.player.hand[selected];
  if (!card || !legalLanes(state, card).includes(laneIndex)) return;
  const events = playCard(state, 'player', selected, laneIndex);
  selected = -1;
  afterAction(events);
}

function clickCreature(creature) {
  if (busy || !state || state.phase !== 'player' || state.winner) return;
  const laneIndex = state.lanes.findIndex((l) => l.player && l.player.uid === creature.uid);
  if (laneIndex < 0 || !creature.ready) return;
  selected = -1;
  afterAction(attackLane(state, 'player', laneIndex));
}

function endTurn() {
  if (busy || !state || state.phase !== 'player' || state.winner) return;
  selected = -1;
  busy = true;
  endPlayerTurn(state);
  sfx.turn();
  refresh();
  popBanner();
  setTimeout(() => {
    startTurn(state, 'foe');
    const events = wardenStep(state);
    busy = false;
    dealt = true;
    afterAction(events);
    popBanner();
    if (!state.winner) sfx.draw();
  }, 950);
}

function showEnd() {
  renderEnd(state);
  showScreen('end');
  if (state.winner === 'player') { sfx.win(); sparkBurst($('sea'), 110); }
  else sfx.lose();
}

function startGame() {
  state = newGame();
  selected = -1;
  busy = false;
  dealt = true;
  showScreen('game');
  refresh();
  popBanner();
  sfx.play();
}

function toggleMute() {
  setMuted(!isMuted());
  const label = `Sound: ${isMuted() ? 'off' : 'on'}`;
  $('mute-btn').textContent = label;
  $('mute-btn-title').textContent = label;
  if (!isMuted()) sfx.select();
}

function bindControls() {
  $('start-btn').addEventListener('click', () => { startAmbience(); startGame(); });
  $('again-btn').addEventListener('click', startGame);
  $('menu-btn').addEventListener('click', () => showScreen('title'));
  $('restart-btn').addEventListener('click', startGame);
  $('end-btn').addEventListener('click', endTurn);
  $('mute-btn').addEventListener('click', toggleMute);
  $('mute-btn-title').addEventListener('click', toggleMute);
  $('how-btn').addEventListener('click', () => {
    $('how-panel').classList.toggle('hidden');
    sfx.select();
  });
  document.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'm') { toggleMute(); return; }
    if (key === 'r') { startGame(); return; }
    if (!$('title-screen').classList.contains('hidden')) {
      if (key === 'enter' || key === ' ') { ev.preventDefault(); startAmbience(); startGame(); }
      return;
    }
    if (!state || state.phase !== 'player' || busy) return;
    if (/^[1-6]$/.test(key)) selectHandCard(Number(key) - 1);
    else if (key === 'q') clickLane(0);
    else if (key === 'w') clickLane(1);
    else if (key === 'e') clickLane(2);
    else if (key === 'enter' && selected >= 0) {
      const card = state.player.hand[selected];
      const lanes = card ? legalLanes(state, card) : [];
      if (lanes.length) clickLane(lanes[0]);
    } else if (key === ' ') { ev.preventDefault(); endTurn(); }
    else if (key === 'escape') { selected = -1; refresh(); }
  });
}

function buildTitleCards() {
  const box = $('title-cards');
  for (const id of ['abyss-choir', 'phoenix-keeper', 'lighthouse']) {
    box.appendChild(cardElement({ ...cardById(id) }, {}));
  }
}

// Deterministic scenes for the entry screenshots, rendered by the real UI.
function stagedScene(kind) {
  if (kind === 'title') {
    $('how-panel').classList.remove('hidden');
    showScreen('title');
    return;
  }
  state = stagedState(kind === 'table' ? 'table' : kind);
  selected = kind === 'table' ? 1 : -1;
  dealt = false;
  if (kind === 'table') {
    showScreen('game');
    refresh();
  } else {
    renderEnd(state);
    showScreen('end');
  }
}

function boot() {
  startSea($('sea'));
  buildTitleCards();
  bindControls();
  const shot = (location.hash.match(/shot=(\w+)/) || [])[1];
  if (shot) stagedScene(shot);
  else showScreen('title');
}

boot();
