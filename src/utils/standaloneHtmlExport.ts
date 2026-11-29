import type { GameConfig } from '../config/gameConfig';

export function exportStandaloneHtml(config: GameConfig) {
  const safeJson = JSON.stringify(config).replace(/<\/script>/gi, '<\\/script>');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(config.topic)} — ${escapeHtml(config.schoolName)}</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
<style>
  :root {
    --bg: #f8faf7;
    --card: #ffffff;
    --ink: #13211a;
    --muted: #52635a;
    --emerald: #047857;
    --emerald-dark: #065f46;
    --emerald-soft: #ecfdf5;
    --amber: #d97706;
    --amber-soft: #fffbeb;
    --red: #dc2626;
    --red-soft: #fef2f2;
    --border: #dce4dc;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: var(--bg);
    color: var(--ink);
    line-height: 1.55;
  }
  .container { max-width: 920px; margin: 0 auto; padding: 16px; }
  header {
    background: #fff;
    border-bottom: 1px solid var(--border);
    padding: 14px 16px;
  }
  .header-inner {
    max-width: 920px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .brand { font-weight: 700; font-size: 18px; color: var(--emerald-dark); }
  .meta { font-size: 13px; color: var(--muted); }
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 20px;
    margin-top: 16px;
  }
  h1, h2, h3 { margin: 0 0 10px 0; line-height: 1.25; }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 10px 18px;
    border-radius: 10px;
    border: 1px solid transparent;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    background: var(--emerald);
    color: #fff;
  }
  .btn:hover { background: var(--emerald-dark); }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-outline {
    background: #fff;
    color: var(--ink);
    border-color: var(--border);
  }
  .btn-outline:hover { background: #f1f5f2; }
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
  input[type="text"], select {
    width: 100%;
    min-height: 44px;
    padding: 10px 12px;
    border: 1px solid #cbd5ce;
    border-radius: 10px;
    font-size: 15px;
    margin-top: 6px;
  }
  .opt-btn {
    width: 100%;
    min-height: 48px;
    text-align: left;
    padding: 12px 14px;
    margin-top: 10px;
    border-radius: 10px;
    border: 1px solid #cbd5ce;
    background: #fff;
    font-size: 15px;
    cursor: pointer;
    color: var(--ink);
  }
  .opt-btn.selected { border-color: var(--emerald); background: var(--emerald-soft); font-weight: 600; }
  .opt-btn.correct { border-color: var(--emerald); background: var(--emerald-soft); color: #064e3b; }
  .opt-btn.wrong { border-color: var(--red); background: var(--red-soft); color: #7f1d1d; }
  .stats-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #fff;
    border: 1px solid var(--border);
    border-radius: 12px;
    margin-top: 14px;
    font-size: 14px;
  }
  .progress-wrap { height: 8px; background: #e2e8e4; border-radius: 99px; overflow: hidden; margin-top: 10px; }
  .progress-fill { height: 100%; background: var(--emerald); transition: width 0.2s ease; }
  .feedback { margin-top: 14px; padding: 14px; border-radius: 12px; font-size: 14px; }
  .feedback.ok { background: var(--emerald-soft); border: 1px solid #a7f3d0; }
  .feedback.err { background: var(--red-soft); border: 1px solid #fecaca; }
  .hint-box { background: var(--amber-soft); border: 1px solid #fde68a; border-radius: 10px; padding: 10px 12px; margin-top: 10px; font-size: 14px; }
  .hidden { display: none; }
</style>
</head>
<body>
<header>
  <div class="header-inner">
    <div>
      <div class="brand" id="hdr-topic"></div>
      <div class="meta" id="hdr-meta"></div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button type="button" class="btn btn-outline" id="btn-mute">Suara: Aktif</button>
      <button type="button" class="btn btn-outline" id="btn-reset">Mulai Ulang</button>
    </div>
  </div>
</header>

<main class="container">
  <section id="view-home" class="card">
    <h1 id="home-title"></h1>
    <p class="meta" id="home-objectives"></p>
    <div class="grid-2" style="margin-top:14px;">
      <div>
        <label for="inp-name">Nama Lengkap Siswa</label>
        <input id="inp-name" type="text" placeholder="Contoh: Ahmad Firdaus" />
      </div>
      <div>
        <label for="inp-class">Kelas</label>
        <input id="inp-class" type="text" value="9A" />
      </div>
      <div>
        <label for="inp-abs">No. Absen</label>
        <input id="inp-abs" type="text" placeholder="Contoh: 04" />
      </div>
    </div>
    <div style="margin-top:16px;">
      <button type="button" class="btn" id="btn-start">Mulai Bermain</button>
    </div>
    <div id="level-map" class="grid-2" style="margin-top:20px;"></div>
  </section>

  <section id="view-play" class="hidden">
    <div class="stats-bar">
      <div><strong id="st-level"></strong> · Soal <span id="st-idx"></span></div>
      <div>Skor: <strong id="st-score">0</strong> · Streak: <strong id="st-streak">0</strong> · Nyawa: <strong id="st-lives">3</strong></div>
    </div>
    <div class="progress-wrap"><div class="progress-fill" id="st-bar" style="width:0%"></div></div>
    <div class="card">
      <div class="meta" id="q-concept"></div>
      <h2 id="q-prompt" style="margin-top:8px;"></h2>
      <div id="q-hints"></div>
      <div id="q-body" style="margin-top:12px;"></div>
      <div id="q-feedback"></div>
      <div style="margin-top:16px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-outline" id="btn-hint">Lihat Petunjuk</button>
        <div>
          <button type="button" class="btn" id="btn-check">Periksa Jawaban</button>
          <button type="button" class="btn hidden" id="btn-next">Lanjut</button>
        </div>
      </div>
    </div>
  </section>

  <section id="view-summary" class="card hidden">
    <h2 id="sum-title"></h2>
    <p id="sum-desc"></p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
      <button type="button" class="btn" id="btn-pdf">Unduh Laporan PDF</button>
      <button type="button" class="btn btn-outline" id="btn-home">Kembali ke Peta Level</button>
    </div>
  </section>
</main>

<script>
const GAME_CONFIG = ${safeJson};
const STORAGE_KEY = 'pai_khalifah_standalone_v1';

let state = {
  studentName: '',
  studentClass: '9A',
  studentAbsent: '',
  score: 0,
  streak: 0,
  maxStreak: 0,
  lives: GAME_CONFIG.rules.startingLives,
  unlockedLevel: 1,
  levelProgress: {},
  history: [],
  muted: false
};

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) state = Object.assign(state, JSON.parse(saved));
} catch (e) {}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

let activeLevelId = 1;
let queue = [];
let qIndex = 0;
let levelCorrect = 0;
let hintsUsed = 0;
let answered = false;
let selectedVal = null;
let matchingMap = {};
let selectedLeft = null;
let simValues = {};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function beep(freq) {
  if (state.muted) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = freq;
    g.gain.value = 0.06;
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.14);
  } catch (e) {}
}

function initUI() {
  document.getElementById('hdr-topic').textContent = GAME_CONFIG.topic;
  document.getElementById('hdr-meta').textContent = GAME_CONFIG.schoolName + ' · ' + GAME_CONFIG.gradeAndPhase + ' · ' + GAME_CONFIG.subject;
  document.getElementById('home-title').textContent = 'Petualangan ' + GAME_CONFIG.topic;
  document.getElementById('home-objectives').textContent = GAME_CONFIG.learningObjectives.join(' ');
  document.getElementById('inp-name').value = state.studentName || '';
  document.getElementById('inp-class').value = state.studentClass || '9A';
  document.getElementById('inp-abs').value = state.studentAbsent || '';
  document.getElementById('btn-mute').textContent = state.muted ? 'Suara: Bisu' : 'Suara: Aktif';
  renderLevelMap();
}

function renderLevelMap() {
  const mapEl = document.getElementById('level-map');
  mapEl.innerHTML = '';
  GAME_CONFIG.levels.forEach(lvl => {
    const unlocked = lvl.id <= state.unlockedLevel;
    const prog = state.levelProgress[lvl.id];
    const div = document.createElement('div');
    div.className = 'card';
    div.style.marginTop = '0';
    div.innerHTML = '<h3>Level ' + lvl.id + ': ' + lvl.title + '</h3>' +
      '<p class="meta">' + lvl.subtitle + '</p>' +
      '<p class="meta">' + (prog ? ('Skor terbaik: ' + prog.bestAccuracy + '% (' + prog.stars + ' bintang)') : (unlocked ? 'Siap dimainkan' : 'Terkunci')) + '</p>';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = unlocked ? 'Mainkan Level ' + lvl.id : 'Terkunci';
    b.disabled = !unlocked;
    b.onclick = () => startLevel(lvl.id);
    div.appendChild(b);
    mapEl.appendChild(div);
  });
}

function startLevel(lvlId) {
  state.studentName = document.getElementById('inp-name').value.trim();
  state.studentClass = document.getElementById('inp-class').value.trim();
  state.studentAbsent = document.getElementById('inp-abs').value.trim();
  if (!state.studentName) {
    alert('Silakan isi nama lengkap terlebih dahulu.');
    return;
  }
  saveState();
  activeLevelId = lvlId;
  queue = shuffle(GAME_CONFIG.challenges.filter(c => c.levelId === lvlId));
  qIndex = 0;
  levelCorrect = 0;
  state.lives = GAME_CONFIG.rules.startingLives;
  document.getElementById('view-home').classList.add('hidden');
  document.getElementById('view-summary').classList.add('hidden');
  document.getElementById('view-play').classList.remove('hidden');
  renderQuestion();
}

function renderQuestion() {
  const q = queue[qIndex];
  answered = false;
  hintsUsed = 0;
  selectedVal = null;
  matchingMap = {};
  selectedLeft = null;
  simValues = {};

  document.getElementById('st-level').textContent = 'Level ' + activeLevelId;
  document.getElementById('st-idx').textContent = (qIndex + 1) + '/' + queue.length;
  document.getElementById('st-score').textContent = state.score;
  document.getElementById('st-streak').textContent = state.streak;
  document.getElementById('st-lives').textContent = state.lives;
  document.getElementById('st-bar').style.width = Math.round((qIndex / queue.length) * 100) + '%';
  document.getElementById('q-concept').textContent = q.concept + ' · ' + q.cognitiveLevel;
  document.getElementById('q-prompt').textContent = q.prompt;
  document.getElementById('q-hints').innerHTML = '';
  document.getElementById('q-feedback').innerHTML = '';
  document.getElementById('btn-check').classList.remove('hidden');
  document.getElementById('btn-next').classList.add('hidden');
  document.getElementById('btn-hint').disabled = false;

  const body = document.getElementById('q-body');
  body.innerHTML = '';

  if (q.type === 'multiple-choice' || q.type === 'true-false') {
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.textContent = String.fromCharCode(65 + i) + '. ' + opt;
      btn.onclick = () => {
        if (answered) return;
        selectedVal = i;
        Array.from(body.querySelectorAll('.opt-btn')).forEach((el, idx) => {
          el.classList.toggle('selected', idx === i);
        });
      };
      body.appendChild(btn);
    });
  } else if (q.type === 'fill-blank') {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.id = 'blank-val';
    inp.placeholder = q.blankPlaceholder || 'Ketik jawaban...';
    body.appendChild(inp);
  } else if (q.type === 'matching') {
    const rightShuffled = shuffle(q.pairs.map(p => ({ id: p.id, text: p.right })));
    const info = document.createElement('p');
    info.className = 'meta';
    info.textContent = 'Klik item kiri lalu klik pasangannya di bawah.';
    body.appendChild(info);
    const wrap = document.createElement('div');
    wrap.className = 'grid-2';
    const leftCol = document.createElement('div');
    const rightCol = document.createElement('div');
    q.pairs.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      b.id = 'left-' + p.id;
      b.textContent = p.left;
      b.onclick = () => {
        if (answered) return;
        selectedLeft = p.id;
        Array.from(leftCol.querySelectorAll('.opt-btn')).forEach(el => el.classList.remove('selected'));
        b.classList.add('selected');
      };
      leftCol.appendChild(b);
    });
    rightShuffled.forEach(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      b.textContent = r.text;
      b.onclick = () => {
        if (answered || !selectedLeft) return;
        matchingMap[selectedLeft] = r.id;
        const lBtn = document.getElementById('left-' + selectedLeft);
        const orig = q.pairs.find(x => x.id === selectedLeft).left;
        lBtn.textContent = orig + ' -> ' + r.text;
        selectedLeft = null;
      };
      rightCol.appendChild(b);
    });
    wrap.appendChild(leftCol);
    wrap.appendChild(rightCol);
    body.appendChild(wrap);
  } else if (q.type === 'simulation') {
    const sim = q.simulation;
    const simBox = document.createElement('div');
    simBox.style.padding = '12px';
    simBox.style.background = '#f4f8f5';
    simBox.style.borderRadius = '12px';
    const readout = document.createElement('div');
    readout.style.fontWeight = '700';
    readout.style.marginBottom = '10px';
    simBox.appendChild(readout);

    const updateReadout = () => {
      let tot = 0;
      sim.sliders.forEach(s => {
        const val = simValues[s.id];
        const ratio = (val - s.min) / (s.max - s.min || 1);
        tot += s.positiveDirection === 'higher' ? ratio : 1 - ratio;
      });
      const idx = Math.round((tot / sim.sliders.length) * 100);
      readout.textContent = 'Indeks Kelestarian (Simulasi): ' + idx + '%';
    };

    sim.sliders.forEach(s => {
      simValues[s.id] = s.defaultValue;
      const lbl = document.createElement('label');
      lbl.style.display = 'block';
      lbl.style.marginTop = '8px';
      lbl.textContent = s.label + ': ' + s.defaultValue + ' ' + s.unit;
      const rng = document.createElement('input');
      rng.type = 'range';
      rng.min = s.min; rng.max = s.max; rng.step = s.step; rng.value = s.defaultValue;
      rng.style.width = '100%';
      rng.oninput = () => {
        simValues[s.id] = Number(rng.value);
        lbl.textContent = s.label + ': ' + rng.value + ' ' + s.unit;
        updateReadout();
      };
      simBox.appendChild(lbl);
      simBox.appendChild(rng);
    });
    updateReadout();
    body.appendChild(simBox);

    const qp = document.createElement('p');
    qp.style.fontWeight = '600';
    qp.style.marginTop = '12px';
    qp.textContent = sim.questionPrompt;
    body.appendChild(qp);
    sim.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.textContent = String.fromCharCode(65 + i) + '. ' + opt;
      btn.onclick = () => {
        if (answered) return;
        selectedVal = i;
        Array.from(body.querySelectorAll('.opt-btn')).forEach((el, idx) => {
          el.classList.toggle('selected', idx === i);
        });
      };
      body.appendChild(btn);
    });
  }
}

