import { useState, useEffect, useRef } from "react";
import { BookOpen, Layers, Plus, BarChart3, Check, X, Trash2, RotateCcw, Flame, Settings2, Eye, EyeOff } from "lucide-react";

const BASIC_COLS = ['a','k','s','t','n','h','m','y','r','w'];
const BASIC_VOWELS = ['a','i','u','e','o'];

const BASIC_HIRA = [
  ['あ','か','さ','た','な','は','ま','や','ら','わ'],
  ['い','き','し','ち','に','ひ','み',null,'り',null],
  ['う','く','す','つ','ぬ','ふ','む','ゆ','る',null],
  ['え','け','せ','て','ね','へ','め',null,'れ',null],
  ['お','こ','そ','と','の','ほ','も','よ','ろ','を'],
];
const BASIC_ROMA = [
  ['a','ka','sa','ta','na','ha','ma','ya','ra','wa'],
  ['i','ki','shi','chi','ni','hi','mi',null,'ri',null],
  ['u','ku','su','tsu','nu','fu','mu','yu','ru',null],
  ['e','ke','se','te','ne','he','me',null,'re',null],
  ['o','ko','so','to','no','ho','mo','yo','ro','wo'],
];

const DAKUTEN_COLS = ['g','z','d','b','p'];
const DAKUTEN_HIRA = [
  ['が','ざ','だ','ば','ぱ'],
  ['ぎ','じ','ぢ','び','ぴ'],
  ['ぐ','ず','づ','ぶ','ぷ'],
  ['げ','ぜ','で','べ','ぺ'],
  ['ご','ぞ','ど','ぼ','ぽ'],
];
const DAKUTEN_ROMA = [
  ['ga','za','da','ba','pa'],
  ['gi','ji','ji','bi','pi'],
  ['gu','zu','zu','bu','pu'],
  ['ge','ze','de','be','pe'],
  ['go','zo','do','bo','po'],
];

const YOON_COLS = ['k','s','ch','n','h','m','r','g','j','b','p'];
const YOON_VOWELS = ['ya','yu','yo'];
const YOON_HIRA = [
  ['きゃ','しゃ','ちゃ','にゃ','ひゃ','みゃ','りゃ','ぎゃ','じゃ','びゃ','ぴゃ'],
  ['きゅ','しゅ','ちゅ','にゅ','ひゅ','みゅ','りゅ','ぎゅ','じゅ','びゅ','ぴゅ'],
  ['きょ','しょ','ちょ','にょ','ひょ','みょ','りょ','ぎょ','じょ','びょ','ぴょ'],
];
const YOON_ROMA = [
  ['kya','sha','cha','nya','hya','mya','rya','gya','ja','bya','pya'],
  ['kyu','shu','chu','nyu','hyu','myu','ryu','gyu','ju','byu','pyu'],
  ['kyo','sho','cho','nyo','hyo','myo','ryo','gyo','jo','byo','pyo'],
];

const BASIC_KATA = [
  ['ア','カ','サ','タ','ナ','ハ','マ','ヤ','ラ','ワ'],
  ['イ','キ','シ','チ','ニ','ヒ','ミ',null,'リ',null],
  ['ウ','ク','ス','ツ','ヌ','フ','ム','ユ','ル',null],
  ['エ','ケ','セ','テ','ネ','ヘ','メ',null,'レ',null],
  ['オ','コ','ソ','ト','ノ','ホ','モ','ヨ','ロ','ヲ'],
];
const DAKUTEN_KATA = [
  ['ガ','ザ','ダ','バ','パ'],
  ['ギ','ジ','ヂ','ビ','ピ'],
  ['グ','ズ','ヅ','ブ','プ'],
  ['ゲ','ゼ','デ','ベ','ペ'],
  ['ゴ','ゾ','ド','ボ','ポ'],
];
const YOON_KATA = [
  ['キャ','シャ','チャ','ニャ','ヒャ','ミャ','リャ','ギャ','ジャ','ビャ','ピャ'],
  ['キュ','シュ','チュ','ニュ','ヒュ','ミュ','リュ','ギュ','ジュ','ビュ','ピュ'],
  ['キョ','ショ','チョ','ニョ','ヒョ','ミョ','リョ','ギョ','ジョ','ビョ','ピョ'],
];

const PARTICLES = [
  { front: 'は', back: 'wa — topic marker ("as for X")', id: 'particle-wa' },
  { front: 'が', back: 'ga — subject marker', id: 'particle-ga' },
  { front: 'を', back: 'o — direct object marker', id: 'particle-wo' },
  { front: 'に', back: 'ni — to / at / in / on (time)', id: 'particle-ni' },
  { front: 'で', back: 'de — by / with / at (action location)', id: 'particle-de' },
  { front: 'の', back: 'no — of / possessive', id: 'particle-no' },
  { front: 'と', back: 'to — and / with', id: 'particle-to' },
  { front: 'も', back: 'mo — also / too', id: 'particle-mo' },
  { front: 'から', back: 'kara — from / because', id: 'particle-kara' },
  { front: 'まで', back: 'made — until / up to', id: 'particle-made' },
];

