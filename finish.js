// Step 8. A Righty is four turns. The target returns to its bottom slot
// after every second Righty. Never advance into a bottom turn automatically.
let finish = null;
const cornerKey = 'cube-finish-v1';
const righty = ['R', 'U', "R'", "U'"];

function makeFinish(example) {
  if (example.infoOnly) return null;
  const parts = [];
  let corner = 1;
  for (let i = 0; i < example.moves.length;) {
    if (example.moves[i].startsWith('D')) {
      const last = !example.moves.slice(i).includes('R');
      parts.push({start:i, end:i+1, bottom:true, last, corner});
      i++;
      corner++;
      continue;
    }
    const start = i;
    if (example.moves[i] !== 'R') throw new Error('Unexpected Step 8 move');
    while (example.moves[i] === 'R') i += 4;
    for (let j = start; j < i; j += 4) {
      parts.push({start:j, end:j+4, corner, round:1+(j-start)/4, rounds:(i-start)/4});
    }
  }
  return {example, guided: !!example.guided, parts, part:parts[0], corner:1};
}

// The personal view only knows the selected sticker. Mask the other pieces
// so the user never has to match an invented scramble or front color.
function cornerExample(side) {
  const rounds = side === 'front' ? 4 : side === 'right' ? 2 : 0;
  return {
    guided:true, mask:'full_white_top', side,
    moves:Array.from({length:rounds}, () => righty).flat(),
    setup(state) {
      for (const c of state) {
        const [x,y,z] = c.pos;
        const target = x === 1 && y === -1 && z === 1;
        c.target = target;
        for (const f of c.faces) {
          if (target && ((side === 'front' && f.n[2]) || (side === 'right' && f.n[0]))) f.c = 'Y';
          else if (target) f.c = 'X';
          else if(prefs.front && c.faces.length===1 && !f.n[1]) continue;
          else if (f.n[1] === 1 && (!side || c.faces.length === 1)) f.c = 'W';
          else if (f.n[1] === -1 && c.faces.length < 3) f.c = 'Y';
          else f.c = 'X';
        }
      }
    }
  };
}

function saveCorner() {
  if (!finish?.guided) return;
  const {corner,example,part} = finish;
  try {
    sessionStorage.setItem(cornerKey, JSON.stringify({
      corner, between:finish.between, side:example.side, round:part?.round, move:moveIndex
    }));
  } catch {}
}

function restoreCorner() {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(cornerKey)); } catch {}
  const side = ['front','right'].includes(saved?.side) ? saved.side : null;
  finish = makeFinish(cornerExample(side));
  if ([1,2,3,4].includes(saved?.corner)) finish.corner = saved.corner;
  finish.between = !side && saved?.between === true;
  const part = finish.parts.find(p => p.round === saved?.round);
  if (part && Number.isInteger(saved.move) && saved.move >= part.start && saved.move <= part.end) {
    finish.part = part;
    moveIndex = saved.move;
  }
  cubies = buildStartState(finish.example);
  for (const move of finish.example.moves.slice(0, moveIndex)) applyMoveInstant(cubies, move);
}

function chooseCorner(side, number = finish.corner) {
  stopPlayback(false);
  anim = null;
  const between = number > finish.corner;
  finish = makeFinish(cornerExample(side));
  finish.between = between;
  finish.corner = number;
  moveIndex = 0;
  cubies = buildStartState(finish.example);
  saveCorner();
  resetCamera();
  renderDeck();
}

function finishCheckDown() {
  return finish?.part && !finish.part.bottom && moveIndex === finish.part.end &&
    finish.part.round === finish.part.rounds;
}

function finishPrompt() {
  const p = finish.part;
  if (p.bottom) return p.end === finish.example.moves.length ? 'Check all six faces.' :
    p.last ? 'One more bottom turn.' : 'Keep the same front face for the next corner.';
  if (p.round === p.rounds) return 'Look underneath. Is yellow facing down?';
  return p.round % 2 ? 'Keep the same grip. Repeat the four moves.' :
    'Yellow should face right. Keep the bottom still.';
}

