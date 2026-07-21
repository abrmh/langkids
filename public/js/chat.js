/* ══════════════════════════════════════════
   CHAT + VOIX — appelle /api/chat (backend)
══════════════════════════════════════════ */
let chatHistory = [];
let inputMode   = 'voice';
let autoListen  = true;
let recognition = null;
let isListening = false;
let isSpeaking  = false;

/* ── Render chat screen ── */
function startChat() { chatHistory = []; inputMode = 'voice'; renderChat(); showScreen('chat'); }

function renderChat() {
  const lang  = currentLang;
  const badge = lang === 'en'
    ? `<span class="lang-badge en">🇬🇧 English</span>`
    : `<span class="lang-badge ar">🇸🇦 عربي</span>`;

  const chips = lang === 'en'
    ? ['Hello! 👋', 'How are you?', 'What does "big" mean?', 'Teach me colors 🎨']
    : ['مرحبا 👋', 'كيف حالك؟', 'Comment dit-on "merci" ?', 'Les chiffres 🔢'];
  const chipHtml = chips.map(c =>
    `<button class="chip" onclick="sendChip('${c}')">${c}</button>`).join('');

  document.getElementById('chat-content').innerHTML = `
    ${badge}
    <div class="chat-header">
      <div class="agent-avatar" id="agent-avatar">🦊</div>
      <div>
        <div class="agent-name">Zara — Tutrice IA 🎙️</div>
        <div class="agent-status" id="agent-status-text">● En ligne</div>
      </div>
    </div>
    <div class="chat-messages" id="chat-msgs"></div>

    <div class="input-toggle">
      <button class="toggle-btn active" id="toggle-voice" onclick="setInputMode('voice')">🎙️ Voix</button>
      <button class="toggle-btn"        id="toggle-text"  onclick="setInputMode('text')">⌨️ Texte</button>
    </div>

    <!-- VOICE PANEL -->
    <div class="voice-panel" id="voice-panel">
      <div class="waveform hidden" id="waveform">
        <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
        <div class="wave-bar"></div><div class="wave-bar"></div>
      </div>
      <button class="mic-btn" id="mic-btn" onclick="toggleMic()">🎙️</button>
      <div class="voice-status" id="voice-status">🇫🇷 Parle en français — Zara traduit !</div>
      <div style="font-size:11px;color:var(--muted);margin-top:4px">
        La réponse sera en <span id="target-lang-label">${lang==='en'?'anglais 🇬🇧':'arabe 🇸🇦'}</span>
      </div>
      <button id="auto-btn" onclick="toggleAutoListen()"
        style="margin-top:12px;background:#DCFCE7;border:1.5px solid var(--grass);color:#166534;
               border-radius:20px;padding:6px 16px;font-size:12px;font-weight:700;
               cursor:pointer;font-family:'Nunito',sans-serif;transition:all 0.2s">
        🔁 Continu : ON
      </button>
    </div>

    <!-- TEXT PANEL -->
    <div id="text-panel" style="display:none">
      <div class="suggestion-chips">${chipHtml}</div>
      <div class="chat-input-row">
        <input class="chat-input" id="chat-in"
          placeholder="${lang==='en'?'Écris en anglais ou en français...':'Écris en français ou en arabe...'}"
          onkeydown="if(event.key==='Enter') sendChat()" />
        <button class="send-btn" id="send-btn" onclick="sendChat()">➤</button>
      </div>
    </div>`;

  const greeting = lang === 'en'
    ? "Salut ! 👋 Je suis Zara ! 🦊 Parle-moi en français 🇫🇷 et je traduis en anglais + je t'explique ! 😊"
    : "مرحبا! 👋 أنا زارا ! 🦊 تحدث بالفرنسية 🇫🇷 وسأترجم لك إلى العربية مع الشرح ! 😊";
  addAgentMessage(greeting);

  // Démarre le micro automatiquement après que Zara a dit bonjour
  setTimeout(() => {
    if (inputMode === 'voice' && autoListen) startAutoListen();
  }, 1400);
}

/* ── Input mode toggle ── */
function setInputMode(mode) {
  inputMode = mode;
  document.getElementById('toggle-voice').classList.toggle('active', mode === 'voice');
  document.getElementById('toggle-text').classList.toggle('active',  mode === 'text');
  document.getElementById('voice-panel').style.display = mode === 'voice' ? 'block' : 'none';
  document.getElementById('text-panel').style.display  = mode === 'text'  ? 'block' : 'none';
  if (mode === 'voice' && isListening) stopListening();
}