document.getElementById('btn-hint').onclick = () => {
  const q = queue[qIndex];
  if (hintsUsed >= q.hints.length || answered) return;
  const div = document.createElement('div');
  div.className = 'hint-box';
  div.textContent = 'Petunjuk ' + (hintsUsed + 1) + ': ' + q.hints[hintsUsed];
  document.getElementById('q-hints').appendChild(div);
  hintsUsed++;
  if (hintsUsed >= q.hints.length) document.getElementById('btn-hint').disabled = true;
};

document.getElementById('btn-check').onclick = () => {
  const q = queue[qIndex];
  let ok = false;
  let userSummary = '';
  let correctSummary = '';

  if (q.type === 'multiple-choice' || q.type === 'true-false') {
    if (selectedVal === null) return;
    ok = selectedVal === q.correctIndex;
    userSummary = q.options[selectedVal];
    correctSummary = q.options[q.correctIndex];
  } else if (q.type === 'fill-blank') {
    const val = (document.getElementById('blank-val').value || '').trim();
    if (!val) return;
    ok = q.acceptedAnswers.some(a => a.toLowerCase() === val.toLowerCase());
    userSummary = val;
    correctSummary = q.acceptedAnswers[0];
  } else if (q.type === 'matching') {
    if (Object.keys(matchingMap).length < q.pairs.length) return;
    const count = q.pairs.filter(p => matchingMap[p.id] === p.id).length;
    ok = count === q.pairs.length;
    userSummary = count + '/' + q.pairs.length + ' benar';
    correctSummary = q.pairs.map(p => p.left + ' -> ' + p.right).join('; ');
  } else if (q.type === 'simulation') {
    if (selectedVal === null) return;
    ok = selectedVal === q.simulation.correctIndex;
    userSummary = q.simulation.options[selectedVal];
    correctSummary = q.simulation.options[q.simulation.correctIndex];
  }

  answered = true;
  if (ok) {
    levelCorrect++;
    state.streak++;
    if (state.streak > state.maxStreak) state.maxStreak = state.streak;
    const mult = state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 1;
    state.score += GAME_CONFIG.rules.basePoints * mult;
    beep(660);
  } else {
    state.streak = 0;
    state.lives = Math.max(0, state.lives - 1);
    beep(220);
  }

  state.history.push({
    levelId: q.levelId,
    concept: q.concept,
    prompt: q.prompt,
    userSummary,
    correctSummary,
    explanation: q.explanation,
    isCorrect: ok
  });
  saveState();

  document.getElementById('st-score').textContent = state.score;
  document.getElementById('st-streak').textContent = state.streak;
  document.getElementById('st-lives').textContent = state.lives;
  document.getElementById('q-feedback').innerHTML =
    '<div class="feedback ' + (ok ? 'ok' : 'err') + '"><strong>' +
    (ok ? 'Tepat!' : 'Belum tepat.') + '</strong> ' + q.explanation + '</div>';
  document.getElementById('btn-check').classList.add('hidden');
  document.getElementById('btn-next').classList.remove('hidden');
};

