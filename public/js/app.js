/* ── STATE ── */
let currentLang = 'en';
let vocabIdx = 0, quizIdx = 0, quizScore = 0, storyStep = 0;
let stars  = parseInt(localStorage.getItem('lk_stars')  || '120');
let streak = parseInt(localStorage.getItem('lk_streak') || '3');

document.getElementById('stars-display').textContent  = stars;
document.getElementById('streak-display').textContent = streak + ' jours';

/* ── NAVIGATION ── */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  window.scrollTo(0, 0);
}
function goHome()    { showScreen('home'); }
function showModes() { showScreen('mode'); }

function selectLang(lang) {
  currentLang = lang;
  document.getElementById('mode-title').textContent = lang === 'en' ? 'Anglais 🇬🇧' : 'Arabe 🇸🇦';
  const lbl = document.getElementById('target-lang-label');
  if (lbl) lbl.textContent = lang === 'en' ? 'anglais 🇬🇧' : 'arabe 🇸🇦';
  showScreen('mode');
}

function saveProgress() {
  localStorage.setItem('lk_stars', stars);
  document.getElementById('stars-display').textContent = stars;
}

/* ── VOCAB ── */
function startVocab() { vocabIdx = 0; renderVocab(); showScreen('vocab'); }

function renderVocab() {
  const list = currentLang === 'en' ? vocabEN : vocabAR;
  const v    = list[vocabIdx];
  const dots = list.map((_, i) => `<div class="nav-dot ${i===vocabIdx?'active':''}"></div>`).join('');
  const wordHtml = currentLang === 'en'
    ? `<div class="word-main">${v.word}</div>
       <div class="word-phonetic">${v.phonetic}</div>
       <div class="word-french">🇫🇷 ${v.french}</div>
       <div style="font-size:13px;color:var(--muted);margin-top:12px;font-style:italic">${v.example}</div>`
    : `<div class="word-arabic-native">${v.word}</div>
       <div class="word-phonetic">📢 ${v.phonetic}</div>
       <div class="word-french">🇫🇷 ${v.french}</div>
       <div style="font-size:13px;color:var(--muted);margin-top:12px;font-style:italic">${v.example}</div>`;
  document.getElementById('vocab-content').innerHTML = `
    <div class="vocab-word"><div class="word-emoji">${v.emoji}</div>${wordHtml}</div>
    <div class="vocab-nav">
      <button class="nav-btn" onclick="vocabNav(-1)">←</button>
      <div class="nav-dot-row">${dots}</div>
      <button class="nav-btn" onclick="vocabNav(1)">→</button>
    </div>
    <button class="speak-btn" onclick="speakWord()">🔊 &nbsp;Écouter la prononciation</button>`;
}

function vocabNav(dir) {
  const list = currentLang === 'en' ? vocabEN : vocabAR;
  vocabIdx = (vocabIdx + dir + list.length) % list.length;
  renderVocab();
}

function speakWord() {
  const list = currentLang === 'en' ? vocabEN : vocabAR;
  speakTTS(list[vocabIdx].word, currentLang === 'en' ? 'en-GB' : 'ar-SA');
}

/* ── QUIZ ── */
function startQuiz() { quizIdx = 0; quizScore = 0; renderQuiz(); showScreen('quiz'); }

function renderQuiz() {
  const list = currentLang === 'en' ? quizEN : quizAR;
  if (quizIdx >= list.length) { renderScore(); return; }
  const q   = list[quizIdx];
  const pct = (quizIdx / list.length) * 100;
  const ans = q.answers.map((a, i) =>
    `<button class="answer-btn" id="ans-${i}" onclick="checkAnswer(${i})">${a}</button>`).join('');
  document.getElementById('quiz-content').innerHTML = `
    <div class="quiz-progress"><div class="quiz-bar" style="width:${pct}%"></div></div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:14px">Question ${quizIdx+1} sur ${list.length}</div>
    <div class="quiz-q">
      <div class="quiz-emoji">${q.emoji}</div>
      <div class="quiz-prompt">${q.question}</div>
      <div class="quiz-word" style="direction:${currentLang==='ar'?'rtl':'ltr'}">${q.word}</div>
    </div>
    <div class="answers-grid">${ans}</div>
    <div id="feedback"></div>`;
}

function checkAnswer(idx) {
  const list = currentLang === 'en' ? quizEN : quizAR;
  const q = list[quizIdx];
  document.querySelectorAll('.answer-btn').forEach(b => b.disabled = true);
  if (idx === q.correct) {
    document.getElementById('ans-'+idx).classList.add('correct');
    quizScore++; stars += 10; saveProgress();
    document.getElementById('feedback').innerHTML =
      `<div class="feedback-box good">🎉 Excellent ! Bravo ! +10 ⭐</div>
       <button class="next-btn" onclick="nextQuestion()">Suivant →</button>`;
  } else {
    document.getElementById('ans-'+idx).classList.add('wrong');
    document.getElementById('ans-'+q.correct).classList.add('correct');
    document.getElementById('feedback').innerHTML =
      `<div class="feedback-box bad">😅 Presque ! Réponse : <b>${q.answers[q.correct]}</b></div>
       <button class="next-btn" onclick="nextQuestion()">Suivant →</button>`;
  }
}
function nextQuestion() { quizIdx++; renderQuiz(); }

function renderScore() {
  const list = currentLang === 'en' ? quizEN : quizAR;
  const pct  = Math.round((quizScore / list.length) * 100);
  const emoji = pct>=80?'🏆':pct>=60?'🌟':'💪';
  const msg   = pct>=80?'Excellent ! Champion !':pct>=60?'Très bien !':'Bon courage !';
  document.getElementById('quiz-content').innerHTML = `
    <div class="score-card">
      <div class="score-emoji">${emoji}</div>
      <div class="score-title">${msg}</div>
      <div class="score-pts">${quizScore}/${list.length}</div>
      <div class="score-sub">${pct}% • +${quizScore*10} ⭐</div>
      <button class="replay-btn" onclick="startQuiz()">🔄 Rejouer</button>
    </div>`;
}

/* ── STORY ── */
function startStory() { storyStep = 0; renderStory(); showScreen('story'); }

function renderStory() {
  const s    = stories[currentLang];
  const step = s.steps[storyStep];
  const choices = step.choices.map(c =>
    `<button class="choice-btn" onclick="storyChoice(${c.next})">${c.text}</button>`).join('');
  document.getElementById('story-content').innerHTML = `
    <div class="story-header">
      <div class="story-scene">${s.scene}</div>
      <div class="story-title">${s.title}</div>
    </div>
    <div id="tooltip-area" style="margin-bottom:8px"></div>
    <div class="story-body">${step.text}</div>
    <div class="story-choices">${choices}</div>`;
}

function showTip(word, meaning) {
  const el = document.getElementById('tooltip-area');
  if (el) {
    el.innerHTML = `<div class="word-tooltip">💡 <b>${word}</b> = ${meaning}</div>`;
    setTimeout(() => { if (el) el.innerHTML = ''; }, 3000);
  }
}
function storyChoice(next) {
  if (next === -1) { goHome(); return; }
  storyStep = next; renderStory();
}

/* ── TTS ── */
function speakTTS(text, langCode) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[\u{1F300}-\u{1FFFF}]/gu, '').replace(/[*_`#]/g, '').trim();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang  = langCode || (currentLang === 'en' ? 'en-GB' : 'ar-SA');
  u.rate  = 0.88;
  u.pitch = 1.1;
  window.speechSynthesis.speak(u);
}
