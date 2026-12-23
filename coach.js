// A lesson, a rescue and a drill all use the same move engine.
const el = (id) => document.getElementById(id);
const panel = el('tools');
const content = el('toolBody');
let run = null,
  picks;
function finishButton(label, action, primary = false, disabled = false) {
  return `<button type="button" class="finish-btn${primary ? ' primary' : ''}" onclick="${action}"${disabled ? ' disabled' : ''}>${label}</button>`;
}
const button = (label, action, active = false, off = false) =>
  finishButton(label, action.replaceAll('"', '&quot;'), active, off);
const row = (...buttons) => '<div class="finish-actions">' + buttons.join('') + '</div>';
function panelPage(title, html) {
  stopPlayback();
  el('toolTitle').textContent = title;
  content.innerHTML = html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
const swatch = (c) =>
  `<i aria-hidden="true" class="paint ${c}" style="background:${STICKER_HEX[c]}">${c}</i>`;
function palette(selected, fn, list = ring) {
  return (
    '<div class="palette">' +
    [...list]
      .map(
        (c) =>
          `<button aria-pressed="${selected.includes(c)}" onclick="${fn}('${c}')">${swatch(c)}${colors[c]}</button>`,
      )
      .join('') +
    '</div>'
  );
}
function recolor(s, want) {
  if (!ring.includes(want) || !want) return s;
  if (sticker(at(s, 0, 0, 1), 2) === 'X') {
    for (const c of s)
      if (c.faces.length === 1 && !c.pos[1]) {
        const [x, , z] = c.pos;
        c.faces[0].c = z === 1 ? 'G' : z === -1 ? 'B' : x === 1 ? 'O' : 'R';
      }
  }
  const offset = ring.indexOf(want) - ring.indexOf(sticker(at(s, 0, 0, 1), 2));
  for (const c of s)
    for (const f of c.faces) if (ring.includes(f.c)) f.c = ring[(ring.indexOf(f.c) + offset + 4) % 4];
  return s;
}
function exampleState(step, index, front) {
  const e = STEPS[step - 1].cases[index],
    s = createTargetCube(e.mask);
  if (e.setup) e.setup(s);
  else turns(s, [...(e.extraUndo || []), ...e.moves].reverse().map(invertToken));
  return recolor(s, front);
}
function coach() {
  picks = { step: curStep + 1, front: prefs.front || 'G', set: [], entries: [], pair: [] };
  pickPage();
}
function chooseFront(c) {
  picks.front = c;
  picks.entries = [];
  picks.pair = [];
  picks.left = null;
  pickPage();
}
function togglePick(n) {
  const a = picks.set;
  if (a.includes(n)) a.splice(a.indexOf(n), 1);
  else a.push(n);
  pickPage();
}
function coachNext() {
  panel.close();
  tabs[curStep + 1].click();
}
function pickPage() {
  const { step, front, set, entries, pair, left } = picks;
  const frontChoice = '<h3>Front center · yellow on top</h3>' + palette(front, 'chooseFront');
  let html = frontChoice;
  if (step === 4) {
    html =
      '<p>Turn the top until the front sticker of a non-yellow edge matches its center.</p>' +
      frontChoice +
      '<h3>Top sticker of that same edge</h3>' +
      palette('', 'insertEdge', near(front)) +
      button('No usable edge on top', 'insertEdge(null)');
  }
  if (step === 5 || step === 6) {
    const cross = step === 5;
    const n = set.length;
    html =
      '<p>' +
      (cross
        ? 'Look straight down. Tap each edge that shows yellow on top. Leave the corners alone.'
        : 'Tap each side where the top middle sticker matches its center. Check the back too.') +
      '</p>' +
      '<div class="pattern">' +
      [null, 2, null, 3, -1, 1, null, 0, null]
        .map((i) => {
          if (i === null) return '<span></span>';
          if (i === -1) return '<span class="yellow">Top</span>';
          const label = ['Front', 'Right', 'Back', 'Left'][i];
          return `<button aria-pressed="${set.includes(i)}" class="${set.includes(i) ? (cross ? 'yellow' : 'match') : ''}" onclick="togglePick(${i})">${label}</button>`;
        })
        .join('') +
      '</div>';
    const name =
      n === 4
        ? 'All four · Next step'
        : cross
          ? n === 0
            ? 'Dot'
            : n === 2
              ? opposite(set)
                ? 'Line'
                : 'L shape'
              : 'Count again'
          : n === 2
            ? opposite(set)
              ? 'Opposite'
              : 'Neighbors'
            : 'Turn the top';
    if (n === 3 || (cross && n === 1))
      html +=
        '<p class="warning">Check the four edges again. If the count stays odd, check the earlier layers.</p>';
    else
      html += row(
        button(name + (n === 4 ? '' : ' · Show moves'), n === 4 ? 'coachNext()' : 'patternPlan()', true),
      );
    html +=
      '<details><summary>Front center · ' +
      colors[front] +
      ' · Change</summary>' +
      frontChoice +
      '</details>';
  }
  if (step === 7) {
    const here = ring[(ring.indexOf(front) + entries.length) % 4];
    const wall = near(here)[0];
    const summary = entries.map((k, i) => cornerResult(ring[(ring.indexOf(front) + i) % 4], k)).join('');
    if (!left)
      html =
        '<p>Check the <b>top front-left</b> corner. Start with the two center stickers below it.</p>' +
        frontChoice +
        '<h3>Left center</h3>' +
        palette('', 'pickLeft') +
        '<p id="pickError" class="warning"></p>';
    else if (entries.length === 4) html = summary + niklasPlan();
    else {
      html =
        `<p>Corner ${entries.length + 1} of 4 · ${entries.length ? 'Turn the whole cube. ' : ''}Keep yellow up.</p>
        <div class="walls">${swatch(wall)} ${colors[wall]} left · ${swatch(here)} ${colors[here]} front</div>
        <h3>Top front-left corner</h3><p>Tap both colors except yellow. Either order works.</p>` +
        palette(pair, 'cornerTap') +
        '<p id="pickError" class="warning"></p>';
      if (pair.length === 2)
        html +=
          cornerResult(here, pair) +
          row(button(entries.length === 3 ? 'Check all four' : 'Check next corner', 'recordCorner()', true));
      if (entries.length) html += '<details><summary>Checked corners</summary>' + summary + '</details>';
    }
    if (left)
      html += row(
        button('Start again', 'coach()'),
        ...(entries.length ? [button('Previous', 'picks.entries.pop();picks.pair=[];pickPage()')] : []),
      );
  }
  panelPage('My cube · ' + STEPS[step - 1].pill, html);
}
function near(front) {
  const i = ring.indexOf(front);
  return ring[(i + 3) % 4] + ring[(i + 1) % 4];
}
function opposite(a) {
  return Math.abs(a[0] - a[1]) === 2;
}
function insertEdge(top) {
  const f = picks.front,
    i = !top ? 2 : top === near(f)[1] ? 0 : 1;
  const c = STEPS[3].cases[i];
  beginRun(
    'coach',
    exampleState(4, i, f),
    [
      {
        step: 4,
        title: c.label,
        moves: c.moves.slice(0, 5),
        note: !top
          ? 'Put the wrong edge at front-right. Keep yellow up.'
          : 'Face ' +
            colors[f].toLowerCase() +
            '. Check the top sticker is ' +
            colors[top].toLowerCase() +
            '.',
      },
      {
        step: 4,
        title: 'Finish the insertion',
        moves: c.moves.slice(5),
        note: 'Turn the whole cube first. Keep yellow on top.',
      },
    ],
    !top ? 'Find the freed edge on top.' : 'Check both stickers against their centers.',
  );
}
function patternPlan() {
  const { step, set, front } = picks;
  const cross = step === 5;
  if (!cross && set.length < 2) {
    const s = createTargetCube('align_cross');
    for (const c of onRow(s, 1, 2)) for (const f of c.faces) if (!f.n[1]) f.c = 'X';
    return beginRun(
      'coach',
      recolor(s, front),
      [{ step, title: 'Find two matches', moves: ['U'], note: 'Turn only the top one quarter turn.' }],
      'Count again. Check up to four positions.',
    );
  }
  // Map the entered positions onto the exact hold for the chosen algorithm.
  const index = cross ? (!set.length ? 0 : opposite(set) ? 2 : 1) : opposite(set) ? 1 : 0;
  const desired = (
    cross
      ? [[], [2, 3], [1, 3]]
      : [
          [1, 2],
          [0, 2],
        ]
  )[index];
  const n = [0, 1, 3, 2].find((i) => desired.every((j) => set.includes((i + j) % 4)));
  const facing = ring[(ring.indexOf(front) + n) % 4];
  const state = exampleState(step, index, facing);
  const moves = STEPS[step - 1].cases[index].moves;
  const parts = [];
  if (n)
    parts.push({
      step,
      title: 'Set your grip',
      moves: roll('y', n),
      note: 'Turn the whole cube until ' + colors[facing].toLowerCase() + ' faces you.',
    });
  turns(state, roll('y', -n));
  parts.push({
    step,
    title: cross ? 'Yellow cross' : 'Sune',
    moves: moves.slice(0, 8),
    note:
      colors[facing] +
      ' in front. ' +
      (cross
        ? ['Any side works.', 'Yellow edges at back and left.', 'Keep the line horizontal.'][index]
        : index
          ? 'Matches at front and back.'
          : 'Matches at back and right.'),
  });
  if (moves.length > 8)
    parts.push(
      { step, title: 'Line up the next pair', moves: moves.slice(8, 10) },
      { step, title: 'Repeat Sune', moves: moves.slice(10) },
    );
  beginRun(
    'coach',
    state,
    parts,
    cross
      ? [
          'Find the L. Tap its two yellow edges.',
          'Find the line. Tap its two yellow edges.',
          'Cross complete? Continue to Step 6.',
        ][index]
      : 'Check all four centers. If aligned, go to Step 7.',
  );
}
function pickLeft(c) {
  if (c !== near(picks.front)[0]) {
    el('pickError').textContent =
      'With yellow up, check the front and left centers. This guide uses the standard color order.';
    return;
  }
  picks.left = c;
  pickPage();
}
function cornerTap(c) {
  const a = picks.pair;
  if (a.includes(c)) a.splice(a.indexOf(c), 1);
  else {
    if (a.length === 2) a.length = 0;
    if (a.length && !near(a[0]).includes(c)) {
      el('pickError').textContent = 'Opposite colors cannot share a corner. Check both stickers.';
      return;
    }
    a.push(c);
  }
  pickPage();
}
function cornerResult(f, pair) {
  const w = near(f)[0],
    good = pair.includes(f) && pair.includes(w);
  return `<div class="verdict ${good ? 'ok' : 'bad'}"><b>${good ? '✓ GOOD' : '✕ BAD'}</b> · ${pair.map((k) => colors[k]).join(' + ')} ${good ? 'fits' : 'doesn’t fit'} between ${colors[w]} and ${colors[f]}.</div>`;
}
function recordCorner() {
  if (picks.entries.some((pair) => pair.every((c) => picks.pair.includes(c)))) {
    el('pickError').textContent = 'Already checked this pair. Look at the next corner.';
    return;
  }
  picks.entries.push(picks.pair);
  picks.pair = [];
  pickPage();
}
function niklasPlan() {
  const s = recolor(createTargetCube('full'), picks.front);
  for (const pair of picks.entries) {
    const c = at(s, -1, 1, 1);
    c.faces.find((f) => f.n[0]).c = pair[0];
    c.faces.find((f) => f.n[2]).c = pair[1];
    applyMoveInstant(s, 'y');
  }
  const start = structuredClone(s),
    parts = [];
  for (let i = 0; i <= 3; i++) {
    const good = onRow(s, 1, 3).filter((c) => fits(s, c));
    if (good.length === 4) {
      if (!parts.length) return row(button('All fit · Go to Step 8', 'coachNext()', true));
      for (const c of onRow(start, 1, 3)) for (const f of c.faces) f.c = 'X';
      picks.plan = [start, parts];
      return (
        '<p>Start with <b>' +
        colors[picks.front] +
        '</b> in front and yellow up. Grey corners hide sticker twists.</p>' +
        row(
          button(
            'Show my turns',
            'beginRun("coach",...picks.plan,"All corners should now fit. Continue to Step 8.")',
            true,
          ),
        )
      );
    }
    if (good.length > 1 || i === 3) break;
    let n = 0;
    if (good.length)
      while (at(s, -1, 1, 1) !== good[0]) {
        applyMoveInstant(s, 'y');
        n++;
      }
    const facing = colors[sticker(at(s, 0, 0, 1), 2)];
    if (n)
      parts.push({
        step: 7,
        title: 'Set the good corner',
        moves: roll('y', n),
        note: 'Turn the whole cube. Face ' + facing.toLowerCase() + '.',
      });
    parts.push({
      step: 7,
      title: 'Niklas',
      moves: algorithms.niklas,
      good: !!good.length,
      note:
        facing +
        ' in front. ' +
        (good.length ? 'Good corner at top front-left.' : 'No matches yet. Keep yellow up.'),
    });
    turns(s, algorithms.niklas);
  }
  return '<p class="warning">Recheck your corner pairs and all four Step 6 edges. These positions can’t occur together with aligned edges.</p>';
}

function beginRun(mode, state, parts, end = '', level = '') {
  panel.close();
  closeVideo();
  stopPlayback(false);
  anim = null;
  confetti = [];
  if (mode === 'rescue') rescueStart = encodeFaces(state);
  const title = run?.original ?? el('stepTitle').textContent;
  run = { mode, original: title, parts, index: 0, end, level, streak: 0, clean: true };
  document.body.classList.add('in-run');
  el('runExit').hidden = false;
  el('runMode').textContent = { coach: 'My cube', practice: 'Practice', rescue: 'Rescue' }[mode];
  showPart(state);
  window.scrollTo(0, 0);
}
function showPart(state) {
  stopPlayback(false);
  anim = null;
  run.part = run.parts[run.index];
  run.start = structuredClone(state);
  run.example = { moves: run.part.moves };
  if (run.part.good) run.example.cornerBadges = [{ pos: [-1, 1, 1], text: '✓ GOOD', color: '#15803d' }];
  moveIndex = 0;
  cubies = structuredClone(state);
  run.message = '';
  if (vidOpen) closeVideo();
  if (run.part.step) {
    tabs.forEach((tab, i) => tab.classList.toggle('active', i === run.part.step - 1));
    revealTab(tabs[run.part.step - 1]);
  }
  resetCamera();
  renderDeck();
  saveRescue();
}
function endRun() {
  if (!run) return;
  if (vidOpen) closeVideo();
  el('stepTitle').textContent = run.original;
  el('runExit').hidden = true;
  document.body.classList.remove('in-run');
  tabs.forEach((tab, i) => tab.classList.toggle('active', i === curStep));
  revealTab(tabs[curStep]);
  run = null;
}
function advancePart() {
  if (anim || !run || moveIndex !== run.part.moves.length || run.index + 1 >= run.parts.length) return;
  run.index++;
  showPart(cubies);
}
function previousPart() {
  if (!run || anim || !run.index) return;
  const state = structuredClone(run.start);
  run.index--;
  turns(state, run.parts[run.index].moves.slice().reverse().map(invertToken));
  showPart(state);
}
function reviewPart() {
  if (run.level === 'test') run.clean = false;
  showPart(run.start);
}
function completedPart() {
  stopPlayback(false, true);
  if (run.level === 'test') {
    run.streak = run.clean ? run.streak + 1 : 0;
    if (run.streak === 3) spawnConfetti();
  }
  renderRun();
  if (voiceOn && !run.level) speakText('Pause. Check your cube.', true);
}
function renderRun() {
  const { part: p, mode, level, index, parts } = run;
  const drill = mode === 'practice',
    test = level === 'test',
    rescue = mode === 'rescue';
  const total = p.moves.length,
    last = index === parts.length - 1,
    done = moveIndex === total && !anim;
  const idx = anim?.dir === -1 ? moveIndex - 1 : moveIndex;
  const token = p.moves[idx],
    def = MOVE_DEFS[token];
  el('moveDeck').hidden = true;
  el('finishDeck').hidden = false;
  el('voiceBtn').hidden = test;
  el('slowBtn').hidden = test;
  el('stepTitle').textContent = drill ? 'Practice · ' + p.title : STEPS[p.step - 1].pill;
  el('stepGoal').textContent = drill
    ? test
      ? 'Swipe the top row sideways or a side column up or down. For a double turn, swipe twice.'
      : 'Watch the arrows, then try the same turns from memory.'
    : p.note ||
      (index === 0
        ? 'Start with yellow up and green in front. Match the center colors.'
        : 'Match the centers before you continue. Keep the same grip until a whole-cube turn.');
  const up = sticker(at(cubies, 0, 1, 0), 1),
    front = sticker(at(cubies, 0, 0, 1), 2);
  el('holdTag').classList.toggle('warn', up === 'W');
  el('holdText').textContent = colors[up] + ' up · ' + colors[front] + ' front';
  document.querySelector('.drag-cue').textContent = test ? 'Swipe a row or column' : 'Drag to rotate';
  let actions = '',
    extra = '',
    label = drill ? (test ? 'From memory' : 'Guided') : p.title;
  let title = done ? 'Check your cube' : test ? 'Your turn' : def.title;
  let note = 'Move ' + (idx + 1) + ' of ' + total;
  if (!drill) label += ' · ' + (index + 1) + ' of ' + parts.length;
  if (done) {
    note = last ? run.end : 'Next up · ' + parts[index + 1].title;
    if (drill) {
      title = test
        ? run.streak >= 3
          ? '★ Three clean runs!'
          : run.clean
            ? 'Clean run!'
            : 'You finished the sequence.'
        : 'Ready to try?';
      note = test ? 'Clean streak · ' + run.streak + ' / 3' : 'The arrows will disappear. Swipe on the cube.';
      actions = row(
        button('Practice menu', 'practiceMenu()'),
        button(test ? 'Try again' : 'From memory', test ? 'retryDrill()' : 'startDrill("test")', true),
      );
    } else {
      actions = row(
        button('Review', 'reviewPart()'),
        last
          ? button(rescue ? 'I solved it!' : 'Check again', rescue ? 'celebrate()' : 'coach()', true)
          : button('Continue', 'advancePart()', true),
      );
      if (last && !rescue) extra = button('Back to lesson', 'selectCase(curCase)');
    }
  } else if (test) {
    note = run.message || note;
    actions = row(button('Show hint', 'hintDrill()'), button('Restart', 'retryDrill()'));
    extra =
      '<div class="finger">' +
      ['Left up', 'Left down', 'Top left', 'Top right', 'Right up', 'Right down']
        .map((s, i) => button(s, 'tryTurn(' + i + ')'))
        .join('') +
      '</div>';
  } else {
    actions = row(
      button('Undo', 'stepBackward()', false, !moveIndex || !!anim || isPlaying),
      button('One move', 'stepForward()', true, !!anim || isPlaying),
      button(isPlaying ? 'Pause' : 'Play', 'togglePlay()', false, !!anim && !isPlaying),
    );
    if (index && !moveIndex && !anim)
      extra = '<button class="finish-link" onclick="previousPart()">Review previous group</button>';
  }
  const glyph = test && !done ? '' : `<div class="move-glyph">${makeMoveGlyph(done ? null : token)}</div>`;
  el('finishDeck').innerHTML =
    `<div class="move-now">${glyph}<div class="move-copy"><div class="move-idx">${label}</div><div class="move-title">${title}</div><div class="move-sub">${note}</div></div></div>${actions}${extra}`;
}

// Faces are painted in reading order. The top/back references prevent
// accidental mirror images when flipping the physical cube over.
let paintState,
  face = 2,
  ink = 'G';
function encodeFaces(s) {
  return BASE_FACES.flatMap((_, i) => faceGrid(s, i).map((f) => f.c)).join('');
}
function decodeFaces(str) {
  const s = createTargetCube('full');
  if (/^[YGOBRW]{54}$/.test(str)) {
    BASE_FACES.forEach((_, i) =>
      faceGrid(s, i).forEach((f, j) => {
        if (j !== 4) f.c = str[9 * i + j];
      }),
    );
  }
  return s;
}
let rescueStart;
function saveRescue() {
  if (run?.mode !== 'rescue') return;
  try {
    sessionStorage.setItem(
      'rescue-1',
      JSON.stringify({ start: rescueStart, index: run.index, move: moveIndex }),
    );
  } catch {}
}
function savedRescue() {
  try {
    return JSON.parse(sessionStorage.getItem('rescue-1'));
  } catch {
    return null;
  }
}
function resumeRescue() {
  const saved = savedRescue();
  if (!saved) return;
  try {
    const s = decodeFaces(saved.start),
      parts = lessonPlan(s);
    if (!parts[saved.index] || saved.move > parts[saved.index].moves.length) throw Error();
    beginRun('rescue', s, parts, 'Check each face for a single color.');
    run.index = saved.index;
    showPart(
      turns(
        s,
        parts.slice(0, saved.index).flatMap((p) => p.moves),
      ),
    );
    jumpToMove(saved.move);
    saveRescue();
  } catch {
    try {
      sessionStorage.removeItem('rescue-1');
    } catch {}
    rescueMenu();
  }
}
function rescueMenu() {
  if (!paintState) {
    try {
      paintState = decodeFaces(sessionStorage.getItem('painted-cube'));
    } catch {
      paintState = createTargetCube('full');
    }
  }
  try {
    sessionStorage.setItem('painted-cube', encodeFaces(paintState));
  } catch {}
  const cells = faceGrid(paintState, face);
  const name = colors[cells[4].c];
  const positions = [2, 4, 3, 5, 0, 1],
    i = positions.indexOf(face);
  panelPage(
    'Rescue my cube',
    (savedRescue() ? button('Resume my rescue', 'resumeRescue()', true) : '') +
      '<p>Copy all six faces. Choose a color and tap the squares that differ. Centers stay fixed.</p>' +
      '<div class="face-list">' +
      positions.map((n, j) => button(String(j + 1), 'face=' + n + ';rescueMenu()', face === n)).join('') +
      '</div>' +
      `<h3 class="center">${name} facing you · ${face === 0 ? 'blue' : face === 1 ? 'green' : 'yellow'} above</h3>
    <div class="paint-grid">${cells.map((v, j) => `<button class="${v.c}" aria-label="Square ${j + 1} ${colors[v.c]}" style="background:${STICKER_HEX[v.c]}" ${j === 4 ? 'disabled' : ''} onclick="paintCell(${j})">${v.c}</button>`).join('')}</div>` +
      palette(ink, 'setInk', 'GOBRYW') +
      '<div id="rescueError" class="warning" role="alert"></div>' +
      row(
        button('Check cube', 'checkPaint()', i === 5),
        ...(i < 5 ? [button('Next face', 'face=' + positions[i + 1] + ';rescueMenu()', true)] : []),
      ) +
      '<button class="finish-link" onclick="resetPaint()">Reset all faces</button>',
  );
}
function resetPaint() {
  if (confirm('Clear all six painted faces?')) {
    paintState = createTargetCube('full');
    face = 2;
    rescueMenu();
  }
}
function setInk(c) {
  ink = c;
  rescueMenu();
}
function paintCell(i) {
  faceGrid(paintState, face)[i].c = ink;
  rescueMenu();
}
function checkPaint() {
  try {
    const plan = lessonPlan(paintState);
    if (!plan.length) {
      el('rescueError').textContent =
        'All six faces are solved. If your cube looks different, copy the remaining stickers.';
      return;
    }
    beginRun('rescue', paintState, plan, 'Check each face for a single color.');
  } catch (e) {
    el('rescueError').textContent = e.message;
  }
}
let drillName = 'Righty';
function practiceMenu() {
  panelPage(
    'Practice a formula',
    '<p>Learn the moves with arrows, then swipe them from memory. Aim for three clean runs in a row.</p>' +
      row(
        ...['Righty', 'Sune', 'Niklas'].map((n) =>
          button(n, `drillName='${n}';practiceMenu()`, n === drillName),
        ),
      ) +
      row(button('Guided', 'startDrill("guided")', true), button('From memory', 'startDrill("test")')),
  );
}
function startDrill(level) {
  const moves = { Righty: algorithms.right, Sune: algorithms.sune, Niklas: algorithms.niklas }[
    drillName
  ].flatMap((m) => (m === 'U2' ? ['U', 'U'] : [m]));
  const s = recolor(createTargetCube('full'), prefs.front);
  turns(s, moves.slice().reverse().map(invertToken));
  beginRun(
    'practice',
    s,
    [{ title: drillName, moves, step: { Righty: 3, Sune: 6, Niklas: 7 }[drillName] }],
    '',
    level,
  );
}
function retryDrill() {
  if (moveIndex !== run.part.moves.length) run.streak = 0;
  confetti = [];
  run.clean = true;
  showPart(run.start);
}
function hintDrill() {
  run.clean = false;
  run.streak = 0;
  run.message = 'Hint · ' + MOVE_DEFS[run.part.moves[moveIndex]].title;
  renderRun();
}
function tryTurn(i) {
  if (anim || run?.level !== 'test' || moveIndex >= run.part.moves.length) return;
  const tok = ["L'", 'L', 'U', "U'", 'R', "R'"][i];
  if (tok !== run.part.moves[moveIndex]) {
    run.message = 'Try again. The cube stayed still.';
    run.clean = false;
    run.streak = 0;
    renderRun();
    return;
  }
  run.message = '';
  stepForward();
}
function swipeTurn(e) {
  const rect = canvas.getBoundingClientRect(),
    dx = e.clientX - lastX,
    dy = e.clientY - lastY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
  const x = lastX - rect.left - rect.width / 2,
    y = lastY - rect.top - rect.height / 2 + 6;
  const unit = (Math.min(rect.width, rect.height) * 1.2) / (7.6 - 1.48);
  if (Math.abs(dx) > Math.abs(dy)) {
    if (y < -0.45 * unit) tryTurn(dx < 0 ? 2 : 3);
  } else if (Math.abs(x) > 0.45 * unit) tryTurn((x < 0 ? 0 : 4) + (dy > 0 ? 1 : 0));
}