document.getElementById('btn-next').onclick = () => {
  if (state.lives <= 0) {
    alert('Nyawa habis! Mari ulangi Level ' + activeLevelId + ' dengan soal yang diacak ulang.');
    startLevel(activeLevelId);
    return;
  }
  qIndex++;
  if (qIndex < queue.length) {
    renderQuestion();
  } else {
    const acc = Math.round((levelCorrect / queue.length) * 100);
    const passed = acc >= GAME_CONFIG.rules.passingPercent;
    const stars = acc >= 90 ? 3 : acc >= 75 ? 2 : passed ? 1 : 0;
    state.levelProgress[activeLevelId] = { passed, stars, bestAccuracy: acc };
    if (passed && activeLevelId >= state.unlockedLevel && activeLevelId < GAME_CONFIG.levels.length) {
      state.unlockedLevel = activeLevelId + 1;
    }
    saveState();
    document.getElementById('view-play').classList.add('hidden');
    document.getElementById('view-summary').classList.remove('hidden');
    document.getElementById('sum-title').textContent = passed
      ? 'Level ' + activeLevelId + ' Tuntas! (' + acc + '%)'
      : 'Level ' + activeLevelId + ' Perlu Diulang (' + acc + '%)';
    document.getElementById('sum-desc').textContent =
      'Skor total saat ini: ' + state.score + ' poin. Kamu meraih ' + stars + ' bintang pada level ini.';
  }
};

