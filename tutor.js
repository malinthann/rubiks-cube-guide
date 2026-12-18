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

/* ── 2. Exact 8-Step Curriculum + Every Stuck-Case Fix ─── */
function openStuckSheet() {
  stopPlayback();
  document.getElementById('sheetBody').scrollTop = 0;
  document.getElementById('stuckBackdrop').classList.add('open');
  document.querySelector('.sheet-close').focus({preventScroll:true});
}

function closeStuckSheet() {
  document.getElementById('stuckBackdrop').classList.remove('open');
  document.querySelector('.top-actions button').focus({preventScroll:true});
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('stuckBackdrop').classList.contains('open')) closeStuckSheet();
});

function launchFixDemo(caseIdx) {
  closeStuckSheet();
  selectCase(caseIdx);
  if (!finish?.guided && getActiveCase().moves.length > 0) {
    playTimer = setTimeout(togglePlay, 220);
  }
}

/* ── 3. SoupTimmy Crisp 3x3 Move Icon (Light Studio) ───── */
function makeMoveGlyph(code) {
  if (!code) {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  }
  if (code === 'y' || code === "y'") {
    const path = code === 'y'
      ? '<path d="M19 12a7 7 0 1 0-2 5"/><polyline points="6 8 4 13 9 14"/>'
      : '<path d="M5 12a7 7 0 1 1 2 5"/><polyline points="18 8 20 13 15 14"/>';
    return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  }
  const specs = {
    "R":   [[2,5,8], "up",    ""],
    "R'":  [[2,5,8], "down",  ""],
    "L'":  [[0,3,6], "up",    ""],
    "L":   [[0,3,6], "down",  ""],
    "U":   [[0,1,2], "left",  ""],
    "U'":  [[0,1,2], "right", ""],
    "U2":  [[0,1,2], "left",  "2×"],
    "D":   [[6,7,8], "right", ""],
    "D'":  [[6,7,8], "left",  ""],
    "F":   [[0,1,2,3,4,5,6,7,8], "cw",  ""],
    "F'":  [[0,1,2,3,4,5,6,7,8], "ccw", ""],
    "F2":  [[0,1,2,3,4,5,6,7,8], "cw",  "2×"],
  };
  const [cells, dir, mult] = specs[code];
  let rects = '';
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3), c = i % 3;
    const on = cells.includes(i);
    rects += `<rect x="${2+c*10}" y="${2+r*10}" width="8.5" height="8.5" rx="1.8" fill="${on?'#22c55e':'#dbe2ea'}" stroke="${on?'#15803d':'#94a3b8'}" stroke-width="0.9"/>`;
  }
  const arrows = {
    up:    '<path d="M44 27 V7 M38.5 12.5 L44 6.5 L49.5 12.5" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    down:  '<path d="M44 7 V27 M38.5 21.5 L44 27.5 L49.5 21.5" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    left:  '<path d="M52 17 H37 M42.5 11.5 L36.5 17 L42.5 22.5" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    right: '<path d="M36 17 H51 M45.5 11.5 L51.5 17 L45.5 22.5" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    cw:    '<path d="M39 12 A7.5 7.5 0 1 1 40 22.5" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/><polygon points="39,25.5 36.5,19 43,21" fill="#16a34a"/>',
    ccw:   '<path d="M49 12 A7.5 7.5 0 1 0 48 22.5" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/><polygon points="49,25.5 51.5,19 45,21" fill="#16a34a"/>',
  };
  const w = mult ? 68 : 56;
  const mtxt = mult ? `<text x="60.5" y="21" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d" font-family="Inter, sans-serif">${mult}</text>` : '';
  return `<svg width="${w}" height="34" viewBox="0 0 ${w} 34">${rects}${arrows[dir]}${mtxt}</svg>`;
}

/* ── 4. State & Controls ───────────────────────────────── */
let curStep = 0, curCase = 0, cubies = [], moveIndex = 0;
let isPlaying = false, slowMode = false, voiceOn = false, anim = null, playTimer = null, vidOpen = false;
let camYaw = -0.58, camPitch = 0.44, confetti = [];

const SVG_VOL_ON  = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
const SVG_VOL_OFF = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';

