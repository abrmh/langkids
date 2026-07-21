# 🌟 LinguoKids — Serveur Node.js

Application d'apprentissage de l'anglais et de l'arabe pour enfant de 10 ans.
Backend Node.js avec HTTPS automatique pour éviter les demandes de micro répétées.

---

## 📁 Structure du projet

```
linguokids-server/
├── server.js          ← Serveur Node.js (HTTPS + proxy Groq)
├── .env               ← Ta clé API Groq (ne pas partager !)
├── package.json
└── public/
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        ├── data.js    ← Vocabulaire, quiz, histoires
        ├── app.js     ← Navigation, vocab, quiz, histoire
        ├── chat.js    ← IA vocale + conversation continue
        └── writing.js ← Module écriture canvas
```

---

## 🚀 Installation et démarrage

### 1. Installe Node.js
Télécharge et installe depuis **https://nodejs.org** (version LTS)

### 2. Configure ta clé Groq
Ouvre le fichier `.env` et remplace la valeur :
```
GROQ_API_KEY=gsk_VOTRE_CLE_GROQ_ICI
```
Par ta vraie clé depuis **https://console.groq.com**

### 3. Installe les dépendances
Ouvre un terminal dans le dossier du projet :
```bash
npm install
```

### 4. Lance le serveur
```bash
npm start
```

### 5. Ouvre l'application
👉 Va sur **https://localhost:3000**

---

## ⚠️ Certificat auto-signé (première fois seulement)

Chrome affichera un avertissement "connexion non sécurisée".
C'est normal — le certificat est généré localement.

**Pour accepter :**
1. Clique sur **"Paramètres avancés"**
2. Clique sur **"Continuer vers localhost (non sécurisé)"**
3. ✅ C'est fait ! Chrome autorise le micro sans demander à chaque fois.

---

## 🎮 Fonctionnalités

| Activité         | Description                                        |
|------------------|----------------------------------------------------|
| 📚 Vocabulaire   | 8 mots avec émojis, phonétique, traduction, audio  |
| 🎯 Quiz          | 5 questions avec score et étoiles ⭐               |
| 📖 Histoire      | Histoire interactive à choix multiples             |
| 🎙️ Parle à Zara  | IA vocale — parle français → traduit EN ou AR      |
| ✍️ Écriture      | Canvas pour tracer les lettres (arabe + anglais)   |

---

## 🎙️ Mode vocal continu

1. Ouvre le **Chat avec Zara**
2. Le micro démarre **automatiquement**
3. **Parle en français** → Zara traduit en anglais ou arabe
4. Zara répond à voix haute → le micro repart tout seul
5. Bouton **🔁 Continu : ON/OFF** pour contrôler

---

## ✍️ Module Écriture

- Sélectionne une **lettre** (alphabet anglais ou arabe)
- Vois les **instructions** de tracé étape par étape
- Trace la lettre sur le **canvas** (souris ou tactile)
- Bouton **👁️ Voir le modèle** pour afficher un guide
- Bouton **✅ Vérifier** pour valider ton tracé

---

## 🔧 Configuration avancée (.env)

```env
GROQ_API_KEY=gsk_...        # Clé API Groq (obligatoire)
GROQ_MODEL=llama-3.3-70b-versatile  # Modèle IA
PORT=3000                   # Port du serveur
USE_HTTPS=true              # true = pas de demande micro
```

---

## 💡 Conseils

- Utilise **Chrome** pour la meilleure reconnaissance vocale
- La progression est sauvegardée automatiquement (localStorage)
- Pour le développement : `npm run dev` (hot-reload avec nodemon)
