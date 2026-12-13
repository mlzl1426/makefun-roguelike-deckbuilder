// cards.js — the 36-card pool. Every card has a flame colour (ember/tide/moss/star):
// playing a card whose colour matches the lit lantern feeds the Lantern Chain multiplier.
export const FLAMES = {
  ember: { label: 'EMBER', icon: '🔥', color: '#ff7a3c', dark: '#5a2410' },
  tide:  { label: 'TIDE',  icon: '💧', color: '#39b6ff', dark: '#0d3350' },
  moss:  { label: 'MOSS',  icon: '🌿', color: '#62d96b', dark: '#17451d' },
  star:  { label: 'STAR',  icon: '✦',  color: '#ffd94d', dark: '#57430a' },
  curse: { label: 'CURSE', icon: '☠',  color: '#c792ff', dark: '#33194d' },
};
// fields: id, name, flame, cost, kind, rarity, icon, text, fx (effect bag read by combat.js)
const C = (id, name, flame, cost, kind, rarity, icon, text, fx) => ({ id, name, flame, cost, kind, rarity, icon, text, fx });
export const CARDS = [
  C('spark-strike','Spark Strike','ember',1,'attack','starter','⚔','Deal 6 damage.',{dmg:6}),
  C('cinder-guard','Cinder Guard','ember',1,'skill','starter','🛡','Gain 5 Block.',{block:5}),
  C('tide-lash','Tide Lash','tide',1,'attack','starter','🌊','Deal 5 damage. Draw 1.',{dmg:5,draw:1}),
  C('mist-veil','Mist Veil','tide',1,'skill','starter','🌫','Gain 4 Block. Draw 1.',{block:4,draw:1}),
  C('thorn-jab','Thorn Jab','moss',1,'attack','starter','🌵','Deal 4 damage twice.',{dmg:4,hits:2}),
  C('bark-skin','Bark Skin','moss',1,'skill','starter','🪵','Gain 7 Block.',{block:7}),
  C('star-bolt','Star Bolt','star',1,'attack','starter','☄','Deal 8 damage.',{dmg:8}),
  C('wish','Small Wish','star',0,'skill','starter','🕯','Gain 1 Energy. Draw 1.',{energy:1,draw:1}),
  C('kindle','Kindle','ember',0,'skill','common','🔥','Gain 1 Energy. Chain +1 now.',{energy:1,chain:1}),
  C('flare-up','Flare Up','ember',2,'attack','common','💥','Deal 14 damage. Apply 2 Burn.',{dmg:14,burn:2}),
  C('ember-wall','Ember Wall','ember',2,'skill','common','🧱','Gain 12 Block. Apply 1 Burn to all.',{block:12,burnAll:1}),
  C('wildfire','Wildfire','ember',2,'attack','uncommon','🌋','Deal 9 damage to ALL. Apply 2 Burn to all.',{dmgAll:9,burnAll:2}),
  C('furnace-heart','Furnace Heart','ember',2,'power','rare','❤','POWER: +2 Strength. Chain floor x2.',{power:'furnace',str:2}),
  C('backdraft','Backdraft','ember',1,'attack','uncommon','↩','Deal 4 + 3 per Chain. Draw 1.',{dmg:4,dmgPerChain:3,draw:1}),
  C(' undertow'.trim(),'Undertow','tide',1,'attack','common','🌀','Deal 6 damage. Apply 2 Weak.',{dmg:6,weak:2}),
  C('deep-breath','Deep Breath','tide',1,'skill','common','🫧','Draw 3 cards.',{draw:3}),
  C('riptide','Riptide','tide',2,'attack','uncommon','🌊','Deal 7 damage to ALL. Draw 1.',{dmgAll:7,draw:1}),
  C('glacier','Glacier Guard','tide',2,'skill','uncommon','🧊','Gain 14 Block. Retain Block next turn.',{block:14,retain:1}),
  C('moon-tide','Moon Tide','tide',2,'power','rare','🌙','POWER: draw +1/turn, +1 Energy alt turns.',{power:'moontide'}),
  C('siphon','Siphon Current','tide',1,'attack','rare','🧲','Deal 9 damage. Heal 3. Gain 1 Energy.',{dmg:9,heal:3,energy:1}),
  C('briar-lash','Briar Lash','moss',1,'attack','common','🌿','Deal 5 damage. Apply 3 Poison.',{dmg:5,poison:3}),
  C('overgrow','Overgrow','moss',1,'skill','common','🍃','Gain 6 Block. Heal 2.',{block:6,heal:2}),
  C('venom-bloom','Venom Bloom','moss',2,'skill','uncommon','🌸','Apply 6 Poison to ALL.',{poisonAll:6}),
  C('rootbound','Rootbound','moss',2,'power','uncommon','🌳','POWER: gain 4 Block at start of each turn.',{power:'rootbound'}),
  C('apex-thorn','Apex Thorn','moss',2,'attack','rare','🦔','Deal 6 damage 3x. Poison +2 per hit.',{dmg:6,hits:3,poison:2}),
  C('photosynth','Photosynthesis','moss',0,'skill','uncommon','☀','Gain 1 Energy. Heal 1. Draw 1.',{energy:1,heal:1,draw:1}),
  C('nova-lance','Nova Lance','star',2,'attack','uncommon','🔱','Deal 16 damage. Vulnerable 2.',{dmg:16,vuln:2}),
  C('constellation','Constellation','star',1,'skill','common','✨','Draw 2. Next card costs 0.',{draw:2,freeNext:1}),
  C('meteor-choir','Meteor Choir','star',3,'attack','rare','☄','Deal 11 damage to ALL twice.',{dmgAll:11,hits:2}),
  C('eclipse','Eclipse','star',2,'skill','rare','🌑','ALL enemies: Weak 2, Vulnerable 2. Gain 8 Block.',{weakAll:2,vulnAll:2,block:8}),
  C('north-star','North Star','star',1,'power','uncommon','🧭','POWER: reaching Chain x4 grants +1 Energy.',{power:'northstar'}),
  C('comet-tail','Comet Tail','star',1,'attack','common','💫','Deal 7 damage. If Chain x3+, deal 7 again.',{dmg:7,chainBonusDmg:7,chainAt:3}),
  C('lantern-oil','Lantern Oil','star',0,'skill','common','🏮','Chain +2 now. Draw 1. Exhaust.',{chain:2,draw:1,exhaust:1}),
  C('glass-blade','Glass Blade','ember',1,'attack','uncommon','🗡','Deal 12 damage. Take 2 damage.',{dmg:12,selfDmg:2}),
  C('second-wind','Second Wind','tide',1,'skill','uncommon','💨','Discard hand, draw that many +1. Gain 5 Block.',{redraw:1,block:5}),
  C('douse','Douse','curse',1,'curse','curse','☠','CURSE: unplayable. End of turn: take 2 damage.',{curse:1}),
  C('ash-choke','Ash Choke','curse',1,'curse','curse','🌫','CURSE: unplayable. While in hand, Chain cannot rise.',{curse:1,blocksChain:1}),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const REWARD_POOL = CARDS.filter(c => c.rarity !== 'starter' && c.rarity !== 'curse');
// Three starting decks = three lantern-keepers; each leans on two flame colours.
export const KEEPERS = [
  { id:'pyra', name:'PYRA, Ember Keeper', icon:'🔥', hp:72, blurb:'Ember + Star. Burns bright, chains hard.', deck:['spark-strike','spark-strike','spark-strike','spark-strike','cinder-guard','cinder-guard','cinder-guard','star-bolt','wish','kindle'] },
  { id:'maren', name:'MAREN, Tide Keeper', icon:'🌊', hp:78, blurb:'Tide + Moss. Draws deep, outlasts storms.', deck:['tide-lash','tide-lash','tide-lash','mist-veil','mist-veil','mist-veil','thorn-jab','bark-skin','bark-skin','wish'] },
  { id:'solace', name:'SOLACE, Moss Keeper', icon:'🌿', hp:84, blurb:'Moss + Star. Poison, block, patient light.', deck:['thorn-jab','thorn-jab','thorn-jab','bark-skin','bark-skin','bark-skin','star-bolt','star-bolt','wish','wish'] },
];
// Upgraded copy: numbers grow, name gains +, cost sometimes drops (applied in combat.js).
export function upgradedText(card) { return card.text.replace(/\d+/g, n => String(Math.ceil(+n * 1.5))); }
