// render.js — every screen as HTML strings: title, map, combat, reward, rest, shop, event, end.
import { CARDS, CARD_BY_ID, FLAMES, KEEPERS, upgradedText } from './cards.js';
import { RELICS, POTIONS } from './enemies.js';
import { ROOM_META, reachableIds } from './map.js';
import { intentText } from './combat.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id]; const f = FLAMES[def.flame];
  const name = def.name + (inst.upgraded ? '+' : '');
  const text = inst.upgraded ? upgradedText(def) : def.text;
  return `<button class="card ${opts.selected ? 'selected' : ''} ${opts.unaffordable ? 'unaffordable' : ''} ${opts.cls || ''}"
    style="background:linear-gradient(170deg,${f.dark},#10142b 78%);border-color:${f.color}" data-action="${opts.action || 'card'}" data-i="${opts.i ?? ''}" data-id="${def.id}">
    <span class="cost">${def.cost}</span><span class="flame" style="color:${f.color}">${f.icon} ${f.label}</span>
    <h4>${esc(name)}</h4><div class="art">${def.icon}</div><p>${esc(text)}</p>
    <span class="kind">${def.kind.toUpperCase()} · ${def.rarity.toUpperCase()}</span></button>`;
}
export function hudHtml(run) {
  if (!run) return `<div class="hud"><b>🏮 LANTERNCHAIN</b><span class="sp"></span><span class="pill">37 cards · 10 foes · 22 rooms</span></div>`;
  const relics = run.relics.map(id => RELICS.find(r => r.id === id)?.icon || '').join('');
  return `<div class="hud"><b>🏮 LANTERNCHAIN</b>
    <span class="pill">❤ ${run.hp}/${run.maxHp}</span><span class="pill">🪙 ${run.gold}</span>
    <span class="pill">🂠 Deck ${run.deck.length}</span><span class="pill">Floor ${Math.min(8, run.floor + 1)}/8</span>
    <span class="relics" title="relics">${relics}</span><span class="sp"></span>
    <span class="pill">seed ${run.seed}</span><button class="pill" data-action="deck">View deck</button></div>`;
}
export function titleHtml(seed) {
  return `<div class="screen"><h1 class="logo">🏮 LANTERNCHAIN</h1>
  <p class="tag">Every card lights the next: feed the <b>Chain to x5</b>, or an off-colour card snuffs it.</p>
  <p class="sub">Climb a 22-room branching spire through 10 foes, elites and THE UNLIT. 37 cards in 4 flame colours,
  8 relics, potions, shops, rests and events — order your hand so the lantern never dies. Choose your keeper:</p>
  <div class="keepers">${KEEPERS.map(k => `<button class="keeper" data-action="keeper" data-id="${k.id}">
    <div class="face">${k.icon}</div><h2>${k.name}</h2><p>${k.blurb}<br><b>❤ ${k.hp} HP</b> · 10-card starter deck</p></button>`).join('')}</div>
  <div class="seedrow">Run seed <input id="seed" value="${seed}"> <span style="color:#aab3e8">(same seed = same spire, draws &amp; rewards)</span></div>
  <p class="hint">Mouse: click cards &amp; foes · Keys: 1-9 play card · Enter end turn · Esc cancel</p></div>`;
}
export function mapHtml(run) {
  const open = reachableIds(run.map, run.currentRoom);
  const pos = n => ({ x: 160 + n.col * 300, y: 596 - n.floor * 76 });
  let lines = '';
  for (const n of run.map.nodes) for (const id of n.next) {
    const a = pos(n), b = pos(run.map.nodes.find(m => m.id === id));
    const live = open.includes(id) && (run.currentRoom === n.id || !run.currentRoom);
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live ? '#ffd94d' : '#5a639e'}" stroke-width="${live ? 5 : 3}" stroke-dasharray="${live ? '' : '7 7'}"/>`;
  }
  const rooms = run.map.nodes.map(n => {
    const meta = ROOM_META[n.kind]; const p = pos(n);
    const cls = n.done ? 'done' : open.includes(n.id) ? 'open' : 'locked';
    return `<button class="room ${cls}" style="left:${p.x}px;top:${p.y}px;border-color:${meta.color};color:${meta.color}"
      data-action="room" data-id="${n.id}" ${cls === 'open' ? '' : 'disabled'}><span class="ic">${meta.icon}</span>${meta.label}</button>`;
  }).join('');
  return `<div class="screen"><div class="chainbar">🗺 THE DARKENED SPIRE — pick a glowing room · every road ends at 🌑 THE UNLIT</div>
  <div class="mapwrap"><svg width="920" height="640">${lines}</svg>${rooms}</div></div>`;
}
function foeHtml(e, selectedCard) {
  const m = e.intent; const calm = m && m.kind !== 'attack';
  const status = [e.block ? `🛡${e.block}` : '', e.str ? `⬆STR ${e.str}` : '', e.weak ? `Weak ${e.weak}` : '',
    e.vuln ? `Vuln ${e.vuln}` : '', e.poison ? `☠Poison ${e.poison}` : '', e.burn ? `🔥Burn ${e.burn}` : ''].filter(Boolean).join(' · ');
  return `<button class="foe ${e.tier} ${selectedCard !== null ? 'targetable' : ''}" data-action="foe" data-id="${e.uid}">
    <div class="intent ${calm ? 'calm' : ''}">${intentText(e)} · ${esc(m?.label || '')}</div>
    <div class="face">${e.icon}</div><h3>${esc(e.name)}${e.tier !== 'normal' ? ' · ' + e.tier.toUpperCase() : ''}</h3>
    <div class="hpbar"><i style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></i><span>❤ ${Math.max(0, e.hp)} / ${e.maxHp}</span></div>
    <div class="status">${status || '&nbsp;'}</div></button>`;
}
export function combatHtml(run, combat, selected, log) {
  const f = combat.litFlame ? FLAMES[combat.litFlame] : null;
  const lanterns = [1,2,3,4,5].map(i => `<span class="lantern ${i <= combat.chain ? 'lit' : ''}">🏮</span>`).join('');
  const powers = Object.keys(combat.powers).length ? ' · Powers: ' + Object.keys(combat.powers).join(', ') : '';
  return `<div class="screen" style="padding-top:10px">
  <div class="chainbar">${lanterns}<span>LANTERN CHAIN <span style="font-size:30px;color:#ffd94d">x${combat.chain}</span></span>
    <span style="font-size:17px;color:${f ? f.color : '#aab3e8'}">${f ? `lit ${f.icon} ${f.label} — play ${f.label} to feed it!` : 'play a card to light the lantern'}</span></div>
  <div class="arena">
    <div class="hero"><div class="face">${run.keeper.icon}</div><h3 style="margin:2px;font-size:21px">${esc(run.keeper.name.split(',')[0])}</h3>
      <div class="hpbar"><i style="width:${run.hp / run.maxHp * 100}%"></i><span>❤ ${run.hp} / ${run.maxHp}</span></div>
      <div class="status">${combat.block ? `🛡 Block ${combat.block} · ` : ''}${combat.str ? `⬆STR ${combat.str} · ` : ''}Turn ${combat.turn}${powers}</div>
      <div>${run.potions.map((p, i) => `<button class="pill" data-action="potion" data-i="${i}" title="${esc(POTIONS.find(x => x.id === p).text)}">${POTIONS.find(x => x.id === p).icon} ${POTIONS.find(x => x.id === p).name}</button>`).join(' ')}</div></div>
    <div class="foes">${combat.enemies.map(e => foeHtml(e, selected)).join('')}</div>
  </div>
  <div class="log">${log.slice(-4).map(esc).join('<br>')}</div>
  <div class="handbar">
    <div class="energy"><b>${combat.energy}</b><small>ENERGY ⚡</small></div>
    <div class="hand">${combat.hand.map((inst, i) => cardHtml(inst, { i, selected: selected === i, unaffordable: CARD_BY_ID[inst.id].cost > combat.energy && !combat.freeNext })).join('') || '<p class="sub">Hand empty — end your turn.</p>'}</div>
    <div class="sidebtns"><div class="pile">🂠 Draw ${combat.drawPile.length}<br>♻ Discard ${combat.discardPile.length} · 🔥 Exhaust ${combat.exhaustPile.length}</div>
    <button class="bigbtn" data-action="endturn">END TURN ⏎</button></div>
  </div></div>`;
}
export function rewardHtml(run, reward) {
  return `<div class="screen"><div class="panel"><h2>✨ VICTORY! +${reward.gold} 🪙</h2>
  <p>${reward.relic ? `Relic found: <b>${reward.relic.icon} ${reward.relic.name}</b> — ${reward.relic.text}<br>` : ''}Choose 1 card to add to your deck (${run.deck.length} cards), or skip to keep it lean:</p>
  <div class="row">${reward.cards.map((inst, i) => cardHtml(inst, { action: 'reward-card', i })).join('')}</div>
  <div class="row"><button class="bigbtn" data-action="reward-skip">Skip card → map</button></div></div></div>`;
}
export function restHtml(run) {
  return `<div class="screen"><div class="panel"><h2>🔥 REST SITE</h2>
  <p>The lanterns here still burn. ❤ ${run.hp}/${run.maxHp}. Rest, or hone a card (+50% numbers):</p>
  <div class="row"><button class="choice" data-action="rest-heal"><span class="ic">🛏</span><b>Rest</b><br>Heal ${Math.ceil(run.maxHp * 0.3)} HP</button>
  <button class="choice" data-action="rest-upgrade"><span class="ic">🔨</span><b>Upgrade</b><br>Pick a card to strengthen</button></div></div></div>`;
}
export function upgradeHtml(run) {
  const list = run.deck.map((inst, i) => ({ inst, i })).filter(x => !x.inst.upgraded).slice(0, 10);
  return `<div class="screen"><div class="panel"><h2>🔨 UPGRADE A CARD</h2><p>Numbers grow by half. Choose wisely:</p>
  <div class="row">${list.map(x => cardHtml(x.inst, { action: 'upgrade-card', i: x.i, cls: 'shopcard' })).join('')}</div></div></div>`;
}
export function shopHtml(run, shop) {
  return `<div class="screen"><div class="panel"><h2>🪙 LANTERN MERCHANT</h2><p>You carry <b>${run.gold} gold</b>. Cards 45🪙 · relic 120🪙 · potion 30🪙 · remove a card 60🪙.</p>
  <div class="row">${shop.cards.map((inst, i) => inst ? cardHtml(inst, { action: 'buy-card', i, cls: 'shopcard' }) : '').join('')}</div>
  <div class="row">
    ${shop.relic ? `<button class="choice" data-action="buy-relic"><span class="ic">${shop.relic.icon}</span><b>${shop.relic.name}</b> 120🪙<br>${shop.relic.text}</button>` : ''}
    ${shop.potion ? `<button class="choice" data-action="buy-potion"><span class="ic">${shop.potion.icon}</span><b>${shop.potion.name}</b> 30🪙<br>${shop.potion.text}</button>` : ''}
    <button class="choice" data-action="buy-remove"><span class="ic">✂</span><b>Remove a card</b> 60🪙<br>Thin the deck, feed the chain.</button>
    <button class="bigbtn" data-action="leave">Leave → map</button></div></div></div>`;
}
export function eventHtml(ev) {
  return `<div class="screen"><div class="panel"><h2>${ev.icon} ${ev.title}</h2><p>${ev.text}</p>
  <div class="row">${ev.choices.map((c, i) => `<button class="choice" data-action="event-choice" data-i="${i}"><b>${c.label}</b><br>${c.sub}</button>`).join('')}</div></div></div>`;
}
export function deckHtml(run) {
  return `<div class="screen"><div class="panel"><h2>🂠 YOUR DECK (${run.deck.length})</h2>
  <div class="row" style="max-height:520px;overflow:auto">${run.deck.map(inst => cardHtml(inst, { action: 'noop', cls: 'shopcard' })).join('')}</div>
  <div class="row"><button class="bigbtn" data-action="back">Back</button></div></div></div>`;
}
export function endHtml(run, won) {
  return `<div class="screen"><div class="panel"><h2>${won ? '🏆 THE SPIRE RELIGHTS!' : '🌑 THE LIGHT GOES OUT'}</h2>
  <p>${won ? 'THE UNLIT is banished and every lantern in the spire burns again.' : 'Your lantern guttered on floor ' + (run.floor + 1) + '. The spire keeps your deck as a warning.'}<br>
  Keeper ${esc(run.keeper.name)} · seed ${run.seed} · deck ${run.deck.length} cards · relics ${run.relics.length} · gold ${run.gold} · foes felled ${run.kills}</p>
  <div class="row"><button class="bigbtn" data-action="restart">↻ New run</button>
  <button class="choice" data-action="restart-same">Retry seed ${run.seed}</button></div></div></div>`;
}
export const EVENTS = [
  { icon:'🕯', title:'A Shrine of Small Flames', text:'A hundred tea-lights, each labelled with a name. One space is empty, waiting.', choices:[
    { label:'Light one', sub:'Heal 10 HP', fx:'heal10' }, { label:'Take the oil', sub:'Gain a random potion', fx:'potion' }, { label:'Read the names', sub:'Upgrade a random card', fx:'upgrade' }] },
  { icon:'🎭', title:'The Mask Pedlar', text:'"A face for every floor, keeper. Yours looks tired."', choices:[
    { label:'Trade 8 HP', sub:'Gain a random relic', fx:'relic-hp' }, { label:'Pay 50 gold', sub:'Remove a curse / weak card', fx:'remove' }, { label:'Walk on', sub:'Nothing happens', fx:'none' }] },
  { icon:'🌧', title:'Rain Through the Roof', text:'Cold rain hisses on hot stone. Your lantern sputters — feed it or shelter it.', choices:[
    { label:'Feed it a card', sub:'Lose a random card, gain 70 gold', fx:'sell-card' }, { label:'Shelter it', sub:'Heal 6, gain a curse (Douse)', fx:'curse-heal' }] },
];
export { CARDS };
