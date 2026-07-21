/* ══════════════════════════════════════════
   MODULE ÉCRITURE — canvas dessin lettres
══════════════════════════════════════════ */
let writingIdx     = 0;
let writingStars   = parseInt(localStorage.getItem('lk_writing_stars') || '0');
let drawingCanvas  = null;
let drawCtx        = null;
let isDrawing      = false;
let lastX = 0, lastY = 0;
let drawnPixels    = 0;

function startWriting() { writingIdx = 0; renderWriting(); showScreen('writing'); }

function renderWriting() {
  const list  = currentLang === 'en' ? writingEN : writingAR;
  const item  = list[writingIdx];
  const isAr  = currentLang === 'ar';
  const lang  = isAr ? '🇸🇦 Arabe' : '🇬🇧 Anglais';

  const letterBtns = list.map((l, i) =>
    `<button class="letter-btn ${isAr?'ar-font':''} ${i===writingIdx?'active':''}"
      onclick="selectLetter(${i})">${l.char}</button>`).join('');

  const strokesHtml = item.strokes.map((s, i) =>
    `<div style="font-size:13px;color:var(--muted);margin-bottom:4px">
       <span style="display:inline-block;width:22px;height:22px;background:var(--sky);color:white;
             border-radius:50%;text-align:center;line-height:22px;font-size:11px;font-weight:800;
             margin-right:6px">${i+1}</span>${s}
     </div>`).join('');

  document.getElementById('writing-content').innerHTML = `
    <div class="writing-header">
      <div class="writing-title">✍️ Écriture — ${lang}</div>
      <div class="writing-sub">Sélectionne une lettre et trace-la !</div>
    </div>

    <div class="letter-selector">${letterBtns}</div>

    <div class="writing-card">
      <div class="letter-display">
        <div class="letter-big ${isAr?'ar':''}" id="letter-big-display">${item.char}</div>
        <div class="letter-info">
          <b>${item.name}</b> — ${item.phonetic}
          <br><span style="color:var(--violet)">${item.french}</span>
        </div>
      </div>

      <div style="margin-bottom:12px">
        <div class="stroke-title" style="font-size:13px;font-weight:800;color:var(--muted);margin-bottom:8px">
          📝 Comment tracer :
        </div>
        ${strokesHtml}
      </div>

      <div class="canvas-wrap" id="canvas-wrap">
        <canvas id="drawing-canvas" width="440" height="220"></canvas>
        <canvas id="guide-canvas"   width="440" height="220"
          style="position:absolute;top:0;left:0;pointer-events:none;opacity:0.15"></canvas>
      </div>

      <div class="canvas-actions">
        <button class="canvas-btn trace" onclick="showTrace()">👁️ Voir le modèle</button>
        <button class="canvas-btn clear" onclick="clearCanvas()">🗑️ Effacer</button>
        <button class="canvas-btn check" onclick="checkWriting()">✅ Vérifier</button>
      </div>

      <div id="writing-feedback"></div>
    </div>

    <div class="writing-progress">
      <div class="wp-stars">⭐</div>
      <div style="flex:1"><div class="wp-text">Lettres réussies</div></div>
      <div class="wp-count" id="writing-stars-display">${writingStars}</div>
    </div>

    <div style="display:flex;gap:10px;margin-top:14px">
      <button class="nav-btn" style="flex:1" onclick="writingNav(-1)">← Précédente</button>
      <button class="nav-btn" style="flex:1" onclick="writingNav(1)">Suivante →</button>
    </div>`;

  initCanvas();
  drawGuide(item.char, isAr);
}

function selectLetter(idx) {
  writingIdx = idx;
  renderWriting();
}

function writingNav(dir) {
  const list = currentLang === 'en' ? writingEN : writingAR;
  writingIdx = (writingIdx + dir + list.length) % list.length;
  renderWriting();
}

/* ── Canvas setup ── */
function initCanvas() {
  drawingCanvas = document.getElementById('drawing-canvas');
  drawCtx = drawingCanvas.getContext('2d');
  drawnPixels = 0;

  // Resize canvas to fit container
  const wrap = document.getElementById('canvas-wrap');
  const w = wrap.offsetWidth || 440;
  drawingCanvas.width = w;
  drawingCanvas.height = Math.round(w * 0.5);

  const guide = document.getElementById('guide-canvas');
  guide.width = drawingCanvas.width;
  guide.height = drawingCanvas.height;

  drawCtx.strokeStyle = '#1E293B';
  drawCtx.lineWidth   = 6;
  drawCtx.lineCap     = 'round';
  drawCtx.lineJoin    = 'round';

  // Draw grid lines
  drawCtx.strokeStyle = '#E2E8F0';
  drawCtx.lineWidth   = 1;
  const mid = drawingCanvas.height / 2;
  drawCtx.beginPath();
  drawCtx.moveTo(0, mid); drawCtx.lineTo(drawingCanvas.width, mid);
  drawCtx.stroke();
  drawCtx.setLineDash([6, 6]);
  drawCtx.beginPath();
  drawCtx.moveTo(0, mid/2); drawCtx.lineTo(drawingCanvas.width, mid/2);
  drawCtx.moveTo(0, mid + mid/2); drawCtx.lineTo(drawingCanvas.width, mid + mid/2);
  drawCtx.stroke();
  drawCtx.setLineDash([]);

  // Reset drawing style
  drawCtx.strokeStyle = '#3B82F6';
  drawCtx.lineWidth   = 6;

  // Mouse events
  drawingCanvas.onmousedown  = startDraw;
  drawingCanvas.onmousemove  = draw;
  drawingCanvas.onmouseup    = endDraw;
  drawingCanvas.onmouseleave = endDraw;

  // Touch events
  drawingCanvas.ontouchstart = (e) => { e.preventDefault(); startDraw(e.touches[0]); };
  drawingCanvas.ontouchmove  = (e) => { e.preventDefault(); draw(e.touches[0]); };
  drawingCanvas.ontouchend   = endDraw;
}