function finishAfterMove() {
  saveCorner();
  if (moveIndex !== finish.part.end) return false;
  stopPlayback(false, true);
  if (finishCheckDown()) {
    camYaw = -0.68;
    camPitch = -0.52;
  }
  if (!finish.guided && moveIndex === finish.example.moves.length) spawnConfetti();
  renderFinish();
  if (voiceOn) speakText(finishPrompt(), true);
  return true;
}

function nextPart() {
  const next = finish.parts[finish.parts.indexOf(finish.part)+1];
  if (!next || moveIndex !== finish.part.end) return;
  finish.part = next;
  saveCorner();
  resetCamera();
  renderFinish();
}

function reviewRound() {
  const start = finish.part.start;
  confetti = [];
  jumpToMove(start);
  resetCamera();
  saveCorner();
}

function finishUndo() {
  if (anim || moveIndex <= finish.part.start) return;
  stopPlayback(false);
  const inv = invertToken(finish.example.moves[moveIndex-1]);
  startMoveAnim(inv, -1, () => {
    applyMoveInstant(cubies, inv);
    moveIndex--;
    anim = null;
    saveCorner();
    renderFinish();
  });
}

function clearCorner() {
  try { sessionStorage.removeItem(cornerKey); } catch {}
}

function finishAlign() {
  clearCorner();
  selectCase(2);
}

function finishButton(label, action, primary = false, disabled = false) {
  return `<button type="button" class="finish-btn${primary?' primary':''}" onclick="${action}"${disabled?' disabled':''}>${label}</button>`;
}

function sideIcon(front) {
  const yellow = '#fde047', gray = '#94a3b8';
  return `<svg aria-hidden="true" width="29" height="28" viewBox="0 0 30 28" stroke="#243049" stroke-linejoin="round" stroke-width="2">
    <path d="M2 2L16 7V26L2 20Z" fill="${front ? yellow : gray}"/>
    <path d="M16 7L28 2V20L16 26Z" fill="${front ? gray : yellow}"/>
  </svg>`;
}