document.getElementById('btn-home').onclick = () => {
  document.getElementById('view-summary').classList.add('hidden');
  document.getElementById('view-home').classList.remove('hidden');
  renderLevelMap();
};

document.getElementById('btn-start').onclick = () => startLevel(state.unlockedLevel || 1);

document.getElementById('btn-mute').onclick = () => {
  state.muted = !state.muted;
  saveState();
  document.getElementById('btn-mute').textContent = state.muted ? 'Suara: Bisu' : 'Suara: Aktif';
};

document.getElementById('btn-reset').onclick = () => {
  if (!confirm('Mulai ulang seluruh progres dan skor?')) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  location.reload();
};

document.getElementById('btn-pdf').onclick = () => {
  if (!window.jspdf) {
    alert('Pustaka PDF belum termuat (membutuhkan koneksi saat membuka pertama kali).');
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 18;
  doc.setFontSize(14);
  doc.text('Laporan Hasil Belajar: ' + GAME_CONFIG.topic, 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.text('Sekolah: ' + GAME_CONFIG.schoolName + ' | ' + GAME_CONFIG.gradeAndPhase, 14, y);
  y += 6;
  doc.text('Nama: ' + state.studentName + ' | Kelas: ' + state.studentClass + ' | Absen: ' + state.studentAbsent, 14, y);
  y += 6;
  doc.text('Skor Total: ' + state.score + ' poin | Streak Terbaik: ' + state.maxStreak, 14, y);
  y += 10;
  const wrong = state.history.filter(h => !h.isCorrect);
  doc.text('Catatan Soal yang Perlu Dicermati (' + wrong.length + '):', 14, y);
  y += 6;
  wrong.forEach((w, idx) => {
    const lines = doc.splitTextToSize((idx + 1) + '. ' + w.prompt + ' | Pembahasan: ' + w.explanation, 180);
    lines.forEach(ln => {
      if (y > 278) { doc.addPage(); y = 18; }
      doc.text(ln, 14, y);
      y += 5;
    });
    y += 2;
  });
  const safeName = (state.studentName || 'Siswa').replace(/[^a-zA-Z0-9]+/g, '_');
  doc.save('Hasil_Khalifatullah_Fil_Ard_' + safeName + '.pdf');
};

initUI();
<\/script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Media_PAI_Khalifatullah_Fil_Ard_SMPN1_Jombang.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
