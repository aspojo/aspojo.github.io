(function () {
  'use strict';

  const columns = 5;
  const socketCount = 20;
  const colors = ['coral', 'gold', 'aqua', 'lavender', 'sky'];
  const layouts = [
    ['初次交织', '入门', [[0, 17], [1, 10], [3, 19], [4, 16]]],
    ['交错小径', '入门', [[0, 11], [2, 12], [3, 15], [4, 16]]],
    ['换位游戏', '入门', [[0, 17], [1, 14], [2, 15], [4, 16]]],
    ['四线回环', '入门', [[0, 17], [1, 19], [3, 15], [4, 16]]],
    ['五色初遇', '进阶', [[0, 16], [1, 19], [2, 15], [3, 14], [4, 13]]],
    ['折返之间', '进阶', [[0, 18], [1, 11], [2, 12], [3, 19], [4, 16]]],
    ['斜向编织', '进阶', [[0, 18], [1, 15], [2, 12], [3, 19], [4, 16]]],
    ['双翼交错', '进阶', [[0, 18], [1, 15], [2, 19], [3, 10], [4, 17]]],
    ['纵横小巷', '挑战', [[0, 17], [1, 19], [2, 15], [3, 18], [4, 16]]],
    ['错落星轨', '挑战', [[0, 13], [1, 17], [2, 19], [3, 15], [4, 16]]],
    ['五彩织锦', '挑战', [[0, 17], [1, 18], [2, 19], [3, 16], [4, 15]]],
    ['千丝万缕', '挑战', [[0, 19], [1, 18], [2, 16], [3, 17], [4, 15]]]
  ];

  const levels = layouts.map(([title, difficulty, pairs]) => ({
    title,
    difficulty,
    ropes: pairs.map((ends, index) => ({ color: colors[index], ends }))
  }));

  const points = Array.from({ length: socketCount }, (_, socket) => ({
    x: socket % columns,
    y: Math.floor(socket / columns)
  }));

  function turn(a, b, c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  }

  function within(a, b, p) {
    return (p.x - a.x) * (p.x - b.x) <= 0 && (p.y - a.y) * (p.y - b.y) <= 0;
  }

  function intersects(first, second) {
    const a = points[first.ends[0]], b = points[first.ends[1]];
    const c = points[second.ends[0]], d = points[second.ends[1]];
    const abc = turn(a, b, c), abd = turn(a, b, d);
    const cda = turn(c, d, a), cdb = turn(c, d, b);
    return (abc * abd < 0 && cda * cdb < 0) ||
      (abc === 0 && within(a, b, c)) || (abd === 0 && within(a, b, d)) ||
      (cda === 0 && within(c, d, a)) || (cdb === 0 && within(c, d, b));
  }

  function crossings(ropes) {
    let total = 0;
    for (let first = 0; first < ropes.length; first++) {
      for (let second = first + 1; second < ropes.length; second++) {
        if (intersects(ropes[first], ropes[second])) total++;
      }
    }
    return total;
  }

  function canMove(ropes, pin, to) {
    return Number.isInteger(pin) && pin % 2 === 1 && pin < ropes.length * 2 &&
      Number.isInteger(to) && to >= 10 && to < socketCount &&
      !ropes.some(rope => rope.ends[1] === to);
  }

  function solved(ropes) {
    return ropes.every(rope => rope.ends[1] === 15 + rope.ends[0]);
  }

  function fewerCrossings(ropes, moves) {
    let best = null, bestCount = Infinity;
    for (const move of moves) {
      const index = Math.floor(move.pin / 2);
      const trial = ropes.slice();
      trial[index] = { ends: [ropes[index].ends[0], move.to] };
      const count = crossings(trial);
      if (count < bestCount) {
        best = move;
        bestCount = count;
      }
    }
    return best;
  }

  function hint(ropes) {
    if (solved(ropes)) return null;
    const direct = [], staging = [];
    ropes.forEach((rope, index) => {
      const pin = index * 2 + 1;
      const target = 15 + rope.ends[0];
      if (rope.ends[1] === target) return;
      if (canMove(ropes, pin, target)) direct.push({ pin, to: target });
      for (let to = 10; to < 15; to++) {
        if (canMove(ropes, pin, to)) staging.push({ pin, to });
      }
    });
    // If every unmatched target is occupied, a single staging move opens its cycle.
    return fewerCrossings(ropes, direct.length ? direct : staging);
  }

  window.RopePuzzles = { levels, crossings, canMove, solved, hint };
})();
