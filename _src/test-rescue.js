const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const src = ['cube', 'steps', 'rescue'].map((f) => fs.readFileSync(f + '.js', 'utf8')).join('\n');
const { lessonPlan, turns, at, createTargetCube, validateCube, matches, stageOf, faceGrid } =
  vm.runInNewContext(
    src + ';({lessonPlan,turns,at,createTargetCube,validateCube,matches,stageOf,faceGrid})',
    { structuredClone },
  );
const fresh = () => createTargetCube('full');
let seed = 777;
const sample = (a) => a[(seed = (seed * 16807) % 2147483647) % a.length];
const scramble = ['R', 'L', 'U', 'D', 'F', "F'", "R'", "L'", "D'", "U'", 'U2', 'F2'];
const count = Number(process.argv[2] || 100);
const milestones = new Set();
for (let i = 0; i < count; i++) {
  const cube = turns(
    fresh(),
    Array.from({ length: 1 + (i % 35) }, () => sample(scramble)),
  );
  const copy = fresh();
  for (let f = 0; f < 6; f++) faceGrid(cube, f).forEach((v, j) => (faceGrid(copy, f)[j].c = v.c));
  const plan = lessonPlan(copy);
  for (const part of plan) {
    milestones.add(part.step);
    assert(part.moves.length <= 8);
    turns(copy, part.moves);
  }
  assert(copy.every((c) => matches(copy, c)));
}
const flip = fresh(),
  twist = fresh(),
  swap = fresh();
function cycle(c) {
  const a = c.faces.map((f) => f.c);
  c.faces.forEach((f, i) => (f.c = a[(i + 1) % a.length]));
}
cycle(at(flip, 1, 1, 0));
cycle(at(twist, 1, 1, 1));
const a = at(swap, 1, 1, 0).faces.find((f) => f.c === 'O'),
  b = at(swap, 0, 1, 1).faces.find((f) => f.c === 'G');
[a.c, b.c] = [b.c, a.c];
assert.throws(() => validateCube(flip), /flipped/);
assert.throws(() => validateCube(twist), /twisted/);
assert.throws(() => validateCube(swap), /swapped/);
console.log('Solved', count, 'scrambles, checked illegal states. Steps covered', ...milestones);
