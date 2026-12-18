// Yellow on top, green in front. Each face is read looking straight at it.
const ring = 'GOBR';
const colors = { G: 'Green', O: 'Orange', B: 'Blue', R: 'Red', Y: 'Yellow', W: 'White' };
const at = (s, x, y, z) => s.find((c) => c.pos[0] === x && c.pos[1] === y && c.pos[2] === z);
const sticker = (piece, axis) => piece.faces.find((f) => f.n[axis])?.c;
const keyOf = (piece) =>
  piece.faces
    .map((f) => f.c)
    .sort()
    .join('');
const turns = (s, moves) => {
  for (const m of moves) applyMoveInstant(s, m);
  return s;
};
const roll = (t, n) => [[], [t], [t, t], [invertToken(t)]][(n + 4) % 4];
const algorithms = {
  right: STEPS[2].cases[0].moves,
  insert: STEPS[3].cases,
  cross: STEPS[4].cases[0].moves,
  sune: STEPS[5].cases[0].moves,
  niklas: STEPS[6].cases[1].moves,
};
function faceGrid(s, face) {
  const { n, u, v } = BASE_FACES[face];
  return Array.from({ length: 9 }, (_, i) => {
    const pos = n.map((a, j) => a + ((i % 3) - 1) * u[j] + (1 - Math.floor(i / 3)) * v[j]);
    return at(s, ...pos).faces.find((f) => String(f.n) === String(n));
  });
}

// Order each corner's normals with the same handedness, starting on U or D.
// This lets us detect a reversed sticker order separately from a twist.
function ordered(c) {
  const [x, y, z] = c.pos;
  return (x * y * z < 0 ? [1, 0, 2] : [1, 2, 0])
    .map((i) => sticker(c, i))
    .filter(Boolean)
    .join('');
}
function validateCube(s) {
  const ref = createTargetCube('full');
  for (const color of Object.keys(colors)) {
    const count = s.flatMap((c) => c.faces).filter((f) => f.c === color).length;
    if (count !== 9)
      throw Error(colors[color] + ' has ' + count + ' stickers. Check the count. You need nine.');
  }
  let parity = 0;
  for (const size of [2, 3]) {
    const pieces = ref.filter((c) => c.faces.length === size);
    const ids = [],
      kind = size === 2 ? 'edge' : 'corner';
    let sum = 0;
    for (const p of pieces) {
      const c = at(s, ...p.pos);
      const id = pieces.findIndex((a) => keyOf(a) === keyOf(c));
      if (id < 0 || ids.includes(id))
        throw Error(
          'Check the ' +
            keyOf(c)
              .split('')
              .map((k) => colors[k])
              .join(' and ') +
            ' ' +
            kind +
            '. This piece is impossible or repeated.',
        );
      parity ^= ids.filter((i) => i > id).length % 2;
      ids.push(id);
      const home = ordered(pieces[id]),
        now = ordered(c);
      const offset = (home + home).indexOf(now);
      if (offset < 0) throw Error('The ' + home + ' corner colors are mirrored. Check the face directions.');
      sum += offset;
    }
    if (sum % size)
      throw Error(
        size === 2
          ? 'An edge looks flipped. Recheck your stickers. A single flipped edge needs an assembly check.'
          : 'A corner looks twisted. Recheck your stickers. A single twist needs an assembly check.',
      );
  }
  if (parity)
    throw Error(
      'Two pieces appear swapped. Check that you copied each face upright. A single swap needs an assembly check.',
    );
}
function matches(s, p) {
  return p.faces.every((f) => at(s, ...f.n).faces[0].c === f.c);
}
function fits(s, p) {
  return (
    keyOf(p) ===
    p.faces
      .map((f) => at(s, ...f.n).faces[0].c)
      .sort()
      .join('')
  );
}
const onRow = (s, y, size) => s.filter((p) => p.pos[1] === y && p.faces.length === size);
function stageOf(s) {
  const base = onRow(s, -1, 2).filter((p) => matches(s, p)).length;
  if (base < 4) return base + onRow(s, 1, 2).filter((p) => sticker(p, 1) === 'W').length === 4 ? 2 : 1;
  if (onRow(s, -1, 3).some((p) => !matches(s, p))) return 3;
  if (onRow(s, 0, 2).some((p) => !matches(s, p))) return 4;
  if (onRow(s, 1, 2).some((p) => sticker(p, 1) !== 'Y')) return 5;
  if (onRow(s, 1, 2).some((p) => !matches(s, p))) return 6;
  if (onRow(s, 1, 3).some((p) => !fits(s, p))) return 7;
  return onRow(s, 1, 3).some((p) => !matches(s, p)) ? 8 : 9;
}