const BASIC_LEVEL_COLS = {
  1: ['a','k','s'],
  2: ['a','k','s','t','n','h'],
  3: ['a','k','s','t','n','h','m','y','r','w'],
};

function cardIsInLevel(card, hiraLevel, kataLevel) {
  if (card.category === 'basic' || card.category === 'kata-basic') {
    const level = card.category === 'basic' ? hiraLevel : kataLevel;
    const allowedCols = BASIC_LEVEL_COLS[level] || BASIC_LEVEL_COLS[3];
    if (card.id === 'basic-n' || card.id === 'kata-basic-n') return level >= 3;
    const idParts = card.id.split('-');
    const colIndex = parseInt(idParts[idParts.length - 2], 10);
    if (isNaN(colIndex)) return true;
    return colIndex < allowedCols.length;
  }
  return true;
}

const INTERVALS_HOURS = [1, 24, 72, 168, 336, 720];
const getInterval = (streak) => INTERVALS_HOURS[Math.min(streak, INTERVALS_HOURS.length - 1)];

const KANA_FONT = "'Hiragino Sans', 'Yu Gothic', 'Noto Sans JP', 'Meiryo', sans-serif";

function generateDefaultCards() {
  const cards = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++)
    if (BASIC_HIRA[r][c]) cards.push({ id:`basic-${c}-${r}`, front:BASIC_HIRA[r][c], back:BASIC_ROMA[r][c], category:'basic', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  cards.push({ id:'basic-n', front:'ん', back:'n', category:'basic', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
    cards.push({ id:`dakuten-${c}-${r}`, front:DAKUTEN_HIRA[r][c], back:DAKUTEN_ROMA[r][c], category:c===4?'handakuten':'dakuten', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++)
    cards.push({ id:`yoon-${c}-${r}`, front:YOON_HIRA[r][c], back:YOON_ROMA[r][c], category:'yoon', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++)
    if (BASIC_KATA[r][c]) cards.push({ id:`kata-basic-${c}-${r}`, front:BASIC_KATA[r][c], back:BASIC_ROMA[r][c], category:'kata-basic', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  cards.push({ id:'kata-basic-n', front:'ン', back:'n', category:'kata-basic', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
    cards.push({ id:`kata-dakuten-${c}-${r}`, front:DAKUTEN_KATA[r][c], back:DAKUTEN_ROMA[r][c], category:c===4?'kata-handakuten':'kata-dakuten', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++)
    cards.push({ id:`kata-yoon-${c}-${r}`, front:YOON_KATA[r][c], back:YOON_ROMA[r][c], category:'kata-yoon', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  for (const p of PARTICLES)
    cards.push({ id:p.id, front:p.front, back:p.back, category:'particles', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:false });
  return cards;
}

function mergeNewDefaults(existing) {
  const defaults = generateDefaultCards();
  const ids = new Set(existing.map(c => c.id));
  const toAdd = defaults.filter(c => !ids.has(c.id));
  return toAdd.length === 0 ? existing : [...existing, ...toAdd];
}

// --- localStorage helpers ---
function lsGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
}
function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function cardWeight(card, now, recentIds) {
  if (recentIds.includes(card.id)) return 0.05;
  if (card.timesSeen === 0) return 100;
  const hoursSince = (now - card.lastReviewed) / 3600000;
  const intervalH = getInterval(card.streak);
  const accuracy = card.timesCorrect / card.timesSeen;
  let w = 1;
  w += Math.min(hoursSince / Math.max(intervalH, 1), 4) * 3;
  w += (1 - accuracy) * 6;
  if (card.timesSeen < 3) w += 3;
  if (accuracy < 0.5 && card.timesSeen >= 3) w += 2;
  return Math.max(w, 0.5);
}

function pickNextCard(cards, activeCategories, recentIds = [], hiraLevel = 3, kataLevel = 3) {
  const pool = cards.filter(c => activeCategories.has(c.category) && cardIsInLevel(c, hiraLevel, kataLevel));
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];
  const now = Date.now();
  const weighted = pool.map(c => ({ card: c, weight: cardWeight(c, now, recentIds) }));
  const total = weighted.reduce((s, w) => s + w.weight, 0);
  if (total === 0) return pool[Math.floor(Math.random() * pool.length)];
  let r = Math.random() * total;
  for (const w of weighted) { r -= w.weight; if (r <= 0) return w.card; }
  return weighted[weighted.length - 1].card;
}

function dueCount(cards, activeCategories, hiraLevel = 3, kataLevel = 3) {
  const now = Date.now();
  return cards.filter(c => {
    if (!activeCategories.has(c.category)) return false;
    if (!cardIsInLevel(c, hiraLevel, kataLevel)) return false;
    if (c.timesSeen === 0) return true;
    return (now - c.lastReviewed) / 3600000 >= getInterval(c.streak);
  }).length;
}

function formatRelativeTime(ts) {
  if (!ts) return 'never';
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function KanaCell({ char, size = 'md', muted = false, empty = false }) {
  const sc = size === 'lg' ? 'h-14 text-2xl' : size === 'sm' ? 'h-10 text-lg' : 'h-12 text-xl';
  if (empty) return <div className={`${sc} rounded border border-dashed border-stone-300 bg-transparent`} />;
  return (
    <div className={`${sc} rounded border border-stone-200 bg-white flex items-center justify-center ${muted ? 'text-stone-500' : 'text-stone-900'}`}
      style={{ fontFamily: char && /[\u3040-\u30FF]/.test(char) ? KANA_FONT : undefined }}>
      {char}
    </div>
  );
}

function ChartGrid({ title, colLabels, rowLabels, hiragana, romaji, compact = false, scriptLabel = 'Hiragana' }) {
  const size = compact ? 'sm' : 'md';
  const rowH = compact ? 'h-10' : 'h-12';
  return (
    <div className="mb-10">
      <h3 className="text-lg font-medium text-stone-800 mb-4 pb-2 border-b border-stone-200">{title}</h3>
      <div className="space-y-8">
        {[{ label: scriptLabel, data: hiragana, isMuted: false }, { label: 'Romaji', data: romaji, isMuted: true }].map(({ label, data, isMuted }) => (
          <div key={label}>
            <div className="text-xs uppercase tracking-wider text-stone-500 mb-2">{label}</div>
            <div className="flex gap-2">
              <div className="flex flex-col" style={{ width: 28 }}>
                <div style={{ height: 20 }} />
                {rowLabels.map(r => <div key={r} className={`${rowH} flex items-center justify-center text-xs text-stone-500 mt-1 first:mt-0`}>{r}</div>)}
              </div>
              <div className="flex-1 overflow-x-auto">
                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${colLabels.length}, minmax(0, 1fr))`, minWidth: colLabels.length * 40 }}>
                  {colLabels.map(c => <div key={c} className="text-xs text-center text-stone-500" style={{ height: 20 }}>{c}</div>)}
                  {data.flat().map((char, i) => <KanaCell key={i} char={char} size={size} muted={isMuted} empty={!char} />)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartsView({ script, setScript }) {
  const isHira = script === 'hiragana';
  const sl = isHira ? 'Hiragana' : 'Katakana';
  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <div className="flex gap-1 mb-6 p-1 bg-stone-200 rounded-lg w-fit">
        {[['hiragana','ひらがな Hiragana'],['katakana','カタカナ Katakana']].map(([val, lbl]) => (
          <button key={val} onClick={() => setScript(val)}
            className={`px-4 py-1.5 text-sm rounded-md transition-colors ${script === val ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}`}>
            {lbl}
          </button>
        ))}
      </div>
      <ChartGrid title="Basic — gojūon" colLabels={BASIC_COLS} rowLabels={BASIC_VOWELS} hiragana={isHira ? BASIC_HIRA : BASIC_KATA} romaji={BASIC_ROMA} scriptLabel={sl} />
      <div className="mb-10 flex items-center gap-4">
        <span className="text-xs text-stone-500 w-7 text-right">n</span>
        <div className="flex gap-6">
          {[{ label: sl, char: isHira ? 'ん' : 'ン', font: KANA_FONT }, { label: 'Romaji', char: 'n', font: undefined }].map(({ label, char, font }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-xs text-stone-500">{label}</span>
              <div className="h-12 w-12 rounded border border-stone-200 bg-white flex items-center justify-center text-xl" style={{ fontFamily: font }}>{char}</div>
            </div>
          ))}
        </div>
      </div>
      <ChartGrid title="Dakuten & handakuten" colLabels={DAKUTEN_COLS} rowLabels={BASIC_VOWELS} hiragana={isHira ? DAKUTEN_HIRA : DAKUTEN_KATA} romaji={DAKUTEN_ROMA} scriptLabel={sl} />
      <ChartGrid title="Yōon" colLabels={YOON_COLS} rowLabels={YOON_VOWELS} hiragana={isHira ? YOON_HIRA : YOON_KATA} romaji={YOON_ROMA} compact scriptLabel={sl} />
      <div className="text-xs text-stone-500 leading-relaxed space-y-2 mt-6 pt-4 border-t border-stone-200">
        {isHira ? (
          <>
            <p><span className="text-stone-700 font-medium">Sneaky ones:</span> し = shi, ち = chi, つ = tsu, ふ = fu, を = "o" (grammatical particle).</p>
            <p>じ and ぢ both = "ji". ず and づ both = "zu". The second forms are rare.</p>
            <p>Dashed cells are gaps in the sound system — those combinations don't exist in Japanese.</p>
          </>
        ) : (
          <>
            <p><span className="text-stone-700 font-medium">Same sounds as hiragana</span> — katakana just looks sharper and more angular.</p>
            <p><span className="text-stone-700 font-medium">Watch out for:</span> シ vs ツ (shi vs tsu), ソ vs ン (so vs n), コ vs ユ (ko vs yu).</p>
            <p>Long vowels use a dash (ー): コーヒー (koohii = coffee), ラーメン (raamen).</p>
          </>
        )}
      </div>
    </div>
  );
}

function StudyCard({ card, onAnswer }) {
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { setFlipped(false); }, [card?.id]);
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped(f => !f); }
      else if (flipped && (e.key === '1' || e.key.toLowerCase() === 'j')) onAnswer(false);
      else if (flipped && (e.key === '2' || e.key.toLowerCase() === 'k')) onAnswer(true);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, onAnswer]);

  if (!card) return (
    <div className="text-center py-16 text-stone-500">
      <p className="text-lg mb-2">No cards available.</p>
      <p className="text-sm">Enable categories in Manage, or add custom cards.</p>
    </div>
  );

  const accuracy = card.timesSeen > 0 ? Math.round((card.timesCorrect / card.timesSeen) * 100) : null;
  return (
    <div className="max-w-xl mx-auto">
      <div className="relative w-full cursor-pointer select-none" style={{ perspective: 1000, height: 280 }} onClick={() => setFlipped(f => !f)}>
        <div className="relative w-full h-full transition-transform duration-500" style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0)' }}>
          <div className="absolute inset-0 rounded-xl bg-white border border-stone-200 shadow-sm flex flex-col items-center justify-center" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
            <div className="text-7xl md:text-8xl text-stone-900" style={{ fontFamily: KANA_FONT }}>{card.front}</div>
            <div className="absolute bottom-4 text-xs text-stone-400 flex items-center gap-1.5">
              <Eye className="w-3 h-3" /> tap or press space to reveal
            </div>
          </div>
          <div className="absolute inset-0 rounded-xl bg-stone-900 border border-stone-900 shadow-sm flex flex-col items-center justify-center" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <div className="text-6xl md:text-7xl text-white font-light">{card.back}</div>
            <div className="text-2xl text-stone-400 mt-4" style={{ fontFamily: KANA_FONT }}>{card.front}</div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between text-xs text-stone-500">
        <div className="flex items-center gap-4">
          <span>Seen: <span className="text-stone-700 font-medium">{card.timesSeen}</span></span>
          {accuracy !== null && <span>Accuracy: <span className="text-stone-700 font-medium">{accuracy}%</span></span>}
          {card.streak > 0 && <span className="flex items-center gap-1 text-orange-600"><Flame className="w-3 h-3" /> {card.streak}</span>}
        </div>
        <span>
          {card.category.startsWith('kata-') ? `カタカナ · ${card.category.replace('kata-','').replace('yoon','yōon')}`
            : card.category === 'particles' ? '助詞 · particle'
            : card.category === 'custom' ? 'custom'
            : `ひらがな · ${card.category.replace('yoon','yōon')}`}
        </span>
      </div>
      {flipped && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={() => onAnswer(false)} className="py-3.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-medium hover:bg-rose-100 transition-colors flex items-center justify-center gap-2">
            <X className="w-4 h-4" /> Missed <kbd className="ml-1 text-xs opacity-60">1</kbd>
          </button>
          <button onClick={() => onAnswer(true)} className="py-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 font-medium hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2">
            <Check className="w-4 h-4" /> Got it <kbd className="ml-1 text-xs opacity-60">2</kbd>
          </button>
        </div>
      )}
    </div>
  );
}

function StudyView({ cards, activeCategories, onUpdateCard, sessionStats, currentCard, setCurrentCard, hiraLevel, kataLevel }) {
  const [lastResult, setLastResult] = useState(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewQueue, setReviewQueue] = useState([]);
  const [reviewDone, setReviewDone] = useState([]);
  const recentIdsRef = useRef([]);

  const isKanaCard = c => ['basic','dakuten','handakuten','yoon'].includes(c.category) || c.category.startsWith('kata-');

  function startReview() {
    const shuffled = [...cards.filter(isKanaCard)].sort(() => Math.random() - 0.5);
    setReviewQueue(shuffled); setReviewDone([]); setReviewMode(true); setCurrentCard(shuffled[0] || null);
  }
  function exitReview() { setReviewMode(false); setReviewQueue([]); setReviewDone([]); setCurrentCard(null); }

  useEffect(() => {
    if (reviewMode || cards.length === 0) return;
    const stillValid = currentCard && cards.find(c => c.id === currentCard.id) && activeCategories.has(currentCard.category) && cardIsInLevel(currentCard, hiraLevel, kataLevel);
    if (!stillValid) setCurrentCard(pickNextCard(cards, activeCategories, recentIdsRef.current, hiraLevel, kataLevel));
  }, [cards, activeCategories, currentCard, setCurrentCard, hiraLevel, kataLevel, reviewMode]);

  function handleAnswer(correct) {
    if (!currentCard) return;
    const updated = { ...currentCard, timesSeen: currentCard.timesSeen + 1, timesCorrect: currentCard.timesCorrect + (correct ? 1 : 0), lastReviewed: Date.now(), streak: correct ? currentCard.streak + 1 : 0 };
    onUpdateCard(updated);
    setLastResult(correct);
    setTimeout(() => setLastResult(null), 700);
    if (reviewMode) {
      const newDone = [...reviewDone, { id: currentCard.id, correct }];
      setReviewDone(newDone);
      const remaining = reviewQueue.slice(1);
      setReviewQueue(remaining); setCurrentCard(remaining[0] || null);
    } else {
      recentIdsRef.current = [updated.id, ...recentIdsRef.current].slice(0, 3);
      const nextCards = cards.map(c => c.id === updated.id ? updated : c);
      setCurrentCard(pickNextCard(nextCards, activeCategories, recentIdsRef.current, hiraLevel, kataLevel) || updated);
    }
  }

  const due = dueCount(cards, activeCategories, hiraLevel, kataLevel);
  const reviewTotal = reviewQueue.length + reviewDone.length;
  const reviewCorrect = reviewDone.filter(d => d.correct).length;
  const reviewComplete = reviewMode && reviewQueue.length === 0 && reviewDone.length > 0;

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6 text-sm flex-wrap gap-2">
        {!reviewMode ? (
          <>
            <div className="text-stone-600"><span className="text-stone-900 font-medium">{due}</span> due · <span className="text-stone-900 font-medium">{sessionStats.correct + sessionStats.wrong}</span> this session</div>
            <div className="flex items-center gap-3">
              {sessionStats.correct + sessionStats.wrong > 0 && (
                <div className="text-stone-600">
                  <span className="text-emerald-600 font-medium">{sessionStats.correct}</span>
                  <span className="mx-1 text-stone-400">/</span>
                  <span className="text-rose-600 font-medium">{sessionStats.wrong}</span>
                </div>
              )}
              <button onClick={startReview} className="px-3 py-1.5 text-xs bg-stone-100 text-stone-700 rounded-md hover:bg-stone-200 border border-stone-200">Full review</button>
            </div>
          </>
        ) : (
          <>
            <div className="text-stone-600"><span className="text-stone-900 font-medium">{reviewDone.length}</span><span className="text-stone-400"> / </span><span className="text-stone-900 font-medium">{reviewTotal}</span><span className="ml-2 text-xs text-stone-500">full review</span></div>
            <div className="flex items-center gap-3">
              <div className="text-stone-600"><span className="text-emerald-600 font-medium">{reviewCorrect}</span><span className="mx-1 text-stone-400">/</span><span className="text-rose-600 font-medium">{reviewDone.length - reviewCorrect}</span></div>
              <button onClick={exitReview} className="px-3 py-1.5 text-xs text-stone-600 rounded-md hover:bg-stone-100 border border-stone-200">Exit</button>
            </div>
          </>
        )}
      </div>
      {reviewMode && (
        <div className="mb-4 h-1 bg-stone-100 rounded-full overflow-hidden">
          <div className="h-full bg-stone-900 transition-all duration-300" style={{ width: reviewTotal > 0 ? `${(reviewDone.length / reviewTotal) * 100}%` : '0%' }} />
        </div>
      )}
      {reviewComplete ? (
        <div className="max-w-xl mx-auto text-center py-12">
          <div className="text-4xl mb-3">✓</div>
          <h2 className="text-2xl font-medium text-stone-900 mb-2">Review complete</h2>
          <p className="text-stone-600 mb-6">You went through all <span className="font-medium text-stone-900">{reviewTotal}</span> cards.</p>
          <div className="inline-flex items-center gap-4 px-6 py-3 bg-stone-50 border border-stone-200 rounded-lg mb-6">
            {[{ val: reviewCorrect, label: 'correct', color: 'text-emerald-600' }, { val: reviewDone.length - reviewCorrect, label: 'missed', color: 'text-rose-600' }, { val: `${Math.round((reviewCorrect / reviewTotal) * 100)}%`, label: 'accuracy', color: 'text-stone-900' }].map(({ val, label, color }, i, arr) => (
              <div key={label} className="flex items-center gap-4">
                <div><div className={`text-2xl font-light ${color}`}>{val}</div><div className="text-xs text-stone-500">{label}</div></div>
                {i < arr.length - 1 && <div className="h-10 w-px bg-stone-200" />}
              </div>
            ))}
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={startReview} className="px-4 py-2 bg-stone-900 text-white rounded-md hover:bg-stone-800 text-sm">Review again</button>
            <button onClick={exitReview} className="px-4 py-2 border border-stone-300 text-stone-700 rounded-md hover:bg-stone-100 text-sm">Back to study</button>
          </div>
        </div>
      ) : (
        <StudyCard key={currentCard ? `${currentCard.id}-${currentCard.timesSeen}` : 'empty'} card={currentCard} onAnswer={handleAnswer} />
      )}
      {lastResult !== null && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-sm font-medium ${lastResult ? 'bg-emerald-600' : 'bg-rose-600'} text-white pointer-events-none animate-pulse`}>
          {lastResult ? '✓' : '✗'}
        </div>
      )}
    </div>
  );
}

function AddCardForm({ onAdd, onCancel }) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  function submit() {
    if (!front.trim() || !back.trim()) return;
    onAdd({ id:`custom-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, front:front.trim(), back:back.trim(), category:'custom', timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0, custom:true });
    setFront(''); setBack('');
  }
  return (
    <div className="border border-stone-200 rounded-lg p-4 bg-stone-50 mb-4">
      <div className="text-sm font-medium text-stone-700 mb-3">New custom card</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        {[{ label:'Front (what you see)', val:front, set:setFront, ph:'e.g. こんにちは', font:KANA_FONT },
          { label:'Back (answer)', val:back, set:setBack, ph:'e.g. konnichiwa', font:undefined }].map(({ label, val, set, ph, font }) => (
          <div key={label}>
            <label className="text-xs text-stone-500 block mb-1">{label}</label>
            <input value={val} onChange={e => set(e.target.value)} placeholder={ph} className="w-full px-3 py-2 border border-stone-300 rounded text-lg bg-white" style={{ fontFamily: font }} />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button onClick={submit} className="px-4 py-2 bg-stone-900 text-white rounded text-sm hover:bg-stone-800">Add card</button>
        <button onClick={onCancel} className="px-4 py-2 border border-stone-300 rounded text-sm hover:bg-stone-100">Cancel</button>
      </div>
    </div>
  );
}

function ManageView({ cards, activeCategories, onToggleCategory, onAddCard, onDeleteCard, onResetCard, onResetAll, hiraLevel, setHiraLevel, kataLevel, setKataLevel }) {
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('all');
  const [showStats, setShowStats] = useState(true);

  const categoryGroups = [
    { label:'Hiragana', cats:['basic','dakuten','handakuten','yoon'], script:'hira' },
    { label:'Katakana', cats:['kata-basic','kata-dakuten','kata-handakuten','kata-yoon'], script:'kata' },
    { label:'Grammar', cats:['particles'], script:null },
    { label:'Custom', cats:['custom'], script:null },
  ];
  const allCategories = categoryGroups.flatMap(g => g.cats);
  const catLabels = { basic:'basic', dakuten:'dakuten', handakuten:'handakuten', yoon:'yōon', 'kata-basic':'basic', 'kata-dakuten':'dakuten', 'kata-handakuten':'handakuten', 'kata-yoon':'yōon', particles:'particles', custom:'custom' };
  const levelDesc = { 1:'a, k, s rows (15 chars)', 2:'+ t, n, h rows (30 chars)', 3:'all rows (46 chars + ん/ン)' };
  const filtered = filter === 'all' ? cards : cards.filter(c => c.category === filter);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <div className="mb-5">
        <div className="text-xs text-stone-500 mb-2">Active categories (which cards appear in study)</div>
        {categoryGroups.map(group => {
          const groupCats = group.cats.filter(cat => cards.some(c => c.category === cat));
          if (groupCats.length === 0) return null;
          const level = group.script === 'hira' ? hiraLevel : group.script === 'kata' ? kataLevel : null;
          const setLevel = group.script === 'hira' ? setHiraLevel : group.script === 'kata' ? setKataLevel : null;
          return (
            <div key={group.label} className="mb-3 pb-3 border-b border-stone-100 last:border-0">
              <div className="text-xs text-stone-400 mb-1.5">{group.label}</div>
              <div className="flex flex-wrap gap-2 mb-2">
                {groupCats.map(cat => {
                  const isActive = activeCategories.has(cat);
                  const count = cards.filter(c => c.category === cat).length;
                  return (
                    <button key={cat} onClick={() => onToggleCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${isActive ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-600 border-stone-300 hover:border-stone-500'}`}>
                      {catLabels[cat] || cat} <span className={`ml-1 text-xs ${isActive ? 'text-stone-300' : 'text-stone-400'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>
              {level !== null && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-stone-500">Basic level:</span>
                  {[1,2,3].map(l => (
                    <button key={l} onClick={() => setLevel(l)}
                      className={`px-2 py-0.5 text-xs rounded border transition-colors ${level === l ? 'bg-stone-700 text-white border-stone-700' : 'bg-white text-stone-600 border-stone-300 hover:border-stone-500'}`}>
                      {l}
                    </button>
                  ))}
                  <span className="text-xs text-stone-400 ml-1">{levelDesc[level]}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex gap-1 text-sm flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-2.5 py-1 rounded ${filter === 'all' ? 'bg-stone-200 text-stone-900' : 'text-stone-500 hover:bg-stone-100'}`}>all</button>
          {allCategories.map(f => {
            if (!cards.some(c => c.category === f)) return null;
            const lbl = f.startsWith('kata-') ? `カ ${catLabels[f]}` : f === 'particles' ? '助 particles' : f === 'custom' ? 'custom' : `ひ ${catLabels[f]}`;
            return <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1 rounded ${filter === f ? 'bg-stone-200 text-stone-900' : 'text-stone-500 hover:bg-stone-100'}`}>{lbl}</button>;
          })}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowStats(s => !s)} className="px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100 rounded flex items-center gap-1.5">
            {showStats ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />} Stats
          </button>
          <button onClick={() => setShowAdd(a => !a)} className="px-3 py-1.5 text-sm bg-stone-900 text-white rounded hover:bg-stone-800 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> New card
          </button>
        </div>
      </div>

      {showAdd && <AddCardForm onAdd={c => { onAddCard(c); setShowAdd(false); }} onCancel={() => setShowAdd(false)} />}

      <div className="border border-stone-200 rounded-lg divide-y divide-stone-200 overflow-hidden">
        {filtered.map(card => {
          const accuracy = card.timesSeen > 0 ? Math.round((card.timesCorrect / card.timesSeen) * 100) : null;
          const isHidden = !cardIsInLevel(card, hiraLevel, kataLevel) || !activeCategories.has(card.category);
          return (
            <div key={card.id} className={`flex items-center gap-3 px-4 py-2.5 hover:bg-stone-50 ${isHidden ? 'opacity-40' : ''}`}>
              <div className="w-10 text-xl text-stone-900" style={{ fontFamily: KANA_FONT }}>{card.front}</div>
              <div className="w-20 text-sm text-stone-600">{card.back}</div>
              <div className="w-24 text-xs text-stone-400">
                {card.category.startsWith('kata-') ? `カ ${catLabels[card.category]}` : card.category === 'particles' ? '助 particles' : card.category === 'custom' ? 'custom' : `ひ ${catLabels[card.category] || card.category}`}
              </div>
              {showStats && (
                <div className="flex-1 flex items-center gap-4 text-xs text-stone-500">
                  <span className="w-16">Seen: <span className="text-stone-700">{card.timesSeen}</span></span>
                  {accuracy !== null ? <span className="w-16"><span className={accuracy >= 80 ? 'text-emerald-600' : accuracy >= 50 ? 'text-amber-600' : 'text-rose-600'}>{accuracy}%</span></span> : <span className="w-16 text-stone-400">new</span>}
                  <span className="w-20">Streak: <span className="text-stone-700">{card.streak}</span></span>
                  <span className="w-20">{formatRelativeTime(card.lastReviewed)}</span>
                </div>
              )}
              <div className="flex gap-1">
                {card.timesSeen > 0 && <button onClick={() => onResetCard(card.id)} title="Reset progress" className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded"><RotateCcw className="w-3.5 h-3.5" /></button>}
                {card.custom && <button onClick={() => onDeleteCard(card.id)} title="Delete card" className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <div className="px-4 py-8 text-center text-sm text-stone-500">No cards in this filter.</div>}
      </div>

      <div className="mt-8 pt-4 border-t border-stone-200">
        <button onClick={() => { if (window.confirm('Reset progress on ALL cards? Custom cards will be kept but their stats cleared.')) onResetAll(); }} className="text-xs text-stone-500 hover:text-rose-600">Reset all progress</button>
      </div>
    </div>
  );
}

function StatsView({ cards, activeCategories, hiraLevel, kataLevel }) {
  const active = cards.filter(c => activeCategories.has(c.category) && cardIsInLevel(c, hiraLevel, kataLevel));
  const totalSeen = active.reduce((s, c) => s + c.timesSeen, 0);
  const totalCorrect = active.reduce((s, c) => s + c.timesCorrect, 0);
  const overallAcc = totalSeen > 0 ? Math.round((totalCorrect / totalSeen) * 100) : 0;
  const unseen = active.filter(c => c.timesSeen === 0).length;
  const mastered = active.filter(c => c.streak >= 4).length;
  const due = dueCount(cards, activeCategories, hiraLevel, kataLevel);

  const byCategory = {};
  for (const c of active) {
    if (!byCategory[c.category]) byCategory[c.category] = { total:0, seen:0, correct:0, mastered:0 };
    byCategory[c.category].total++;
    byCategory[c.category].seen += c.timesSeen;
    byCategory[c.category].correct += c.timesCorrect;
    if (c.streak >= 4) byCategory[c.category].mastered++;
  }

  const weakest = [...active.filter(c => c.timesSeen >= 3)].sort((a, b) => (a.timesCorrect / a.timesSeen) - (b.timesCorrect / b.timesSeen)).slice(0, 8);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {[{ label:'Cards due', value:due }, { label:'Unseen', value:unseen }, { label:'Mastered', value:mastered, hint:'streak ≥ 4' }, { label:'Accuracy', value:totalSeen > 0 ? `${overallAcc}%` : '—' }].map(p => (
          <div key={p.label} className="border border-stone-200 rounded-lg p-3 bg-white">
            <div className="text-xs text-stone-500">{p.label}</div>
            <div className="text-2xl font-light text-stone-900 mt-0.5">{p.value}</div>
            {p.hint && <div className="text-xs text-stone-400 mt-0.5">{p.hint}</div>}
          </div>
        ))}
      </div>
      <div className="mb-8">
        <h3 className="text-sm font-medium text-stone-800 mb-3">By category</h3>
        <div className="space-y-2">
          {Object.entries(byCategory).map(([cat, s]) => {
            const acc = s.seen > 0 ? Math.round((s.correct / s.seen) * 100) : 0;
            const masteredPct = Math.round((s.mastered / s.total) * 100);
            const name = cat.startsWith('kata-') ? `カタカナ · ${cat.replace('kata-','').replace('yoon','yōon')}` : cat === 'particles' ? '助詞 · particles' : cat === 'custom' ? 'Custom' : `ひらがな · ${cat.replace('yoon','yōon')}`;
            return (
              <div key={cat} className="border border-stone-200 rounded p-3 bg-white">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-stone-800 font-medium">{name}</span>
                  <span className="text-xs text-stone-500">{s.mastered} / {s.total} mastered</span>
                </div>
                <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                  <div className="h-full bg-stone-900 rounded-full transition-all" style={{ width:`${masteredPct}%` }} />
                </div>
                <div className="text-xs text-stone-500 mt-2">{s.seen} reviews · {s.seen > 0 ? `${acc}% accuracy` : 'not started'}</div>
              </div>
            );
          })}
        </div>
      </div>
      {weakest.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-stone-800 mb-3">Weakest cards</h3>
          <div className="border border-stone-200 rounded divide-y divide-stone-200">
            {weakest.map(c => {
              const acc = Math.round((c.timesCorrect / c.timesSeen) * 100);
              return (
                <div key={c.id} className="flex items-center gap-3 px-3 py-2">
                  <div className="w-10 text-xl" style={{ fontFamily: KANA_FONT }}>{c.front}</div>
                  <div className="w-16 text-sm text-stone-600">{c.back}</div>
                  <div className="flex-1 text-xs text-stone-500">{c.timesCorrect}/{c.timesSeen} correct</div>
                  <div className={`text-sm font-medium ${acc >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>{acc}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Root App ────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState('study');
  const [cards, setCards] = useState([]);
  const [currentCard, setCurrentCard] = useState(null);
  const [chartScript, setChartScript] = useState('hiragana');
  const [hiraLevel, setHiraLevel] = useState(3);
  const [kataLevel, setKataLevel] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [activeCategories, setActiveCategories] = useState(new Set(['basic']));
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });
  const saveTimeoutRef = useRef(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedCards = lsGet('hiragana-cards');
      const savedSettings = lsGet('hiragana-settings');

      if (savedCards) {
        const merged = mergeNewDefaults(savedCards);
        setCards(merged);
        if (merged.length !== savedCards.length) lsSet('hiragana-cards', merged);
      } else {
        const defaults = generateDefaultCards();
        setCards(defaults);
        lsSet('hiragana-cards', defaults);
      }

      if (savedSettings) {
        if (savedSettings.activeCategories) setActiveCategories(new Set(savedSettings.activeCategories));
        if (savedSettings.chartScript) setChartScript(savedSettings.chartScript);
        if (savedSettings.view) setView(savedSettings.view);
        if (typeof savedSettings.hiraLevel === 'number') setHiraLevel(savedSettings.hiraLevel);
        if (typeof savedSettings.kataLevel === 'number') setKataLevel(savedSettings.kataLevel);
      }
    } catch {
      setCards(generateDefaultCards());
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save cards to localStorage (debounced)
  useEffect(() => {
    if (!loaded || cards.length === 0) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => lsSet('hiragana-cards', cards), 400);
    return () => clearTimeout(saveTimeoutRef.current);
  }, [cards, loaded]);

  // Save settings to localStorage
  useEffect(() => {
    if (!loaded) return;
    lsSet('hiragana-settings', { activeCategories: [...activeCategories], chartScript, view, hiraLevel, kataLevel });
  }, [activeCategories, chartScript, view, hiraLevel, kataLevel, loaded]);

  function handleUpdateCard(updatedCard) {
    const prev = cards.find(c => c.id === updatedCard.id);
    const gotCorrect = updatedCard.timesCorrect > (prev?.timesCorrect || 0);
    setCards(cs => cs.map(c => c.id === updatedCard.id ? updatedCard : c));
    setSessionStats(s => ({ correct: s.correct + (gotCorrect ? 1 : 0), wrong: s.wrong + (gotCorrect ? 0 : 1) }));
  }

  function toggleCategory(cat) {
    setActiveCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      if (next.size === 0) next.add(cat);
      return next;
    });
  }

  const tabs = [
    { id:'study', label:'Study', icon:Layers },
    { id:'charts', label:'Charts', icon:BookOpen },
    { id:'manage', label:'Cards', icon:Settings2 },
    { id:'stats', label:'Stats', icon:BarChart3 },
  ];

  if (!loaded) return <div className="min-h-screen flex items-center justify-center text-stone-500">Loading...</div>;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg" style={{ fontFamily: KANA_FONT }}>ひらがな</span>
            <span className="text-xs text-stone-400 hidden sm:inline">flashcards</span>
          </div>
          <nav className="flex gap-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setView(id)}
                className={`px-2.5 sm:px-3 py-1.5 text-sm rounded flex items-center gap-1.5 transition-colors ${view === id ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                <Icon className="w-3.5 h-3.5" /><span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="pb-16">
        {view === 'study' && <StudyView cards={cards} activeCategories={activeCategories} onUpdateCard={handleUpdateCard} sessionStats={sessionStats} currentCard={currentCard} setCurrentCard={setCurrentCard} hiraLevel={hiraLevel} kataLevel={kataLevel} />}
        {view === 'charts' && <ChartsView script={chartScript} setScript={setChartScript} />}
        {view === 'manage' && (
          <ManageView
            cards={cards} activeCategories={activeCategories} onToggleCategory={toggleCategory}
            onAddCard={c => setCards(cs => [...cs, c])}
            onDeleteCard={id => setCards(cs => cs.filter(c => c.id !== id))}
            onResetCard={id => setCards(cs => cs.map(c => c.id === id ? { ...c, timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0 } : c))}
            onResetAll={() => { setCards(cs => cs.map(c => ({ ...c, timesSeen:0, timesCorrect:0, lastReviewed:0, streak:0 }))); setSessionStats({ correct:0, wrong:0 }); }}
            hiraLevel={hiraLevel} setHiraLevel={setHiraLevel} kataLevel={kataLevel} setKataLevel={setKataLevel}
          />
        )}
        {view === 'stats' && <StatsView cards={cards} activeCategories={activeCategories} hiraLevel={hiraLevel} kataLevel={kataLevel} />}
      </main>
    </div>
  );
}