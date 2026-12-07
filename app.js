const DURATION = 5000;

const pad = document.getElementById('pad');
const leftEl = document.getElementById('left');
const hitsEl = document.getElementById('hits');
const cpsEl = document.getElementById('cps');
const noteEl = document.getElementById('note');
const statsEl = document.getElementById('stats');
const barsEl = document.getElementById('bars');

let state = 'idle';
let startTime = 0;
let stamps = [];
let frame = 0;
let endTimer = 0;
let lockUntil = 0;

function begin(now) {
  state = 'running';
  startTime = now;
  stamps = [];
  pad.classList.add('running');
  pad.textContent = 'Go!';
  noteEl.textContent = 'Keep going until the timer hits zero.';
  statsEl.hidden = true;
  barsEl.hidden = true;
  frame = requestAnimationFrame(tick);
  endTimer = setTimeout(finish, DURATION + 30);
}

function hit() {
  const now = performance.now();
  if (state === 'idle') {
    if (now < lockUntil) return;
    begin(now);
  }
  const t = now - startTime;
  if (t >= DURATION) {
    finish();
    return;
  }
  stamps.push(t);
  hitsEl.textContent = stamps.length;
}

function tick() {
  if (state !== 'running') return;
  const elapsed = performance.now() - startTime;
  leftEl.textContent = (Math.max(0, DURATION - elapsed) / 1000).toFixed(1);
  cpsEl.textContent = (stamps.length / (Math.max(elapsed, 250) / 1000)).toFixed(2);
  frame = requestAnimationFrame(tick);
}

function finish() {
  if (state !== 'running') return;
  state = 'idle';
  lockUntil = performance.now() + 800;
  cancelAnimationFrame(frame);
  clearTimeout(endTimer);
  const cps = stamps.length / (DURATION / 1000);
  leftEl.textContent = '0.0';
  cpsEl.textContent = cps.toFixed(2);
  pad.classList.remove('running');
  pad.textContent = 'Click or press Space';
  noteEl.textContent = `${stamps.length} hits in 5 seconds: ${cps.toFixed(2)} CPS.`;
  report();
}

function report() {
  const score = cadence(stamps);
  const drop = fade(stamps, DURATION);
  const rows = [
    ['Peak second', `${peak(stamps)} hits`],
    ['Cadence', score === null ? 'n/a' : `${score} / 100`],
    ['Second half vs first', drop === null ? 'n/a' : `${drop > 0 ? '+' : ''}${drop}%`],
    ['Technique', technique(stamps)],
  ];
  statsEl.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  statsEl.hidden = false;

  const buckets = curve(stamps, DURATION);
  const max = Math.max(1, ...buckets);
  barsEl.innerHTML = buckets
    .map((n) => `<i style="height:${Math.max(4, Math.round((n / max) * 100))}%" title="${n}"></i>`)
    .join('');
  barsEl.hidden = false;
}

pad.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  hit();
});

pad.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  e.preventDefault();
  if (!e.repeat) hit();
});