function getPos(e) {
  const rect = drawingCanvas.getBoundingClientRect();
  const scaleX = drawingCanvas.width  / rect.width;
  const scaleY = drawingCanvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top)  * scaleY
  };
}

function startDraw(e) {
  isDrawing = true;
  const pos = getPos(e);
  lastX = pos.x; lastY = pos.y;
  drawCtx.beginPath();
  drawCtx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
  drawCtx.fillStyle = '#3B82F6';
  drawCtx.fill();
  drawnPixels++;
}

function draw(e) {
  if (!isDrawing) return;
  const pos = getPos(e);
  drawCtx.strokeStyle = '#3B82F6';
  drawCtx.lineWidth   = 6;
  drawCtx.beginPath();
  drawCtx.moveTo(lastX, lastY);
  drawCtx.lineTo(pos.x, pos.y);
  drawCtx.stroke();
  lastX = pos.x; lastY = pos.y;
  drawnPixels++;
}

function endDraw() { isDrawing = false; }

function clearCanvas() {
  if (!drawCtx) return;
  drawCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
  drawnPixels = 0;
  // Redraw grid
  initCanvas();
  const list = currentLang === 'en' ? writingEN : writingAR;
  drawGuide(list[writingIdx].char, currentLang === 'ar');
  const fb = document.getElementById('writing-feedback');
  if (fb) fb.innerHTML = '';
}

/* ── Guide letter on background canvas ── */
function drawGuide(char, isAr) {
  const guide = document.getElementById('guide-canvas');
  if (!guide) return;
  const ctx = guide.getContext('2d');
  ctx.clearRect(0, 0, guide.width, guide.height);
  ctx.font         = `bold ${guide.height * 0.65}px ${isAr ? 'Arial' : 'Nunito, sans-serif'}`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle    = '#8B5CF6';
  ctx.fillText(char, guide.width / 2, guide.height / 2);
}

function showTrace() {
  const list = currentLang === 'en' ? writingEN : writingAR;
  const item = list[writingIdx];
  const isAr = currentLang === 'ar';
  if (!drawCtx) return;

  // Draw the letter in light blue as a guide on the drawing canvas
  drawCtx.save();
  drawCtx.font         = `bold ${drawingCanvas.height * 0.6}px ${isAr ? 'Arial' : 'Nunito, sans-serif'}`;
  drawCtx.textAlign    = 'center';
  drawCtx.textBaseline = 'middle';
  drawCtx.fillStyle    = 'rgba(59,130,246,0.12)';
  drawCtx.fillText(item.char, drawingCanvas.width / 2, drawingCanvas.height / 2);
  drawCtx.restore();

  const fb = document.getElementById('writing-feedback');
  if (fb) fb.innerHTML = `<div class="writing-feedback bad" style="background:#EFF6FF;color:#1D4ED8">
    👁️ Modèle affiché en bleu clair — trace par-dessus !
  </div>`;
}

/* ── Check writing quality ── */
function checkWriting() {
  const fb = document.getElementById('writing-feedback');
  if (!fb) return;

  if (drawnPixels < 20) {
    fb.innerHTML = `<div class="writing-feedback bad">✏️ Tu n'as pas encore tracé ! Dessine la lettre.</div>`;
    return;
  }

  // Analyse coverage de la zone centrale
  const imageData = drawCtx.getImageData(0, 0, drawingCanvas.width, drawingCanvas.height);
  const data = imageData.data;
  let filledPixels = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 30) filledPixels++;
  }

  const coverage = filledPixels / (drawingCanvas.width * drawingCanvas.height);
  const list     = currentLang === 'en' ? writingEN : writingAR;
  const item     = list[writingIdx];

  // Simple scoring basé sur coverage et nombre de traits
  let score = 'good';
  if (coverage < 0.008) score = 'tooLight';
  else if (coverage > 0.4) score = 'tooHeavy';

  if (score === 'good') {
    writingStars++;
    localStorage.setItem('lk_writing_stars', writingStars);
    const el = document.getElementById('writing-stars-display');
    if (el) el.textContent = writingStars;
    stars += 15;
    saveProgress();
    speakTTS(
      currentLang === 'en'
        ? `Excellent! You wrote the letter ${item.name}!`
        : `ممتاز! كتبت الحرف ${item.name}!`,
      currentLang === 'en' ? 'en-GB' : 'ar-SA'
    );
    fb.innerHTML = `<div class="writing-feedback good">
      🎉 Bravo ! Tu as bien tracé la lettre <b>${item.char}</b> (${item.name}) ! +15 ⭐
      <br><small>Essaie la lettre suivante !</small>
    </div>`;
  } else if (score === 'tooLight') {
    fb.innerHTML = `<div class="writing-feedback bad">
      ✏️ Appuie un peu plus fort ! Trace la lettre <b>${item.char}</b> en suivant le modèle.
    </div>`;
  } else {
    fb.innerHTML = `<div class="writing-feedback bad">
      😅 C'est un peu trop rempli ! Efface et retrace uniquement les traits de <b>${item.char}</b>.
    </div>`;
  }
}
