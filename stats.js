function mean(values) {
  if (!values.length) return 0;
  let sum = 0;
  for (const v of values) sum += v;
  return sum / values.length;
}

function stddev(values) {
  if (values.length < 2) return 0;
  const m = mean(values);
  let acc = 0;
  for (const v of values) acc += (v - m) * (v - m);
  return Math.sqrt(acc / (values.length - 1));
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function gaps(stamps) {
  const out = [];
  for (let i = 1; i < stamps.length; i++) out.push(stamps[i] - stamps[i - 1]);
  return out;
}

function cadence(stamps) {
  const g = gaps(stamps);
  if (g.length < 4) return null;
  const m = mean(g);
  if (m <= 0) return null;
  const cv = stddev(g) / m;
  return Math.round(clamp(100 * (1 - cv / 0.55), 0, 100));
}

function peak(stamps, windowMs = 1000) {
  let best = 0;
  let j = 0;
  for (let i = 0; i < stamps.length; i++) {
    while (stamps[i] - stamps[j] >= windowMs) j++;
    best = Math.max(best, i - j + 1);
  }
  return best;
}

function fade(stamps, totalMs) {
  if (totalMs < 4000 || stamps.length < 8) return null;
  const half = totalMs / 2;
  let first = 0;
  let second = 0;
  for (const t of stamps) {
    if (t < half) first++;
    else second++;
  }
  if (!first) return null;
  return Math.round((second / first - 1) * 100);
}

function curve(stamps, totalMs) {
  const seconds = Math.max(1, Math.ceil(totalMs / 1000));
  const buckets = new Array(seconds).fill(0);
  for (const t of stamps) buckets[Math.min(seconds - 1, Math.floor(t / 1000))]++;
  return buckets;
}

function alternation(g) {
  if (g.length < 8) return 0;
  const m = mean(g);
  let num = 0;
  let den = 0;
  for (let i = 0; i < g.length; i++) {
    den += (g[i] - m) * (g[i] - m);
    if (i) num += (g[i] - m) * (g[i - 1] - m);
  }
  return den > 0 ? num / den : 0;
}

function technique(stamps) {
  const g = gaps(stamps);
  if (g.length < 11) return 'Too short to tell';
  const m = mean(g);
  const cv = m > 0 ? stddev(g) / m : 1;
  const rate = 1000 / m;
  const tinyShare = g.filter((x) => x < 30).length / g.length;
  const alt = alternation(g);

  if (tinyShare > 0.3) return 'Double-firing or drag click';
  if (alt < -0.3 && rate >= 7) return 'Two fingers taking turns';
  if (rate >= 10 && cv >= 0.1) return 'Fast and ragged (jitter)';
  if (rate >= 10) return 'Fast and even';
  if (cv < 0.25) return 'Steady single finger';
  return 'Mixed';
}
