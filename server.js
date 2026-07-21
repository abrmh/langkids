require('dotenv').config();
const express    = require('express');
const path       = require('path');
const cors       = require('cors');
const https      = require('https');

const app        = express();
const PORT       = parseInt(process.env.PORT || '3000');
const GROQ_KEY   = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

if (!GROQ_KEY || GROQ_KEY.includes('VOTRE_CLE')) {
  console.error('\n❌  GROQ_API_KEY manquante dans .env !');
  console.error('   → Mets ta clé Groq : GROQ_API_KEY=gsk_...\n');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

// Sert les fichiers statiques du dossier public/
app.use(express.static(path.join(__dirname, 'public')));

// ── Route index fallback
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Appel Groq via https natif, forcé en IPv4.
// (Le fetch natif de Node/undici a un bug connu "Happy Eyeballs" IPv6 qui
//  provoque des "fetch failed" silencieux sur des hébergeurs comme Render.
//  On force family:4 pour contourner le problème.)
function callGroq(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const req = https.request(
      {
        hostname: 'api.groq.com',
        path: '/openai/v1/chat/completions',
        method: 'POST',
        family: 4,
        // ⚠️ Uniquement pour debug local (antivirus qui intercepte le HTTPS).
        // Ne JAMAIS mettre INSECURE_TLS=true sur Render / en production.
        rejectUnauthorized: process.env.INSECURE_TLS !== 'true',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'Authorization': 'Bearer ' + GROQ_KEY
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, json: JSON.parse(data) });
          } catch (e) {
            reject(new Error('Réponse Groq invalide: ' + data.slice(0, 200)));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ── Proxy Groq (la clé reste côté serveur)
app.post('/api/chat', async (req, res) => {
  const { messages, system, max_tokens } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages requis' });
  }
  try {
    const payload = {
      model: GROQ_MODEL,
      max_tokens: max_tokens || 300,
      messages: system
        ? [{ role: 'system', content: system }, ...messages]
        : messages
    };
    const { status, json: data } = await callGroq(payload);
    if (data.error) {
      console.error('Groq API error:', status, data.error);
      return res.status(500).json({ error: data.error.message });
    }
    res.json({ reply: data.choices?.[0]?.message?.content || '' });
  } catch (err) {
    console.error('Groq error:', err.message, err.stack);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ── Status
app.get('/api/status', (_, res) => res.json({ ok: true, model: GROQ_MODEL }));

// ── Démarre le serveur (Render gère le HTTPS public lui-même)
app.listen(PORT, () => {
  console.log('\n🌟  LinguoKids est prêt !\n');
  console.log(`   ✅  Serveur HTTP démarré sur le port ${PORT}`);
  console.log(`   🔒  INSECURE_TLS = ${process.env.INSECURE_TLS || '(non défini)'}\n`);
});