function speakText(text, queue = false) {
  if (!voiceOn || !('speechSynthesis' in window) || !text) return;
  try {
    if (!queue) window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = slowMode ? 0.9 : 1.08;
    u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function toggleVoice() {
  voiceOn = !voiceOn;
  rememberSettings();
  const btn = document.getElementById('voiceBtn');
  btn.classList.toggle('on', voiceOn);
  document.getElementById('voiceIcon').innerHTML = voiceOn ? SVG_VOL_ON : SVG_VOL_OFF;
  if (voiceOn) {
    // Unlock iOS/Safari audio immediately on tap
    const cObj = getActiveCase();
    const tok = cObj.moves[moveIndex];
    if (finish?.part && moveIndex === finish.part.end) speakText(finishPrompt());
    else speakText(tok ? MOVE_DEFS[tok].speak : 'Voice on');
  } else if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

const canvas = document.getElementById('cubeCanvas');
const ctx = canvas.getContext('2d');

const SVG_PLAY  = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const SVG_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1"/><rect x="13.5" y="4" width="4.5" height="16" rx="1"/></svg>';
const SVG_REPLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

function getActiveCase() {
  return finish?.example ?? STEPS[curStep].cases[curCase];
}

function resetCamera() {
  requestDraw();
  const id = STEPS[curStep].id;
  const cObj = getActiveCase();
  // On Step 7 "What is Good?" explainer, show a straight front-top view so BOTH Front-Left (GOOD) and Front-Right (BAD) are crystal clear!
  if (id === 7 && cObj && cObj.infoGlyph === 'goodbad') {
    camYaw = 0.0;
    camPitch = 0.48;
    return;
  }
  if (finish?.guided || finishCheckDown()) {
    camYaw = -0.68;
    camPitch = finishCheckDown() ? -0.52 : 0.34;
    return;
  }
  camYaw = -0.58;
  camPitch = id === 5 ? 0.72 : (id === 7 ? 0.56 : (id === 8 ? 0.36 : 0.44));
}

function toggleSlow() {
  slowMode = !slowMode;
  rememberSettings();
  const b = document.getElementById('slowBtn');
  b.classList.toggle('on', slowMode);
}

function closeVideo() {
  vidOpen = false;
  const d = document.getElementById('vidDrawer');
  d.classList.remove('open');
  d.innerHTML = '';
  document.getElementById('vidToggleBtn').classList.remove('active-vid');
}

function toggleVideo() {
  if (vidOpen) { closeVideo(); return; }
  vidOpen = true;
  const st = STEPS[curStep];
  const d = document.getElementById('vidDrawer');
  d.innerHTML = `<iframe title="Cube tutorial, step ${st.id}" src="https://www.youtube-nocookie.com/embed/iAa7_mDgjTw?start=${st.ytStart}&end=${st.ytEnd}&autoplay=1&playsinline=1&rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  d.classList.add('open');
  document.getElementById('vidToggleBtn').classList.add('active-vid');
}

function buildStartState(cObj) {
  const state = createTargetCube(cObj.mask);
  if (cObj.setup) {
    cObj.setup(state);
    return state;
  }
  if (cObj.extraUndo) {
    for (let i = cObj.extraUndo.length - 1; i >= 0; i--) applyMoveInstant(state, invertToken(cObj.extraUndo[i]));
  }
  for (let i = cObj.moves.length - 1; i >= 0; i--) applyMoveInstant(state, invertToken(cObj.moves[i]));
  return state;
}

function updatePlayButton() {
  if (finish) { renderFinish(); return; }
  const b = document.getElementById('btnPlay');
  const total = getActiveCase().moves.length;
  b.classList.toggle('playing', isPlaying);
  if (isPlaying) {
    b.innerHTML = `${SVG_PAUSE}<span>Pause</span>`;
  } else if (moveIndex >= total) {
    b.innerHTML = `${SVG_REPLAY}<span>Replay</span>`;
  } else {
    b.innerHTML = `${SVG_PLAY}<span>Play</span>`;
  }
}

function stopPlayback(updateButton = true, keepVoice = false) {
  isPlaying = false;
  clearTimeout(playTimer);
  if (!keepVoice && voiceOn && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  if (updateButton) updatePlayButton();
}

function renderCases() {
  const cases = STEPS[curStep].cases;
  const bar = document.getElementById('caseBar');
  if (cases.length <= 1) { bar.style.display = 'none'; return; }
  bar.style.display = 'flex';
  if (bar.dataset.step !== String(curStep)) {
    bar.dataset.step = curStep;
    const order = STEPS[curStep].caseOrder || cases.map((_, i) => i);
    bar.innerHTML = order.map(i =>
      `<button type="button" class="seg-btn" data-case="${i}" onclick="selectCase(${i})">${cases[i].label}</button>`
    ).join('');
  }
  for (const button of bar.children) {
    const i = Number(button.dataset.case);
    button.classList.toggle('active', i === curCase);
    button.setAttribute('aria-pressed', i === curCase);
  }
}

function checkpoint() {
  if (curStep === 6 && curCase === 2) return "All four fit? Go to Step 8. Otherwise, check the side colors in Step 6.";
  if (curStep === 3 && curCase === 2) return "Find the lifted edge on top. Match its side color and insert it left or right.";
  if (curStep === 5 && curCase === 2) return "Two matches? Choose Neighbors or Opposite. Four? Go to Step 7.";
  if (curStep === 4) return [
    "Turn the whole cube until the L points back and left. Choose L shape.",
    "Hold the line left to right. Choose Line.",
    "All four yellow edges face up. Now match their side colors."
  ][curCase];
  return STEPS[curStep].check;
}

function renderDeck() {
  const cObj = getActiveCase();
  const total = cObj.moves.length;
  if (curStep === 5 && curCase === 1) {
    document.getElementById('holdText').textContent = moveIndex >= 10 ? STEPS[curStep].hold : moveIndex >= 8 ? 'Yellow on top' : cObj.overrideHold;
  }
  if (curStep === 6 && curCase === 3) {
    document.getElementById('holdText').textContent = moveIndex >= 9 ? 'Yellow on top' : cObj.overrideHold;
  }
  document.getElementById('voiceBtn').hidden = !!cObj.infoOnly;
  document.getElementById('slowBtn').hidden = !!cObj.infoOnly;
  document.getElementById('moveDeck').hidden = !!finish;
  document.getElementById('finishDeck').hidden = !finish;
  if (finish) { renderFinish(); return; }
  const controlsEl = document.querySelector('.controls');
  const strip = document.getElementById('seqStrip');

  if (cObj.infoOnly || total === 0) {
    strip.replaceChildren();
    delete strip.dataset.case;
    document.getElementById('moveIdx').textContent = '';
    document.getElementById('moveTitle').textContent = cObj.infoTitle || 'Quick fix';
    document.getElementById('moveSub').textContent = cObj.infoSub || '';
    document.getElementById('moveGlyph').innerHTML = cObj.infoGlyph === 'goodbad'
      ? '<svg width="34" height="34" viewBox="0 0 36 36"><circle cx="11" cy="18" r="9" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><path d="M7.5 18l2.5 2.5 4.5-5" fill="none" stroke="#16a34a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="18" r="9" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><path d="M22 15l6 6M28 15l-6 6" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/></svg>'
      : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    strip.style.display = 'none';
    controlsEl.style.display = 'none';
    return;
  }

  strip.style.display = total > 1 ? 'flex' : 'none';
  controlsEl.classList.toggle('single', total === 1);
  controlsEl.style.display = 'flex';
  const idx = anim ? (anim.dir === 1 ? moveIndex : moveIndex - 1) : (moveIndex < total ? moveIndex : total - 1);
  const tok = cObj.moves[idx];
  const def = MOVE_DEFS[tok];

  if (moveIndex >= total && !anim) {
    document.getElementById('moveIdx').textContent = '';
    document.getElementById('moveTitle').textContent = curStep === 7 ? 'Check all six faces' : 'Check your cube';
    document.getElementById('moveSub').textContent = checkpoint();
    document.getElementById('moveGlyph').innerHTML = makeMoveGlyph(null);
  } else {
    document.getElementById('moveIdx').textContent = total === 1 ? '' : `Move ${idx + 1} of ${total}`;
    document.getElementById('moveTitle').textContent = def.title;
    document.getElementById('moveSub').textContent = cObj.cues?.[idx] || def.sub;
    document.getElementById('moveGlyph').innerHTML = makeMoveGlyph(tok);
  }

  if (strip.dataset.case !== `${curStep}-${curCase}`) {
    strip.dataset.case = `${curStep}-${curCase}`;
    strip.innerHTML = cObj.moves.map((t, i) =>
      `<button type="button" class="mchip" onclick="jumpToMove(${i})">${i+1}. ${MOVE_DEFS[t].short}</button>`
    ).join('');
  }
  for (let i = 0; i < total; i++) {
    strip.children[i].classList.toggle('done', i < moveIndex);
    strip.children[i].classList.toggle('now', i === moveIndex);
  }
  // Only move the horizontal strip. scrollIntoView also scrolls the entire page.
  if (moveIndex === 0) strip.scrollLeft = 0;
  else if (moveIndex < total) revealTab(strip.children[moveIndex]);

  document.getElementById('btnPrevMove').disabled = (moveIndex === 0 && !anim);
  document.getElementById('btnNextMove').disabled = (moveIndex >= total && !anim);
  updatePlayButton();
}

function selectCase(idx) {
  stopPlayback(false);
  anim = null;
  confetti = [];
  curCase = idx;
  finish = curStep === 7 ? makeFinish(STEPS[curStep].cases[idx]) : null;
  if (location.protocol.startsWith('http')) {
    const url = new URL(location.href);
    if (idx !== (STEPS[curStep].defaultCase ?? 0)) url.searchParams.set('demo', idx);
    else url.searchParams.delete('demo');
    if (url.href !== location.href) {
      // Rapid taps can exceed the browser's history write limit. Keep the controls usable.
      try { history.replaceState(null, '', url); } catch {}
    }
  }
  const st = STEPS[curStep];
  const cObj = getActiveCase();

  const caseGoals = {
    3: [null, null, 'Hold the misplaced white corner at the <strong>bottom front-right</strong>. Do Righty once to lift it out.'],
    4: [null, null, 'Do <strong>Going right</strong> once to bring the stuck middle edge up to the top.'],
    6: [null, 'Do Sune. Turn the top to find two neighbors. Put them at <strong>back and right</strong> and repeat Sune.',
        'Turn the top a quarter turn at a time until two or four sides match.'],
    7: [null, 'Hold the good corner at the <strong>top front-left</strong>. Do Niklas once, then check all four corners.',
        'Start with one good corner at the <strong>top front-left</strong>. Repeat only if one still fits after round one.',
        'Do Niklas once with yellow on top. Bring the new good corner to the <strong>top front-left</strong> and repeat.'],
    8: [null, null, 'Once yellow faces down, turn <strong>only the bottom</strong> until the sides match.',
        'A single twisted corner cannot be fixed with normal turns.']
  };
  document.getElementById('stepGoal').innerHTML = caseGoals[st.id]?.[idx] || st.goal;
  const tag = document.getElementById('holdTag');
  document.getElementById('holdText').textContent = cObj.overrideHold || st.hold;
  tag.classList.toggle('warn', !!st.holdWarn);

  cubies = buildStartState(cObj);
  moveIndex = 0;
  if (finish?.guided) restoreCorner();
  resetCamera();
  renderCases();
  renderDeck();
}

function replayCase() {
  selectCase(curCase);
  togglePlay();
}

function jumpToMove(targetIdx) {
  stopPlayback();
  anim = null;
  const cObj = getActiveCase();
  cubies = buildStartState(cObj);
  for (let i = 0; i < targetIdx; i++) applyMoveInstant(cubies, cObj.moves[i]);
  moveIndex = targetIdx;
  requestDraw();
  renderDeck();
}

function startMoveAnim(tok, dir, onDone) {
  requestDraw();
  const m = MOVE_DEFS[tok];
  const baseDur = Math.abs(m.angle) > 2 ? 540 : 400;
  if (dir === 1 && voiceOn) speakText(m.speak);
  anim = { tok, dir, startTime: performance.now(), duration: slowMode ? baseDur * 1.85 : baseDur, onDone };
  renderDeck();
}

function stepForward(auto = false) {
  if (anim || (finish && (!finish.part || moveIndex >= finish.part.end))) return;
  const cObj = getActiveCase();
  if (moveIndex >= cObj.moves.length) { stopPlayback(); return; }
  const tok = cObj.moves[moveIndex];
  startMoveAnim(tok, 1, () => {
    applyMoveInstant(cubies, tok);
    moveIndex++;
    anim = null;
    if (finish && finishAfterMove()) return;
    renderDeck();

    if (moveIndex >= cObj.moves.length) {
      stopPlayback();
      if (curStep === 7) spawnConfetti();
      if (voiceOn) speakText(checkpoint());
    } else if (auto && isPlaying) {
      const pause = voiceOn ? (slowMode ? 900 : 620) : (slowMode ? 480 : 230);
      playTimer = setTimeout(() => stepForward(true), pause);
    }
  });
}

function stepBackward() {
  if (anim || moveIndex <= 0) return;
  stopPlayback();
  const tok = getActiveCase().moves[moveIndex - 1];
  const inv = invertToken(tok);
  startMoveAnim(inv, -1, () => {
    applyMoveInstant(cubies, inv);
    moveIndex--;
    anim = null;
    renderDeck();
  });
}

function togglePlay() {
  clearTimeout(playTimer);
  if (isPlaying) { stopPlayback(); return; }
  const cObj = getActiveCase();
  if (finish && (!finish.part || moveIndex >= finish.part.end)) return;
  if (moveIndex >= cObj.moves.length) {
    cubies = buildStartState(cObj);
    moveIndex = 0;
    renderDeck();
  }
  isPlaying = true;
  updatePlayButton();
  stepForward(true);
}

function spawnConfetti() {
  const cols = ['#fde047', '#22c55e', '#3b82f6', '#ef4444', '#f97316'];
  confetti = Array.from({ length: 65 }, () => ({
    x: canvas.clientWidth / 2, y: canvas.clientHeight / 2,
    vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.85) * 9,
    size: 4 + Math.random() * 5, color: cols[Math.floor(Math.random() * cols.length)],
    life: 1.0, rot: Math.random() * 6
  }));
}

/* ── 5. Touch / Pointer 3D Orbit ───────────────────────── */
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if (!dragging) return;
  camYaw += (e.clientX - lastX) * 0.011;
  camPitch = Math.max(-1.25, Math.min(1.25, camPitch + (e.clientY - lastY) * 0.011));
  lastX = e.clientX; lastY = e.clientY;
  requestDraw();
});
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });

/* ── 6. Studio 3D Renderer ─────────────────────────────── */
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function projectPoint(p, w, h) {
  let q = rotVec(p, 'y', camYaw);
  q = rotVec(q, 'x', camPitch);
  const dist = 7.6;
  const fov = Math.min(w, h) * 1.2;
  const scale = fov / (dist - q[2]);
  return { x: w / 2 + q[0] * scale, y: h / 2 - q[1] * scale - 6, z: q[2] };
}

function shadeHex(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

function drawRoundedQuad(pts, fill, stroke, lw) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % 4], pPrev = pts[(i + 3) % 4];
    const r = 0.15;
    const ax = p0.x + (pPrev.x - p0.x) * r, ay = p0.y + (pPrev.y - p0.y) * r;
    const bx = p0.x + (p1.x - p0.x) * r,    by = p0.y + (p1.y - p0.y) * r;
    if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
    ctx.quadraticCurveTo(p0.x, p0.y, bx, by);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Coalesce input events into one paint. Nothing runs while the cube is still.
let framePending = false;
function requestDraw() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(renderFrame);
}
window.addEventListener('resize', requestDraw);
window.addEventListener('pageshow', requestDraw);
if ('ResizeObserver' in window) new ResizeObserver(requestDraw).observe(canvas);

function renderFrame(now) {
  framePending = false;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Soft studio desk contact shadow
  const grad = ctx.createRadialGradient(w / 2, h * 0.82, 6, w / 2, h * 0.82, 108);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.82, 108, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  let animAxis = null, animLayer = 0, animAngle = 0;
  if (anim) {
    const t = Math.max(0, (now - anim.startTime) / anim.duration);
    if (t >= 1) {
      // onDone commits the turn. Drawing the transform again would flash a double turn.
      anim.onDone();
    } else {
      const m = MOVE_DEFS[anim.tok];
      animAxis = m.axis; animLayer = m.layer;
      animAngle = m.angle * easeInOutCubic(t);
    }
  }

  const quads = [];
  const half = 0.48, sHalf = 0.42;
  const lightDir = [0.35, 0.9, 0.55];
  const lLen = Math.hypot(...lightDir);

  for (const cubie of cubies) {
    const ai = animAxis === 'x' ? 0 : (animAxis === 'y' ? 1 : 2);
    const turning = animAxis && (animLayer === 0 || Math.round(cubie.pos[ai]) === animLayer);
    const pos = turning ? rotVec(cubie.pos, animAxis, animAngle) : cubie.pos;

    for (const bf of BASE_FACES) {
      const n0 = turning ? rotVec(bf.n, animAxis, animAngle) : bf.n;
      const u0 = turning ? rotVec(bf.u, animAxis, animAngle) : bf.u;
      const v0 = turning ? rotVec(bf.v, animAxis, animAngle) : bf.v;
      let nv = rotVec(rotVec(n0, 'y', camYaw), 'x', camPitch);
      if (nv[2] < -0.08) continue;

      const corners = [[-half,-half],[half,-half],[half,half],[-half,half]].map(([du,dv]) => projectPoint([
        pos[0] + n0[0]*half + u0[0]*du + v0[0]*dv,
        pos[1] + n0[1]*half + u0[1]*du + v0[1]*dv,
        pos[2] + n0[2]*half + u0[2]*du + v0[2]*dv,
      ], w, h));
      quads.push({
        z: (corners[0].z+corners[1].z+corners[2].z+corners[3].z)/4 - 0.002,
        pts: corners, fill: '#1e293b', stroke: '#0f172a', lw: 0.9
      });
    }

    for (const f of cubie.faces) {
      const n0 = turning ? rotVec(f.n, animAxis, animAngle) : f.n;
      const u0 = turning ? rotVec(f.u, animAxis, animAngle) : f.u;
      const v0 = turning ? rotVec(f.v, animAxis, animAngle) : f.v;
      let nv = rotVec(rotVec(n0, 'y', camYaw), 'x', camPitch);
      if (nv[2] < -0.05) continue;

      const dot = (nv[0]*lightDir[0] + nv[1]*lightDir[1] + nv[2]*lightDir[2]) / lLen;
      const shade = 0.84 + Math.max(0, dot) * 0.2;
      const hex = STICKER_HEX[f.c] || '#cbd5e1';

      const corners = [[-sHalf,-sHalf],[sHalf,-sHalf],[sHalf,sHalf],[-sHalf,sHalf]].map(([du,dv]) => projectPoint([
        pos[0] + n0[0]*(half+0.008) + u0[0]*du + v0[0]*dv,
        pos[1] + n0[1]*(half+0.008) + u0[1]*du + v0[1]*dv,
        pos[2] + n0[2]*(half+0.008) + u0[2]*du + v0[2]*dv,
      ], w, h));
      quads.push({
        z: (corners[0].z+corners[1].z+corners[2].z+corners[3].z)/4 + 0.004,
        pts: corners,
        fill: shadeHex(hex, shade),
        stroke: turning ? 'rgba(22,163,74,0.55)' : 'rgba(15,23,42,0.14)',
        lw: turning ? 1.6 : 0.8
      });
    }
  }

  quads.sort((a, b) => a.z - b.z);
  for (const q of quads) drawRoundedQuad(q.pts, q.fill, q.stroke, q.lw);

  // Glowing 3D directional arrow painted right over the active slice!
  if (finish) drawFinishTarget(w, h);
  if (!finish || (finish.part && moveIndex < finish.part.end)) draw3DMoveArrow(w, h);

  // Floating 3D corner callout badges (e.g. ✓ GOOD vs ✕ BAD on Step 7!)
  draw3DCornerBadges(w, h);

  if (confetti.length) {
    for (const p of confetti) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.rot += 0.14; p.life -= 0.012;
      if (p.life > 0) {
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
        ctx.restore();
      }
    }
    confetti = confetti.filter(p => p.life > 0);
  }
  if (anim || confetti.length) requestDraw();
}

/* ── 7. Glowing 3D Move Arrow Directly on the Cube ─────── */
function get3DArrowPath(tok) {
  const zF = 1.66;
  const pts = [];
  let badge = null;
  let color = '#16a34a';

  if (tok === 'R' || tok === "R'") {
    const y0 = tok === 'R' ? -0.92 : 0.92, y1 = -y0;
    for (let i = 0; i <= 10; i++) pts.push([1.0, y0 + (y1 - y0) * (i / 10), zF]);
  } else if (tok === "L'" || tok === 'L') {
    const y0 = tok === "L'" ? -0.92 : 0.92, y1 = -y0;
    for (let i = 0; i <= 10; i++) pts.push([-1.0, y0 + (y1 - y0) * (i / 10), zF]);
  } else if (tok === 'U' || tok === "U'" || tok === 'U2') {
    const x0 = tok === "U'" ? -0.95 : 0.95, x1 = -x0;
    for (let i = 0; i <= 10; i++) pts.push([x0 + (x1 - x0) * (i / 10), 1.0, zF]);
    if (tok === 'U2') badge = '2×';
  } else if (tok === 'D' || tok === "D'") {
    const x0 = tok === 'D' ? -0.95 : 0.95, x1 = -x0;
    for (let i = 0; i <= 10; i++) pts.push([x0 + (x1 - x0) * (i / 10), -1.0, zF]);
  } else if (tok === 'F' || tok === "F'" || tok === 'F2') {
    // Sweeping arc on the front face
    const r = 1.08;
    const a0 = tok === "F'" ? 0.35 * Math.PI : 0.68 * Math.PI;
    const a1 = tok === "F'" ? 1.12 * Math.PI : -0.12 * Math.PI;
    for (let i = 0; i <= 14; i++) {
      const a = a0 + (a1 - a0) * (i / 14);
      pts.push([Math.cos(a) * r, Math.sin(a) * r, zF]);
    }
    if (tok === 'F2') badge = '2×';
  } else if (tok === 'y' || tok === "y'") {
    color = '#2563eb';
    const r = 1.98;
    const a0 = tok === 'y' ? 0.68 : -0.68;
    const a1 = -a0;
    for (let i = 0; i <= 14; i++) {
      const a = a0 + (a1 - a0) * (i / 14);
      pts.push([Math.sin(a) * r, 0, Math.cos(a) * r]);
    }
  }
  return { pts, badge, color };
}

function draw3DMoveArrow(w, h) {
  const cObj = getActiveCase();
  if (!cObj) return;
  const tok = anim ? (anim.dir === 1 ? anim.tok : null) : (moveIndex < cObj.moves.length ? cObj.moves[moveIndex] : null);
  if (!tok) return;

  const { pts, badge, color } = get3DArrowPath(tok);
  if (pts.length < 2) return;

  const proj = pts.map(p => projectPoint(p, w, h));

  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Crisp white halo so arrow pops against ANY cube color (even green!)
  ctx.beginPath();
  ctx.moveTo(proj[0].x, proj[0].y);
  for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i].x, proj[i].y);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 11.5;
  ctx.stroke();

  // Vibrant emerald / blue arrow shaft
  ctx.strokeStyle = color;
  ctx.lineWidth = 5.6;
  ctx.stroke();

  // Crisp arrowhead aligned to final projected segment
  const tip = proj[proj.length - 1];
  const prev = proj[proj.length - 2];
  const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  const headLen = 15, headW = 10;

  const drawHead = (scale, fill) => {
    const L = headLen * scale, W = headW * scale;
    const bx = tip.x - Math.cos(ang) * (L * 0.72);
    const by = tip.y - Math.sin(ang) * (L * 0.72);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    ctx.beginPath();
    ctx.moveTo(tip.x + Math.cos(ang) * (L * 0.32), tip.y + Math.sin(ang) * (L * 0.32));
    ctx.lineTo(bx + nx * W, by + ny * W);
    ctx.lineTo(bx - nx * W, by - ny * W);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  drawHead(1.32, 'rgba(255, 255, 255, 0.95)');
  drawHead(1.0, color);

  // Optional 2x pill badge for U2 / F2
  if (badge) {
    const mid = proj[Math.floor(proj.length / 2)];
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(mid.x - 16, mid.y - 26, 32, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = '800 12px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, mid.x, mid.y - 14.5);
  }
  ctx.restore();
}

function draw3DCornerBadges(w, h) {
  const cObj = getActiveCase();
  if (!cObj || !cObj.cornerBadges || anim || moveIndex % 8 !== 0) return;

  for (const b of cObj.cornerBadges) {
    const [x, y, z] = b.pos;
    // Project corner center and slightly elevated label anchor
    const cPt = projectPoint([x * 1.12, y * 1.12, z * 1.12], w, h);
    const lPt = projectPoint([x * 1.55, y * 1.85, z * 1.35], w, h);

    ctx.save();
    // Dashed glowing target ring right over the corner cubie
    ctx.beginPath();
    ctx.arc(cPt.x, cPt.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Connector stem
    ctx.beginPath();
    ctx.moveTo(cPt.x, cPt.y - 26);
    ctx.lineTo(lPt.x, lPt.y + 11);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crisp floating pill label
    ctx.font = '800 11.5px Inter, -apple-system, sans-serif';
    const tw = ctx.measureText(b.text).width;
    const pw = tw + 18, ph = 24;
    ctx.fillStyle = b.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(lPt.x - pw / 2, lPt.y - ph / 2, pw, ph, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, lPt.x, lPt.y + 0.5);
    ctx.restore();
  }
}

// Keep playback preferences when following a step link in this tab.
function rememberSettings() {
  try { sessionStorage.setItem('cube-playback', JSON.stringify({voiceOn,slowMode})); } catch {}
}
try {
  const saved = JSON.parse(sessionStorage.getItem('cube-playback'));
  if (saved?.voiceOn) {
    voiceOn = true;
    document.getElementById('voiceBtn').classList.add('on');
    document.getElementById('voiceIcon').innerHTML = SVG_VOL_ON;
  }
  if (saved?.slowMode) toggleSlow();
} catch {}

// Real links still work on a cold load, with scripts disabled, and in a new tab.
const tabs = [...document.querySelectorAll('#stepTabs a')];
const homeURL = new URL('./', location.href);
const routes = new Map();
if (location.protocol.startsWith('http') && typeof TUTOR_ROUTES !== 'undefined') {
  for (const [path, route] of Object.entries(TUTOR_ROUTES)) {
    routes.set(new URL(path, homeURL).pathname, route);
  }
  routes.set(new URL('index.html', homeURL).pathname, TUTOR_ROUTES['']);
}

function revealTab(tab) {
  // Keep the row still under the user's finger. Only scroll a clipped tab into view.
  const bar = tab.parentElement;
  const bounds = bar.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  if (item.left < bounds.left || item.right > bounds.right) {
    bar.scrollLeft += item.left - bounds.left + (item.width - bounds.width) / 2;
  }
}

function updateMetadata({data, width, height, alt}) {
  document.title = data.name;
  document.querySelector('link[rel="canonical"]').href = data.url;
  document.querySelector('meta[name="description"]').content = data.description;
  const og = {title:data.name, description:data.description, url:data.url, image:data.image,
    'image:width':width, 'image:height':height, 'image:alt':alt};
  for (const [key, value] of Object.entries(og)) {
    document.querySelector(`meta[property="og:${key}"]`).content = value;
  }
  document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify(data);
}

function demoFromURL(url) {
  const step = STEPS[curStep];
  const demo = Number(url.searchParams.get('demo') ?? step.defaultCase);
  return Number.isInteger(demo) && step.cases[demo] ? demo : (step.defaultCase ?? 0);
}

function showRoute(route, url) {
  if (vidOpen) closeVideo();
  if (document.getElementById('stuckBackdrop').classList.contains('open')) closeStuckSheet();
  dragging = false;
  curStep = route.id - 1;
  document.body.dataset.step = route.id;
  const step = STEPS[curStep];
  tabs.forEach((tab, i) => {
    tab.classList.toggle('active', i === curStep);
    if (i === curStep) tab.setAttribute('aria-current', 'step');
    else tab.removeAttribute('aria-current');
  });
  document.getElementById('stepTitle').textContent = route.heading;
  document.getElementById('sheetTitle').textContent = step.title;
  document.getElementById('sheetBody').innerHTML = route.guide ?? routes.get(tabs[0].pathname).guide;
  document.querySelector('.bot-inner').innerHTML = route.bottom;
  document.querySelector('.overview')?.remove();
  if (route.overview) document.querySelector('.app').insertAdjacentHTML('beforeend', route.overview);
  updateMetadata(route);
  selectCase(demoFromURL(url));
  revealTab(tabs[curStep]);
  window.scrollTo(0, 0);
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  const route = routes.get(url.pathname);
  if (!route || url.origin !== location.origin || url.hash) return;
  if (curStep === 7 && link.matches('.bnav.next')) clearCorner();
  if (url.href === location.href) {
    event.preventDefault();
    return;
  }
  // If a browser refuses a history update, let the native link handle it.
  try { history.pushState(null, '', url); } catch { return; }
  event.preventDefault();
  showRoute(route, url);
  if (event.detail === 0) document.getElementById('stepTitle').focus({preventScroll:true});
});

window.addEventListener('popstate', () => {
  const route = routes.get(location.pathname);
  if (route) showRoute(route, new URL(location.href));
});

const initialURL = new URL(location.href);
const oldStep = Number(initialURL.searchParams.get('step'));
curStep = Number(document.body.dataset.step) - 1;
if (Number.isInteger(oldStep) && tabs[oldStep - 1]) {
  initialURL.searchParams.delete('step');
  const target = new URL(tabs[oldStep - 1].href);
  target.search = initialURL.search;
  const route = routes.get(target.pathname);
  if (route) {
    history.replaceState(null, '', target);
    showRoute(route, target);
  } else {
    location.replace(target);
  }
} else {
  selectCase(demoFromURL(initialURL));
  revealTab(tabs[curStep]);
}
