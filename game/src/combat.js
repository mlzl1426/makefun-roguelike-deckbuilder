// combat.js — pure-ish combat rules: Lantern Chain, intents, statuses, draw/discard.
// State lives in main.js; these functions mutate the run/combat objects they are given.
import { CARD_BY_ID } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';

export const scaled = (base, upgraded) => upgraded ? Math.ceil(base * 1.5) : base;
export function makeCardInstance(id, upgraded = false) { return { uid: Math.random().toString(36).slice(2, 9), id, upgraded }; }
export function spawnEnemy(id, rng, floor = 0) {
  const def = ENEMY_BY_ID[id];
  const hp = Math.round(def.hp * (def.tier === 'boss' ? 1.1 : 1 + floor * 0.05)) + rng.int(0, 4);
  return { uid: id + '-' + rng.int(1000, 9999), defId: id, name: def.name, icon: def.icon, tier: def.tier,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, burn: 0, moveIdx: rng.int(0, def.moves.length - 1), intent: null };
}
export function rollIntent(enemy, rng) {
  const def = ENEMY_BY_ID[enemy.defId];
  enemy.intent = def.moves[enemy.moveIdx % def.moves.length];
  enemy.moveIdx++;
  return enemy.intent;
}
export function intentText(enemy) {
  const m = enemy.intent; if (!m) return '';
  if (m.kind === 'attack') { const per = Math.max(0, m.value + enemy.str - (enemy.weak > 0 ? Math.ceil((m.value + enemy.str) * 0.25) : 0)); return `⚔ ${per}${m.hits ? '×' + m.hits : ''}`; }
  if (m.kind === 'block') return `🛡 ${m.value}`;
  if (m.kind === 'buff') return `⬆ +${m.value} STR`;
  if (m.kind === 'summon') return '✦ SUMMON';
  return '☠ DEBUFF';
}
// The signature: same flame as the lit lantern feeds the chain (x1..x5 multiplier on
// damage and block); an off-flame card snuffs it back down. Returns the new chain.
export function feedLanternChain(combat, cardDef, run) {
  const floor = (combat.powers.furnace || run.relics.includes('prism-lens')) ? 2 : 1;
  if (combat.hand.some(h => CARD_BY_ID[h.id].fx.blocksChain)) return combat.chain; // Ash Choke
  if (!combat.litFlame) { combat.litFlame = cardDef.flame; combat.chain = Math.max(combat.chain, 1); }
  else if (cardDef.flame === combat.litFlame) combat.chain = Math.min(5, combat.chain + 1);
  else { combat.litFlame = cardDef.flame; combat.chain = floor; }
  if (run.relics.includes('iron-wick') && combat.chain > 1) combat.block += 3;
  if (combat.powers.northstar && combat.chain >= 4 && !combat.northStarUsed) { combat.energy += 1; combat.northStarUsed = true; }
  return combat.chain;
}
export function drawCards(combat, rng, n) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) { if (!combat.discardPile.length) break; combat.drawPile = rng.shuffle(combat.discardPile); combat.discardPile = []; }
    if (combat.hand.length >= 10) break;
    combat.hand.push(combat.drawPile.pop());
  }
}
function hurtEnemy(combat, enemy, amount, events) {
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.ceil(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg); enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg;
  events.push({ type: 'dmg', target: enemy.uid, amount: dmg, blocked });
  if (enemy.hp <= 0) events.push({ type: 'kill', target: enemy.uid, name: enemy.name });
}
export function playCard(run, combat, handIndex, targetUid, rng) {
  const inst = combat.hand[handIndex]; if (!inst) return { ok: false, why: 'no card' };
  const def = CARD_BY_ID[inst.id]; const fx = def.fx;
  if (fx.curse) return { ok: false, why: 'curses cannot be played' };
  const cost = combat.freeNext ? 0 : def.cost;
  if (combat.energy < cost) return { ok: false, why: 'not enough energy' };
  const needsTarget = fx.dmg || fx.poison || fx.burn || fx.weak || fx.vuln;
  const target = combat.enemies.find(e => e.uid === targetUid && e.hp > 0) || combat.enemies.find(e => e.hp > 0);
  if (needsTarget && !target) return { ok: false, why: 'no target' };
  combat.energy -= cost; combat.freeNext = false;
  combat.hand.splice(handIndex, 1);
  const chainBefore = combat.chain;
  feedLanternChain(combat, def, run);
  if (fx.chain) combat.chain = Math.min(5, combat.chain + fx.chain);
  const mult = combat.chain; // chain multiplies this card: order your hand to feed it first
  const events = [{ type: 'play', name: def.name, flame: def.flame, chain: combat.chain, chainBefore }];
  const hits = fx.hits || 1;
  if (fx.dmg) for (let h = 0; h < hits; h++) hurtEnemy(combat, target, scaled(fx.dmg + (fx.dmgPerChain ? fx.dmgPerChain * mult : 0) + combat.str, inst.upgraded) * (fx.dmgPerChain ? 1 : mult), events);
  if (fx.chainBonusDmg && mult >= (fx.chainAt || 3)) hurtEnemy(combat, target, scaled(fx.chainBonusDmg, inst.upgraded) * mult, events);
  if (fx.dmgAll) for (let h = 0; h < hits; h++) for (const e of combat.enemies.filter(e => e.hp > 0)) hurtEnemy(combat, e, scaled(fx.dmgAll + combat.str, inst.upgraded) * mult, events);
  if (fx.block) { const b = scaled(fx.block, inst.upgraded) * mult; combat.block += b; events.push({ type: 'block', amount: b }); }
  if (target) { if (fx.poison) target.poison += scaled(fx.poison, inst.upgraded); if (fx.burn) target.burn += fx.burn; if (fx.weak) target.weak += fx.weak; if (fx.vuln) target.vuln += fx.vuln; }
  if (fx.poisonAll) combat.enemies.forEach(e => e.poison += fx.poisonAll);
  if (fx.burnAll) combat.enemies.forEach(e => e.burn += fx.burnAll);
  if (fx.weakAll) combat.enemies.forEach(e => e.weak += fx.weakAll);
  if (fx.vulnAll) combat.enemies.forEach(e => e.vuln += fx.vulnAll);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + scaled(fx.heal, inst.upgraded));
  if (fx.selfDmg) run.hp -= fx.selfDmg;
  if (fx.str) combat.str += fx.str;
  if (fx.power) { combat.powers[fx.power] = true; events.push({ type: 'power', name: def.name }); }
  if (fx.retain) combat.retainBlock = true;
  if (fx.freeNext) combat.freeNext = true;
  if (fx.redraw) { const n = combat.hand.length; combat.discardPile.push(...combat.hand); combat.hand = []; drawCards(combat, rng, n + 1); }
  if (fx.draw) drawCards(combat, rng, fx.draw);
  (fx.exhaust || def.kind === 'power' ? combat.exhaustPile : combat.discardPile).push(inst);
  combat.enemies = combat.enemies.filter(e => e.hp > 0);
  return { ok: true, events };
}
export function startPlayerTurn(run, combat, rng) {
  combat.turn++;
  combat.energy = 3 + (combat.powers.moontide && combat.turn % 2 === 0 ? 1 : 0);
  if (!combat.retainBlock) combat.block = 0; combat.retainBlock = false;
  if (combat.powers.rootbound) combat.block += 4;
  combat.northStarUsed = false;
  drawCards(combat, rng, 5 + (combat.powers.moontide ? 1 : 0));
}
export function endPlayerTurn(run, combat, rng) {
  const events = [];
  for (const inst of combat.hand) if (inst.id === 'douse') { run.hp -= 2; events.push({ type: 'curse', amount: 2 }); }
  combat.discardPile.push(...combat.hand); combat.hand = [];
  for (const enemy of [...combat.enemies]) {
    if (enemy.poison > 0) { enemy.hp -= enemy.poison; events.push({ type: 'poison', target: enemy.uid, amount: enemy.poison }); enemy.poison--; }
    if (enemy.burn > 0) { enemy.hp -= enemy.burn * 2; events.push({ type: 'burn', target: enemy.uid, amount: enemy.burn * 2 }); enemy.burn--; }
    if (enemy.hp <= 0) { events.push({ type: 'kill', target: enemy.uid, name: enemy.name }); continue; }
    const m = enemy.intent;
    if (m?.kind === 'attack') {
      const per = Math.max(0, m.value + enemy.str - (enemy.weak > 0 ? Math.ceil((m.value + enemy.str) * 0.25) : 0));
      for (let h = 0; h < (m.hits || 1); h++) { const blocked = Math.min(combat.block, per); combat.block -= blocked; run.hp -= (per - blocked); events.push({ type: 'hit', amount: per - blocked, blocked }); }
    } else if (m?.kind === 'block') enemy.block += m.value;
    else if (m?.kind === 'buff') enemy.str += m.value;
    else if (m?.kind === 'summon' && combat.enemies.length < 3) { const imp = spawnEnemy('soot-imp', rng); rollIntent(imp, rng); combat.enemies.push(imp); events.push({ type: 'summon' }); }
    else if (m?.kind === 'debuff') {
      if (enemy.defId === 'ink-squid') combat.discardPile.push(makeCardInstance('douse'));
      else if (enemy.defId === 'candle-witch') combat.energyPenalty = 1;
      else if (enemy.defId === 'the-unlit') { combat.weak = 1; combat.vuln = 1; }
      else if (m.label.includes('Vulnerable')) combat.vuln = 2; else combat.weak = 2;
      events.push({ type: 'debuff', label: m.label });
    }
    enemy.weak = Math.max(0, enemy.weak - 1); enemy.vuln = Math.max(0, enemy.vuln - 1);
    rollIntent(enemy, rng);
  }
  combat.enemies = combat.enemies.filter(e => e.hp > 0);
  combat.weak = Math.max(0, (combat.weak || 0) - 1); combat.vuln = Math.max(0, (combat.vuln || 0) - 1);
  if (run.hp > 0 && combat.enemies.length) { startPlayerTurn(run, combat, rng); if (combat.energyPenalty) { combat.energy -= combat.energyPenalty; combat.energyPenalty = 0; } }
  return events;
}
export function newCombat(run, enemyIds, rng, floor = 0) {
  const combat = { enemies: enemyIds.map(id => spawnEnemy(id, rng, floor)), hand: [], drawPile: rng.shuffle(run.deck.map(c => ({ ...c }))),
    discardPile: [], exhaustPile: [], energy: 3, block: 0, str: 0, weak: 0, vuln: 0, turn: 1, chain: 1, litFlame: null, powers: {}, freeNext: false, retainBlock: false };
  combat.enemies.forEach(e => rollIntent(e, rng));
  if (run.relics.includes('brass-lighter')) combat.chain = 2;
  if (run.relics.includes('oil-flask')) combat.energy += 1;
  drawCards(combat, rng, 5 + (run.relics.includes('moth-jar') ? 1 : 0));
  return combat;
}