/* ── Speech Recognition ── */
function initRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.continuous      = false;
  r.interimResults  = true;
  r.lang            = 'fr-FR'; // Toujours écouter en français

  r.onstart = () => {
    isListening = true;
    setMicState('listening');
    setVoiceStatus('🔴 Écoute... parle en français !');
    document.getElementById('voice-transcript') &&
      (document.getElementById('voice-transcript').textContent = '...');
    document.getElementById('waveform')?.classList.remove('hidden');
  };

  r.onresult = (e) => {
    let final = '', interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final   += e.results[i][0].transcript;
      else                       interim += e.results[i][0].transcript;
    }
    setVoiceStatus(`🎤 ${final || interim || '...'}`);
    if (final) r._final = final;
  };

  r.onend = () => {
    isListening = false;
    document.getElementById('waveform')?.classList.add('hidden');
    const text = (r._final || '').trim();
    r._final = '';
    if (text) {
      setMicState('processing');
      setVoiceStatus('⏳ Zara traduit...');
      processVoiceInput(text);
    } else {
      setMicState('idle');
      if (autoListen && inputMode === 'voice') {
        setTimeout(() => startAutoListen(), 600);
      } else {
        setVoiceStatus('🇫🇷 Parle en français — Zara traduit !');
      }
    }
  };

  r.onerror = (e) => {
    isListening = false;
    document.getElementById('waveform')?.classList.add('hidden');
    setMicState('idle');
    if (e.error === 'not-allowed') {
      setVoiceStatus('❌ Micro refusé. Autorise le micro dans Chrome.');
    } else if (e.error === 'no-speech') {
      setVoiceStatus('😶 Rien entendu, réessaie !');
      if (autoListen && inputMode === 'voice') setTimeout(() => startAutoListen(), 800);
    } else {
      setVoiceStatus('😅 Erreur micro : ' + e.error);
    }
  };
  return r;
}

function toggleMic() {
  if (isSpeaking)   { stopAllAudio(); return; }
  if (isListening)  { stopListening(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { setVoiceStatus('❌ Utilise Chrome pour la reconnaissance vocale !'); return; }
  recognition = initRecognition();
  try { recognition.start(); } catch(e) { setVoiceStatus('😅 Erreur démarrage micro'); }
}

function startAutoListen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR || isListening || isSpeaking) return;
  recognition = initRecognition();
  try {
    recognition.start();
  } catch(e) {
    setMicState('idle');
    setVoiceStatus('🇫🇷 Parle en français — Zara traduit !');
  }
}

function stopListening() {
  if (recognition) { try { recognition.stop(); } catch(e){} }
  isListening = false;
  setMicState('idle');
  document.getElementById('waveform')?.classList.add('hidden');
  setVoiceStatus('🇫🇷 Parle en français — Zara traduit !');
}

function toggleAutoListen() {
  autoListen = !autoListen;
  const btn = document.getElementById('auto-btn');
  if (btn) {
    btn.textContent  = autoListen ? '🔁 Continu : ON' : '🔁 Continu : OFF';
    btn.style.background   = autoListen ? '#DCFCE7' : '#F1F5F9';
    btn.style.borderColor  = autoListen ? 'var(--grass)' : '#E2E8F0';
    btn.style.color        = autoListen ? '#166534' : 'var(--muted)';
  }
  if (!autoListen && isListening) stopListening();
}

function setMicState(state) {
  const btn = document.getElementById('mic-btn');
  if (!btn) return;
  btn.className = 'mic-btn';
  if (state === 'listening')   { btn.classList.add('listening');  btn.textContent = '🔴'; }
  else if (state === 'processing') { btn.classList.add('processing'); btn.textContent = '⏳'; }
  else { btn.textContent = '🎙️'; }
}
function setVoiceStatus(msg) {
  const el = document.getElementById('voice-status');
  if (el) el.textContent = msg;
}

