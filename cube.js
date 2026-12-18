/* ── 1. Stickerless Speedcube Palette (Sunlit Studio) ──── */
const STICKER_HEX = {
  W: '#ffffff',
  Y: '#fde047',
  G: '#22c55e',
  B: '#2563eb',
  R: '#ef4444',
  O: '#f97316',
  X: '#94a3b8', // Clean cool slate so pure white daisy/cross stickers pop clearly
};

const MOVE_DEFS = {
  z2: {axis:'z',layer:0,angle:-Math.PI,short:'Flip cube',speak:'Flip the whole cube. White on top.',title:'Flip the whole cube',sub:'Keep the front facing you.'},
  "R":  { axis: 'x', layer:  1, angle: -Math.PI / 2, short: "Right ↑",   speak: "Right up", title: "Right up", sub: "" },
  "R'": { axis: 'x', layer:  1, angle:  Math.PI / 2, short: "Right ↓",   speak: "Right down", title: "Right down", sub: "" },
  "L'": { axis: 'x', layer: -1, angle: -Math.PI / 2, short: "Left ↑",    speak: "Left up", title: "Left up", sub: "" },
  "L":  { axis: 'x', layer: -1, angle:  Math.PI / 2, short: "Left ↓",    speak: "Left down", title: "Left down", sub: "" },
  "U":  { axis: 'y', layer:  1, angle: -Math.PI / 2, short: "Top ←",     speak: "Top left", title: "Top left", sub: "" },
  "U'": { axis: 'y', layer:  1, angle:  Math.PI / 2, short: "Top →",     speak: "Top right", title: "Top right", sub: "" },
  "U2": { axis: 'y', layer:  1, angle: -Math.PI,     short: "Top ← 2×",  speak: "Top left twice", title: "Top left twice", sub: "Half a turn." },
  "D":  { axis: 'y', layer: -1, angle:  Math.PI / 2, short: "Bottom →",  speak: "Bottom right", title: "Bottom right", sub: "Keep the same side facing you." },
  "D'": { axis: 'y', layer: -1, angle: -Math.PI / 2, short: "Bottom ←",  speak: "Bottom left", title: "Bottom left", sub: "Line up the bottom row." },
  "F":  { axis: 'z', layer:  1, angle: -Math.PI / 2, short: "Front ↻",   speak: "Front clockwise", title: "Front clockwise", sub: "The right edge moves down." },
  "F'": { axis: 'z', layer:  1, angle:  Math.PI / 2, short: "Front ↺",   speak: "Front counterclockwise", title: "Front counterclockwise", sub: "The right edge moves up." },
  "F2": { axis: 'z', layer:  1, angle: -Math.PI,     short: "Front 2×",  speak: "Front half turn", title: "Front half turn", sub: "Turn the front face 180°." },
  "y":  { axis: 'y', layer:  0, angle: -Math.PI / 2, short: "Cube ←",    speak: "Turn the whole cube left", title: "Turn the whole cube left", sub: "The right side now faces you." },
  "y'": { axis: 'y', layer:  0, angle:  Math.PI / 2, short: "Cube →",    speak: "Turn the whole cube right", title: "Turn the whole cube right", sub: "The left side now faces you." },
};

function invertToken(tok) {
  if (tok.endsWith("2")) return tok;
  if (tok.endsWith("'")) return tok.slice(0, -1);
  return tok + "'";
}

function rotVec(v, axis, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const [x, y, z] = v;
  if (axis === 'x') return [x, y * c - z * s, y * s + z * c];
  if (axis === 'y') return [x * c + z * s, y, -x * s + z * c];
  return [x * c - y * s, x * s + y * c, z];
}