// Search only for the next petal. Track the four white stickers, leaving
// completed petals intact at the end of each short sequence.
function petal(s) {
  const start = s
    .filter((c) => c.faces.length === 2 && keyOf(c).includes('W'))
    .map((c) => [...c.pos, ...c.faces.find((f) => f.c === 'W').n]);
  const count = (a) => a.filter((v) => v[4] === 1).length;
  const old = count(start);
  const queue = [[start, []]],
    seen = new Set();
  for (const [a, path] of queue) {
    if (count(a) > old) return path;
    if (path.length >= 5) continue;
    for (const t of ['F2', 'R', "R'", 'L', "L'", 'F', "F'", 'U', "U'", 'U2', 'y', "y'"]) {
      const m = MOVE_DEFS[t],
        i = 'xyz'.indexOf(m.axis);
      const b = a.map((v) =>
        m.layer && v[i] !== m.layer
          ? v
          : [...rotVec(v.slice(0, 3), m.axis, m.angle), ...rotVec(v.slice(3), m.axis, m.angle)].map(
              Math.round,
            ),
      );
      const key = b.map(String).sort().join('|');
      if (!seen.has(key)) {
        seen.add(key);
        queue.push([b, [...path, t]]);
      }
    }
  }
  throw Error('Recheck the white edges.');
}

function lessonPlan(state) {
  validateCube(state);
  const s = structuredClone(state),
    parts = [];
  let step = stageOf(s);
  function add(title, moves) {
    if (!moves.length) return;
    if (parts.length > 115) throw Error('Could not verify a solution. Check the faces again.');
    parts.push({ step, title, moves });
    turns(s, moves);
  }
  // Count clockwise turns to bring a piece to the requested slot.
  function rotate(t, ok) {
    const n = [0, 1, 2, 3].find((i) => {
      if (ok()) return true;
      applyMoveInstant(s, t);
      return false;
    });
    if (n === undefined) throw Error('Check the center colors and face directions.');
    turns(s, roll(t, -n));
    return roll(t, n);
  }
  const front = () => sticker(at(s, 0, 0, 1), 2);
  const right = () => sticker(at(s, 1, 0, 0), 0);
  const fr = () => at(s, 1, -1, 1);
  const uf = () => at(s, 0, 1, 1);
  const top = () => onRow(s, 1, 2);
  const aim = (fn) => add('Turn the whole cube', rotate('y', fn));
  const align = (fn) => add('Line up the top', rotate('U', fn));
  const righty = () => add('Righty', algorithms.right);
  while (step < 8) {
    if (step === 1) add('Lift a white petal', petal(s));
    if (step === 2) {
      aim(() => !matches(s, at(s, 0, -1, 1)));
      align(() => sticker(uf(), 1) === 'W' && sticker(uf(), 2) === front());
      add('Lower the matched petal', ['F2']);
    }
    if (step === 3) {
      const p = onRow(s, 1, 3).find((c) => keyOf(c).includes('W'));
      if (!p) {
        aim(() => !matches(s, fr()));
        righty();
      } else {
        aim(() => keyOf(p).includes(front()) && keyOf(p).includes(right()));
        align(() => at(s, 1, 1, 1) === p);
        do {
          righty();
        } while (!matches(s, fr()));
      }
    }
    if (step === 4) {
      const p = top().find((c) => !keyOf(c).includes('Y'));
      if (p) {
        const color = p.faces.find((f) => !f.n[1]).c;
        aim(() => front() === color);
        align(() => uf() === p);
      } else aim(() => !matches(s, at(s, 1, 0, 1)));
      const dir = p && sticker(p, 1) !== right() ? 1 : 0;
      const moves = algorithms.insert[dir].moves;
      add(p ? (dir ? 'Go left' : 'Go right') : 'Lift the stuck edge', moves.slice(0, 5));
      add('Change front and finish', moves.slice(5));
    }
    if (step === 5) {
      const yellow = (x, z) => sticker(at(s, x, 1, z), 1) === 'Y';
      if (top().some((p) => sticker(p, 1) === 'Y'))
        aim(() => yellow(-1, 0) && (yellow(0, -1) || yellow(1, 0)));
      add('Make the yellow cross', algorithms.cross);
    }
    if (step === 6) {
      const count = () => top().filter((c) => matches(s, c)).length;
      if (count() < 2) align(() => count() >= 2);
      if (count() === 2) {
        aim(() => matches(s, at(s, 0, 1, -1)) && (matches(s, at(s, 1, 1, 0)) || matches(s, uf())));
        add('Sune', algorithms.sune);
      }
    }
    if (step === 7) {
      if (onRow(s, 1, 3).some((c) => fits(s, c))) aim(() => fits(s, at(s, -1, 1, 1)));
      add('Niklas', algorithms.niklas);
    }
    step = stageOf(s);
  }
  if (step === 8) {
    add('Keep the same front', ['z2']);
    while (onRow(s, -1, 3).some((c) => sticker(c, 1) !== 'Y')) {
      add(
        'Bring the next corner forward',
        rotate('D', () => sticker(fr(), 1) !== 'Y'),
      );
      const rounds = sticker(fr(), 0) === 'Y' ? 2 : 4;
      for (let i = 1; i <= rounds; i++) add('Righty · ' + i + ' of ' + rounds, algorithms.right);
    }
    add(
      'Match the bottom row',
      rotate('D', () => matches(s, at(s, 0, -1, 1))),
    );
  }
  if (!s.every((c) => matches(s, c))) throw Error('Could not verify the final colors. Recheck the cube.');
  return parts;
}
