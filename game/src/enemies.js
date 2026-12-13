// enemies.js — 10 original foes with readable intents, plus 8 relics and 4 potions.
// move: {kind:'attack'|'block'|'buff'|'debuff'|'summon', value, hits?, label}
const E = (id, name, icon, hp, tier, moves, blurb) => ({ id, name, icon, hp, tier, moves, blurb });
export const ENEMIES = [
  E('soot-imp','Soot Imp','👺',28,'normal',[{kind:'attack',value:6,label:'Jab'},{kind:'attack',value:4,hits:2,label:'Double poke'},{kind:'debuff',value:1,label:'Ash in eyes: Weak'}],'Steals unlit candles.'),
  E('puddle-wisp','Puddle Wisp','💧',24,'normal',[{kind:'attack',value:5,label:'Splash'},{kind:'block',value:8,label:'Pools up'},{kind:'attack',value:9,label:'Surge'}],'It is mostly weather.'),
  E('moss-hound','Moss Hound','🐺',34,'normal',[{kind:'attack',value:8,label:'Bite'},{kind:'buff',value:2,label:'Howls: +2 Strength'},{kind:'attack',value:5,hits:2,label:'Maul'}],'Ferns grow where it sleeps.'),
  E('glass-moth','Glass Moth','🦋',22,'normal',[{kind:'attack',value:7,label:'Shard wing'},{kind:'debuff',value:1,label:'Glitter: Vulnerable'},{kind:'attack',value:4,hits:3,label:'Flutter cuts'}],'Drawn to your lantern. Obviously.'),
  E('bell-golem','Bell Golem','🔔',52,'normal',[{kind:'attack',value:11,label:'Tolling slam'},{kind:'block',value:12,label:'Bronze guard'},{kind:'attack',value:7,hits:2,label:'Double toll'}],'Every hit rings the spire.'),
  E('ink-squid','Ink Squid','🦑',38,'normal',[{kind:'attack',value:6,hits:2,label:'Ink lashes'},{kind:'debuff',value:1,label:'Darkens: curse card'},{kind:'attack',value:12,label:'Jet ram'}],'Writes with your light.'),
  E('thorn-knight','Thorn Knight','♞',64,'elite',[{kind:'attack',value:13,label:'Briar lance'},{kind:'block',value:14,label:'Thorn shield'},{kind:'attack',value:6,hits:3,label:'Rose flurry'},{kind:'buff',value:2,label:'Blooms: +2 Strength'}],'ELITE — guards the mid-spire.'),
  E('mirror-warden','Mirror Warden','🪞',58,'elite',[{kind:'attack',value:10,label:'Reflected blow'},{kind:'debuff',value:1,label:'Copies your Weak'},{kind:'attack',value:8,hits:2,label:'Twin reflections'},{kind:'block',value:16,label:'Mirror wall'}],'ELITE — it wears your face, badly.'),
  E('candle-witch','Candle Witch','🧙',46,'elite',[{kind:'attack',value:9,label:'Wax bolt'},{kind:'summon',value:1,label:'Lights a Soot Imp'},{kind:'attack',value:6,hits:2,label:'Twin flames'},{kind:'debuff',value:1,label:'Snuffs: -1 Energy'}],'ELITE — collects keeper flames.'),
  E('the-unlit','THE UNLIT','🌑',150,'boss',[{kind:'attack',value:16,label:'Darkness falls'},{kind:'attack',value:7,hits:3,label:'Three snuffs'},{kind:'block',value:20,label:'Veil of ash'},{kind:'buff',value:3,label:'Grows darker: +3 Strength'},{kind:'debuff',value:1,label:'Eclipse: Weak + Vulnerable'}],'BOSS — the spire went dark for a reason.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
export const RELICS = [
  { id:'brass-lighter', name:'Brass Lighter', icon:'🔆', text:'Start each combat with Chain x2 lit.' },
  { id:'oil-flask', name:'Endless Oil Flask', icon:'🫗', text:'+1 Energy on turn 1 of each combat.' },
  { id:'keeper-boots', name:'Keeper Boots', icon:'🥾', text:'Heal 4 HP after each combat.' },
  { id:'prism-lens', name:'Prism Lens', icon:'🔷', text:'Off-colour cards no longer snuff the Chain below x2.' },
  { id:'iron-wick', name:'Iron Wick', icon:'🕯', text:'Gain 3 Block whenever Chain rises.' },
  { id:'moth-jar', name:'Moth Jar', icon:'🫙', text:'Draw +1 card on turn 1.' },
  { id:'gilded-key', name:'Gilded Key', icon:'🗝', text:'+30% gold from combats.' },
  { id:'heart-ember', name:'Heart Ember', icon:'❤', text:'+12 Max HP, heal 12.' },
];
export const POTIONS = [
  { id:'fire-potion', name:'Fire Potion', icon:'🧪', text:'Deal 15 damage to a foe.' },
  { id:'block-potion', name:'Stone Potion', icon:'🍶', text:'Gain 12 Block.' },
  { id:'energy-potion', name:'Spark Potion', icon:'⚡', text:'Gain 2 Energy.' },
  { id:'heal-potion', name:'Glow Potion', icon:'✨', text:'Heal 12 HP.' },
];