/* ── TTS avec auto-relance micro ── */
function speakTTS(text, langCode) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[\u{1F300}-\u{1FFFF}]/gu,'').replace(/[*_`#]/g,'').trim();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang  = langCode || (currentLang === 'en' ? 'en-GB' : 'ar-SA');
  u.rate  = 0.88;
  u.pitch = 1.1;
  isSpeaking = true;
  const avatar   = document.getElementById('agent-avatar');
  const statusEl = document.getElementById('agent-status-text');
  if (avatar)   avatar.classList.add('speaking');
  if (statusEl) statusEl.textContent = '🔊 Zara parle...';

  u.onend = u.onerror = () => {
    isSpeaking = false;
    if (avatar)   avatar.classList.remove('speaking');
    if (statusEl) statusEl.textContent = '● En ligne';
    // Relance automatique du micro après que Zara a parlé
    if (inputMode === 'voice' && autoListen) {
      setVoiceStatus('⏳ Prêt...');
      setTimeout(() => {
        if (autoListen && inputMode === 'voice' && !isListening && !isSpeaking)
          startAutoListen();
      }, 800);
    } else {
      setMicState('idle');
      setVoiceStatus('🇫🇷 Parle en français — Zara traduit !');
    }
  };
  window.speechSynthesis.speak(u);
}

function stopAllAudio() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  isSpeaking = false;
  const avatar = document.getElementById('agent-avatar');
  if (avatar) avatar.classList.remove('speaking');
}

/* ── Backend API call ── */
async function callBackend(system, messages, max_tokens = 300) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, messages, max_tokens })
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.reply;
}

/* ── Voice input → translate + reply ── */
async function processVoiceInput(frenchText) {
  const targetFlag = currentLang === 'en' ? '🇬🇧' : '🇸🇦';

  // Bulle utilisateur avec traduction en attente
  const msgs = document.getElementById('chat-msgs');
  const userDiv = document.createElement('div');
  userDiv.className = 'msg user';
  userDiv.innerHTML = `<span style="opacity:0.8;font-size:12px">🇫🇷 Tu as dit :</span><br>${frenchText}
    <br><span id="user-translation" style="opacity:0.75;font-size:12px;font-style:italic">⏳ traduction...</span>`;
  if (msgs) { msgs.appendChild(userDiv); msgs.scrollTop = msgs.scrollHeight; }

  // Bulle chargement Zara
  const loadDiv = document.createElement('div');
  loadDiv.className = 'msg loading'; loadDiv.id = 'loading-msg'; loadDiv.textContent = '✏️...';
  if (msgs) { msgs.appendChild(loadDiv); msgs.scrollTop = msgs.scrollHeight; }

  const system = currentLang === 'en'
    ? `You are Zara, a warm English tutor for a 10-year-old French child. The child speaks French.
       When they speak French, ALWAYS:
       1. Show the English translation on line 1 as: 🇬🇧 Translation: [english]
       2. Then give a short encouraging reply (2-3 sentences), use the translated sentence as example, ask them to repeat it in English.
       Use emojis. Plain text only. Keep it fun and age-appropriate.`
    : `Tu es Zara, une tutrice d'arabe pour un enfant français de 10 ans. L'enfant parle français.
       Quand il parle français, tu DOIS TOUJOURS :
       1. Montrer la traduction arabe à la ligne 1 : 🇸🇦 الترجمة: [arabe] ([translittération])
       2. Donner une courte réponse encourageante (2-3 phrases), utiliser la phrase traduite comme exemple, lui demander de la répéter en arabe.
       Utilise des emojis. Texte simple. Reste ludique et adapté à un enfant.`;

  const msgHistory = [
    ...chatHistory.filter(m => m.role === 'user' || m.role === 'assistant'),
    { role: 'user', content: `The child said in French: "${frenchText}"` }
  ];

  try {
    const reply = await callBackend(system, msgHistory);
    document.getElementById('loading-msg')?.remove();

    // Extrait la traduction pour la bulle utilisateur
    const transMatch = currentLang === 'en'
      ? reply.match(/Translation:\s*(.+)/i)
      : reply.match(/الترجمة:\s*(.+)/i);
    const tr = document.getElementById('user-translation');
    if (tr) {
      tr.innerHTML = transMatch
        ? `${targetFlag} <b>${transMatch[1].trim()}</b>`
        : '';
    }

    chatHistory.push({ role: 'user',      content: frenchText });
    addAgentMessage(reply);
    speakTTS(reply);
  } catch(e) {
    document.getElementById('loading-msg')?.remove();
    addAgentMessage('😅 Problème de connexion au serveur. Vérifie que Node.js tourne.');
    setMicState('idle');
    setVoiceStatus('🇫🇷 Parle en français — Zara traduit !');
  }
}

/* ── Text mode ── */
function sendChip(text) {
  const inp = document.getElementById('chat-in');
  if (inp) { inp.value = text; sendChat(); }
}

async function sendChat() {
  const inp  = document.getElementById('chat-in');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  document.getElementById('send-btn').disabled = true;
  await processVoiceInput(text); // même pipeline que la voix
  document.getElementById('send-btn').disabled = false;
}

/* ── Message helpers ── */
function addAgentMessage(text) {
  const msgs = document.getElementById('chat-msgs');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = 'msg agent'; div.innerHTML = text;
  msgs.appendChild(div); msgs.scrollTop = msgs.scrollHeight;
  chatHistory.push({ role: 'assistant', content: text });
}
