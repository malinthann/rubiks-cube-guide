// Verify entered patterns against the actual 3D turns, including all legal
// corner permutations once the cross edges are solved.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const src = ['cube', 'steps', 'rescue', 'finish', 'coach']
  .map((f) => fs.readFileSync(f + '.js', 'utf8'))
  .join('\n');
const context = vm.createContext({ document: { getElementById() {} }, structuredClone, assert, console });
vm.runInContext(src + ';(' + checkCases.toString() + ')()', context);

function checkCases() {
  let result;
  beginRun = (mode, state, parts) => {
    result = { state, parts };
  };
  function play() {
    const { state, parts } = result;
    return turns(
      state,
      parts.flatMap((p) => p.moves),
    );
  }
  const permute = (a) =>
    a.length === 1 ? [a] : a.flatMap((x) => permute(a.filter((v) => v !== x)).map((r) => [x, ...r]));
  let count = 0;
  for (const front of ring) {
    for (const top of near(front)) {
      picks = { front };
      insertEdge(top);
      assert.equal(sticker(at(result.state, 0, 1, 1), 1), top);
      assert.equal(sticker(at(result.state, 0, 1, 1), 2), front);
      const s = play();
      assert(
        matches(
          s,
          s.find((p) => keyOf(p) === [top, front].sort().join('')),
        ),
      );
    }
    for (const step of [5, 6])
      for (const set of [[], [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]) {
        if (step === 6 && !set.length) continue;
        picks = { front, set, step };
        patternPlan();
        const s = result.state;
        assert.equal(sticker(at(s, 0, 0, 1), 2), front);
        const actual = () =>
          [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0],
          ].flatMap(([x, z], i) => {
            const c = at(s, x, 1, z);
            return (step === 5 ? sticker(c, 1) === 'Y' : matches(s, c)) ? [i] : [];
          });
        assert.deepEqual(actual(), set);
        play();
        if (step === 6 || opposite(set)) assert.equal(actual().length, 4);
        else if (set.length) assert(opposite(actual()));
        else assert.equal(actual().length, 2);
      }
    const seq = [...ring].map((_, i) => ring[(ring.indexOf(front) + i) % 4]);
    let valid = 0;
    for (const a of permute(seq)) {
      picks = { front, entries: a.map((f) => [f, near(f)[0]]) };
      const text = niklasPlan();
      if (text.includes('warning')) continue;
      valid++;
      if (!picks.plan) {
        assert.deepEqual(a, seq);
        continue;
      }
      const s = recolor(createTargetCube('full'), front);
      for (const pair of picks.entries) {
        const c = at(s, -1, 1, 1);
        c.faces.find((f) => f.n[0]).c = pair[0];
        c.faces.find((f) => f.n[2]).c = pair[1];
        applyMoveInstant(s, 'y');
      }
      for (const p of picks.plan[1]) turns(s, p.moves);
      assert(onRow(s, 1, 3).every((c) => fits(s, c)));
    }
    assert.equal(valid, 12);
    count += valid;
  }
  console.log('All insertions, yellow patterns, match pairs and', count, 'legal corner cases passed.');
}