function renderFinish() {
  const {guided, part:p, example} = finish;
  const goal = document.getElementById('stepGoal');
  const corner = guided ? finish.corner : p.corner;
  const deck = document.getElementById('finishDeck');
  const check = p && moveIndex === p.end && !anim;
  const done = check && moveIndex === example.moves.length;
  const ready = p && !check;
  document.getElementById('holdText').textContent = finishCheckDown() ? 'View from below' : 'White center up';
  document.getElementById('slowBtn').hidden = !ready;
  document.getElementById('voiceBtn').hidden = !p;
  let label = 'Corner ' + corner, title, note, actions, icon = '', strip = '', extra = '';
  if (!p) {
    goal.innerHTML = finish.between ?
      'Keep the same front face. Turn <strong>only the bottom</strong> until the next sideways yellow corner reaches the ring.' :
      corner === 1 ? STEPS[7].goal : 'Leave the bottom still. Check the <strong>same corner</strong> at the bottom front-right.';
    title = 'Which way does yellow face?';
    note = 'Check the circled corner on your own cube.';
    actions = finishButton(sideIcon(true) + 'Facing me', "chooseCorner('front')") +
      finishButton(sideIcon(false) + 'On the right', "chooseCorner('right')");
    extra = '<button class="finish-link" onclick="finishAlign()">All yellow stickers face down →</button>';
  } else if (check) {
    label = p.bottom ? (p.last ? 'Bottom row' : 'Next corner') : label + ' · Round ' + p.round + ' of ' + p.rounds;
    title = finishPrompt();
    icon = makeMoveGlyph(null);
    goal.textContent = finishCheckDown() ? 'Tilt to look underneath, then put white back on top. Keep the same side facing you.' :
      p.bottom ? 'Keep white on top. Check the bottom row against each side center.' :
      'The top may look mixed. Leave the bottom alone and keep the same side facing you.';
    note = p.bottom ? (done ? 'Each side should be one color.' : 'Check your grip before continuing.') :
      finishCheckDown() ? 'Check the bottom front-right corner.' :
      p.round % 2 ? 'The corner comes back after the next round.' : 'Two more rounds on this same corner.';
    if (guided && done) {
      actions = finishButton('Still sideways', 'chooseCorner(null)') +
        finishButton('Yes, down', finish.corner === 4 ? 'finishAlign()' : 'chooseCorner(null, finish.corner + 1)', true);
    } else if (done) {
      actions = finishButton('Replay example','selectCase(curCase)',true);
    } else {
      const next = finish.parts[finish.parts.indexOf(p)+1];
      const text = next.bottom ? (next.last ? 'Align bottom' : 'Next corner') :
        p.bottom ? 'Start corner ' + next.corner : 'Start round ' + next.round;
      actions = finishButton('Review', 'reviewRound()') + finishButton(text, 'nextPart()', true);
    }
  } else {
    const idx = anim?.dir === -1 ? moveIndex-1 : moveIndex;
    const token = example.moves[idx];
    const def = MOVE_DEFS[token];
    if (p.bottom) {
      label = p.last ? 'Align the bottom' : 'Change corners';
      goal.textContent = p.last ? 'Turn only the bottom until the side colors line up.' :
        'Keep the same side facing you. Move the next twisted corner to the bottom front-right.';
      note = 'Only the bottom row moves.';
    } else {
      label += ' · Round ' + p.round + ' of ' + p.rounds;
      goal.innerHTML = guided ? '<strong>Keep the same grip.</strong> Copy one arrow at a time. Stop after all four moves.' :
        '<strong>Example</strong> · White on top. Do four moves, then pause. Your cube may need a different number of rounds.';
      note = 'Move ' + (idx-p.start+1) + ' of 4';
      strip = '<div class="round-strip">' + righty.map((m,i) =>
        `<span class="${p.start+i===idx?'now':p.start+i<idx?'done':''}">${MOVE_DEFS[m].short}</span>`).join('') + '</div>';
    }
    title = def.title;
    icon = makeMoveGlyph(token);
    actions = finishButton('Undo', 'finishUndo()', false, !!anim || isPlaying || moveIndex===p.start) +
      finishButton(p.bottom ? 'Turn bottom' : 'One move', 'stepForward()', true, !!anim || isPlaying);
    if (!p.bottom) actions += finishButton(isPlaying ? 'Pause' : moveIndex===p.start ? 'Play 4' : 'Play rest', 'togglePlay()', false, !!anim && !isPlaying);
    if (guided && !moveIndex && !anim) {
      extra = '<button class="finish-link" onclick="chooseCorner(null)">Change yellow side</button>';
    }
  }
  deck.innerHTML = `<div class="move-now">
    ${icon ? '<div class="move-glyph">'+icon+'</div>' : ''}
    <div class="move-copy" aria-live="polite">
      <div class="move-idx">${label}</div>
      <div class="move-title">${title}</div>
      <div class="move-sub">${note}</div>
    </div>
    </div>${strip}<div class="finish-actions">${actions}</div>${extra}`;
}

function drawFinishTarget(w, h) {
  if (anim || finish.part?.bottom) return;
  const c = finish.guided ? cubies.find(c => c.target) :
    cubies.find(c => c.pos[0]===1 && c.pos[2]===1 && c.pos[1]===-1);
  if (!c || (!finish.guided && (moveIndex-finish.part.start || finish.part.round%2===0) && !finishCheckDown())) return;
  const point = finishCheckDown() ? [1, -1.49, 1] : c.pos.map(v => v*1.16);
  const pt = projectPoint(point, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(pt.x,pt.y,Math.min(w,h)*0.108,0,Math.PI*2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#0f7651';
  ctx.lineWidth = 3;
  ctx.setLineDash([5,3]);
  ctx.stroke();
  ctx.restore();
}