const BASE_FACES = [
  { n: [ 0,  1,  0], u: [ 1, 0, 0], v: [0, 0, -1], key: 'U' },
  { n: [ 0, -1,  0], u: [ 1, 0, 0], v: [0, 0,  1], key: 'D' },
  { n: [ 0,  0,  1], u: [ 1, 0, 0], v: [0, 1,  0], key: 'F' },
  { n: [ 0,  0, -1], u: [-1, 0, 0], v: [0, 1,  0], key: 'B' },
  { n: [ 1,  0,  0], u: [ 0, 0,-1], v: [0, 1,  0], key: 'R' },
  { n: [-1,  0,  0], u: [ 0, 0, 1], v: [0, 1,  0], key: 'L' },
];

function createTargetCube(maskMode) {
  const cubies = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const isCenter = (Math.abs(x) + Math.abs(y) + Math.abs(z)) === 1;
        const isEdge   = (Math.abs(x) + Math.abs(y) + Math.abs(z)) === 2;
        const isCorner = (Math.abs(x) + Math.abs(y) + Math.abs(z)) === 3;

        let col = {
          U: y ===  1 ? 'Y' : null,
          D: y === -1 ? 'W' : null,
          F: z ===  1 ? 'G' : null,
          B: z === -1 ? 'B' : null,
          R: x ===  1 ? 'O' : null,
          L: x === -1 ? 'R' : null,
        };

        if (maskMode === 'daisy') {
          col = {
            U: (x === 0 && y === 1 && z === 0) ? 'Y' : ((y === 1 && isEdge) ? 'W' : (y === 1 ? 'X' : null)),
            D: y === -1 ? 'X' : null,
            F: z ===  1 ? 'X' : null,
            B: z === -1 ? 'X' : null,
            R: x ===  1 ? 'X' : null,
            L: x === -1 ? 'X' : null,
          };
        } else if (maskMode === 'white_cross') {
          if (!(isCenter || (y === -1 && isEdge))) for (const k in col) if (col[k]) col[k] = 'X';
        } else if (maskMode === 'white_layer') {
          if (!(isCenter || y === -1)) for (const k in col) if (col[k]) col[k] = 'X';
        } else if (maskMode === 'second_layer') {
          if (!(isCenter || y <= 0)) for (const k in col) if (col[k]) col[k] = 'X';
        } else if (maskMode === 'yellow_cross') {
          if (y === 1 && isCorner) {
            for (const k in col) if (col[k]) col[k] = 'X';
          } else if (y === 1 && isEdge) {
            for (const k in col) if (k !== 'U' && col[k]) col[k] = 'X';
          }
        } else if (maskMode === 'align_cross') {
          if (y === 1 && isCorner) for (const k in col) if (col[k]) col[k] = 'X';
        } else if (maskMode === 'full_white_top') {
          col = {
            U: y ===  1 ? 'W' : null,
            D: y === -1 ? 'Y' : null,
            F: z ===  1 ? 'G' : null,
            B: z === -1 ? 'B' : null,
            R: x ===  1 ? 'R' : null,
            L: x === -1 ? 'O' : null,
          };
        }

        const faces = [];
        for (const bf of BASE_FACES) {
          if (col[bf.key]) faces.push({ n: bf.n.slice(), u: bf.u.slice(), v: bf.v.slice(), c: col[bf.key] });
        }
        cubies.push({ pos: [x, y, z], faces });
      }
    }
  }
  return cubies;
}

function applyMoveInstant(cubies, tok) {
  const m = MOVE_DEFS[tok];
  const ai = m.axis === 'x' ? 0 : (m.axis === 'y' ? 1 : 2);
  for (const cubie of cubies) {
    if (m.layer === 0 || Math.round(cubie.pos[ai]) === m.layer) {
      cubie.pos = rotVec(cubie.pos, m.axis, m.angle).map(v => Math.round(v));
      for (const f of cubie.faces) {
        f.n = rotVec(f.n, m.axis, m.angle).map(v => Math.round(v));
        f.u = rotVec(f.u, m.axis, m.angle).map(v => Math.round(v));
        f.v = rotVec(f.v, m.axis, m.angle).map(v => Math.round(v));
      }
    }
  }
}
