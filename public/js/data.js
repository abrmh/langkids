/* ── VOCAB ── */
const vocabEN = [
  { word:'Cat',   phonetic:'/kæt/',     french:'Un chat',    emoji:'🐱', example:'The cat is sleeping.' },
  { word:'Apple', phonetic:'/ˈæpəl/',   french:'Une pomme',  emoji:'🍎', example:'I eat an apple every day.' },
  { word:'Sun',   phonetic:'/sʌn/',     french:'Le soleil',  emoji:'☀️', example:'The sun is bright today.' },
  { word:'Book',  phonetic:'/bʊk/',     french:'Un livre',   emoji:'📚', example:'I love reading this book.' },
  { word:'Tree',  phonetic:'/triː/',    french:'Un arbre',   emoji:'🌳', example:'The tree is very tall.' },
  { word:'Dog',   phonetic:'/dɒɡ/',     french:'Un chien',   emoji:'🐶', example:'My dog likes to run.' },
  { word:'Water', phonetic:'/ˈwɔːtər/', french:"De l'eau",   emoji:'💧', example:'Drink water every day.' },
  { word:'House', phonetic:'/haʊs/',    french:'Une maison', emoji:'🏠', example:'We live in a big house.' },
];
const vocabAR = [
  { word:'مرحبا', phonetic:'Marhaba',  french:'Bonjour',    emoji:'👋', example:'مرحبا = Bonjour !' },
  { word:'قطة',   phonetic:'Qitta',    french:'Un chat',    emoji:'🐱', example:'القطة تنام = Le chat dort.' },
  { word:'شمس',   phonetic:'Shams',    french:'Le soleil',  emoji:'☀️', example:'الشمس جميلة = Le soleil est beau.' },
  { word:'كتاب',  phonetic:'Kitaab',   french:'Un livre',   emoji:'📚', example:"أحب الكتاب = J'aime le livre." },
  { word:'ماء',   phonetic:"Maa'",     french:"De l'eau",   emoji:'💧', example:"أشرب الماء = Je bois de l'eau." },
  { word:'بيت',   phonetic:'Bayt',     french:'Une maison', emoji:'🏠', example:'بيتي كبير = Ma maison est grande.' },
  { word:'كلب',   phonetic:'Kalb',     french:'Un chien',   emoji:'🐶', example:'الكلب يلعب = Le chien joue.' },
  { word:'تفاحة', phonetic:'Tuffaaha', french:'Une pomme',  emoji:'🍎', example:"أحب التفاحة = J'aime la pomme." },
];

/* ── QUIZ ── */
const quizEN = [
  { emoji:'🐱', question:'Comment dit-on "chat" en anglais ?',   word:'chat',   answers:['Cat','Dog','Bird','Fish'],         correct:0 },
  { emoji:'🍎', question:'Comment dit-on "pomme" en anglais ?',  word:'pomme',  answers:['Orange','Banana','Apple','Grape'], correct:2 },
  { emoji:'☀️', question:'Comment dit-on "soleil" en anglais ?', word:'soleil', answers:['Moon','Star','Cloud','Sun'],       correct:3 },
  { emoji:'📚', question:'Comment dit-on "livre" en anglais ?',  word:'livre',  answers:['Pen','Book','Paper','Bag'],        correct:1 },
  { emoji:'🐶', question:'Comment dit-on "chien" en anglais ?',  word:'chien',  answers:['Dog','Cat','Horse','Cow'],         correct:0 },
];
const quizAR = [
  { emoji:'👋', question:'Comment dit-on "Bonjour" en arabe ?', word:'Bonjour', answers:['شكراً','مرحبا','مع السلامة','أهلاً'], correct:1 },
  { emoji:'🐱', question:'Comment dit-on "chat" en arabe ?',    word:'chat',    answers:['كلب','قطة','أسد','طير'],              correct:1 },
  { emoji:'☀️', question:'Comment dit-on "soleil" en arabe ?',  word:'soleil',  answers:['قمر','نجمة','شمس','سحاب'],            correct:2 },
  { emoji:'💧', question:'Comment dit-on "eau" en arabe ?',     word:'eau',     answers:['حليب','عصير','ماء','شاي'],            correct:2 },
  { emoji:'🏠', question:'Comment dit-on "maison" en arabe ?',  word:'maison',  answers:['مدرسة','بيت','دكان','حديقة'],         correct:1 },
];

