// map.js — branching spire: 7 floors x 3 rooms + boss = 22 rooms, seeded and reproducible.
export const ROOM_META = {
  fight: { icon: '⚔', label: 'FIGHT', color: '#ff8a5c' },
  elite: { icon: '♞', label: 'ELITE', color: '#ff4d6d' },
  rest:  { icon: '🔥', label: 'REST', color: '#ffd94d' },
  shop:  { icon: '🪙', label: 'SHOP', color: '#39b6ff' },
  event: { icon: '?', label: 'EVENT', color: '#c792ff' },
  boss:  { icon: '🌑', label: 'BOSS', color: '#ffffff' },
  start: { icon: '🏮', label: 'START', color: '#62d96b' },
};
export function generateMap(rng) {
  const floors = [];
  const kinds = ['fight','fight','fight','elite','rest','shop','event','fight','elite','event'];
  for (let f = 0; f < 7; f++) {
    const row = [];
    for (let c = 0; c < 3; c++) {
      let kind = f === 0 ? 'fight' : rng.pick(kinds);
      if (f === 6 && c === 1) kind = 'rest'; // breather before the boss, always reachable centre
      row.push({ id: `f${f}c${c}`, floor: f, col: c, kind, next: [], done: false });
    }
    floors.push(row);
  }
  // Edges: each room links to same column and one neighbour column on the next floor.
  for (let f = 0; f < 6; f++) for (let c = 0; c < 3; c++) {
    const node = floors[f][c];
    node.next.push(floors[f + 1][c].id);
    const side = c === 0 ? 1 : c === 2 ? 1 : (rng.chance(0.5) ? 0 : 2);
    if (!node.next.includes(floors[f + 1][side].id)) node.next.push(floors[f + 1][side].id);
  }
  const boss = { id: 'boss', floor: 7, col: 1, kind: 'boss', next: [], done: false };
  for (const n of floors[6]) n.next = ['boss'];
  return { floors, boss, nodes: [...floors.flat(), boss] };
}
export function reachableIds(map, currentId) {
  if (!currentId) return map.floors[0].map(n => n.id);
  const cur = map.nodes.find(n => n.id === currentId);
  return cur ? cur.next : [];
}
export function countRooms(map) { return map.nodes.length; }
