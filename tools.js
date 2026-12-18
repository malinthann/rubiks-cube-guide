function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem('guide-' + key));
  } catch {
    return null;
  }
}
function writeLocal(key, value) {
  try {
    localStorage.setItem('guide-' + key, JSON.stringify(value));
  } catch {}
}
const prefs = { pace: 0, front: '', labels: false, click: false, ...readLocal('settings') };
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let lock,
  mic,
  audio,
  installEvent,
  offlineReady = false;
let timer = readLocal('timer') || { start: 0, time: 0, best: 0 };
function setting(k, v) {
  prefs[k] = v;
  writeLocal('settings', prefs);
  if (k === 'labels') requestDraw();
  if (k === 'click' && v) playClick();
}
function openTools() {
  panelPage(
    'Tools',
    row(
      button('Rescue', 'rescueMenu()'),
      button('Practice', 'practiceMenu()'),
      button('Timer', 'timerMenu()'),
    ) +
      '<h3>Seconds per move</h3>' +
      row(
        ...[0, 1, 2, 3].map((n) =>
          button(n ? n + ' sec' : 'Auto', 'changePace(' + n + ')', prefs.pace === n),
        ),
      ) +
      '<div class="switches">' +
      option('Spoken moves', 'toggleVoice()', voiceOn, !('speechSynthesis' in window)) +
      option('Click on each move', "setting('click',this.checked)", prefs.click) +
      option('Letters on stickers', "setting('labels',this.checked)", prefs.labels) +
      option('Keep screen awake', 'toggleWake(this)', !!lock, !('wakeLock' in navigator)) +
      '</div><div class="warning" id="warning" role="status"></div>' +
      (Recognition
        ? button(mic ? 'Stop voice commands' : 'Voice commands', mic ? 'stopMic();openTools()' : 'askMic()')
        : '<p>Voice commands unavailable in this browser.</p>') +
      '<h3>Front center for examples</h3>' +
      palette(prefs.front, 'setFront') +
      (prefs.front
        ? '<button class="finish-link" onclick="setFront(\'\')">Use original colors</button>'
        : '') +
      '<div class="documents"><a href="Rubiks_Cube_Easy_Formulas_Guide.pdf" target="_blank">PDF guide ↗</a><a href="slides.html">Slides →</a></div>' +
      button('Install & offline access', 'installHelp()'),
  );
}
function changePace(n) {
  setting('pace', n);
  openTools();
}
function option(title, action, checked, disabled = false) {
  return `<label>${title}${disabled ? ' · unavailable' : ''}<input type="checkbox" onchange="${action}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}></label>`;
}
function setFront(c) {
  setting('front', c);
  if (!run) {
    const idx = moveIndex;
    anim = null;
    if (!finish) {
      selectCase(curCase);
      if (idx) jumpToMove(idx);
    } else if (!finish.guided) jumpToMove(idx);
    else {
      cubies = buildStartState(finish.example);
      turns(cubies, finish.example.moves.slice(0, moveIndex));
      requestDraw();
    }
  }
  openTools();
}
function playClick() {
  if (!prefs.click) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = 720;
    g.gain.setValueAtTime(0.045, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.06);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.07);
  } catch {}
}
let wantWake = false;
async function wake() {
  try {
    const token = await navigator.wakeLock.request('screen');
    if (!wantWake) {
      await token.release();
      return;
    }
    lock = token;
    token.onrelease = () => {
      if (lock === token) lock = null;
    };
  } catch {
    wantWake = false;
    if (el('warning')) el('warning').textContent = 'Your browser or battery settings blocked screen wake.';
  }
}
async function toggleWake(box) {
  wantWake = box.checked;
  if (wantWake) await wake();
  else await lock?.release();
  box.checked = !!lock;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMic();
  else if (wantWake && !lock) wake();
});
function askMic() {
  panelPage(
    'Voice commands',
    '<p>Say “next”, “back”, “repeat”, “play” or “pause”. Repeat replays the last move on screen. Keep the real cube still for a replay.</p><p>Your browser may send speech to its recognition service. Listening stops when you leave the page or tap Stop.</p>' +
      row(button('Cancel', 'openTools()'), button('Start listening', 'startMic()', true)),
  );
}
function stopMic() {
  const active = mic;
  mic = null;
  el('listenBar').hidden = true;
  refreshClock();
  active?.abort();
}
function startMic() {
  const r = new Recognition();
  r.lang = 'en-US';
  r.continuous = true;
  r.interimResults = false;
  r.onresult = (e) => {
    if (mic !== r || panel.open || el('stuckBackdrop').classList.contains('open')) return;
    const phrase = e.results[e.results.length - 1][0].transcript
      .trim()
      .toLowerCase()
      .replace(/[.!?]$/, '');
    command(phrase);
  };
  r.onerror = (ev) => {
    if (mic !== r || ev.error === 'no-speech') return;
    stopMic();
    panelPage(
      'Listening stopped',
      '<p>Check microphone access, network and speech support. Move buttons still work.</p>',
    );
  };
  r.onend = () => {
    if (mic === r) {
      try {
        r.start();
      } catch {
        stopMic();
      }
    }
  };
  try {
    r.start();
    mic = r;
    panel.close();
    el('listenBar').hidden = false;
    el('toolsBtn').textContent = 'Mic on';
  } catch {
    stopMic();
    openTools();
  }
}
function command(text) {
  if (text === 'pause') {
    stopPlayback();
    return;
  }
  if (text === 'stop') {
    stopMic();
    return;
  }
  if (anim || run?.level === 'test') return;
  if (text === 'play') {
    if (!isPlaying && moveIndex < getActiveCase().moves.length) togglePlay();
    return;
  }
  if (!['next', 'back', 'repeat'].includes(text)) return;
  stopPlayback();
  const min = finish?.part?.start || 0;
  if (text === 'next') {
    if (finish?.part && moveIndex === finish.part.end) {
      nextPart();
      return;
    }
    if (run && moveIndex === run.part.moves.length) {
      advancePart();
      return;
    }
    stepForward();
  } else if (moveIndex > min) {
    if (text === 'back') {
      stepBackward();
      if (finish) resetCamera();
    } else {
      jumpToMove(moveIndex - 1);
      resetCamera();
      stepForward();
    }
  }
}
const elapsed = () => (timer.start ? Math.max(0, Date.now() - timer.start) : timer.time);
function clockText(ms) {
  return (
    Math.floor(ms / 60000) +
    ':' +
    String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
    '.' +
    (Math.floor(ms / 100) % 10)
  );
}
function refreshClock() {
  const t = clockText(elapsed());
  if (el('clock')) el('clock').textContent = t;
  const label = timer.start ? t : 'Timer';
  const header = mic ? 'Mic on' : timer.start ? t.split('.')[0] : 'Tools';
  if (el('timerLabel').textContent !== label) el('timerLabel').textContent = label;
  if (el('toolsBtn').textContent !== header) el('toolsBtn').textContent = header;
}
let interval;
function watchTime() {
  clearInterval(interval);
  refreshClock();
  if (timer.start) interval = setInterval(refreshClock, 100);
}
function startTimer() {
  timer.start = Date.now();
  timer.time = 0;
  writeLocal('timer', timer);
  watchTime();
  panel.close();
}
function resetTimer() {
  timer.start = 0;
  timer.time = 0;
  writeLocal('timer', timer);
  watchTime();
  timerMenu();
}
function timerMenu() {
  panelPage(
    'Solve timer',
    '<div id="clock">' +
      clockText(elapsed()) +
      '</div><p class="center">' +
      (timer.best ? 'Personal best · ' + clockText(timer.best) : 'Times stay on this device.') +
      '</p>' +
      row(
        button(
          timer.start ? 'Stop · Solved!' : 'Start timer',
          timer.start ? 'celebrate()' : 'startTimer()',
          true,
        ),
        ...(timer.start || timer.time ? [button('Reset', 'resetTimer()')] : []),
      ) +
      (!timer.start && timer.time ? button('View last solve', 'showCard()') : ''),
  );
}
function celebrate() {
  if (run?.mode === 'rescue')
    try {
      sessionStorage.removeItem('rescue-1');
    } catch {}
  const timed = !!timer.start,
    first = !timer.solved;
  timer.solved = true;
  if (timed) {
    timer.time = elapsed();
    timer.start = 0;
    timer.best = Math.min(timer.best || Infinity, timer.time);
  }
  writeLocal('timer', timer);
  watchTime();
  showCard(timed, first);
  spawnConfetti();
  requestDraw();
}
function showCard(timed = true, first = false) {
  panelPage(
    first ? 'First solve!' : 'You solved it!',
    '<canvas id="card" width="960" height="680" aria-label="I solved the 3×3 cube"></canvas>' +
      (timer.best ? '<p class="center">Personal best · ' + clockText(timer.best) + '</p>' : '') +
      row(button('Save PNG', 'saveCard(false)'), button('Share', 'saveCard(true)', true)) +
      '<p id="cardStatus"></p>',
  );
  const g = el('card').getContext('2d');
  g.fillStyle = '#101b32';
  g.fillRect(0, 0, 960, 680);
  g.textAlign = 'center';
  for (let i = 0; i < 9; i++) {
    g.fillStyle = [
      '#fde047',
      '#22c55e',
      '#2563eb',
      '#f97316',
      '#fff',
      '#ef4444',
      '#22c55e',
      '#2563eb',
      '#fde047',
    ][i];
    g.beginPath();
    g.roundRect(371 + 75 * (i % 3), 58 + 75 * Math.floor(i / 3), 67, 67, 12);
    g.fill();
  }
  g.fillStyle = '#fff';
  g.font = '800 76px system-ui';
  g.fillText('I solved the 3×3!', 480, 384);
  g.fillStyle = '#fde047';
  g.font = 'bold 72px system-ui';
  g.fillText(timed ? clockText(timer.time) : 'Six colors. Six faces.', 480, 500);
  g.fillStyle = '#fff';
  g.font = '500 30px system-ui';
  g.fillText('malinthann.github.io/rubiks-cube-guide/', 480, 607);
}
function saveCard(share) {
  el('card').toBlob(async (blob) => {
    const file = new File([blob], 'cube-solve.png', { type: 'image/png' });
    if (share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'I solved the 3×3!' });
      } catch (e) {
        if (e.name !== 'AbortError') el('cardStatus').textContent = 'Use Save PNG to share the card.';
      }
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      if (share) el('cardStatus').textContent = 'Share the saved PNG from your device.';
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    }
  });
}
watchTime();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e;
});
function installHelp() {
  panelPage(
    'Install Cube Guide',
    '<p><b id="offlineState">' +
      (offlineReady
        ? 'Saved for offline use.'
        : 'Open online once and wait for the offline files to finish saving.') +
      '</b> Lessons, slides, the PDF, drills and rescue work offline. Video and some voice services need internet.</p>' +
      (installEvent
        ? button('Install', 'installEvent.prompt();installEvent=null;panel.close()', true)
        : '<p>On iPhone, open Safari and choose Share → Add to Home Screen. On Android, open the browser menu and choose Install app or Add to Home screen.</p>'),
  );
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker
    .register('sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offlineReady = true;
      if (el('offlineState')) el('offlineState').textContent = 'Saved for offline use.';
    })
    .catch(() => {
      if (el('offlineState'))
        el('offlineState').textContent = 'Offline storage unavailable. Check your browser settings.';
    });
}
