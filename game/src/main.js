// main.js — run controller: screens, input (mouse + keyboard), room flow, screenshot states.
// Flow: title (pick keeper) -> map -> fight/elite/rest/shop/event -> reward -> ... -> boss -> end.
import { KEEPERS, REWARD_POOL, CARD_BY_ID } from './cards.js';
import { ENEMIES, RELICS, POTIONS } from './enemies.js';
import { makeRng, seedFromText } from './rng.js';
import { generateMap, reachableIds } from './map.js';
import { newCombat, playCard, endPlayerTurn, makeCardInstance } from './combat.js';
import * as R from './render.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let rng = makeRng(7), run = null, screen = 'title', combat = null, selected = null;
let reward = null, shop = null, currentEvent = null, log = [], floaters = [], prevScreen = 'map';

function render() {
  let body = '';
  if (screen === 'title') body = R.titleHtml(params.get('seed') || '7');
  else if (screen === 'map') body = R.mapHtml(run);
  else if (screen === 'combat') body = R.combatHtml(run, combat, selected, log);
  else if (screen === 'reward') body = R.rewardHtml(run, reward);
  else if (screen === 'rest') body = R.restHtml(run);
  else if (screen === 'upgrade') body = R.upgradeHtml(run);
  else if (screen === 'shop') body = R.shopHtml(run, shop);
  else if (screen === 'event') body = R.eventHtml(currentEvent);
  else if (screen === 'deck') body = R.deckHtml(run);
  else if (screen === 'end') body = R.endHtml(run, run.won);
  app.innerHTML = R.hudHtml(run) + body + floaters.map(f =>
    `<div class="floater" style="left:${f.x}px;top:${f.y}px;color:${f.color}">${f.text}</div>`).join('');
}
function floater(text, x, y, color = '#ffd94d') { floaters.push({ text, x, y, color }); setTimeout(() => { floaters = floaters.filter(f => f.text !== text); if (screen === 'combat') render(); }, 1650); }
function startRun(keeperId, seedText) {
  const keeper = KEEPERS.find(k => k.id === keeperId) || KEEPERS[0];
  const seed = /^\d+$/.test(seedText) ? +seedText : seedFromText(seedText || '7');
  rng = makeRng(seed);
  run = { keeper, seed, hp: keeper.hp, maxHp: keeper.hp, gold: 99, floor: 0, currentRoom: null, kills: 0, won: false,
    deck: keeper.deck.map(id => makeCardInstance(id)), relics: [], potions: ['fire-potion'], map: generateMap(rng) };
  screen = 'map'; log = []; render();
}
function pickEnemies(kind, floor) {
  const normals = ENEMIES.filter(e => e.tier === 'normal').map(e => e.id);
  if (kind === 'boss') return ['the-unlit'];
  if (kind === 'elite') return [rng.pick(ENEMIES.filter(e => e.tier === 'elite').map(e => e.id))];
  const n = floor < 2 ? rng.int(1, 2) : rng.int(2, 3);
  return Array.from({ length: n }, () => rng.pick(normals));
}
function enterRoom(node) {
  run.currentRoom = node.id; run.floor = node.floor; node.done = true;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    combat = newCombat(run, pickEnemies(node.kind, node.floor), rng, node.floor);
    run.combatKind = node.kind; selected = null;
    log = [`${node.kind === 'boss' ? '🌑 THE UNLIT rises.' : 'Foes block the stair.'} Feed the chain: same flame = x up!`];
    screen = 'combat';
  } else if (node.kind === 'rest') screen = 'rest';
  else if (node.kind === 'shop') {
    shop = { cards: rng.sample(REWARD_POOL, 3).map(c => makeCardInstance(c.id)),
      relic: rng.pick(RELICS.filter(r => !run.relics.includes(r.id))) || null, potion: rng.pick(POTIONS) };
    screen = 'shop';
  } else { currentEvent = rng.pick(R.EVENTS); screen = 'event'; }
  render();
}
function gainRelic(relic) {
  if (!relic || run.relics.includes(relic.id)) return null;
  run.relics.push(relic.id);
  if (relic.id === 'heart-ember') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  return relic;
}
function combatWon() {
  run.kills += run.combatKind === 'boss' ? 1 : 2;
  if (run.relics.includes('keeper-boots')) run.hp = Math.min(run.maxHp, run.hp + 4);
  if (run.combatKind === 'boss') { run.won = true; screen = 'end'; render(); return; }
  let gold = run.combatKind === 'elite' ? rng.int(40, 60) : rng.int(15, 30);
  if (run.relics.includes('gilded-key')) gold = Math.round(gold * 1.3);
  run.gold += gold;
  const relic = run.combatKind === 'elite' ? gainRelic(rng.pick(RELICS.filter(r => !run.relics.includes(r.id)))) : null;
  if (rng.chance(0.35) && run.potions.length < 3) run.potions.push(rng.pick(POTIONS).id);
  reward = { gold, relic, cards: rng.sample(REWARD_POOL, 3).map(c => makeCardInstance(c.id)) };
  screen = 'reward'; render();
}
function tryPlay(i, targetUid) {
  const inst = combat.hand[i]; if (!inst) return;
  const def = CARD_BY_ID[inst.id];
  const needsTarget = def.fx.dmg || def.fx.poison || def.fx.burn || def.fx.weak || def.fx.vuln;
  if (needsTarget && !targetUid && combat.enemies.length > 1) { selected = selected === i ? null : i; render(); return; }
  const res = playCard(run, combat, i, targetUid, rng);
  selected = null;
  if (!res.ok) { log.push('⚠ ' + res.why); render(); return; }
  for (const ev of res.events) {
    if (ev.type === 'play') log.push(`${def.icon} ${ev.name} — Chain x${ev.chain}${ev.chain > ev.chainBefore ? ' 🔥 fed!' : ev.chain < ev.chainBefore ? ' 💨 snuffed…' : ''}`);
    if (ev.type === 'dmg') floater('-' + ev.amount, 760 + Math.random() * 260, 210 + Math.random() * 60, '#ffd94d');
    if (ev.type === 'block') floater('🛡 +' + ev.amount, 180, 300, '#7dd7ff');
    if (ev.type === 'kill') log.push(`💀 ${ev.name} felled!`);
  }
  if (!combat.enemies.length) { combatWon(); return; }
  if (run.hp <= 0) { run.won = false; screen = 'end'; }
  render();
}
function endTurn() {
  const events = endPlayerTurn(run, combat, rng);
  selected = null;
  for (const ev of events) {
    if (ev.type === 'hit' && ev.amount) floater('-' + ev.amount, 210, 250, '#ff8fa3');
    if (ev.type === 'kill') log.push('💀 A foe succumbs to poison/burn!');
    if (ev.type === 'debuff') log.push('☠ ' + ev.label);
    if (ev.type === 'summon') log.push('✦ A Soot Imp is lit!');
  }
  log.push(`— Turn ${combat.turn}: Chain x${combat.chain} still lit.`);
  if (run.hp <= 0) { run.won = false; screen = 'end'; }
  else if (!combat.enemies.length) { combatWon(); return; }
  render();
}
app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action, i = +el.dataset.i;
  if (a === 'keeper') startRun(el.dataset.id, document.getElementById('seed')?.value || '7');
  else if (a === 'room') { const node = run.map.nodes.find(n => n.id === el.dataset.id); if (node && reachableIds(run.map, run.currentRoom).includes(node.id)) enterRoom(node); }
  else if (a === 'card') tryPlay(i);
  else if (a === 'foe' && selected !== null) tryPlay(selected, el.dataset.id);
  else if (a === 'endturn') endTurn();
  else if (a === 'potion') {
    const p = run.potions.splice(i, 1)[0];
    if (p === 'fire-potion' && combat.enemies[0]) { combat.enemies[0].hp -= 15; floater('-15', 820, 220); combat.enemies = combat.enemies.filter(x => x.hp > 0); if (!combat.enemies.length) return combatWon(); }
    if (p === 'block-potion') combat.block += 12;
    if (p === 'energy-potion') combat.energy += 2;
    if (p === 'heal-potion') run.hp = Math.min(run.maxHp, run.hp + 12);
    render();
  }
  else if (a === 'reward-card') { run.deck.push(reward.cards[i]); screen = 'map'; render(); }
  else if (a === 'reward-skip' || a === 'leave') { screen = 'map'; render(); }
  else if (a === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.3)); screen = 'map'; render(); }
  else if (a === 'rest-upgrade') { screen = 'upgrade'; render(); }
  else if (a === 'upgrade-card') { run.deck[i].upgraded = true; screen = 'map'; render(); }
  else if (a === 'buy-card' && run.gold >= 45 && shop.cards[i]) { run.gold -= 45; run.deck.push(shop.cards[i]); shop.cards[i] = null; render(); }
  else if (a === 'buy-relic' && run.gold >= 120 && shop.relic) { run.gold -= 120; gainRelic(shop.relic); shop.relic = null; render(); }
  else if (a === 'buy-potion' && run.gold >= 30 && shop.potion) { run.gold -= 30; run.potions.push(shop.potion.id); shop.potion = null; render(); }
  else if (a === 'buy-remove' && run.gold >= 60 && run.deck.length > 5) { run.gold -= 60; run.deck.splice(rng.int(0, run.deck.length - 1), 1); render(); }
  else if (a === 'event-choice') {
    const fx = currentEvent.choices[i].fx;
    if (fx === 'heal10') run.hp = Math.min(run.maxHp, run.hp + 10);
    if (fx === 'potion') run.potions.push(rng.pick(POTIONS).id);
    if (fx === 'upgrade') { const c = rng.pick(run.deck.filter(c => !c.upgraded)); if (c) c.upgraded = true; }
    if (fx === 'relic-hp') { run.hp -= 8; gainRelic(rng.pick(RELICS.filter(r => !run.relics.includes(r.id)))); }
    if (fx === 'remove' && run.gold >= 50) { run.gold -= 50; const idx = run.deck.findIndex(c => CARD_BY_ID[c.id].fx.curse); run.deck.splice(idx >= 0 ? idx : 0, 1); }
    if (fx === 'sell-card') { run.deck.splice(rng.int(0, run.deck.length - 1), 1); run.gold += 70; }
    if (fx === 'curse-heal') { run.hp = Math.min(run.maxHp, run.hp + 6); run.deck.push(makeCardInstance('douse')); }
    if (run.hp <= 0) { run.won = false; screen = 'end'; } else screen = 'map';
    render();
  }
  else if (a === 'deck') { prevScreen = screen; screen = 'deck'; render(); }
  else if (a === 'back') { screen = prevScreen; render(); }
  else if (a === 'restart') { run = null; screen = 'title'; render(); }
  else if (a === 'restart-same') startRun(run.keeper.id, String(run.seed));
});
document.addEventListener('keydown', e => {
  if (screen !== 'combat') return;
  if (e.key >= '1' && e.key <= '9') tryPlay(+e.key - 1);
  else if (e.key === 'Enter') endTurn();
  else if (e.key === 'Escape') { selected = null; render(); }
});
// Screenshot states (?shot=cover|map|reward|boss&seed=7): real game states, staged mid-action.
function stageShot(kind) {
  startRun('pyra', params.get('seed') || '7');
  run.gold = 214; run.relics = ['brass-lighter', 'iron-wick', 'moth-jar']; run.potions = ['fire-potion', 'energy-potion'];
  run.deck.push(...['wildfire', 'nova-lance', 'lantern-oil', 'backdraft', 'constellation'].map(id => makeCardInstance(id)));
  if (kind === 'map') { run.map.floors[0][1].done = true; run.map.floors[1][1].done = true; run.currentRoom = run.map.floors[1][1].id; run.floor = 2; run.hp = 58; screen = 'map'; }
  else if (kind === 'reward') { run.floor = 3; reward = { gold: 52, relic: RELICS[3], cards: ['furnace-heart', 'meteor-choir', 'apex-thorn'].map(id => makeCardInstance(id)) }; gainRelic(RELICS[3]); screen = 'reward'; }
  else if (kind === 'boss') {
    run.floor = 7; run.hp = 47; run.combatKind = 'boss';
    combat = newCombat(run, ['the-unlit'], rng, 7);
    combat.enemies[0].hp = 96; combat.enemies[0].burn = 3; combat.enemies[0].vuln = 2;
    combat.hand = ['meteor-choir', 'spark-strike', 'kindle', 'lantern-oil', 'nova-lance'].map(id => makeCardInstance(id));
    combat.chain = 4; combat.litFlame = 'ember'; combat.energy = 3; combat.block = 11; combat.turn = 6;
    log = ['☄ Meteor Choir — Chain x4 🔥 fed!', '🌑 THE UNLIT: Darkness falls for 16 — block or burn it down!'];
    screen = 'combat'; floater('-44', 830, 200); floater('CHAIN x4!', 560, 130, '#ffb03c');
  } else { // cover: busiest frame — 3 foes, intents, chain x4, full hand
    run.floor = 4; run.hp = 61; run.combatKind = 'elite';
    combat = newCombat(run, ['thorn-knight', 'glass-moth', 'soot-imp'], rng, 4);
    combat.enemies[0].hp = 41; combat.enemies[0].burn = 2; combat.enemies[1].hp = 19; combat.enemies[1].poison = 4; combat.enemies[2].hp = 17;
    combat.enemies[0].intent = { kind:'attack', value:13, label:'Briar lance' };
    combat.enemies[1].intent = { kind:'attack', value:4, hits:3, label:'Flutter cuts' };
    combat.enemies[2].intent = { kind:'attack', value:6, label:'Jab' };
    combat.hand = ['flare-up', 'spark-strike', 'kindle', 'backdraft', 'cinder-guard', 'lantern-oil'].map((id, j) => makeCardInstance(id, j === 1));
    combat.chain = 4; combat.litFlame = 'ember'; combat.energy = 3; combat.block = 9; combat.turn = 3;
    log = ['⚔ Spark Strike+ — Chain x4 🔥 fed!', '☠ Moth poisoned · Knight intends 13'];
    screen = 'combat'; selected = 0; floater('-28', 596, 308); floater('CHAIN x4!', 520, 120, '#ffb03c'); floater('🛡 +9', 252, 286, '#7dd7ff');
  }
  render();
}
if (params.get('shot')) stageShot(params.get('shot')); else render();