/* ── STORIES ── */
const stories = {
  en: {
    title:'Luna and the Magic Forest', scene:'🌲🦊✨',
    steps:[
      { text:`<b>Luna</b> woke up early. She saw a <span class="highlight" onclick="showTip('fox','Un renard')">fox</span> near her <span class="highlight" onclick="showTip('house','Une maison')">house</span>.<br><br>The fox said: <em>"Hello! Do you want to come to the magic forest?"</em>`,
        choices:[{text:'✅ "Yes, I want to go!"',next:1},{text:'❌ "No, I am scared."',next:2}] },
      { text:`Luna walked into the <span class="highlight" onclick="showTip('forest','Une forêt')">forest</span>. She found a beautiful <span class="highlight" onclick="showTip('river','Une rivière')">river</span> with golden <span class="highlight" onclick="showTip('fish','Des poissons')">fish</span>! 🎉`,
        choices:[{text:'🐟 Touch the fish',next:3},{text:'🌸 Look at the flowers',next:3}] },
      { text:`Luna stayed home. But the <span class="highlight" onclick="showTip('fox','Un renard')">fox</span> smiled through the <span class="highlight" onclick="showTip('window','Une fenêtre')">window</span>...<em>"Maybe next time!"</em>`,
        choices:[{text:'🔄 Recommencer',next:0}] },
      { text:`🌟 <b>Bravo!</b><br>🦊 fox=renard &nbsp;🌲 forest=forêt<br>🐟 fish=poisson &nbsp;🏠 house=maison`,
        choices:[{text:'🏠 Accueil',next:-1}] }
    ]
  },
  ar: {
    title:'Luna وَ الغابة السحرية', scene:'🌲🦊✨',
    steps:[
      { text:`<b>لونا</b> استيقظت باكراً. رأت <span class="highlight ar" onclick="showTip('ثعلب','Un renard')">ثعلب</span> بالقرب من <span class="highlight ar" onclick="showTip('بيتها','Sa maison')">بيتها</span>.<br><small style="color:var(--muted)">"Bonjour ! Veux-tu venir dans la forêt ?"</small>`,
        choices:[{text:'✅ "نعم!" → Oui !',next:1},{text:'❌ "لا" → Non',next:2}] },
      { text:`دخلت لونا إلى <span class="highlight ar" onclick="showTip('الغابة','La forêt')">الغابة</span>. وجدت <span class="highlight ar" onclick="showTip('نهر','Une rivière')">نهراً</span> جميلاً ! 🎉`,
        choices:[{text:'🎉 Continuer',next:3}] },
      { text:`بقيت لونا في البيت. لكنها رأت الثعلب من <span class="highlight ar" onclick="showTip('النافذة','La fenêtre')">النافذة</span>...`,
        choices:[{text:'🔄 Recommencer',next:0}] },
      { text:`🌟 <b>أحسنت! Bravo!</b><br>🦊 ثعلب=renard &nbsp;🌲 غابة=forêt<br>🏠 بيت=maison &nbsp;🪟 نافذة=fenêtre`,
        choices:[{text:'🏠 Accueil',next:-1}] }
    ]
  }
};

/* ── WRITING DATA ── */
const writingEN = [
  { char:'A', name:'A', phonetic:'/eɪ/', french:'A comme Avion', strokes:['Trait gauche diagonal','Trait droit diagonal','Barre horizontale'] },
  { char:'B', name:'B', phonetic:'/biː/', french:'B comme Ballon', strokes:['Trait vertical','Bosse haute','Bosse basse'] },
  { char:'C', name:'C', phonetic:'/siː/', french:'C comme Chat', strokes:['Courbe ouverte à droite'] },
  { char:'D', name:'D', phonetic:'/diː/', french:'D comme Dauphin', strokes:['Trait vertical','Grande courbe à droite'] },
  { char:'E', name:'E', phonetic:'/iː/', french:'E comme Éléphant', strokes:['Trait vertical','Barre haute','Barre milieu','Barre basse'] },
  { char:'H', name:'H', phonetic:'/eɪtʃ/', french:'H comme Hibou', strokes:['Trait vertical gauche','Trait vertical droit','Barre horizontale milieu'] },
  { char:'L', name:'L', phonetic:'/ɛl/', french:'L comme Lion', strokes:['Trait vertical','Barre horizontale basse'] },
  { char:'O', name:'O', phonetic:'/əʊ/', french:'O comme Orange', strokes:['Cercle complet'] },
  { char:'S', name:'S', phonetic:'/ɛs/', french:'S comme Soleil', strokes:['Courbe haute gauche','Courbe basse droite'] },
  { char:'T', name:'T', phonetic:'/tiː/', french:'T comme Tigre', strokes:['Barre horizontale haute','Trait vertical centré'] },
];

const writingAR = [
  { char:'ا', name:'Alif', phonetic:'A', french:'A — comme dans أب (père)', strokes:['Trait vertical de haut en bas'] },
  { char:'ب', name:'Ba', phonetic:'B', french:'B — comme dans بيت (maison)', strokes:['Trait horizontal','Point dessous','Petite queue'] },
  { char:'ت', name:'Ta', phonetic:'T', french:'T — comme dans تمر (dattes)', strokes:['Trait horizontal','Deux points dessus','Petite queue'] },
  { char:'ث', name:'Tha', phonetic:'Th', french:'Th — comme en anglais "think"', strokes:['Trait horizontal','Trois points dessus','Petite queue'] },
  { char:'ج', name:'Jim', phonetic:'J', french:'J — comme dans جمل (chameau)', strokes:['Courbe arrondie','Point dedans','Queue descendante'] },
  { char:'د', name:'Dal', phonetic:'D', french:'D — comme dans دار (maison)', strokes:['Courbe verticale droite','Trait horizontal'] },
  { char:'ر', name:'Ra', phonetic:'R', french:'R — comme dans رجل (homme)', strokes:['Courbe descendante à droite'] },
  { char:'س', name:'Sin', phonetic:'S', french:'S — comme dans سماء (ciel)', strokes:['Trois petites bosses','Queue à gauche'] },
  { char:'م', name:'Mim', phonetic:'M', french:'M — comme dans ماء (eau)', strokes:['Petit cercle','Queue descendante'] },
  { char:'ن', name:'Nun', phonetic:'N', french:'N — comme dans نور (lumière)', strokes:['Courbe ouverte','Point dedans'] },
  { char:'و', name:'Waw', phonetic:'W/OU', french:'W/OU — comme dans ولد (garçon)', strokes:['Petit cercle','Queue descendante droite'] },
  { char:'ي', name:'Ya', phonetic:'Y/I', french:'Y/I — comme dans يد (main)', strokes:['Trait horizontal','Deux points dessous','Deux queues'] },
];
