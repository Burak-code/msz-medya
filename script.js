// ============================================================
// FIREBASE
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, updatePassword, setPersistence, browserLocalPersistence, browserSessionPersistence, onAuthStateChanged,
  EmailAuthProvider, reauthenticateWithCredential, deleteUser
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  getDatabase, ref, set, get, onValue, remove, update
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBbiDswqgpi-8T6T_CBuTom7PtVeyLnoDU",
  authDomain: "msz-medya-a68ca.firebaseapp.com",
  projectId: "msz-medya-a68ca",
  storageBucket: "msz-medya-a68ca.firebasestorage.app",
  messagingSenderId: "452284826650",
  appId: "1:452284826650:web:0bd0fbf29c7b67b35efda3",
  databaseURL: "https://msz-medya-a68ca-default-rtdb.europe-west1.firebasedatabase.app"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const rtdb = getDatabase(firebaseApp);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// ============================================================
// OYUNLAR
// ============================================================
const OYUNLAR = [
  { id: 'stumble', name: 'Stumble Color', desc: 'Rengarenk karakterlerle battle royale! Son kalan kazanır.', emoji: '🎨', category: 'Battle', url: 'https://burak-code.github.io/stumble-boys/' },
  { id: 'flaquiz', name: 'Flaquiz V2', desc: 'Bilgi yarışması! Rank atla, puan topla.', emoji: '🧠', category: 'Puzzle', url: 'https://burak-code.github.io/msz/html/oyun1.html' },
  { id: 'oyun2', name: 'MSZ Oyun 2', desc: 'MSZ MEDYA özel oyunu.', emoji: '🎮', category: 'Arcade', url: 'https://burak-code.github.io/msz/html/oyun2.html' },
  { id: 'neon', name: 'Neon Kare', desc: 'Kırmızı engellerden kaç, sarı yıldızları topla!', emoji: '🟨', category: 'Action', url: 'https://burak-code.github.io/msz/html/plazma.html' },
  { id: 'team-manager', name: 'National Team Manager', desc: "Dünya Kupası'na giden yolda teknik direktör ol!", emoji: '⚽', category: 'Sports', url: 'https://burak-code.github.io/msz/html/team-menager.html' }
];

// ============================================================
// KONFIG
// ============================================================
const gecerliKod = "000000000f00000₺000044ertugrulveMSZ";
const tikRengi = "blue";

const BROKER_URL = 'wss://broker.emqx.io:8084/mqtt';
const TOPIC_PREFIX = 'social_pulse_net_v3/';
const TOPICS = {
  POSTS: TOPIC_PREFIX + 'posts',
  LIKES: TOPIC_PREFIX + 'likes',
  USERS: TOPIC_PREFIX + 'users',
  FOLLOWS: TOPIC_PREFIX + 'follows',
  DM: TOPIC_PREFIX + 'dm/',
  DM_REQUESTS: TOPIC_PREFIX + 'dm_requests',
  COMMENTS: TOPIC_PREFIX + 'comments',
  GROUPS: TOPIC_PREFIX + 'groups',
  GROUP_CHAT: TOPIC_PREFIX + 'group_chat/',
  MOD: TOPIC_PREFIX + 'mod'
};
const POST_COOLDOWN_MS = 180000;
const MAX_POSTS = 100;
const DB_NAME = 'MSZMedyaDB';
const DB_VERSION = 8;
const USER_COLORS = ['bg-blue-600', 'bg-indigo-600', 'bg-emerald-600', 'bg-purple-600', 'bg-rose-600', 'bg-amber-600'];
const PRESENCE_INTERVAL_MS = 30000;
const BAN_MIN_HOURS = 1;
const BAN_MAX_HOURS = 50;

const TRUSTED_DOMAINS = [
  'youtube.com','youtu.be','m.youtube.com','twitter.com','x.com','mobile.twitter.com',
  'instagram.com','instagr.am','tiktok.com','vm.tiktok.com','facebook.com','fb.com',
  'github.com','gist.github.com','wikipedia.org','tr.wikipedia.org','en.wikipedia.org',
  'google.com','drive.google.com','docs.google.com','linkedin.com','reddit.com',
  'pinterest.com','twitch.tv','discord.com','discord.gg','spotify.com','open.spotify.com',
  'apple.com','microsoft.com','amazon.com','netflix.com','medium.com','stackoverflow.com',
  'whatsapp.com','telegram.org','t.me'
];

const REWARD_TIERS = [
  { count: 10, color: '#7c3aed', name: 'Mor', icon: '🏆' },
  { count: 50, color: '#2563eb', name: 'Mavi', icon: '🌟' },
  { count: 100, color: '#d97706', name: 'Altın', icon: '👑' }
];

// Ülke listesi (İsrail yok). code = ISO 3166-1 alpha-2
const COUNTRIES = [
  { code: 'TR', name: 'Türkiye' },
  { code: 'AZ', name: 'Azerbaycan' },
  { code: 'DE', name: 'Almanya' },
  { code: 'US', name: 'Amerika Birleşik Devletleri' },
  { code: 'GB', name: 'Birleşik Krallık' },
  { code: 'FR', name: 'Fransa' },
  { code: 'NL', name: 'Hollanda' },
  { code: 'BE', name: 'Belçika' },
  { code: 'AT', name: 'Avusturya' },
  { code: 'CH', name: 'İsviçre' },
  { code: 'SE', name: 'İsveç' },
  { code: 'NO', name: 'Norveç' },
  { code: 'DK', name: 'Danimarka' },
  { code: 'FI', name: 'Finlandiya' },
  { code: 'IT', name: 'İtalya' },
  { code: 'ES', name: 'İspanya' },
  { code: 'PT', name: 'Portekiz' },
  { code: 'GR', name: 'Yunanistan' },
  { code: 'RU', name: 'Rusya' },
  { code: 'UA', name: 'Ukrayna' },
  { code: 'PL', name: 'Polonya' },
  { code: 'RO', name: 'Romanya' },
  { code: 'BG', name: 'Bulgaristan' },
  { code: 'HU', name: 'Macaristan' },
  { code: 'CZ', name: 'Çekya' },
  { code: 'SK', name: 'Slovakya' },
  { code: 'HR', name: 'Hırvatistan' },
  { code: 'RS', name: 'Sırbistan' },
  { code: 'BA', name: 'Bosna Hersek' },
  { code: 'XK', name: 'Kosova' },
  { code: 'AL', name: 'Arnavutluk' },
  { code: 'MK', name: 'Kuzey Makedonya' },
  { code: 'GE', name: 'Gürcistan' },
  { code: 'AM', name: 'Ermenistan' },
  { code: 'KZ', name: 'Kazakistan' },
  { code: 'UZ', name: 'Özbekistan' },
  { code: 'TM', name: 'Türkmenistan' },
  { code: 'KG', name: 'Kırgızistan' },
  { code: 'TJ', name: 'Tacikistan' },
  { code: 'IR', name: 'İran' },
  { code: 'IQ', name: 'Irak' },
  { code: 'SY', name: 'Suriye' },
  { code: 'LB', name: 'Lübnan' },
  { code: 'JO', name: 'Ürdün' },
  { code: 'SA', name: 'Suudi Arabistan' },
  { code: 'AE', name: 'Birleşik Arap Emirlikleri' },
  { code: 'QA', name: 'Katar' },
  { code: 'KW', name: 'Kuveyt' },
  { code: 'BH', name: 'Bahreyn' },
  { code: 'OM', name: 'Umman' },
  { code: 'YE', name: 'Yemen' },
  { code: 'EG', name: 'Mısır' },
  { code: 'LY', name: 'Libya' },
  { code: 'TN', name: 'Tunus' },
  { code: 'DZ', name: 'Cezayir' },
  { code: 'MA', name: 'Fas' },
  { code: 'PS', name: 'Filistin' },
  { code: 'CY', name: 'Kıbrıs' },
  { code: 'JP', name: 'Japonya' },
  { code: 'KR', name: 'Güney Kore' },
  { code: 'CN', name: 'Çin' },
  { code: 'IN', name: 'Hindistan' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'BD', name: 'Bangladeş' },
  { code: 'ID', name: 'Endonezya' },
  { code: 'MY', name: 'Malezya' },
  { code: 'SG', name: 'Singapur' },
  { code: 'TH', name: 'Tayland' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'PH', name: 'Filipinler' },
  { code: 'AU', name: 'Avustralya' },
  { code: 'NZ', name: 'Yeni Zelanda' },
  { code: 'CA', name: 'Kanada' },
  { code: 'MX', name: 'Meksika' },
  { code: 'BR', name: 'Brezilya' },
  { code: 'AR', name: 'Arjantin' },
  { code: 'CL', name: 'Şili' },
  { code: 'CO', name: 'Kolombiya' },
  { code: 'ZA', name: 'Güney Afrika' },
  { code: 'NG', name: 'Nijerya' },
  { code: 'KE', name: 'Kenya' },
  { code: 'OTHER', name: 'Diğer' }
];

function countryCodeToFlagEmoji(code) {
  if (!code || code === 'OTHER' || code === 'XK') {
    if (code === 'XK') return '🇽🇰'; // Kosovo
    return '🏳️';
  }
  try {
    return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0)));
  } catch {
    return '🏳️';
  }
}

function getCountryName(code) {
  const c = COUNTRIES.find(x => x.code === code);
  return c ? c.name : (code || '—');
}

function calcAge(birthDateStr) {
  if (!birthDateStr) return null;
  const bd = new Date(birthDateStr);
  if (isNaN(bd.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - bd.getFullYear();
  const m = today.getMonth() - bd.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < bd.getDate())) age--;
  return age >= 0 && age < 130 ? age : null;
}

function buildCountrySelectOptions(selectedCode = '') {
  return COUNTRIES.map(c => {
    const flag = countryCodeToFlagEmoji(c.code);
    const sel = c.code === selectedCode ? ' selected' : '';
    return `<option value="${c.code}"${sel}>${flag} ${c.name}</option>`;
  }).join('');
}

const EMOJI_LIST = [
  '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚',
  '😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥳','😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫',
  '😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭',
  '🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢',
  '🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿','👹','👺','🤡','💩','👻','💀','☠️','👽','👾','🤖','🎃',
  '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','👍',
  '👎','👌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋','🤝','🙏','✍️',
  '💪','🦾','🦿','🦵','🦶','👂','🦻','👃','🧠','🦷','🦴','👀','👁️','👅','👄','🔥','✨','⭐','🌟','💫'
];

// ============================================================
// STATE
// ============================================================
let currentUser = null, mqttClient = null, activeTab = 'feed', selectedDmUser = null, viewingPublicUsername = null;
let tempAvatarBase64 = null, isMqttConnected = false, isDBReady = false, lastPostTime = 0, selectedGroupId = null;
let usersDb = {}, postsDb = [], dmsDb = [], commentsDb = [], groupsDb = [], groupChatsDb = {};
let dmRequestsDb = [], bannedUsers = [], gamesDb = [], gamesViewMode = 'all'; // all | mine
let scheduledDb = [], pendingScheduleAt = null, scheduleTimer = null, schedulerBusy = false;
let codesDb = [], librarySort = 'score', libraryQuery = '', libraryActiveTag = 'all', librarySelectedTags = new Set();
let notifications = [], notificationCount = 0, dmUnreadCounts = {}, dmLastMessageTime = {};
let db = null, followersModalTarget = null, followingModalTarget = null;
let presenceInterval = null, banCheckInterval = null;
let pendingPostMedia = null, pendingCodeFiles = [], replyToMessage = null, emojiTargetInput = null;
let canvasFiles = [{ name: 'index.html', content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Canvas</title>
  <style>
    body { font-family: system-ui, sans-serif; padding: 2rem; background: #0f172a; color: #e2e8f0; }
    h1 { color: #34d399; }
  </style>
</head>
<body>
  <h1>Merhaba Canvas!</h1>
  <p>Kod yazıp <b>Çalıştır</b> butonuna bas.</p>
  <script>console.log('Canvas hazır');</script>
</body>
</html>` }];
let canvasActiveFile = 0;
let pendingDownloadFiles = null;
let mediaRecorder = null, audioChunks = [], recordingTimer = null, recordingSeconds = 0;
let modBanTarget = null, modDeletePostTarget = null;
let currentGameUrl = null, currentGameName = null, isGameFullscreen = false;
let rtdbPostsUnsub = null;
let rtdbGroupChatUnsubs = {};
let animationsEnabled = true;
let currentGroupTab = 'chat';


// ============================================================
// HELPERS
// ============================================================
function $(id) { return document.getElementById(id); }

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function formatTimeAgo(iso) {
  if (!iso) return 'şimdi';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return diff + ' sn önce';
  if (diff < 3600) return Math.floor(diff / 60) + ' dk önce';
  if (diff < 86400) return Math.floor(diff / 3600) + ' sa önce';
  return new Date(iso).toLocaleDateString('tr-TR');
}

function logSystem(msg) {
  const box = $('system-log-box');
  if (!box) return;
  const time = new Date().toLocaleTimeString('tr-TR', { hour12: false });
  const entry = document.createElement('div');
  entry.className = 'leading-tight text-slate-500';
  entry.innerHTML = `<span class="text-slate-400">[${time}]</span> ${escapeHtml(msg)}`;
  box.appendChild(entry);
  box.scrollTop = box.scrollHeight;
}

function showToast(message, type = 'info') {
  const container = $('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const colors = {
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    error: 'bg-red-500/10 border-red-500/30 text-red-400',
    warning: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    info: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    mod: 'bg-slate-900 border-slate-700 text-white'
  };
  toast.className = `p-3 rounded-lg border text-xs font-medium shadow-lg pointer-events-auto transition-all transform duration-300 translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => toast.classList.remove('translate-y-2', 'opacity-0'), 10);
  setTimeout(() => { toast.classList.add('opacity-0'); setTimeout(() => toast.remove(), 300); }, 4000);
}

function showModal(title, bodyText) {
  const t = $('modal-title'), b = $('modal-body'), o = $('modal-overlay');
  if (t) t.innerText = title;
  if (b) b.innerText = bodyText;
  if (o) { o.classList.remove('hidden'); o.style.display = 'flex'; }
}
function closeModal() { const o = $('modal-overlay'); if (o) { o.classList.add('hidden'); o.style.display = 'none'; } }

function ensureUserExists(username, partialData = {}) {
  if (!username) return null;
  if (usersDb[username]) {
    if (typeof usersDb[username].postCount !== 'number') {
      usersDb[username].postCount = postsDb.filter(p => p.author.username === username).length;
    }
    return usersDb[username];
  }
  const fallback = {
    username,
    fullname: partialData.fullname || username,
    bio: partialData.bio || 'MSZ MEDYA üyesi.',
    color: partialData.color || USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)],
    avatarUrl: partialData.avatarUrl || null,
    followers: partialData.followers || [],
    following: partialData.following || [],
    neonColor: partialData.neonColor || null,
    hasTik: partialData.hasTik || false,
    tikRengi: partialData.tikRengi || null,
    postCount: typeof partialData.postCount === 'number' ? partialData.postCount : 0,
    country: partialData.country || null,
    birthDate: partialData.birthDate || null,
    joinedAt: partialData.joinedAt || new Date().toISOString()
  };
  usersDb[username] = fallback;
  return fallback;
}

function normalizePost(p) {
  if (!p || !p.id) return null;
  if (!p.author) p.author = { username: 'bilinmeyen', fullname: 'Bilinmeyen' };
  if (!Array.isArray(p.likes)) p.likes = p.likes ? Object.values(p.likes) : [];
  if (!Array.isArray(p.comments)) p.comments = p.comments ? Object.values(p.comments) : [];
  return p;
}

// ============================================================
// INDEXEDDB
// ============================================================
function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => { db = req.result; isDBReady = true; resolve(db); };
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      const stores = ['users', 'posts', 'comments', 'messages', 'groups', 'group_chats', 'dm_requests', 'banned_users', 'games', 'codes', 'scheduled'];
      stores.forEach(name => {
        if (!d.objectStoreNames.contains(name)) {
          const keyPath = name === 'users' ? 'username' : 'id';
          const s = d.createObjectStore(name, { keyPath });
          if (name === 'posts') { s.createIndex('createdAt', 'createdAt'); }
          if (name === 'comments') { s.createIndex('postId', 'postId'); }
          if (name === 'messages') { s.createIndex('sender', 'sender'); }
          if (name === 'group_chats') { s.createIndex('groupId', 'groupId'); }
        }
      });
    };
  });
}

function tx(store, mode = 'readonly') {
  if (!db) throw new Error('Veritabanı açık değil');
  return db.transaction(store, mode).objectStore(store);
}

function saveToDB(store, data) {
  return new Promise((resolve, reject) => {
    try {
      const r = tx(store, 'readwrite').put(data);
      r.onsuccess = () => resolve(data);
      r.onerror = () => reject(r.error);
    } catch (e) { reject(e); }
  });
}

function getAllFromDB(store) {
  return new Promise((resolve, reject) => {
    try {
      const r = tx(store, 'readonly').getAll();
      r.onsuccess = () => resolve(r.result || []);
      r.onerror = () => reject(r.error);
    } catch (e) { reject(e); }
  });
}

function clearDB(store) {
  return new Promise((resolve, reject) => {
    try {
      const r = tx(store, 'readwrite').clear();
      r.onsuccess = () => resolve();
      r.onerror = () => reject(r.error);
    } catch (e) { reject(e); }
  });
}

async function saveToDBAll(store, dataArray) {
  try {
    await clearDB(store);
    for (const item of dataArray) await saveToDB(store, item);
  } catch (e) { console.error(store + ' hatası:', e); }
}

const savePostsToDB = () => saveToDBAll('posts', postsDb);
const saveCommentsToDB = () => saveToDBAll('comments', commentsDb);
const saveMessagesToDB = () => saveToDBAll('messages', dmsDb);
const saveUsersToDB = () => {
  // Authentication secrets belong exclusively to Firebase Authentication.
  Object.values(usersDb).forEach(user => {
    if (user && Object.hasOwn(user, 'password')) delete user.password;
  });
  return saveToDBAll('users', Object.values(usersDb));
};
const saveGroupsToDB = () => saveToDBAll('groups', groupsDb);
const saveDmRequestsToDB = () => saveToDBAll('dm_requests', dmRequestsDb);
const saveBannedUsersToDB = () => saveToDBAll('banned_users', bannedUsers);

async function loadAllFromDB() {
  try {
    const [users, posts, comments, messages, groups, dmReqs, bans, games, codes, scheduled] = await Promise.all([
      getAllFromDB('users'), getAllFromDB('posts'), getAllFromDB('comments'),
      getAllFromDB('messages'), getAllFromDB('groups'), getAllFromDB('dm_requests'),
      getAllFromDB('banned_users'), getAllFromDB('games').catch(() => []),
      getAllFromDB('codes').catch(() => []),
      getAllFromDB('scheduled').catch(() => [])
    ]);
    const usersObj = {};
    users.forEach(u => usersObj[u.username] = u);
    return { users: usersObj, posts, comments, messages, groups, dmReqs, bans, games, codes, scheduled };
  } catch (e) {
    console.error('Yükleme hatası:', e);
    return null;
  }
}

// ============================================================
// FIREBASE HELPERS
// ============================================================
function getChatId(user1, user2) { return [user1, user2].sort().join('_'); }

async function saveUserToFirebase(user) {
  if (!user?.username) return;
  try {
    await set(ref(rtdb, 'users/' + user.username), {
      username: user.username, fullname: user.fullname || user.username, bio: user.bio || '',
      color: user.color || 'bg-blue-600', avatarUrl: user.avatarUrl || null,
      followers: user.followers || [], following: user.following || [],
      neonColor: user.neonColor || null, hasTik: !!user.hasTik, tikRengi: user.tikRengi || null,
      postCount: typeof user.postCount === 'number' ? user.postCount : 0,
      country: user.country || null,
      birthDate: user.birthDate || null,
      joinedAt: user.joinedAt || new Date().toISOString(), lastSeen: new Date().toISOString()
    });
  } catch (e) { console.error('FB user save:', e); }
}

async function loadAllUsersFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'users'));
    return snap.exists() ? snap.val() : {};
  } catch (e) { return {}; }
}

async function savePostToFirebase(post) {
  try { await set(ref(rtdb, 'posts/' + post.id), post); } catch (e) { console.error('FB post save:', e); }
}
async function deletePostFromFirebase(postId) {
  try { await remove(ref(rtdb, 'posts/' + postId)); } catch (e) {}
}
async function loadPostsFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'posts'));
    if (!snap.exists()) return [];
    const posts = Object.values(snap.val()).map(normalizePost).filter(Boolean);
    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return posts.slice(0, MAX_POSTS);
  } catch (e) { return []; }
}

async function saveCommentToFirebase(comment) {
  try { await set(ref(rtdb, `comments/${comment.postId}/${comment.id}`), comment); } catch (e) {}
}
async function loadAllCommentsFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'comments'));
    if (!snap.exists()) return [];
    const all = [];
    const data = snap.val();
    for (const postId in data) for (const cid in data[postId]) all.push(data[postId][cid]);
    return all;
  } catch (e) { return []; }
}

async function saveDmToFirebase(msg) {
  try {
    const chatId = getChatId(msg.sender, msg.recipient);
    await set(ref(rtdb, `dms/${chatId}/${msg.id}`), msg);
  } catch (e) {}
}
async function loadUserDmsFromFirebase(username) {
  try {
    const snap = await get(ref(rtdb, 'dms'));
    if (!snap.exists()) return [];
    const all = [];
    const data = snap.val();
    for (const chatId in data) {
      if (chatId.includes(username)) for (const mid in data[chatId]) all.push(data[chatId][mid]);
    }
    all.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return all.slice(0, 300);
  } catch (e) { return []; }
}

async function saveGroupToFirebase(group) {
  try { await set(ref(rtdb, 'groups/' + group.id), group); } catch (e) {}
}
async function loadGroupsFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'groups'));
    return snap.exists() ? Object.values(snap.val()) : [];
  } catch (e) { return []; }
}

async function saveBanToFirebase(ban) {
  try { await set(ref(rtdb, 'bans/' + ban.username), ban); } catch (e) {}
}
async function removeBanFromFirebase(username) {
  try { await remove(ref(rtdb, 'bans/' + username)); } catch (e) {}
}
async function loadBansFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'bans'));
    return snap.exists() ? Object.values(snap.val()) : [];
  } catch (e) { return []; }
}

async function saveDmRequestToFirebase(req) {
  try { await set(ref(rtdb, 'dm_requests/' + req.id), req); } catch (e) {}
}
async function loadDmRequestsFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'dm_requests'));
    return snap.exists() ? Object.values(snap.val()) : [];
  } catch (e) { return []; }
}

// Grup sohbeti
async function saveGroupChatMsgToFirebase(groupId, msg) {
  try { await set(ref(rtdb, `group_chats/${groupId}/${msg.id}`), msg); } catch (e) {}
}
async function loadGroupChatsFromFirebase(groupId) {
  try {
    const snap = await get(ref(rtdb, 'group_chats/' + groupId));
    if (!snap.exists()) return [];
    const msgs = Object.values(snap.val());
    msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    return msgs;
  } catch (e) { return []; }
}

function subscribeToRTDBPosts() {
  if (rtdbPostsUnsub) rtdbPostsUnsub();
  const postsRef = ref(rtdb, 'posts');
  rtdbPostsUnsub = onValue(postsRef, (snapshot) => {
    if (!snapshot.exists()) return;
    const data = snapshot.val();
    const rtdbPosts = Object.values(data).map(normalizePost).filter(Boolean);
    let changed = false;
    rtdbPosts.forEach(rp => {
      const existingIdx = postsDb.findIndex(p => p.id === rp.id);
      if (existingIdx === -1) { postsDb.push(rp); changed = true; }
      else {
        const cur = postsDb[existingIdx];
        if (JSON.stringify(cur.likes) !== JSON.stringify(rp.likes)) { cur.likes = rp.likes; changed = true; }
      }
    });
    if (changed) {
      postsDb.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (postsDb.length > MAX_POSTS) postsDb = postsDb.slice(0, MAX_POSTS);
      savePostsToDB();
      renderFeed();
    }
  });
}
function unsubscribeFromRTDBPosts() {
  if (rtdbPostsUnsub) { rtdbPostsUnsub(); rtdbPostsUnsub = null; }
}

function subscribeToGroupChat(groupId) {
  if (rtdbGroupChatUnsubs[groupId]) rtdbGroupChatUnsubs[groupId]();
  const chatRef = ref(rtdb, 'group_chats/' + groupId);
  rtdbGroupChatUnsubs[groupId] = onValue(chatRef, (snapshot) => {
    if (!snapshot.exists()) { groupChatsDb[groupId] = []; return; }
    const msgs = Object.values(snapshot.val());
    msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    groupChatsDb[groupId] = msgs;
    if (selectedGroupId === groupId && currentGroupTab === 'chat') renderGroupChatMessages();
  });
}
function unsubscribeFromGroupChat(groupId) {
  if (rtdbGroupChatUnsubs[groupId]) { rtdbGroupChatUnsubs[groupId](); delete rtdbGroupChatUnsubs[groupId]; }
}

async function loadEverythingFromFirebase() {
  try {
    logSystem("Firebase'den veriler yükleniyor...");
    const [users, posts, comments, groups, bans, dmReqs] = await Promise.all([
      loadAllUsersFromFirebase(),
      loadPostsFromFirebase(),
      loadAllCommentsFromFirebase(),
      loadGroupsFromFirebase(),
      loadBansFromFirebase(),
      loadDmRequestsFromFirebase()
    ]);

    if (users && Object.keys(users).length > 0) usersDb = { ...usersDb, ...users };

    if (posts && posts.length > 0) {
      const map = new Map();
      postsDb.forEach(p => { if (p && p.id) map.set(p.id, p); });
      posts.forEach(p => { if (p && p.id) map.set(p.id, p); });
      postsDb = Array.from(map.values())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, MAX_POSTS);
    }

    if (comments && comments.length > 0) {
      const map = new Map();
      commentsDb.forEach(c => map.set(c.id, c));
      comments.forEach(c => map.set(c.id, c));
      commentsDb = Array.from(map.values());
    }

    if (groups && groups.length > 0) {
      const map = new Map();
      groupsDb.forEach(g => map.set(g.id, g));
      groups.forEach(g => map.set(g.id, g));
      groupsDb = Array.from(map.values());
    }

    if (bans && bans.length > 0) bannedUsers = bans.filter(b => new Date(b.until).getTime() > Date.now());

    if (dmReqs && dmReqs.length > 0) {
      const map = new Map();
      dmRequestsDb.forEach(r => map.set(r.id, r));
      dmReqs.forEach(r => map.set(r.id, r));
      dmRequestsDb = Array.from(map.values());
    }

    if (currentUser) {
      const myDms = await loadUserDmsFromFirebase(currentUser.username);
      if (myDms.length > 0) {
        const map = new Map();
        dmsDb.forEach(m => map.set(m.id, m));
        myDms.forEach(m => map.set(m.id, m));
        dmsDb = Array.from(map.values());
      }
    }

    await Promise.all([
      saveUsersToDB(), savePostsToDB(), saveCommentsToDB(),
      saveGroupsToDB(), saveBannedUsersToDB(), saveDmRequestsToDB(), saveMessagesToDB()
    ]);

    logSystem(`Firebase yüklendi → ${Object.keys(usersDb).length} kullanıcı, ${postsDb.length} post, ${dmsDb.length} mesaj`);

    // ✅ KRİTİK: Firebase'den gelen verileri hemen ekrana yansıt
    try { renderFeed(); } catch (e) { console.error('renderFeed after FB:', e); }
    try { renderUsersLeaderboard(); } catch (e) {}
    try { renderDmUserList(); } catch (e) {}
    try { renderDmRequestsInbox(); } catch (e) {}
    try { renderGroups(); } catch (e) {}
    try { if (activeTab === 'profile') renderProfileTab(); } catch (e) {}

    return true;
  } catch (e) {
    console.error('Firebase yükleme hatası:', e);
    logSystem('Firebase yükleme hatası, IndexedDB kullanılıyor');
    return false;
  }
}

// ============================================================
// ANIMASYON
// ============================================================
function loadAnimationSettings() {
  const saved = localStorage.getItem('msz_animations_enabled');
  if (saved !== null) animationsEnabled = saved === 'true';
  updateAnimationToggleUI();
}
function toggleAnimations() {
  animationsEnabled = !animationsEnabled;
  localStorage.setItem('msz_animations_enabled', animationsEnabled);
  updateAnimationToggleUI();
  showToast(animationsEnabled ? '✨ Animasyonlar açıldı!' : '🔇 Animasyonlar kapatıldı.', animationsEnabled ? 'success' : 'info');
}
function updateAnimationToggleUI() {
  const sw = $('animation-toggle-switch');
  if (sw) sw.classList.toggle('active', animationsEnabled);
  document.body.classList.toggle('no-animations', !animationsEnabled);
}

// ============================================================
// DRAGGABLE
// ============================================================
function makeDraggable(el, handle) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  handle.onmousedown = dragMouseDown;
  function dragMouseDown(e) {
    if (window.innerWidth < 640) return;
    if (e.target.closest('button')) return;
    e.preventDefault();
    pos3 = e.clientX; pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
    el.classList.add('dragging');
  }
  function elementDrag(e) {
    e.preventDefault();
    pos1 = pos3 - e.clientX; pos2 = pos4 - e.clientY;
    pos3 = e.clientX; pos4 = e.clientY;
    let newTop = el.offsetTop - pos2;
    let newLeft = el.offsetLeft - pos1;
    if (newTop < 0) newTop = 0;
    if (newLeft < 0) newLeft = 0;
    if (newTop + el.offsetHeight > window.innerHeight) newTop = window.innerHeight - el.offsetHeight;
    if (newLeft + el.offsetWidth > window.innerWidth) newLeft = window.innerWidth - el.offsetWidth;
    el.style.top = newTop + "px"; el.style.left = newLeft + "px";
    el.style.bottom = 'auto'; el.style.right = 'auto';
  }
  function closeDragElement() {
    document.onmouseup = null; document.onmousemove = null;
    el.classList.remove('dragging');
  }
}

// ============================================================
// POST COUNT
// ============================================================
function getTotalPostCount(username) {
  if (!username) return 0;
  const user = usersDb[username];
  if (user && typeof user.postCount === 'number') return user.postCount;
  return postsDb.filter(p => p.author && p.author.username === username).length;
}
async function incrementPostCount(username, delta = 1) {
  if (!username) return;
  const u = usersDb[username];
  if (!u) return;
  if (typeof u.postCount !== 'number') u.postCount = postsDb.filter(p => p.author && p.author.username === username).length;
  u.postCount = Math.max(0, u.postCount + delta);
  await saveUsersToDB();
}

function sanitizeUserObj(u) {
  return {
    username: u.username, fullname: u.fullname, bio: u.bio, color: u.color, avatarUrl: u.avatarUrl,
    followers: u.followers || [], following: u.following || [],
    neonColor: u.neonColor || null, hasTik: u.hasTik || false, tikRengi: u.tikRengi || null,
    postCount: typeof u.postCount === 'number' ? u.postCount : postsDb.filter(p => p.author && p.author.username === u.username).length
  };
}

// ============================================================
// TİK
// ============================================================
function playTikAnimation() { openTikModal(); }
function handleTikButtonClick() {
  // Tik alma kapalı — tikler Firebase üzerinden verilir
  showToast('Tik alma kapalı. Tik yetkili tarafından atanır.', 'info');
}

// ============================================================
// HAMBURGER
// ============================================================
function toggleHamburgerMenu() {
  const menu = $('hamburger-menu'), panel = $('hamburger-panel');
  if (!menu || !panel) return;
  if (menu.classList.contains('hidden')) {
    menu.classList.remove('hidden');
    setTimeout(() => panel.classList.remove('-translate-x-full'), 10);
  } else {
    panel.classList.add('-translate-x-full');
    setTimeout(() => menu.classList.add('hidden'), 300);
  }
}
function closeHamburgerMenu() {
  const menu = $('hamburger-menu'), panel = $('hamburger-panel');
  if (!menu || !panel) return;
  panel.classList.add('-translate-x-full');
  setTimeout(() => menu.classList.add('hidden'), 300);
}

// ============================================================
// YETKİ
// ============================================================
function isMod() { return currentUser && currentUser.hasTik && currentUser.tikRengi === 'red'; }
function isSuperMod() { return currentUser && currentUser.hasTik && currentUser.tikRengi === 'purple'; }
function hasModPermission() { return isMod() || isSuperMod(); }
function hasSuperModPermission() { return isSuperMod(); }

// ============================================================
// BAN
// ============================================================
function isUserBanned(username) {
  if (!username) return null;
  const ban = bannedUsers.find(b => b.username === username);
  if (!ban) return null;
  if (new Date(ban.until).getTime() <= Date.now()) return null;
  return ban;
}
function isBanned() { return currentUser ? !!isUserBanned(currentUser.username) : false; }
function getBanRemaining(ban) {
  const diff = new Date(ban.until).getTime() - Date.now();
  if (diff <= 0) return 'Süresi doldu';
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}sa ${mins}dk`;
  return `${mins} dk`;
}
function showBanUI(ban) { if (!ban) { hideBanUI(); return; } document.body.classList.add('is-banned'); updateBanRestrictions(); }
function hideBanUI() { document.body.classList.remove('is-banned'); updateBanRestrictions(); }
function handleBannedClick(target, event) {
  const ban = isUserBanned(currentUser?.username);
  if (ban) { openBanWarningModal(ban); return; }
  if (target === 'notifications') openNotificationModal();
  else if (target === 'settings') toggleSettingsDropdown();
  else if (target === 'followers') openFollowersModal(currentUser.username);
  else if (target === 'following') openFollowingModal(currentUser.username);
  else if (target === 'edit-profile') openEditProfileModal();
  else switchTab(target);
}
function openBanWarningModal(ban) {
  if (!ban) return;
  const modal = $('ban-warning-modal');
  if (!modal) return;
  $('ban-warning-reason').innerText = `Sebep: ${ban.reason}`;
  $('ban-warning-timer').innerText = getBanRemaining(ban);
  modal.classList.remove('hidden'); modal.style.display = 'flex';
}
function closeBanWarningModal() {
  const m = $('ban-warning-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
}
function updateBanRestrictions() {
  const banned = isBanned();
  const postInput = $('post-input');
  if (postInput) {
    postInput.disabled = banned;
    postInput.placeholder = banned ? '🚫 Banlıyken gönderi paylaşamazsın' : 'Neler oluyor? (@etiket)';
  }
  const dmInput = $('dm-input-text');
  if (dmInput) dmInput.disabled = !selectedDmUser || banned;
}
function startBanCheckInterval() {
  if (banCheckInterval) clearInterval(banCheckInterval);
  banCheckInterval = setInterval(async () => {
    if (!currentUser) return;
    const ban = isUserBanned(currentUser.username);
    if (ban) showBanUI(ban);
    else if (document.body.classList.contains('is-banned')) {
      hideBanUI();
      showToast('✅ Banınız kaldırıldı!', 'success');
      renderFeed(); updateUserUI();
    }
    const now = Date.now();
    const beforeLen = bannedUsers.length;
    bannedUsers = bannedUsers.filter(b => new Date(b.until).getTime() > now);
    if (bannedUsers.length !== beforeLen) {
      await saveBannedUsersToDB();
      if (activeTab === 'mod') renderModPanel();
    }
  }, 30000);
}
async function modBanUser(targetUsername, hours, reason) {
  if (!hasModPermission()) { showToast('Yetkiniz yok.', 'error'); return; }
  if (!reason || reason.trim() === '') { showToast('Açıklama zorunludur!', 'error'); return; }
  if (targetUsername === currentUser.username) { showToast('Kendini banlayamazsın.', 'warning'); return; }
  if (isMod() && !isSuperMod()) {
    const target = usersDb[targetUsername];
    if (target && target.hasTik && target.tikRengi === 'purple') { showToast('Mor tikli birini banlayamazsın.', 'error'); return; }
  }
  hours = Math.max(BAN_MIN_HOURS, Math.min(BAN_MAX_HOURS, hours));
  const until = new Date(Date.now() + hours * 3600000).toISOString();
  bannedUsers = bannedUsers.filter(b => b.username !== targetUsername);
  const ban = { id: 'ban_' + Date.now(), username: targetUsername, until, reason, by: currentUser.username, bannedAt: new Date().toISOString() };
  bannedUsers.push(ban);
  await saveBannedUsersToDB();
  await saveBanToFirebase(ban);
  if (mqttClient?.connected) {
    mqttClient.publish(TOPICS.MOD, JSON.stringify({ type: 'BAN_USER', ban }));
    const notifMsg = { id: 'notif_' + Date.now(), to: targetUsername, from: 'MOD', text: `Hesabınız ${hours} saat süreyle askıya alındı. Sebep: ${reason}`, type: 'mod_ban', timestamp: new Date().toISOString() };
    mqttClient.publish(TOPICS.MOD, JSON.stringify({ type: 'MOD_NOTIFY', notif: notifMsg }));
  }
  showToast(`🔨 @${targetUsername} ${hours} saat banlandı.`, 'mod');
  renderModPanel();
}
async function modUnbanUser(targetUsername) {
  if (!hasModPermission()) return;
  if (!bannedUsers.find(b => b.username === targetUsername)) return;
  bannedUsers = bannedUsers.filter(b => b.username !== targetUsername);
  await saveBannedUsersToDB();
  await removeBanFromFirebase(targetUsername);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.MOD, JSON.stringify({ type: 'UNBAN_USER', username: targetUsername }));
  showToast(`✅ @${targetUsername} banı kaldırıldı.`, 'success');
  renderModPanel();
}
async function removeUserTik(username) {
  const user = usersDb[username];
  if (!user) return;
  user.hasTik = false; user.tikRengi = null;
  usersDb[username] = user;
  await saveUsersToDB();
  postsDb.forEach(p => { if (p.author && p.author.username === username) { p.author.hasTik = false; p.author.tikRengi = null; } });
  await savePostsToDB();
  commentsDb.forEach(c => { if (c.author && c.author.username === username) { c.author.hasTik = false; c.author.tikRengi = null; } });
  await saveCommentsToDB();
}
async function modRemoveTik(targetUsername) {
  if (!hasSuperModPermission()) { showToast('Sadece mor tikli kaldırabilir.', 'error'); return; }
  if (targetUsername === currentUser.username) { showToast('Kendi tikini kaldıramazsın.', 'warning'); return; }
  const target = ensureUserExists(targetUsername);
  if (!target || !target.hasTik) { showToast('Bu kullanıcının tiki yok.', 'info'); return; }
  if (!confirm(`@${targetUsername} kullanıcısının tikini kaldırmak istediğine emin misin?`)) return;
  await removeUserTik(targetUsername);
  if (mqttClient?.connected) {
    mqttClient.publish(TOPICS.MOD, JSON.stringify({ type: 'REMOVE_TIK', username: targetUsername, by: currentUser.username }));
  }
  showToast(`✅ @${targetUsername} tikini kaldırdın.`, 'mod');
  renderModPanel(); renderUsersLeaderboard();
}
async function deletePostData(postId, authorUsername) {
  commentsDb = commentsDb.filter(c => c.postId !== postId);
  await saveCommentsToDB();
  postsDb = postsDb.filter(p => p.id !== postId);
  await savePostsToDB();
  await deletePostFromFirebase(postId);
  if (authorUsername) await incrementPostCount(authorUsername, -1);
}
function openModDeletePostModal(postId) {
  if (!hasModPermission()) return;
  const post = postsDb.find(p => p.id === postId);
  if (!post) return;
  modDeletePostTarget = postId;
  const author = ensureUserExists(post.author.username, post.author);
  $('mod-delete-post-info').innerHTML = `<div class="flex items-center gap-3"><div class="w-10 h-10 shrink-0">${renderAvatar(author, "w-10 h-10 text-sm")}</div><div class="min-w-0"><div class="font-bold text-xs text-white">${escapeHtml(author.fullname)}</div><div class="text-[10px] text-slate-500">@${author.username}</div></div></div><p class="text-xs text-slate-300 mt-2 line-clamp-2 italic">"${escapeHtml((post.text || '').substring(0, 120))}"</p>`;
  $('mod-delete-post-reason').value = '';
  const m = $('mod-delete-post-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeModDeletePostModal() {
  const m = $('mod-delete-post-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
  modDeletePostTarget = null;
}
async function confirmModDeletePost() {
  if (!modDeletePostTarget || !hasModPermission()) return;
  const reason = $('mod-delete-post-reason').value.trim();
  if (!reason) { showToast('Açıklama zorunludur!', 'error'); return; }
  const post = postsDb.find(p => p.id === modDeletePostTarget);
  if (!post) { closeModDeletePostModal(); return; }
  const authorUsername = post.author.username;
  const postText = post.text || '';
  await deletePostData(modDeletePostTarget, authorUsername);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.MOD, JSON.stringify({ type: 'MOD_DELETE_POST', postId: modDeletePostTarget, reason, by: currentUser.username, authorUsername }));
  closeModDeletePostModal();
  renderFeed(); renderProfileTab(); updateUserUI();
  showToast(`✅ Gönderi silindi.`, 'mod');
}

// ============================================================
// METİN / LİNK / MENTION
// ============================================================
function containsForbidden(text) {
  const forbiddenWords = /\b(fuck|siktir|amk|orospu|piç|göt|yarrak|amcık|sik|kahpe|kaltak|şerefsiz|hain|döl|sperm|çük|yavşak|ibne|puşt|gavat|pezevenk|şişko|çomar|mal|embesil|gerizekalı|salak|aptal|dangalak|mankafa)\b/i;
  return forbiddenWords.test(text);
}
function censorText(text) { return containsForbidden(text) ? '****' : text; }
function isTrustedUrl(url) {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : 'https://' + url);
    const hostname = urlObj.hostname.toLowerCase().replace(/^www\./, '');
    return TRUSTED_DOMAINS.some(d => hostname === d || hostname.endsWith('.' + d));
  } catch (e) { return false; }
}
function openSafeLink(url) {
  const href = url.startsWith('http') ? url : 'https://' + url;
  if (isTrustedUrl(href)) window.open(href, '_blank', 'noopener,noreferrer');
  else showLinkWarning(href);
}
function showLinkWarning(url) {
  const old = document.getElementById('link-warning-modal');
  if (old) old.remove();
  const modal = document.createElement('div');
  modal.id = 'link-warning-modal';
  modal.className = 'fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4';
  modal.innerHTML = `<div class="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 mx-4"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0"><i class="fa-solid fa-triangle-exclamation text-amber-400 text-xl"></i></div><h3 class="text-lg font-bold text-amber-400">Güvenlik Uyarısı</h3></div><p class="text-sm text-slate-300">Bu linkin nereden geldiği belirsiz. <strong class="text-white">Sorumluluk platformumuzda değildir</strong>.</p><div class="bg-slate-950 rounded-xl p-3 border border-slate-800"><p class="text-xs text-blue-400 font-mono break-all">${escapeHtml(url)}</p></div><div class="flex justify-end gap-2 pt-2"><button onclick="document.getElementById('link-warning-modal').remove()" class="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-medium rounded-xl">Hayır</button><button id="link-warning-confirm" class="px-4 py-2 bg-amber-500 text-white text-xs font-medium rounded-xl">Evet, Aç</button></div></div>`;
  document.body.appendChild(modal);
  modal.querySelector('#link-warning-confirm').addEventListener('click', () => {
    window.open(url, '_blank', 'noopener,noreferrer');
    modal.remove();
  });
}
function convertMentions(text) {
  // @kullanici -> tıklanabilir
  return text.replace(/@([a-zA-Z0-9_]{2,20})/g, (match, uname) => {
    if (!usersDb[uname]) return match;
    return `<a href="javascript:void(0)" onclick="event.stopPropagation(); openPublicProfileModal('${uname}')" class="mention-link">@${uname}</a>`;
  });
}
function convertLinks(text) {
  return text.replace(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi, (url) => {
    const href = url.startsWith('http') ? url : 'https://' + url;
    const trusted = isTrustedUrl(href);
    const icon = trusted ? '' : ' <i class="fa-solid fa-shield-halved text-[10px] opacity-70"></i>';
    return `<a href="javascript:void(0)" onclick="openSafeLink('${href.replace(/'/g, "\\'")}')" class="message-link ${trusted ? '' : 'link-untrusted'}" title="${trusted ? 'Güvenli' : 'Bilinmeyen'}">${escapeHtml(url)}${icon}</a>`;
  });
}
function renderText(text) {
  if (!text) return '';
  const censored = censorText(text);
  if (censored === '****') return '****';
  let out = escapeHtml(censored);
  out = convertMentions(out);
  out = convertLinks(out);
  return out;
}

// ============================================================
// EMOJI
// ============================================================
function openEmojiPanel(targetInputId) {
  if (isBanned()) { showToast('🚫 Banlıyken emoji kullanamazsın!', 'warning'); return; }
  emojiTargetInput = targetInputId;
  const panel = $('emoji-panel'), grid = $('emoji-grid');
  if (!panel || !grid) return;
  grid.innerHTML = EMOJI_LIST.map(e => `<button type="button" onclick="insertEmoji('${e}')" class="text-xl hover:bg-slate-800 rounded-lg p-1 transition">${e}</button>`).join('');
  panel.classList.remove('hidden');
  panel.style.display = 'block';
  setTimeout(() => document.addEventListener('click', closeEmojiPanelOutside), 10);
}
function closeEmojiPanelOutside(e) {
  const panel = $('emoji-panel');
  if (!panel) return;
  if (!e.target.closest('#emoji-panel') && !e.target.closest('[onclick*="openEmojiPanel"]')) closeEmojiPanel();
}
function closeEmojiPanel() {
  const panel = $('emoji-panel');
  if (panel) { panel.classList.add('hidden'); panel.style.display = 'none'; }
  document.removeEventListener('click', closeEmojiPanelOutside);
}
function insertEmoji(emoji) {
  if (!emojiTargetInput) return;
  const input = $(emojiTargetInput);
  if (!input) return;
  const start = input.selectionStart || input.value.length;
  const end = input.selectionEnd || input.value.length;
  input.value = input.value.substring(0, start) + emoji + input.value.substring(end);
  input.focus();
  input.selectionStart = input.selectionEnd = start + emoji.length;
  if (emojiTargetInput === 'post-input') input.dispatchEvent(new Event('input'));
}

// ============================================================
// MEDYA
// ============================================================
function handlePostMediaSelect(event) {
  if (isBanned()) { showToast('🚫 Banlıyken medya yükleyemezsin!', 'warning'); event.target.value = ''; return; }
  const file = event.target.files[0];
  if (!file) return;
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');
  if (!isImage && !isVideo && !isAudio) { showToast('Sadece foto/video/ses!', 'error'); event.target.value = ''; return; }
  const maxSize = isImage ? 2*1024*1024 : isVideo ? 5*1024*1024 : 2*1024*1024;
  if (file.size > maxSize) { showToast(`Max ${maxSize/(1024*1024)}MB!`, 'error'); event.target.value = ''; return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    let data = e.target.result;
    if (isImage) {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        let w = img.width, h = img.height;
        const maxDim = 1200;
        if (w > h) { if (w > maxDim) { h *= maxDim / w; w = maxDim; } } else { if (h > maxDim) { w *= maxDim / h; h = maxDim; } }
        canvas.width = w; canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        pendingPostMedia = { type: 'image', data: compressed, name: file.name, size: compressed.length };
        renderPostMediaPreview();
      };
      img.src = data;
    } else {
      pendingPostMedia = { type: isVideo ? 'video' : 'audio', data, name: file.name, size: file.size };
      renderPostMediaPreview();
    }
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}
function renderPostMediaPreview() {
  const container = $('post-media-preview');
  if (!container) return;
  if (!pendingPostMedia) { container.classList.add('hidden'); container.style.display = 'none'; container.innerHTML = ''; return; }
  container.classList.remove('hidden'); container.style.display = 'block';
  const m = pendingPostMedia;
  let preview = '';
  if (m.type === 'image') preview = `<img src="${m.data}" class="w-full max-h-60 object-contain rounded-lg bg-slate-100 mx-auto cursor-zoom-in" onclick="openMediaLightbox('${m.data}', 'image')">`;
  else if (m.type === 'video') preview = `<video src="${m.data}" controls class="w-full max-h-60 rounded-lg bg-slate-900"></video>`;
  else if (m.type === 'audio') preview = `<audio src="${m.data}" controls class="w-full"></audio>`;
  container.innerHTML = `<div class="space-y-2">${preview}<div class="flex items-center justify-between gap-2"><span class="text-[10px] text-slate-500 truncate flex-1">${escapeHtml(m.name)}</span><button onclick="removePostMedia()" class="px-2 py-1 bg-red-50 text-red-600 text-[10px] font-semibold rounded-lg">Kaldır</button></div></div>`;
}
function removePostMedia() { pendingPostMedia = null; renderPostMediaPreview(); }
function openMediaLightbox(src, type) {
  const old = document.getElementById('media-lightbox');
  if (old) old.remove();
  const lb = document.createElement('div');
  lb.id = 'media-lightbox';
  lb.className = 'fixed inset-0 bg-slate-950/95 z-[110] flex items-center justify-center p-4';
  lb.onclick = () => lb.remove();
  if (type === 'image') lb.innerHTML = `<img src="${src}" class="max-w-full max-h-full object-contain rounded-xl" onclick="event.stopPropagation()">`;
  else if (type === 'video') lb.innerHTML = `<video src="${src}" controls autoplay class="max-w-full max-h-full rounded-xl" onclick="event.stopPropagation()"></video>`;
  const closeBtn = document.createElement('button');
  closeBtn.className = 'absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center z-10';
  closeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  closeBtn.onclick = (e) => { e.stopPropagation(); lb.remove(); };
  lb.appendChild(closeBtn);
  document.body.appendChild(lb);
}

// ============================================================
// ÖDÜL
// ============================================================
function getUnlockedTiers() {
  if (!currentUser) return [];
  const followerCount = (currentUser.followers || []).length;
  return REWARD_TIERS.filter(t => followerCount >= t.count);
}
async function applyNeonColor(colorHex) {
  if (!currentUser || isBanned()) return;
  currentUser.neonColor = colorHex;
  usersDb[currentUser.username] = currentUser;
  await saveUsersToDB();
  await saveUserToFirebase(currentUser);
  publishPresence();
  updateUserUI(); renderProfileTab(); renderUsersLeaderboard(); renderFeed(); renderDmUserList();
  showToast(colorHex ? '✨ Renk güncellendi!' : 'Renk kapatıldı.', colorHex ? 'success' : 'info');
}
function renderRewardSelector() {
  const container = document.getElementById('reward-selector-container');
  if (!container) return;
  const followerCount = (currentUser.followers || []).length;
  const unlockedTiers = getUnlockedTiers();
  const activeColor = currentUser.neonColor || null;
  if (unlockedTiers.length === 0) {
    container.innerHTML = `<div class="bg-slate-900 border border-slate-800 rounded-xl p-3"><p class="text-[10px] text-slate-400"><i class="fa-solid fa-lock text-slate-600 mr-1"></i>10 takipçi → Mor, 50 → Mavi, 100 → Altın</p></div>`;
    return;
  }
  container.innerHTML = `<div class="bg-slate-900 border border-slate-800 rounded-xl p-3"><div class="flex items-center justify-between gap-2 flex-wrap mb-2"><h4 class="text-xs font-bold text-white">Renk Seçimi</h4><span class="text-[10px] text-slate-400">${followerCount} takipçi</span></div><div class="flex gap-2 flex-wrap"><button onclick="applyNeonColor(null)" class="px-2 py-1.5 text-[10px] font-semibold rounded-lg ${!activeColor ? 'bg-slate-800 text-white ring-2 ring-slate-600' : 'bg-slate-950 text-slate-400'}">Kapalı</button>${unlockedTiers.map(t => `<button onclick="applyNeonColor('${t.color}')" class="px-2 py-1.5 text-[10px] font-semibold rounded-lg ${activeColor === t.color ? 'ring-2 ring-white' : ''}" style="background: ${t.color}20; color: ${t.color}; border: 1px solid ${t.color}40;">${t.icon} ${t.name}</button>`).join('')}</div></div>`;
}

// ============================================================
// DM İSTEK
// ============================================================
function canMessageUser(targetUsername) {
  if (!currentUser || targetUsername === currentUser.username) return false;
  const existingDM = dmsDb.some(m => (m.sender === currentUser.username && m.recipient === targetUsername) || (m.sender === targetUsername && m.recipient === currentUser.username));
  if (existingDM) return true;
  return dmRequestsDb.some(r => r.status === 'accepted' && ((r.from === currentUser.username && r.to === targetUsername) || (r.from === targetUsername && r.to === currentUser.username)));
}
function getDmRequestStatus(targetUsername) {
  const related = dmRequestsDb.filter(r =>
    (r.from === currentUser.username && r.to === targetUsername) ||
    (r.from === targetUsername && r.to === currentUser.username)
  );
  if (related.length === 0) return null;
  if (related.some(r => r.status === 'accepted')) return 'accepted';
  if (related.some(r => r.status === 'pending')) return 'pending';
  return 'rejected';
}
function sendDmRequest(targetUsername) {
  if (!currentUser || !targetUsername) return;
  if (isBanned()) { showToast('🚫 Banlıyken istek gönderemezsin.', 'warning'); return; }
  if (targetUsername === currentUser.username) { showToast('Kendine istek gönderemezsin.', 'warning'); return; }
  if (canMessageUser(targetUsername)) {
    showToast('Zaten mesajlaşabiliyorsunuz.', 'info');
    selectChatUser(targetUsername);
    return;
  }
  const pendingFromMe = dmRequestsDb.find(r => r.from === currentUser.username && r.to === targetUsername && r.status === 'pending');
  if (pendingFromMe) {
    showToast('Zaten bekleyen istek var.', 'info');
    return;
  }
  const pendingToMe = dmRequestsDb.find(r => r.from === targetUsername && r.to === currentUser.username && r.status === 'pending');
  if (pendingToMe) {
    showToast('Bu kullanıcı sana istek göndermiş. Kabul edebilirsin.', 'info');
    openDmRequestModal(pendingToMe.id);
    return;
  }
  // Reddedilmiş eski istekleri temizle → yeniden istek atılabilsin
  dmRequestsDb = dmRequestsDb.filter(r => {
    const isPair = (r.from === currentUser.username && r.to === targetUsername) || (r.from === targetUsername && r.to === currentUser.username);
    return !(isPair && r.status === 'rejected');
  });
  const newReq = {
    id: 'dmreq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    from: currentUser.username,
    fromFullname: currentUser.fullname,
    fromAvatar: currentUser.avatarUrl || null,
    fromColor: currentUser.color || 'bg-indigo-600',
    to: targetUsername,
    status: 'pending',
    timestamp: new Date().toISOString()
  };
  dmRequestsDb.push(newReq);
  saveDmRequestsToDB();
  saveDmRequestToFirebase(newReq);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.DM_REQUESTS, JSON.stringify({ type: 'NEW_DM_REQUEST', request: newReq }));
  showToast(`✅ @${targetUsername} isteği gönderildi!`, 'success');
  renderDmSearchResults();
  renderDmRequestsInbox();
  renderDmUserList();
}
async function acceptDmRequest(requestId) {
  const req = dmRequestsDb.find(r => r.id === requestId);
  if (!req || req.status !== 'pending') { showToast('İstek bulunamadı veya zaten işlenmiş.', 'warning'); return; }
  if (req.to !== currentUser.username) { showToast('Bu isteği sen kabul edemezsin.', 'warning'); return; }
  req.status = 'accepted';
  await saveDmRequestsToDB();
  await saveDmRequestToFirebase(req);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.DM_REQUESTS, JSON.stringify({ type: 'DM_REQUEST_RESPONSE', request: req, action: 'accept' }));
  closeDmRequestModal();
  showToast(`✅ @${req.from} ile mesajlaşabilirsin!`, 'success');
  addNotification(`@${req.from} ile mesaj isteği kabul edildi 💬`);
  renderDmUserList();
  renderDmRequestsInbox();
  renderDmSearchResults();
  selectChatUser(req.from);
}
async function rejectDmRequest(requestId) {
  const req = dmRequestsDb.find(r => r.id === requestId);
  if (!req || req.status !== 'pending') { showToast('İstek bulunamadı veya zaten işlenmiş.', 'warning'); return; }
  if (req.to !== currentUser.username) { showToast('Bu isteği sen reddedemezsin.', 'warning'); return; }
  req.status = 'rejected';
  await saveDmRequestsToDB();
  await saveDmRequestToFirebase(req);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.DM_REQUESTS, JSON.stringify({ type: 'DM_REQUEST_RESPONSE', request: req, action: 'reject' }));
  closeDmRequestModal();
  showToast(`❌ @${req.from} reddedildi.`, 'info');
  renderDmUserList();
  renderDmRequestsInbox();
  renderDmSearchResults();
}
function openDmRequestModal(requestId) {
  const req = dmRequestsDb.find(r => r.id === requestId);
  if (!req) return;
  const fromUser = ensureUserExists(req.from, { fullname: req.fromFullname, avatarUrl: req.fromAvatar, color: req.fromColor });
  $('dm-request-modal-body').innerHTML = `<div class="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800"><div class="w-12 h-12 shrink-0">${renderAvatar(fromUser, "w-12 h-12 text-base")}</div><div><div class="font-bold text-sm text-white">${getUserDisplayName(fromUser)}</div><div class="text-xs text-slate-500">@${fromUser.username}</div></div></div><p class="text-xs text-slate-300"><strong class="text-blue-400">@${req.from}</strong> sana mesaj isteği gönderdi.</p><div class="flex justify-end gap-2 pt-2"><button onclick="rejectDmRequest('${req.id}')" class="px-4 py-2 bg-red-500/10 text-red-400 text-xs font-semibold rounded-xl">Reddet</button><button onclick="acceptDmRequest('${req.id}')" class="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl">Kabul Et</button></div>`;
  const m = $('dm-request-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeDmRequestModal() {
  const m = $('dm-request-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
}

// DM isteklerini inbox'a render et
function renderDmRequestsInbox() {
  const container = $('dm-requests-inbox');
  if (!container) return;
  const pending = dmRequestsDb.filter(r => r.status === 'pending' && r.to === currentUser.username);
  if (pending.length === 0) { container.classList.add('hidden'); container.style.display = 'none'; container.innerHTML = ''; return; }
  container.classList.remove('hidden'); container.style.display = 'block';
  container.innerHTML = `<div class="text-[10px] font-bold text-amber-400 px-1 mb-1">📩 İSTEKLER (${pending.length})</div>` + pending.map(r => {
    const u = ensureUserExists(r.from, { fullname: r.fromFullname, avatarUrl: r.fromAvatar, color: r.fromColor });
    return `<div class="flex items-center gap-2 p-2 rounded-lg bg-amber-500/5 border border-amber-500/20"><div class="w-7 h-7 shrink-0">${renderAvatar(u, "w-7 h-7 text-[10px]")}</div><div class="min-w-0 flex-1"><div class="text-[11px] font-bold text-white truncate">${getUserDisplayName(u)}</div><div class="text-[9px] text-slate-500 truncate">@${r.from}</div></div><button onclick="acceptDmRequest('${r.id}')" class="w-6 h-6 rounded bg-emerald-600 text-white text-[10px] flex items-center justify-center"><i class="fa-solid fa-check"></i></button><button onclick="rejectDmRequest('${r.id}')" class="w-6 h-6 rounded bg-red-600 text-white text-[10px] flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button></div>`;
  }).join('');
}

// ============================================================
// AVATAR / TİK / GRUP EMOJİ
// ============================================================
function renderAvatar(user, size = "w-10 h-10 text-sm") {
  const sizeMatch = size.match(/w-(\d+)/);
  const sizeNum = sizeMatch ? parseInt(sizeMatch[1]) : 10;
  const flagSizeClass = sizeNum >= 20 ? 'avatar-flag-lg' : sizeNum >= 12 ? 'avatar-flag-md' : 'avatar-flag-sm';

  let inner = '';
  if (user?.avatarUrl) {
    inner = `<img src="${user.avatarUrl}" class="${size} object-cover rounded-xl shadow-sm block" alt="Avatar" loading="lazy">`;
  } else {
    const letter = user?.fullname ? user.fullname.charAt(0).toUpperCase() : (user?.username ? user.username.charAt(0).toUpperCase() : '?');
    const color = user?.color || 'bg-indigo-600';
    inner = `<div class="${size} rounded-xl ${color} text-white flex items-center justify-center font-bold shadow-sm">${letter}</div>`;
  }

  // Ülke bayrağı — profil fotoğrafı sağ alt (zorunlu seçilen ülke)
  const countryFlag = getCountryFlagBadge(user, flagSizeClass);
  return `<div class="relative inline-block shrink-0 avatar-wrap">${inner}${countryFlag}</div>`;
}

function getCountryFlagBadge(user, sizeClass = 'avatar-flag-sm') {
  const code = user?.country;
  if (!code) return '';
  const emoji = countryCodeToFlagEmoji(code);
  const name = getCountryName(code);
  return `<span class="avatar-flag avatar-flag-emoji ${sizeClass}" title="${escapeHtml(name)}">${emoji}</span>`;
}

function showTikBadge(user) {
  if (user?.hasTik) {
    const file = user.tikRengi === 'purple' ? 'tick-p.png' : user.tikRengi === 'red' ? 'tick-r.png' : 'tick-b.png';
    return `<img src="${file}" class="tik-rozet" alt="Tik">`;
  }
  return '';
}
function getUserDisplayName(user) {
  if (!user) return '?';
  let name = escapeHtml(user.fullname || user.username);
  if ((user.followers||[]).length >= 10 && user.neonColor) name = `<span class="neon-text" style="color:${user.neonColor}">${name}</span>`;
  return name + showTikBadge(user);
}

// Grup simgesi (emoji veya foto) — isim sağında göster
function getGroupEmojiForUser(username) {
  for (const g of groupsDb) {
    if (g.members?.includes(username)) {
      if (g.photo) return `<img src="${g.photo}" class="inline-block w-4 h-4 rounded object-cover mr-1 align-middle" alt="g">`;
      if (g.emoji) return `<span class="mr-1">${g.emoji}</span>`;
    }
  }
  return '';
}

// ============================================================
// AUTH
// ============================================================
function switchAuthTab(tab) {
  const login = document.getElementById('login-form');
  const reg = document.getElementById('register-form');
  const tabLogin = document.getElementById('tab-login-btn');
  const tabReg = document.getElementById('tab-register-btn');
  if (!login || !reg) return;
  if (tab === 'login') {
    login.classList.remove('hidden'); reg.classList.add('hidden');
    if (tabLogin) tabLogin.className = 'flex-1 py-2 text-sm font-semibold rounded-lg transition bg-blue-600 text-white shadow';
    if (tabReg) tabReg.className = 'flex-1 py-2 text-sm font-semibold rounded-lg transition text-slate-400 hover:text-white';
  } else {
    login.classList.add('hidden'); reg.classList.remove('hidden');
    if (tabReg) tabReg.className = 'flex-1 py-2 text-sm font-semibold rounded-lg transition bg-blue-600 text-white shadow';
    if (tabLogin) tabLogin.className = 'flex-1 py-2 text-sm font-semibold rounded-lg transition text-slate-400 hover:text-white';
  }
}
window.switchAuthTab = switchAuthTab;

async function handleRegister(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  try {
    const username = ($('reg-username')?.value || '').trim().toLowerCase();
    const password = $('reg-password')?.value || '';
    const country = ($('reg-country')?.value || '').trim();
    const birthDate = ($('reg-birthdate')?.value || '').trim();

    if (!username || !password) { showModal('Hata', 'Kullanıcı adı ve şifre zorunlu!'); return false; }
    if (!country) { showModal('Hata', 'Ülke seçimi zorunlu!'); return false; }
    if (country === 'IL') { showModal('Hata', 'Geçersiz ülke seçimi.'); return false; }
    if (!birthDate) { showModal('Hata', 'Doğum tarihi zorunlu!'); return false; }
    const age = calcAge(birthDate);
    if (age === null) { showModal('Hata', 'Geçerli bir doğum tarihi gir!'); return false; }
    if (age < 13) { showModal('Hata', 'Kayıt için en az 13 yaşında olmalısın.'); return false; }
    const existingUser = usersDb[username];
    if (existingUser?.firebaseUid) { showModal('Hata', 'Bu kullanıcı adı zaten alınmış!'); return false; }

    const baseUser = {
      ...(existingUser || {}),
      username, fullname: existingUser?.fullname || username, bio: existingUser?.bio || 'MSZ MEDYA üyesi.', email: existingUser?.email || null,
      color: existingUser?.color || USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)], avatarUrl: existingUser?.avatarUrl || null,
      followers: existingUser?.followers || [], following: existingUser?.following || [], neonColor: existingUser?.neonColor || null, hasTik: existingUser?.hasTik || false, tikRengi: existingUser?.tikRengi || null, postCount: existingUser?.postCount || 0,
      country, birthDate,
      joinedAt: new Date().toISOString()
    };

    try {
      const email = username + '@mszmedya.local';
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = { ...baseUser, firebaseUid: cred.user.uid };
      usersDb[username] = newUser;
      await saveUsersToDB();
      await saveUserToFirebase(newUser);
      currentUser = newUser;
      sessionStorage.setItem('sp_social_active_user', username);
      showToast('Kayıt başarılı!', 'success');
      await launchMainApp();
    } catch (err) {
      console.error('Kayıt:', err);
      if (err.code === 'auth/email-already-in-use') showModal('Hata', 'Bu kullanıcı adı zaten alınmış!');
      else if (err.code === 'auth/weak-password') showModal('Hata', 'Şifre çok zayıf. En az 6 karakter.');
      else showModal('Kayıt Başarısız', err.message || err.code || 'Firebase hesabı oluşturulamadı.');
    }
  } catch (outerErr) {
    console.error('handleRegister fatal:', outerErr);
    showModal('Hata', 'Kayıt sırasında beklenmeyen hata.');
  }
  return false;
}
window.handleRegister = handleRegister;

async function handleLogin(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  try {
    const username = ($('login-username')?.value || '').trim().toLowerCase();
    const password = $('login-password')?.value || '';
    const remember = $('remember-me')?.checked;
    if (!username || !password) { showModal('Hata', 'Kullanıcı adı ve şifre gir!'); return false; }
    try {
      const email = username + '@mszmedya.local';
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      let user = usersDb[username];
      if (!user) {
        const remoteUser = await loadUserFromFirebase(username);
        user = {
          ...(remoteUser || {}),
          username, fullname: remoteUser?.fullname || username, bio: remoteUser?.bio || 'MSZ MEDYA üyesi.', email: remoteUser?.email || null, firebaseUid: cred.user.uid,
          color: remoteUser?.color || USER_COLORS[Math.floor(Math.random()*USER_COLORS.length)], avatarUrl: remoteUser?.avatarUrl || null,
          followers: remoteUser?.followers || [], following: remoteUser?.following || [], neonColor: remoteUser?.neonColor || null, hasTik: remoteUser?.hasTik || false, tikRengi: remoteUser?.tikRengi || null, postCount: remoteUser?.postCount || 0,
          joinedAt: new Date().toISOString()
        };
        usersDb[username] = user;
        await saveUsersToDB();
      } else {
        user.firebaseUid = cred.user.uid;
        if (!user.followers) user.followers = [];
        if (!user.following) user.following = [];
        if (typeof user.postCount !== 'number') user.postCount = postsDb.filter(p => p.author?.username === username).length;
        usersDb[username] = user;
        await saveUsersToDB();
      }
      currentUser = user;
      sessionStorage.setItem('sp_social_active_user', username);
      if (remember) localStorage.setItem('sp_social_username', username);
      else localStorage.removeItem('sp_social_username');
      localStorage.removeItem('sp_social_password');
      showToast(`Hoş geldin, ${user.fullname}!`, 'info');
      await launchMainApp();
    } catch (err) {
      console.error('Giriş:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        showModal('Giriş Başarısız', 'Kullanıcı adı veya şifre hatalı.');
      } else showModal('Giriş Başarısız', err.message || err.code || 'Bilinmeyen hata');
    }
  } catch (outerErr) {
    console.error('handleLogin fatal:', outerErr);
    showModal('Hata', 'Giriş sırasında beklenmeyen hata.');
  }
  return false;
}
window.handleLogin = handleLogin;

async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    const email = fbUser.email;
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!usersDb[username]) {
      const newUser = {
        username, fullname: fbUser.displayName || username, bio: 'MSZ MEDYA üyesi.',
        email, firebaseUid: fbUser.uid, avatarUrl: fbUser.photoURL || null,
        color: USER_COLORS[Math.floor(Math.random()*USER_COLORS.length)],
        followers: [], following: [], neonColor: null, hasTik: false, tikRengi: null, postCount: 0,
        joinedAt: new Date().toISOString()
      };
      usersDb[username] = newUser;
      await saveUsersToDB();
    } else {
      usersDb[username].firebaseUid = fbUser.uid;
      usersDb[username].email = email;
      if (fbUser.photoURL && !usersDb[username].avatarUrl) usersDb[username].avatarUrl = fbUser.photoURL;
      await saveUsersToDB();
    }
    currentUser = usersDb[username];
    await saveUserToFirebase(currentUser);
    sessionStorage.setItem('sp_social_active_user', username);
    showToast(`Hoş geldin, ${currentUser.fullname}!`, 'success');
    launchMainApp();
  } catch (err) {
    console.error('Google:', err);
    if (err.code === 'auth/popup-closed-by-user') showToast('Giriş iptal edildi.', 'info');
    else showModal('Giriş Hatası', 'Google ile giriş yapılamadı: ' + (err.message || err.code));
  }
}
function logout() {
  sessionStorage.removeItem('sp_social_active_user');
  if (presenceInterval) { clearInterval(presenceInterval); presenceInterval = null; }
  if (banCheckInterval) { clearInterval(banCheckInterval); banCheckInterval = null; }
  if (scheduleTimer) { clearInterval(scheduleTimer); scheduleTimer = null; }
  pendingScheduleAt = null;
  if (mqttClient) { try { mqttClient.end(true); } catch(e){} mqttClient = null; }
  unsubscribeFromRTDBPosts();
  Object.keys(rtdbGroupChatUnsubs).forEach(gid => unsubscribeFromGroupChat(gid));
  auth.signOut().catch(() => {});
  currentUser = null; selectedDmUser = null; viewingPublicUsername = null;
  hideBanUI();
  $('main-app').classList.add('hidden');
  $('auth-screen').classList.remove('hidden');
  const lu = $('login-username'), lp = $('login-password');
  if (lu) lu.value = '';
  if (lp) lp.value = '';
  const savedU = localStorage.getItem('sp_social_username');
  localStorage.removeItem('sp_social_password');
  if (savedU && lu) lu.value = savedU;
  showToast('Çıkış yapıldı.', 'info');
}
async function launchMainApp() {
  try {
    const authScreen = $('auth-screen');
    const mainApp = $('main-app');
    if (authScreen) authScreen.classList.add('hidden');
    if (mainApp) mainApp.classList.remove('hidden');
    console.log('🚀 MSZ MEDYA v3.6!', currentUser?.username);
    loadAnimationSettings();
    updateUserUI();
    updateModUI();
    try { initNetworkConnection(); } catch (e) { console.error('MQTT init:', e); }
    try { await loadEverythingFromFirebase(); } catch (e) { console.error('Firebase load:', e); }
    try { await saveUserToFirebase(currentUser); } catch (e) {}
    try { subscribeToRTDBPosts(); } catch (e) {}

    // UI render (Firebase yüklemesi bittikten sonra)
    renderFeed();
    renderGames();
    renderDmUserList();
    renderDmRequestsInbox();
    renderUsersLeaderboard();
    renderGroups();
    updateNotificationBadge();

    const ban = isUserBanned(currentUser?.username);
    if (ban) showBanUI(ban);
    startBanCheckInterval();
    updateBanRestrictions();

    renderScheduledList();
    startScheduledChecker();

    logSystem('Ana uygulama başlatıldı (v3.6)');

    // Eski hesaplarda ülke / doğum tarihi yoksa zorunlu tamamlat
    if (currentUser && (!currentUser.country || !currentUser.birthDate)) {
      setTimeout(() => {
        showToast('Ülke ve doğum tarihi zorunlu. Lütfen profilini tamamla.', 'warning');
        openEditProfileModal();
      }, 600);
    }
  } catch (fatal) {
    console.error('launchMainApp fatal:', fatal);
    try {
      $('auth-screen')?.classList.add('hidden');
      $('main-app')?.classList.remove('hidden');
    } catch (e) {}
  }
}

// ============================================================
// PASSWORD
// ============================================================
function openForgotPasswordModal() { const m = $('forgot-password-modal'); if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; } const el = $('forgot-email'); if (el) el.value = ''; }
function closeForgotPasswordModal() { const m = $('forgot-password-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
async function sendPasswordReset(e) {
  e.preventDefault();
  const email = $('forgot-email').value.trim();
  if (!email) { showModal('Hata', 'E-posta gir!'); return; }
  try {
    await sendPasswordResetEmail(auth, email);
    closeForgotPasswordModal();
    showToast('📧 Şifre sıfırlama linki gönderildi!', 'success');
  } catch (err) { showModal('Hata', 'Mail gönderilemedi: ' + (err.message || err.code)); }
}
function openChangePasswordModal() {
  const m = $('change-password-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
  ['current-password','new-password','new-password-confirm'].forEach(id => { const el = $(id); if (el) el.value = ''; });
}
function closeChangePasswordModal() { const m = $('change-password-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
async function changePassword(e) {
  e.preventDefault();
  const current = $('current-password').value;
  const newPass = $('new-password').value;
  const confirmPass = $('new-password-confirm').value;
  if (newPass.length < 6) { showModal('Hata', 'Yeni şifre en az 6 karakter!'); return; }
  if (newPass !== confirmPass) { showModal('Hata', 'Şifreler eşleşmiyor!'); return; }
  try {
    const fbUser = auth.currentUser;
    if (!fbUser) { showModal('Hata', 'Şifre değiştirmek için Firebase oturumunuz açık olmalı.'); return; }
    const credential = EmailAuthProvider.credential(fbUser.email, current);
    await reauthenticateWithCredential(fbUser, credential);
    await updatePassword(fbUser, newPass);
    usersDb[currentUser.username] = currentUser;
    await saveUsersToDB();
    localStorage.removeItem('sp_social_password');
    closeChangePasswordModal();
    showToast('✅ Şifre güncellendi!', 'success');
  } catch (err) {
    if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') showModal('Hata', 'Mevcut şifre yanlış!');
    else showModal('Hata', 'Şifre değiştirilemedi: ' + (err.message || err.code));
  }
}

// ============================================================
// DELETE ACCOUNT
// ============================================================
function openDeleteAccountModal() {
  const m = $('delete-account-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
  ['delete-password','delete-confirm-text'].forEach(id => { const el = $(id); if (el) el.value = ''; });
}
function closeDeleteAccountModal() { const m = $('delete-account-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
async function purgeUserData(deletedUsername) {
  const userPosts = postsDb.filter(p => p.author?.username === deletedUsername);
  for (const p of userPosts) await deletePostFromFirebase(p.id);
  postsDb = postsDb.filter(p => p.author?.username !== deletedUsername);
  commentsDb = commentsDb.filter(c => c.author?.username !== deletedUsername);
  dmsDb = dmsDb.filter(m => m.sender !== deletedUsername && m.recipient !== deletedUsername);
  dmRequestsDb = dmRequestsDb.filter(r => r.from !== deletedUsername && r.to !== deletedUsername);
  bannedUsers = bannedUsers.filter(b => b.username !== deletedUsername);
  groupsDb = groupsDb.filter(g => g.owner !== deletedUsername);
  groupsDb.forEach(g => {
    if (g.members) g.members = g.members.filter(u => u !== deletedUsername);
    if (g.joinRequests) g.joinRequests = g.joinRequests.filter(u => u !== deletedUsername);
  });
  delete usersDb[deletedUsername];
  for (const [uname, user] of Object.entries(usersDb)) {
    let changed = false;
    if (user.following?.includes(deletedUsername)) { user.following = user.following.filter(u => u !== deletedUsername); changed = true; }
    if (user.followers?.includes(deletedUsername)) { user.followers = user.followers.filter(u => u !== deletedUsername); changed = true; }
    if (changed) usersDb[uname] = user;
  }
  await savePostsToDB(); await saveCommentsToDB(); await saveMessagesToDB();
  await saveDmRequestsToDB(); await saveBannedUsersToDB(); await saveGroupsToDB(); await saveUsersToDB();
  try { await remove(ref(rtdb, 'users/' + deletedUsername)); } catch(e) {}
}
async function deleteAccount(e) {
  e.preventDefault();
  const password = $('delete-password').value;
  const confirmText = $('delete-confirm-text').value.trim().toLowerCase();
  if (confirmText !== 'hesabımı sil') { showModal('Hata', 'Onay için "hesabımı sil" yaz.'); return; }
  const deletedUsername = currentUser.username;
  try {
    const fbUser = auth.currentUser;
    if (fbUser) {
      const credential = EmailAuthProvider.credential(fbUser.email, password);
      await reauthenticateWithCredential(fbUser, credential);
      await deleteUser(fbUser);
    } else { showModal('Hata', 'Hesabı silmek için Firebase oturumunuz açık olmalı.'); return; }
    if (mqttClient?.connected) mqttClient.publish(TOPICS.USERS, JSON.stringify({ type: 'DELETE_ACCOUNT', username: deletedUsername }));
    await purgeUserData(deletedUsername);
    localStorage.removeItem('sp_social_username');
    localStorage.removeItem('sp_social_password');
    sessionStorage.removeItem('sp_social_active_user');
    closeDeleteAccountModal();
    showToast('✅ Hesap silindi.', 'success');
    if (presenceInterval) clearInterval(presenceInterval);
    if (banCheckInterval) clearInterval(banCheckInterval);
    if (mqttClient) { try { mqttClient.end(true); } catch(e){} mqttClient = null; }
    unsubscribeFromRTDBPosts();
    currentUser = null;
    hideBanUI();
    $('main-app').classList.add('hidden');
    $('auth-screen').classList.remove('hidden');
  } catch (err) {
    if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') showModal('Hata', 'Şifre yanlış!');
    else showModal('Hata', 'Hesap silinemedi: ' + (err.message || err.code));
  }
}

// ============================================================
// FOLLOWERS / FOLLOWING
// ============================================================
function renderUserListModal(listEl, usernames, emptyText) {
  if (!listEl) return;
  if (usernames.length === 0) { listEl.innerHTML = `<div class="text-center text-slate-400 text-sm py-8">${emptyText}</div>`; return; }
  listEl.innerHTML = usernames.map(f => {
    const fu = ensureUserExists(f);
    if (!fu) return '';
    return `<div class="flex items-center justify-between p-2 hover:bg-slate-800 rounded-lg transition"><div class="flex items-center gap-3 cursor-pointer min-w-0" onclick="openPublicProfileModal('${fu.username}'); closeFollowersModal(); closeFollowingModal();"><div class="w-8 h-8 shrink-0">${renderAvatar(fu, "w-8 h-8 text-xs")}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${getGroupEmojiForUser(fu.username)}${getUserDisplayName(fu)}</div><div class="text-[10px] text-slate-500 truncate">@${fu.username}</div></div></div></div>`;
  }).join('');
}
function openFollowersModal(username) {
  followersModalTarget = username;
  const user = usersDb[username];
  if (!user) { showToast('Kullanıcı bulunamadı.', 'error'); return; }
  $('followers-modal-title').innerText = `${user.fullname} Takipçileri`;
  renderUserListModal($('followers-list'), user.followers || [], 'Henüz takipçi yok.');
  const m = $('followers-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeFollowersModal() { const m = $('followers-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } followersModalTarget = null; }
function openFollowingModal(username) {
  followingModalTarget = username;
  const user = usersDb[username];
  if (!user) return;
  $('following-modal-title').innerText = `${user.fullname} Takip Ettikleri`;
  renderUserListModal($('following-list'), user.following || [], 'Henüz kimse takip edilmiyor.');
  const m = $('following-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeFollowingModal() { const m = $('following-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } followingModalTarget = null; }
function openFollowersModalFromPublic() { if (viewingPublicUsername) openFollowersModal(viewingPublicUsername); }
function openFollowingModalFromPublic() { if (viewingPublicUsername) openFollowingModal(viewingPublicUsername); }

// ============================================================
// GROUPS
// ============================================================
function updateGroupCreateButton() {
  const btn = $('create-group-btn');
  if (!btn) return;
  const banned = isBanned();
  if (!currentUser?.hasTik || banned) {
    btn.disabled = true;
    btn.className = 'px-3 py-1.5 bg-slate-800 text-slate-500 text-xs font-semibold rounded-lg cursor-not-allowed';
    btn.innerHTML = `<i class="fa-solid fa-lock mr-1"></i> ${banned ? 'Banlı' : 'Tik Gerekli'}`;
  } else {
    btn.disabled = false;
    btn.className = 'px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-sm transition';
    btn.innerHTML = `<i class="fa-solid fa-plus mr-1"></i> Grup Oluştur`;
  }
}
function openCreateGroupModal() {
  if (isBanned()) { showToast('🚫 Banlıyken grup oluşturamazsın.', 'warning'); return; }
  if (!currentUser?.hasTik) { showModal('Tik Gerekli', 'Grup oluşturmak için Tik sahibi olmalısın!'); return; }
  const m = $('create-group-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
  ['group-name','group-desc','group-password','group-emoji','group-tag'].forEach(id => { const el = $(id); if (el) el.value = ''; });
  const t = $('group-type'); if (t) t.value = 'public';
  const p = $('group-photo'); if (p) p.value = '';
}
function closeCreateGroupModal() { const m = $('create-group-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
async function createGroup(e) {
  e.preventDefault();
  if (isBanned()) { showToast('🚫 Banlıyken grup oluşturamazsın.', 'warning'); return; }
  const name = $('group-name').value.trim();
  const desc = $('group-desc').value.trim();
  const type = $('group-type').value;
  const password = $('group-password').value.trim();
  const emoji = $('group-emoji').value.trim() || '📁';
  const tag = $('group-tag').value.trim();
  const photoInput = $('group-photo');
  if (!name || !desc) { showModal('Hata', 'Ad ve açıklama zorunlu!'); return; }
  let photoData = null;
  if (photoInput.files?.[0]) {
    const reader = new FileReader();
    photoData = await new Promise(resolve => { reader.onload = e => resolve(e.target.result); reader.readAsDataURL(photoInput.files[0]); });
  }
  const newGroup = { id: 'group_' + Date.now() + '_' + Math.random().toString(36).substring(2,7), name, description: desc, type, password: password || null, emoji, tag: tag || null, photo: photoData || null, owner: currentUser.username, members: [currentUser.username], joinRequests: [], createdAt: new Date().toISOString() };
  groupsDb.push(newGroup);
  await saveGroupsToDB();
  await saveGroupToFirebase(newGroup);
  closeCreateGroupModal();
  renderGroups();
  showToast('✅ Grup oluşturuldu!', 'success');
  if (mqttClient?.connected) mqttClient.publish(TOPICS.GROUPS, JSON.stringify({ type: 'NEW_GROUP', group: newGroup }));
}
function renderGroups() {
  const container = $('groups-container');
  if (!container) return;
  if (groupsDb.length === 0) { container.innerHTML = `<div class="text-center text-slate-400 text-sm py-8 col-span-full">Henüz grup yok.</div>`; return; }
  const sorted = [...groupsDb].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  container.innerHTML = sorted.map(g => {
    const isMember = g.members?.includes(currentUser.username);
    const isOwner = g.owner === currentUser.username;
    const icon = g.photo ? `<img src="${g.photo}" class="w-full h-full object-cover">` : (g.emoji || '📁');
    return `<div class="group-card bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-sm cursor-pointer hover:border-slate-700 transition" onclick="openGroupDetail('${g.id}')"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center text-2xl overflow-hidden flex-shrink-0">${icon}</div><div class="flex-1 min-w-0"><div class="flex items-center gap-1.5 flex-wrap"><h3 class="font-bold text-white text-xs truncate">${escapeHtml(g.name)}</h3>${isOwner ? '<span class="text-[8px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-semibold">Kurucu</span>' : ''}${isMember ? '<span class="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-semibold">Üye</span>' : ''}</div><p class="text-[10px] text-slate-400 truncate">${escapeHtml(g.description)}</p><div class="flex items-center gap-2 mt-0.5 text-[9px] text-slate-500"><span>👥 ${g.members?.length || 0}</span>${g.tag ? `<span class="text-blue-400">${escapeHtml(g.tag)}</span>` : ''}</div></div><i class="fa-solid fa-chevron-right text-slate-600 text-xs"></i></div></div>`;
  }).join('');
}
function openGroupDetail(groupId) {
  selectedGroupId = groupId;
  const g = groupsDb.find(x => x.id === groupId);
  if (!g) return;
  $('group-detail-name').innerText = g.name;
  $('group-detail-owner').innerText = `Kurucu: @${g.owner}`;
  $('group-detail-desc').innerText = g.description;
  const typeLabels = { public: 'Herkese Açık', request: 'İstek Gönder', followers: 'Sadece Takipçiler' };
  $('group-detail-type').innerText = typeLabels[g.type] || 'Herkese Açık';
  const photoEl = $('group-detail-photo');
  if (g.photo) { photoEl.innerHTML = `<img src="${g.photo}" class="w-full h-full object-cover">`; }
  else { photoEl.innerHTML = g.emoji || '📁'; }

  const isMember = g.members?.includes(currentUser.username);
  const isOwner = g.owner === currentUser.username;
  const hasPassword = g.password?.length > 0;
  const passContainer = $('group-detail-password-container');
  if (hasPassword && !isMember) { passContainer.classList.remove('hidden'); }
  else passContainer.classList.add('hidden');

  const joinBtn = $('group-detail-join-btn'), leaveBtn = $('group-detail-leave-btn'), deleteBtn = $('group-detail-delete-btn');
  if (isMember) {
    joinBtn.classList.add('hidden');
    leaveBtn.classList.remove('hidden');
    deleteBtn.classList.add('hidden');
    if (isOwner) deleteBtn.classList.remove('hidden');
  } else {
    joinBtn.classList.remove('hidden');
    leaveBtn.classList.add('hidden');
    deleteBtn.classList.add('hidden');
    joinBtn.innerText = g.type === 'request' ? 'Katılmak İste' : g.type === 'followers' ? 'Takip Et ve Katıl' : 'Gruba Katıl';
  }

  const members = g.members || [];
  $('group-detail-member-count').innerText = members.length;
  const membersContainer = $('group-detail-members');
  if (members.length === 0) membersContainer.innerHTML = `<div class="text-xs text-slate-500 text-center py-4">Katılımcı yok.</div>`;
  else membersContainer.innerHTML = members.map(u => { const user = ensureUserExists(u); if (!user) return ''; return `<div class="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg transition cursor-pointer" onclick="openPublicProfileModal('${u}')"><div class="w-6 h-6 shrink-0">${renderAvatar(user, "w-6 h-6 text-[10px]")}</div><span class="text-xs text-slate-300 truncate">${escapeHtml(user.fullname)}${u === g.owner ? ' 👑' : ''}</span></div>`; }).join('');

  // Sohbet sekmesini varsayılan yap
  switchGroupTab('chat');
  // Sohbeti yükle
  loadGroupChatForCurrent();
  // Sadece üyeler yazabilsin
  const chatInput = $('group-chat-input');
  if (chatInput) {
    chatInput.disabled = !isMember;
    chatInput.placeholder = isMember ? 'Mesaj yaz... (@etiket)' : 'Sadece üyeler yazabilir';
  }
  const hint = $('group-chat-hint');
  if (hint) hint.innerText = isMember ? 'Sadece grup üyeleri yazabilir.' : 'Yazmak için gruba katıl.';

  const m = $('group-detail-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeGroupDetailModal() {
  const m = $('group-detail-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
  if (selectedGroupId) unsubscribeFromGroupChat(selectedGroupId);
  selectedGroupId = null;
}
function switchGroupTab(tab) {
  currentGroupTab = tab;
  const chatBtn = $('gtab-chat-btn'), infoBtn = $('gtab-info-btn');
  const chatDiv = $('group-tab-chat'), infoDiv = $('group-tab-info');
  if (tab === 'chat') {
    chatBtn?.classList.add('gtab-active'); infoBtn?.classList.remove('gtab-active');
    chatDiv?.classList.remove('hidden'); infoDiv?.classList.add('hidden');
  } else {
    infoBtn?.classList.add('gtab-active'); chatBtn?.classList.remove('gtab-active');
    infoDiv?.classList.remove('hidden'); chatDiv?.classList.add('hidden');
  }
}
async function loadGroupChatForCurrent() {
  if (!selectedGroupId) return;
  const g = groupsDb.find(x => x.id === selectedGroupId);
  if (!g) return;
  if (!groupChatsDb[selectedGroupId]) groupChatsDb[selectedGroupId] = [];
  // Firebase'den yükle
  try {
    const msgs = await loadGroupChatsFromFirebase(selectedGroupId);
    if (msgs.length > 0) groupChatsDb[selectedGroupId] = msgs;
  } catch (e) {}
  renderGroupChatMessages();
  subscribeToGroupChat(selectedGroupId);
}
function renderGroupChatMessages() {
  const container = $('group-chat-messages');
  if (!container || !selectedGroupId) return;
  const msgs = groupChatsDb[selectedGroupId] || [];
  if (msgs.length === 0) {
    container.innerHTML = `<div class="text-center text-slate-500 text-xs py-8">Henüz mesaj yok. İlk mesajı sen yaz!</div>`;
    return;
  }
  container.innerHTML = msgs.map(m => {
    const isMe = m.sender === currentUser.username;
    const u = ensureUserExists(m.sender, { fullname: m.senderFullname, avatarUrl: m.senderAvatar, color: m.senderColor });
    const time = formatTimeAgo(m.timestamp);
    return `<div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}">
      <div class="flex items-center gap-1 mb-0.5 px-1"><span class="text-[9px] font-bold ${isMe ? 'text-blue-400' : 'text-slate-400'}">${escapeHtml(m.senderFullname || m.sender)}</span><span class="text-[8px] text-slate-600">${time}</span></div>
      <div class="max-w-[85%] rounded-2xl px-3 py-2 text-xs ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'} shadow break-words">${renderText(m.text)}</div>
    </div>`;
  }).join('');
  container.scrollTop = container.scrollHeight;
}
async function sendGroupChatMessage() {
  if (!selectedGroupId) return;
  if (isBanned()) { showToast('🚫 Banlıyken mesaj gönderemezsin.', 'warning'); return; }
  const g = groupsDb.find(x => x.id === selectedGroupId);
  if (!g) return;
  if (!g.members?.includes(currentUser.username)) { showToast('Sadece grup üyeleri yazabilir.', 'warning'); return; }
  const input = $('group-chat-input');
  let text = input.value.trim();
  if (!text) return;
  if (containsForbidden(text)) { showToast('Yasaklı içerik!', 'error'); return; }
  text = censorText(text);
  const msg = {
    id: 'gcm_' + Date.now() + '_' + Math.random().toString(36).substring(2,6),
    groupId: selectedGroupId,
    sender: currentUser.username,
    senderFullname: currentUser.fullname,
    senderColor: currentUser.color || 'bg-blue-600',
    senderAvatar: currentUser.avatarUrl || null,
    text,
    timestamp: new Date().toISOString()
  };
  if (!groupChatsDb[selectedGroupId]) groupChatsDb[selectedGroupId] = [];
  groupChatsDb[selectedGroupId].push(msg);
  input.value = '';
  renderGroupChatMessages();
  // Kaydet
  saveGroupChatMsgToFirebase(selectedGroupId, msg);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.GROUP_CHAT + selectedGroupId, JSON.stringify({ type: 'NEW_GROUP_MSG', message: msg }));
}
async function joinGroup() {
  if (!selectedGroupId) return;
  if (isBanned()) { showToast('🚫 Banlıyken katılamazsın.', 'warning'); return; }
  const g = groupsDb.find(x => x.id === selectedGroupId);
  if (!g) return;
  const passEl = $('group-detail-password-input');
  if (g.password?.length > 0 && passEl && passEl.value.trim() !== g.password) { showToast('❌ Şifre yanlış!', 'error'); return; }
  if (g.type === 'followers' && !currentUser.followers?.includes(g.owner)) { showToast('❌ Kurucuyu takip et!', 'warning'); return; }
  if (g.type === 'request') {
    if (!g.joinRequests) g.joinRequests = [];
    if (!g.joinRequests.includes(currentUser.username)) {
      g.joinRequests.push(currentUser.username);
      await saveGroupsToDB();
      await saveGroupToFirebase(g);
      showToast('✅ İstek gönderildi!', 'success');
      renderGroups(); openGroupDetail(selectedGroupId);
    }
    return;
  }
  if (!g.members?.includes(currentUser.username)) {
    g.members.push(currentUser.username);
    await saveGroupsToDB();
    await saveGroupToFirebase(g);
    showToast('✅ Katıldın!', 'success');
    renderGroups(); openGroupDetail(selectedGroupId); updateUserUI();
    if (mqttClient?.connected) mqttClient.publish(TOPICS.GROUPS, JSON.stringify({ type: 'GROUP_UPDATE', group: g }));
  }
}
async function leaveGroup() {
  if (!selectedGroupId) return;
  const g = groupsDb.find(x => x.id === selectedGroupId);
  if (!g) return;
  if (g.owner === currentUser.username) { showModal('Uyarı', 'Kurucu ayrılamaz.'); return; }
  g.members = g.members.filter(u => u !== currentUser.username);
  await saveGroupsToDB();
  await saveGroupToFirebase(g);
  showToast('Ayrıldın.', 'info');
  renderGroups(); closeGroupDetailModal(); updateUserUI();
  if (mqttClient?.connected) mqttClient.publish(TOPICS.GROUPS, JSON.stringify({ type: 'GROUP_UPDATE', group: g }));
}
async function deleteGroup(groupId) {
  const id = groupId || selectedGroupId;
  if (!id) return;
  const g = groupsDb.find(x => x.id === id);
  if (!g || g.owner !== currentUser.username) return;
  if (!confirm(`"${g.name}" silinsin mi?`)) return;
  groupsDb = groupsDb.filter(x => x.id !== id);
  await saveGroupsToDB();
  try { await remove(ref(rtdb, 'groups/' + id)); } catch(e) {}
  try { await remove(ref(rtdb, 'group_chats/' + id)); } catch(e) {}
  showToast('✅ Silindi.', 'success');
  renderGroups(); closeGroupDetailModal();
  if (mqttClient?.connected) mqttClient.publish(TOPICS.GROUPS, JSON.stringify({ type: 'DELETE_GROUP', groupId: id }));
}

// ============================================================
// SETTINGS
// ============================================================
function toggleSettingsDropdown() { const d = $('settings-dropdown'); if (d) d.classList.toggle('hidden'); }
document.addEventListener('click', function (e) {
  const dropdown = $('settings-dropdown');
  if (dropdown && !e.target.closest('.relative') && !dropdown.classList.contains('hidden')) dropdown.classList.add('hidden');
});

// ============================================================
// MQTT
// ============================================================
function initNetworkConnection() {
  const statusText = $('status-text');
  logSystem('Sunucu bağlantısı kuruluyor...');
  const clientId = 'sp_client_' + currentUser.username + '_' + Math.random().toString(16).substring(2,8);
  try {
    mqttClient = mqtt.connect(BROKER_URL, { clientId, clean:true, connectTimeout:10000, reconnectPeriod:3000, keepalive:60 });
    mqttClient.on('connect', () => {
      isMqttConnected = true;
      logSystem('Bağlantı kuruldu.');
      if (statusText) statusText.innerText = 'Canlı';
      ['POSTS','LIKES','USERS','FOLLOWS','COMMENTS','GROUPS','DM_REQUESTS','MOD'].forEach(k => mqttClient.subscribe(TOPICS[k]));
      mqttClient.subscribe(TOPICS.DM + currentUser.username);
      publishPresence();
      mqttClient.publish(TOPICS.USERS, JSON.stringify({ type: 'REQUEST_USERS', from: currentUser.username }));
      if (presenceInterval) clearInterval(presenceInterval);
      presenceInterval = setInterval(publishPresence, PRESENCE_INTERVAL_MS);
    });
    mqttClient.on('message', (topic, payload) => {
      try { const data = JSON.parse(payload.toString()); handleIncomingNetworkData(topic, data); } catch(e) {}
    });
    mqttClient.on('error', () => { isMqttConnected = false; if (statusText) statusText.innerText = 'Hata'; });
    mqttClient.on('offline', () => { isMqttConnected = false; if (statusText) statusText.innerText = 'Çevrimdışı'; });
  } catch(e) {}
}
function publishPresence() {
  if (!mqttClient?.connected || !currentUser) return;
  mqttClient.publish(TOPICS.USERS, JSON.stringify({ type: 'PRESENCE', user: sanitizeUserObj(currentUser) }));
}

// ============================================================
// MQTT HANDLER
// ============================================================
async function handleIncomingNetworkData(topic, data) {
  if (topic === TOPICS.POSTS && data.type === 'NEW_POST') {
    const incoming = normalizePost(data.post);
    if (incoming && !postsDb.some(p => p.id === incoming.id)) {
      postsDb.unshift(incoming);
      if (postsDb.length > MAX_POSTS) postsDb = postsDb.slice(0, MAX_POSTS);
      try { await savePostsToDB(); } catch(e) {}
      try { await savePostToFirebase(incoming); } catch(e) {}
      if (incoming.author?.username && incoming.author.username !== currentUser.username) {
        ensureUserExists(incoming.author.username, incoming.author);
        await incrementPostCount(incoming.author.username, 1);
        renderUsersLeaderboard();
      }
      renderFeed();
    }
    return;
  }
  if (topic === TOPICS.POSTS && data.type === 'DELETE_POST') {
    const deletedPost = postsDb.find(p => p.id === data.postId);
    await deletePostData(data.postId, deletedPost?.author?.username);
    renderFeed(); renderProfileTab(); renderUsersLeaderboard();
    return;
  }
  if (topic === TOPICS.LIKES && data.type === 'TOGGLE_LIKE') {
    const target = postsDb.find(p => p.id === data.postId);
    if (target) { target.likes = Array.isArray(data.likes) ? data.likes : []; await savePostsToDB(); try { await update(ref(rtdb, 'posts/' + data.postId), { likes: target.likes }); } catch(e){} }
    renderFeed();
    return;
  }
  if (topic === TOPICS.USERS && data.type === 'PRESENCE') {
    const rxUser = data.user;
    if (rxUser.username !== currentUser.username) {
      const existing = usersDb[rxUser.username];
      usersDb[rxUser.username] = { ...(existing || {}), ...rxUser, followers: rxUser.followers || existing?.followers || [], following: rxUser.following || existing?.following || [], postCount: typeof rxUser.postCount === 'number' ? rxUser.postCount : (existing?.postCount || 0) };
      await saveUsersToDB();
      renderDmUserList(); renderUsersLeaderboard();
    }
    return;
  }
  if (topic === TOPICS.USERS && data.type === 'REQUEST_USERS') { if (data.from !== currentUser.username) publishPresence(); return; }
  if (topic === TOPICS.USERS && data.type === 'DELETE_ACCOUNT') {
    if (data.username === currentUser.username) return;
    await purgeUserData(data.username);
    renderFeed(); renderDmUserList(); renderUsersLeaderboard(); renderGroups();
    return;
  }
  if (topic === TOPICS.FOLLOWS && data.type === 'FOLLOW_UPDATE') {
    if (usersDb[data.targetUsername]) usersDb[data.targetUsername].followers = data.followers;
    if (usersDb[data.followerUsername]) usersDb[data.followerUsername].following = data.following;
    await saveUsersToDB();
    if (data.targetUsername === currentUser.username) { currentUser.followers = data.followers; updateUserUI(); }
    renderUsersLeaderboard();
    if (viewingPublicUsername) renderPublicProfileModal(viewingPublicUsername);
    return;
  }
  if (topic === TOPICS.DM + currentUser.username && data.type === 'DIRECT_MESSAGE') {
    if (data.message.sender !== currentUser.username) {
      dmUnreadCounts[data.message.sender] = (dmUnreadCounts[data.message.sender] || 0) + 1;
      ensureUserExists(data.message.sender);
      renderDmUserList();
    }
    dmsDb.push(data.message);
    await saveMessagesToDB();
    dmLastMessageTime[data.message.sender] = Date.now();
    addNotification(`@${data.message.sender} yeni mesaj! 💬`);
    if (activeTab === 'messages' && selectedDmUser === data.message.sender) { dmUnreadCounts[data.message.sender] = 0; renderChatMessages(); renderDmUserList(); }
    else { updateUnreadBadge(); renderDmUserList(); }
    return;
  }
  if (topic === TOPICS.DM + currentUser.username && data.type === 'DELETE_DM') {
    dmsDb = dmsDb.filter(m => m.id !== data.messageId);
    await saveMessagesToDB();
    if (selectedDmUser) renderChatMessages();
    return;
  }
  if (topic === TOPICS.DM_REQUESTS && data.type === 'NEW_DM_REQUEST') {
    const req = data.request;
    if (req.to === currentUser.username && !dmRequestsDb.some(r => r.id === req.id)) {
      dmRequestsDb.push(req);
      await saveDmRequestsToDB();
      ensureUserExists(req.from, { fullname: req.fromFullname, avatarUrl: req.fromAvatar, color: req.fromColor });
      addNotification(`@${req.from} sana mesaj isteği gönderdi! 💬`);
      renderDmRequestsInbox();
      openDmRequestModal(req.id);
    }
    return;
  }
  if (topic === TOPICS.DM_REQUESTS && data.type === 'DM_REQUEST_RESPONSE') {
    const req = data.request;
    const existing = dmRequestsDb.find(r => r.id === req.id);
    if (existing) existing.status = req.status; else dmRequestsDb.push(req);
    await saveDmRequestsToDB();
    if (data.action === 'accept') { showToast(`✅ @${req.to} kabul etti!`, 'success'); renderDmUserList(); }
    else if (data.action === 'reject') showToast(`❌ @${req.to} reddetti.`, 'warning');
    renderDmRequestsInbox();
    return;
  }
  if (topic === TOPICS.COMMENTS && data.type === 'NEW_COMMENT') {
    if (!commentsDb.some(c => c.id === data.comment.id)) {
      commentsDb.push(data.comment);
      await saveCommentsToDB();
      ensureUserExists(data.comment.author.username, data.comment.author);
      renderFeed();
    }
    return;
  }
  if (topic === TOPICS.GROUPS && data.type === 'NEW_GROUP') {
    if (!groupsDb.some(g => g.id === data.group.id)) { groupsDb.push(data.group); await saveGroupsToDB(); renderGroups(); }
    return;
  }
  if (topic === TOPICS.GROUPS && data.type === 'GROUP_UPDATE') {
    const idx = groupsDb.findIndex(g => g.id === data.group.id);
    if (idx >= 0) groupsDb[idx] = data.group; else groupsDb.push(data.group);
    await saveGroupsToDB();
    renderGroups();
    if (selectedGroupId === data.group.id) openGroupDetail(selectedGroupId);
    return;
  }
  if (topic === TOPICS.GROUPS && data.type === 'DELETE_GROUP') {
    groupsDb = groupsDb.filter(g => g.id !== data.groupId);
    await saveGroupsToDB();
    renderGroups();
    if (selectedGroupId === data.groupId) closeGroupDetailModal();
    return;
  }
  if (topic === TOPICS.GROUP_CHAT + selectedGroupId && data.type === 'NEW_GROUP_MSG') {
    if (!groupChatsDb[selectedGroupId]) groupChatsDb[selectedGroupId] = [];
    if (!groupChatsDb[selectedGroupId].some(m => m.id === data.message.id)) {
      groupChatsDb[selectedGroupId].push(data.message);
      renderGroupChatMessages();
    }
    return;
  }
  if (topic === TOPICS.MOD && data.type === 'BAN_USER') {
    const ban = data.ban;
    bannedUsers = bannedUsers.filter(b => b.username !== ban.username);
    bannedUsers.push(ban);
    await saveBannedUsersToDB();
    if (ban.username === currentUser.username) { showBanUI(ban); showToast(`🚫 ${ban.reason} nedeniyle ${getBanRemaining(ban)} süreyle askıya alındın!`, 'error'); updateUserUI(); updateBanRestrictions(); }
    if (activeTab === 'mod') renderModPanel();
    return;
  }
  if (topic === TOPICS.MOD && data.type === 'UNBAN_USER') {
    bannedUsers = bannedUsers.filter(b => b.username !== data.username);
    await saveBannedUsersToDB();
    if (data.username === currentUser.username) { hideBanUI(); showToast('✅ Banınız kaldırıldı!', 'success'); updateUserUI(); renderFeed(); updateBanRestrictions(); }
    if (activeTab === 'mod') renderModPanel();
    return;
  }
  if (topic === TOPICS.MOD && data.type === 'REMOVE_TIK') {
    await removeUserTik(data.username);
    if (data.username === currentUser.username) { showToast('🚫 Tikiniz kaldırıldı!', 'error'); updateUserUI(); updateModUI(); renderGroups(); }
    renderFeed(); renderUsersLeaderboard();
    return;
  }
  if (topic === TOPICS.MOD && data.type === 'MOD_DELETE_POST') {
    await deletePostData(data.postId, data.authorUsername);
    if (data.authorUsername === currentUser.username) addModNotification(`⚠️ Gönderiniz modlar tarafından silindi!\nSilen: @${data.by}\nSebep: ${data.reason}`, data);
    renderFeed(); renderProfileTab();
    return;
  }
  if (topic === TOPICS.MOD && data.type === 'MOD_NOTIFY') {
    const notif = data.notif;
    if (notif.to === currentUser.username) addModNotification(notif.text, notif);
    return;
  }
}

// ============================================================
// BİLDİRİM
// ============================================================
function addModNotification(text, meta) {
  const notif = { id: 'notif_' + Date.now(), text, timestamp: new Date().toISOString(), read: false, isMod: true, meta };
  notifications.unshift(notif);
  notificationCount = notifications.filter(n => !n.read).length;
  updateNotificationBadge();
  showToast('🛡️ ' + text.replace(/\n/g, ' | '), 'mod');
}
function addNotification(text) {
  notifications.unshift({ id: 'notif_' + Date.now(), text, timestamp: new Date().toISOString(), read: false });
  notificationCount = notifications.filter(n => !n.read).length;
  updateNotificationBadge();
  showToast('🔔 ' + text, 'info');
}
function updateNotificationBadge() {
  const badge = $('notification-badge'), badgeMob = $('notification-badge-mob');
  const cnt = notificationCount > 99 ? '99+' : notificationCount;
  [badge, badgeMob].forEach(b => {
    if (!b) return;
    if (notificationCount > 0) { b.innerText = cnt; b.classList.remove('hidden'); b.style.display = 'flex'; }
    else { b.classList.add('hidden'); b.style.display = 'none'; }
  });
}
function openNotificationModal() {
  const modal = $('notification-modal'), list = $('notification-list');
  if (modal) { modal.classList.remove('hidden'); modal.style.display = 'flex'; }
  notifications.forEach(n => n.read = true);
  notificationCount = 0;
  updateNotificationBadge();
  if (!list) return;
  if (notifications.length === 0) list.innerHTML = `<div class="text-center text-slate-400 text-sm py-8">Henüz bildirim yok.</div>`;
  else list.innerHTML = notifications.map(n => {
    if (n.isMod) return `<div class="notif-mod rounded-xl p-3 space-y-1"><div class="flex items-center gap-2 mb-1"><span class="w-6 h-6 rounded-full notif-icon flex items-center justify-center text-xs"><i class="fa-solid fa-shield-halved"></i></span><span class="text-[10px] font-bold text-amber-400 uppercase tracking-wider">MOD</span></div><p class="text-xs text-amber-100 font-medium whitespace-pre-line">${escapeHtml(n.text)}</p><span class="text-[9px] text-amber-500/60 font-mono block">${formatTimeAgo(n.timestamp)}</span></div>`;
    return `<div class="bg-slate-950 rounded-xl p-3 border border-slate-800"><p class="text-xs text-slate-200">${escapeHtml(n.text)}</p><span class="text-[9px] text-slate-500 font-mono">${formatTimeAgo(n.timestamp)}</span></div>`;
  }).join('');
}
function closeNotificationModal() { const m = $('notification-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
function clearAllNotifications() { notifications = []; notificationCount = 0; updateNotificationBadge(); closeNotificationModal(); }

// ============================================================
// TAB
// ============================================================
function switchTab(tab) {
  if (tab === 'mod' && !hasModPermission()) { showToast('Bu bölüme erişemezsin.', 'error'); return; }
  activeTab = tab;

  // Desktop
  ['feed','messages','groups','users','games','canvas','library','profile','mod'].forEach(t => {
    const el = $(`nav-${t}-desk`);
    if (!el) return;
    el.className = 'px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 transition flex items-center gap-2';
    if (t === 'mod') el.className += ' border border-red-500/30';
  });
  const activeDesk = $(`nav-${tab}-desk`);
  if (activeDesk) {
    activeDesk.className = 'px-4 py-2 rounded-lg text-sm font-medium bg-blue-500/10 text-blue-400 transition flex items-center gap-2';
    if (tab === 'mod') activeDesk.className += ' border border-red-500/30';
  }

  // Mobile
  ['feed','messages','groups','users','games','canvas','library','mod','profile'].forEach(t => {
    const el = $(`nav-${t}`);
    if (!el) return;
    el.className = 'nav-btn w-full px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-3 text-slate-400 hover:bg-slate-800 transition relative';
  });
  const activeMob = $(`nav-${tab}`);
  if (activeMob) activeMob.className = 'nav-btn w-full px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-3 bg-blue-500/10 text-blue-400 transition relative';

  // Content
  const contentIds = ['tab-content-feed','tab-content-messages','tab-content-groups','tab-content-users','tab-content-games','tab-content-canvas','tab-content-library','tab-content-mod','tab-content-profile'];
  contentIds.forEach(id => { const el = $(id); if (el) el.classList.add('hidden'); });
  const activeContent = $(`tab-content-${tab}`);
  if (activeContent) activeContent.classList.remove('hidden');

  updateModUI();
  if (tab === 'feed') renderFeed();
  else if (tab === 'messages') {
    const b = $('unread-dm-badge'), bd = $('unread-dm-badge-desk');
    if (b) b.classList.add('hidden'); if (bd) bd.classList.add('hidden');
    renderDmUserList(); renderDmRequestsInbox();
    if (selectedDmUser) renderChatMessages();
  }
  else if (tab === 'groups') renderGroups();
  else if (tab === 'users') renderUsersLeaderboard();
  else if (tab === 'games') renderGames();
  else if (tab === 'canvas') { renderCanvasUI(); }
  else if (tab === 'library') renderLibrary();
  else if (tab === 'mod') renderModPanel();
  else if (tab === 'profile') renderProfileTab();
}
function updateModUI() {
  const modBtn = $('nav-mod'), modBtnDesk = $('nav-mod-desk');
  if (hasModPermission()) {
    if (modBtn) modBtn.classList.remove('hidden');
    if (modBtnDesk) modBtnDesk.classList.remove('hidden');
  } else {
    if (modBtn) modBtn.classList.add('hidden');
    if (modBtnDesk) modBtnDesk.classList.add('hidden');
  }
}

// ============================================================
// USER UI
// ============================================================
function updateUserUI() {
  if (!currentUser) return;
  const hAvatar = $('header-avatar');
  if (hAvatar) hAvatar.innerHTML = renderAvatar(currentUser, "w-full h-full text-sm");
  const hUser = $('header-username-display');
  if (hUser) hUser.innerHTML = '@' + currentUser.username + showTikBadge(currentUser);
  const hAvatarMob = $('header-avatar-mob');
  if (hAvatarMob) hAvatarMob.innerHTML = renderAvatar(currentUser, "w-full h-full text-xs");
  const sa = $('sidebar-avatar'); if (sa) sa.innerHTML = renderAvatar(currentUser, "w-full h-full text-lg");
  const su = $('sidebar-username-display'); if (su) su.innerHTML = getUserDisplayName(currentUser);
  const sb = $('sidebar-bio'); if (sb) sb.innerText = currentUser.bio;
  const ca = $('composer-avatar'); if (ca) ca.innerHTML = renderAvatar(currentUser, "w-full h-full text-sm");
  const spc = $('sidebar-post-count'); if (spc) spc.innerText = getTotalPostCount(currentUser.username);
  const sfc = $('sidebar-followers-count'); if (sfc) sfc.innerText = (currentUser.followers || []).length;
  const suc = $('sidebar-user-count'); if (suc) suc.innerText = (currentUser.following || []).length;
  updateGroupCreateButton();
  updateBanRestrictions();
}

// ============================================================
// POSTS
// ============================================================
// ============================================================
// GÖNDERİ (anlık + planlı)
// ============================================================
const saveScheduledToDB = () => { try { return saveToDBAll('scheduled', scheduledDb); } catch (e) { return Promise.resolve(); } };
function pad2(n) { return String(n).padStart(2, '0'); }
function toLocalInputValue(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function formatScheduleLabel(ms) {
  return new Date(ms).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}
function makeAuthorObj() {
  return {
    username: currentUser.username, fullname: currentUser.fullname,
    color: currentUser.color || 'bg-blue-600', avatarUrl: currentUser.avatarUrl || null,
    hasTik: currentUser.hasTik || false, tikRengi: currentUser.tikRengi || null
  };
}
function makePostObject(text, media, codeFiles) {
  return {
    id: 'post_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    text, imageUrl: '',
    media: media ? { type: media.type, data: media.data, name: media.name } : null,
    codeFiles: codeFiles && codeFiles.length ? codeFiles.map(f => ({ name: f.name, content: f.content })) : null,
    createdAt: new Date().toISOString(),
    likes: [], comments: [],
    author: makeAuthorObj()
  };
}
function clearComposer() {
  const input = $('post-input');
  if (input) { input.value = ''; input.style.height = 'auto'; }
  pendingPostMedia = null; renderPostMediaPreview();
  pendingCodeFiles = []; renderPostCodePreview();
  const cc = $('char-counter'); if (cc) cc.innerText = '0 / 280';
}
async function publishPostObject(newPost) {
  postsDb.unshift(newPost);
  if (postsDb.length > MAX_POSTS) postsDb = postsDb.slice(0, MAX_POSTS);
  renderFeed();
  await savePostsToDB();
  await savePostToFirebase(newPost);
  await incrementPostCount(currentUser.username, 1);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.POSTS, JSON.stringify({ type: 'NEW_POST', post: newPost }));
  updateUserUI();
  publishPresence();
}

async function submitPost() {
  if (isBanned()) { showToast('🚫 Banlıyken gönderi paylaşamazsın!', 'error'); return; }
  const input = $('post-input');
  if (!input) return;
  let text = input.value.trim();
  if (!text && !pendingPostMedia && pendingCodeFiles.length === 0) { showToast('Bir şeyler yaz, medya veya kod ekle.', 'warning'); return; }
  if (text && containsForbidden(text)) { showToast('Yasaklı içerik!', 'error'); return; }
  text = text ? censorText(text) : '';

  // ---- PLANLI ----
  if (pendingScheduleAt) {
    const when = pendingScheduleAt;
    if (when < Date.now() + 30000) { showToast('Planlanan saat geçmiş. Saati yeniden seç veya sıfırla.', 'warning'); setSchedule(null); return; }
    const post = makePostObject(text, pendingPostMedia, pendingCodeFiles);
    scheduledDb.push({ id: post.id, owner: currentUser.username, publishAt: when, post });
    try { await saveScheduledToDB(); } catch (e) { console.error('scheduled save', e); }
    clearComposer();
    setSchedule(null);
    renderScheduledList();
    showToast(`⏰ Gönderi ${formatScheduleLabel(when)} için planlandı.`, 'success');
    return;
  }

  // ---- ANLIK ----
  const now = Date.now();
  if (now - lastPostTime < POST_COOLDOWN_MS) { showToast(`Lütfen ${Math.ceil((POST_COOLDOWN_MS - (now - lastPostTime)) / 1000)} sn bekleyin.`, 'warning'); return; }
  lastPostTime = now;

  const newPost = makePostObject(text, pendingPostMedia, pendingCodeFiles);
  try {
    clearComposer();
    showToast('✅ Gönderi yayınlandı!', 'success');
    await publishPostObject(newPost);
  } catch (e) {
    console.error('submitPost hata:', e);
    showToast('Kaydedilirken hata oluştu ama ekranda görünüyor.', 'warning');
    renderFeed();
  }
}

// ---- Planlama arayüzü ----
function openScheduleModal() {
  if (isBanned()) { showToast('🚫 Banlıyken gönderi planlayamazsın!', 'warning'); return; }
  const inp = $('schedule-datetime');
  if (inp) {
    inp.min = toLocalInputValue(Date.now() + 60000);
    inp.max = toLocalInputValue(Date.now() + 30 * 86400000);
    inp.value = toLocalInputValue(pendingScheduleAt || (Date.now() + 3600000));
  }
  const m = $('schedule-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeScheduleModal() {
  const m = $('schedule-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
}
function setSchedule(ms) {
  pendingScheduleAt = ms || null;
  const chip = $('schedule-chip'), btn = $('schedule-btn'), sub = $('submit-post-btn');
  if (chip) {
    if (pendingScheduleAt) { chip.innerText = formatScheduleLabel(pendingScheduleAt); chip.classList.remove('hidden'); }
    else { chip.innerText = ''; chip.classList.add('hidden'); }
  }
  if (btn) {
    btn.classList.toggle('bg-amber-500/20', !!pendingScheduleAt);
    btn.classList.toggle('text-amber-400', !!pendingScheduleAt);
    btn.classList.toggle('bg-slate-800', !pendingScheduleAt);
    btn.classList.toggle('text-slate-400', !pendingScheduleAt);
  }
  if (sub) sub.innerText = pendingScheduleAt ? 'Planla' : 'Paylaş';
}
function applySchedule() {
  const val = $('schedule-datetime')?.value;
  const ms = val ? new Date(val).getTime() : NaN;
  if (!val || isNaN(ms)) { showToast('Geçerli bir tarih/saat seç.', 'error'); return; }
  if (ms < Date.now() + 60000) { showToast('Saat en az 1 dakika sonrası olmalı.', 'warning'); return; }
  if (ms > Date.now() + 30 * 86400000 + 60000) { showToast('En fazla 30 gün sonrasına planlanabilir.', 'warning'); return; }
  setSchedule(ms);
  closeScheduleModal();
  showToast(`⏰ Paylaş'a basınca ${formatScheduleLabel(ms)} tarihinde yayınlanacak.`, 'info');
}
function resetSchedule() {
  setSchedule(null);
  closeScheduleModal();
  showToast('Plan sıfırlandı — gönderi anında paylaşılacak.', 'info');
}
function renderScheduledList() {
  const box = $('scheduled-posts-list');
  if (!box || !currentUser) return;
  const mine = scheduledDb.filter(x => x.owner === currentUser.username).sort((a, b) => a.publishAt - b.publishAt);
  if (!mine.length) { box.classList.add('hidden'); box.style.display = 'none'; box.innerHTML = ''; return; }
  box.classList.remove('hidden'); box.style.display = 'block';
  box.innerHTML = `<div class="text-[10px] font-bold text-amber-400 mb-1"><i class="fa-regular fa-clock mr-1"></i>Planlanan gönderiler (${mine.length})</div>` + mine.map(x => {
    const preview = escapeHtml((x.post.text || (x.post.media ? '📎 Medya' : x.post.codeFiles ? '💻 Kod paketi' : '')).substring(0, 40));
    return `<div class="flex items-center gap-2 p-1.5 rounded-lg bg-amber-500/5 border border-amber-500/20 mb-1"><div class="min-w-0 flex-1"><div class="text-[11px] text-slate-200 truncate">${preview}</div><div class="text-[9px] text-amber-400/80 font-mono">${formatScheduleLabel(x.publishAt)}</div></div><button type="button" onclick="publishScheduledNow('${x.id}')" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold rounded-lg">Şimdi</button><button type="button" onclick="cancelScheduledPost('${x.id}')" class="px-2 py-1 bg-red-600/80 hover:bg-red-500 text-white text-[10px] font-semibold rounded-lg">İptal</button></div>`;
  }).join('');
}
async function cancelScheduledPost(id) {
  scheduledDb = scheduledDb.filter(x => x.id !== id);
  await saveScheduledToDB();
  renderScheduledList();
  showToast('Planlı gönderi iptal edildi.', 'info');
}
async function publishScheduledItem(item) {
  scheduledDb = scheduledDb.filter(x => x.id !== item.id);
  await saveScheduledToDB();
  const post = item.post;
  post.createdAt = new Date().toISOString();
  post.author = makeAuthorObj();
  await publishPostObject(post);
  renderScheduledList();
  showToast('⏰ Planlı gönderin yayınlandı!', 'success');
}
async function publishScheduledNow(id) {
  if (isBanned()) { showToast('🚫 Banlıyken gönderi paylaşamazsın!', 'error'); return; }
  const item = scheduledDb.find(x => x.id === id);
  if (item) await publishScheduledItem(item);
}
async function checkScheduledPosts() {
  if (schedulerBusy || !currentUser) return;
  schedulerBusy = true;
  try {
    if (isBanned()) return;
    const due = scheduledDb.filter(x => x.owner === currentUser.username && x.publishAt <= Date.now());
    for (const item of due) {
      try { await publishScheduledItem(item); } catch (e) { console.error('scheduled publish', e); }
    }
  } finally { schedulerBusy = false; }
}
function startScheduledChecker() {
  if (scheduleTimer) clearInterval(scheduleTimer);
  checkScheduledPosts();
  scheduleTimer = setInterval(checkScheduledPosts, 15000);
}

function toggleComments(postId) {
  const container = $('comments-container-' + postId);
  if (container) {
    container.classList.toggle('hidden');
    if (container.classList.contains('hidden')) container.style.display = 'none';
    else { container.style.display = 'block'; renderComments(postId); }
  }
}
async function submitComment(postId) {
  if (isBanned()) { showToast('🚫 Banlıyken yorum yapamazsın!', 'error'); return; }
  const input = $('comment-input-' + postId);
  if (!input) return;
  let text = input.value.trim();
  if (!text) return;
  if (containsForbidden(text)) { showToast('Yasaklı içerik!', 'error'); return; }
  text = censorText(text);
  const comment = {
    id: 'cmt_' + Date.now() + '_' + Math.random().toString(36).substring(2,7), postId, text,
    author: { username: currentUser.username, fullname: currentUser.fullname, color: currentUser.color || 'bg-blue-600', avatarUrl: currentUser.avatarUrl || null, hasTik: currentUser.hasTik || false, tikRengi: currentUser.tikRengi || null },
    createdAt: new Date().toISOString()
  };
  commentsDb.push(comment);
  await saveCommentsToDB();
  const post = postsDb.find(p => p.id === postId);
  if (post) { if (!post.comments) post.comments = []; post.comments.push(comment.id); await savePostsToDB(); await savePostToFirebase(post); }
  await saveCommentToFirebase(comment);
  input.value = '';
  renderComments(postId); renderFeed();
  if (mqttClient?.connected) mqttClient.publish(TOPICS.COMMENTS, JSON.stringify({ type: 'NEW_COMMENT', comment }));
}
function renderComments(postId) {
  const container = $('comments-list-' + postId);
  if (!container) return;
  const postComments = commentsDb.filter(c => c.postId === postId);
  if (postComments.length === 0) { container.innerHTML = `<div class="text-xs text-slate-500 text-center py-2">Henüz yorum yok.</div>`; return; }
  container.innerHTML = postComments.map(c => `<div class="flex items-start gap-2 p-2 bg-slate-950 rounded-xl"><div class="w-6 h-6 shrink-0">${renderAvatar(c.author, "w-6 h-6 text-[10px]")}</div><div class="flex-1 min-w-0"><div class="flex items-center gap-1.5 flex-wrap"><span class="font-bold text-[10px] text-white">${escapeHtml(c.author.fullname)}${showTikBadge(c.author)}</span><span class="text-[9px] text-slate-500">@${escapeHtml(c.author.username)}</span><span class="text-[9px] text-slate-600">${formatTimeAgo(c.createdAt)}</span></div><p class="text-xs text-slate-300 break-words">${renderText(c.text)}</p></div>${(c.author.username === currentUser.username || hasModPermission()) ? `<button onclick="deleteComment('${c.id}','${postId}')" class="text-slate-600 hover:text-red-400 text-xs p-1 shrink-0"><i class="fa-solid fa-times"></i></button>` : ''}</div>`).join('');
}
async function deleteComment(commentId, postId) {
  commentsDb = commentsDb.filter(c => c.id !== commentId);
  await saveCommentsToDB();
  const post = postsDb.find(p => p.id === postId);
  if (post?.comments) { post.comments = post.comments.filter(id => id !== commentId); await savePostsToDB(); }
  try { await remove(ref(rtdb, `comments/${postId}/${commentId}`)); } catch(e) {}
  renderComments(postId); renderFeed();
}
async function toggleLike(postId) {
  if (isBanned()) { showToast('🚫 Banlıyken beğenemezsin!', 'warning'); return; }
  const post = postsDb.find(p => p.id === postId);
  if (!post) return;
  if (!Array.isArray(post.likes)) post.likes = [];
  const idx = post.likes.indexOf(currentUser.username);
  if (idx === -1) post.likes.push(currentUser.username);
  else post.likes.splice(idx, 1);
  await savePostsToDB();
  await savePostToFirebase(post);
  renderFeed();
  if (activeTab === 'profile') renderProfileTab();
  if (mqttClient?.connected) mqttClient.publish(TOPICS.LIKES, JSON.stringify({ type: 'TOGGLE_LIKE', postId, likes: post.likes }));
}
async function deletePost(postId) {
  const post = postsDb.find(p => p.id === postId);
  if (!post) return;
  const isOwner = post.author?.username === currentUser.username;
  const isModAction = hasModPermission() && !isOwner;
  if (isModAction) { openModDeletePostModal(postId); return; }
  if (!isOwner) { showToast('Bu gönderiyi silemezsin.', 'error'); return; }
  await deletePostData(postId, currentUser.username);
  renderFeed(); renderProfileTab(); updateUserUI(); publishPresence();
  showToast('Gönderi silindi.', 'info');
  if (mqttClient?.connected) mqttClient.publish(TOPICS.POSTS, JSON.stringify({ type: 'DELETE_POST', postId }));
}
function renderPostMedia(post) {
  if (post.media && post.media.data) {
    const m = post.media;
    if (m.type === 'image') return `<div class="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center max-h-96"><img src="${m.data}" class="max-w-full max-h-96 object-contain cursor-zoom-in" loading="lazy" onclick="openMediaLightbox('${m.data}', 'image')"></div>`;
    if (m.type === 'video') return `<div class="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-h-96"><video src="${m.data}" controls class="w-full max-h-96 object-contain"></video></div>`;
    if (m.type === 'audio') return `<div class="rounded-xl border border-slate-800 bg-slate-950 p-3"><div class="flex items-center gap-2 mb-2"><i class="fa-solid fa-music text-blue-400"></i><span class="text-xs text-slate-300">${escapeHtml(m.name || 'Ses')}</span></div><audio src="${m.data}" controls class="w-full"></audio></div>`;
  }
  if (post.imageUrl) return `<div class="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center max-h-96"><img src="${escapeHtml(post.imageUrl)}" class="max-w-full max-h-96 object-contain cursor-zoom-in" onclick="openMediaLightbox(this.src, 'image')"></div>`;
  return '';
}
function createPostCard(post) {
  if (!post || !post.author) return '';
  if (!Array.isArray(post.likes)) post.likes = post.likes ? Object.values(post.likes) : [];
  if (!Array.isArray(post.comments)) post.comments = post.comments ? Object.values(post.comments) : [];
  const isLiked = post.likes.includes(currentUser.username);
  const isOwner = post.author.username === currentUser.username;
  const author = ensureUserExists(post.author.username, post.author);
  if (!author) return '';
  const commentCount = commentsDb.filter(c => c.postId === post.id).length;
  const groupEmoji = getGroupEmojiForUser(author.username);
  const authorDisplay = getUserDisplayName(author);
  const canDelete = isOwner || hasModPermission();
  const modDelete = hasModPermission() && !isOwner;
  return `<div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-sm space-y-3 post-card">
    <div class="flex items-start justify-between gap-2">
      <div class="flex items-center gap-2 sm:gap-3 cursor-pointer min-w-0 flex-1" onclick="openPublicProfileModal('${escapeHtml(author.username)}')">
        <div class="w-9 h-9 sm:w-10 sm:h-10 shrink-0">${renderAvatar(author, "w-9 h-9 sm:w-10 sm:h-10 text-sm")}</div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 flex-wrap"><span class="font-bold text-xs sm:text-sm text-white truncate">${groupEmoji}${authorDisplay}</span><span class="text-[10px] text-slate-500 truncate">@${escapeHtml(author.username)}</span></div>
          <span class="text-[9px] sm:text-[10px] text-slate-500 font-mono">${formatTimeAgo(post.createdAt)}</span>
        </div>
      </div>
      ${canDelete ? `<button onclick="${modDelete ? `openModDeletePostModal('${post.id}')` : `deletePost('${post.id}')`}" class="p-1.5 ${modDelete ? 'hover:bg-amber-500/10 text-amber-500' : 'hover:bg-red-500/10 text-slate-500 hover:text-red-400'} rounded-lg text-xs transition shrink-0"><i class="fa-solid fa-trash-can"></i></button>` : ''}
    </div>
    ${post.text ? `<p class="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line break-words">${renderText(post.text)}</p>` : ''}
    ${renderPostMedia(post)}
     ${renderCodePostBlock(post)}
    <div class="flex items-center gap-4 sm:gap-6 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex-wrap">
      <button onclick="toggleLike('${post.id}')" class="flex items-center gap-1.5 hover:text-red-400 transition ${isLiked ? 'text-red-500 font-bold' : ''}"><i class="${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> <span>${post.likes.length}</span></button>
      <button onclick="toggleComments('${post.id}')" class="flex items-center gap-1.5 hover:text-blue-400 transition"><i class="fa-regular fa-comment"></i> <span>${commentCount}</span></button>
    </div>
    <div id="comments-container-${post.id}" class="hidden space-y-2 pt-2 border-t border-slate-800" style="display:none;">
      <div id="comments-list-${post.id}" class="space-y-2 max-h-48 overflow-y-auto custom-scrollbar"></div>
      <div class="flex gap-2">
        <input id="comment-input-${post.id}" type="text" placeholder="${isBanned() ? '🚫 Banlıyken yorum yapamazsın' : 'Yorum yaz...'}" ${isBanned() ? 'disabled' : ''} class="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500">
        <button onclick="submitComment('${post.id}')" ${isBanned() ? 'disabled' : ''} class="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold disabled:opacity-50 transition shrink-0"><i class="fa-solid fa-paper-plane"></i></button>
      </div>
    </div>
  </div>`;
}
function renderFeed() {
  const container = $('posts-container');
  if (!container) return;
  try {
    postsDb = postsDb.map(normalizePost).filter(Boolean);
    const sorted = [...postsDb].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    const feedCount = $('post-feed-count');
    if (feedCount) feedCount.innerText = `${sorted.length} Gönderi`;
    if (sorted.length === 0) {
      container.innerHTML = `<div class="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500"><i class="fa-solid fa-comments text-3xl text-slate-700 mb-2"></i><p class="text-sm">Henüz gönderi yok. İlk gönderiyi sen paylaş!</p></div>`;
      return;
    }
    const html = sorted.map(p => { try { return createPostCard(p); } catch (e) { console.error('Post render:', p?.id, e); return ''; } }).join('');
    container.innerHTML = html;
    if (animationsEnabled) {
      container.querySelectorAll('.post-card').forEach((el, i) => { el.classList.add('anim-fade-up'); el.style.animationDelay = `${i * 0.05}s`; });
    }
  } catch (fatal) {
    console.error('renderFeed fatal:', fatal);
    container.innerHTML = `<div class="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center text-red-400 text-xs">Gönderiler yüklenirken hata oluştu.</div>`;
  }
}

// ============================================================
// GAMES
// ============================================================
function gameScore(g) {
  const likes = Array.isArray(g.likes) ? g.likes.length : 0;
  const dislikes = Array.isArray(g.dislikes) ? g.dislikes.length : 0;
  const hearts = Array.isArray(g.hearts) ? g.hearts.length : 0;
  return hearts * 5 + likes * 1 + dislikes * (-1);
}

const TRUSTED_SCRIPT_HOSTS = [
  'cdnjs.cloudflare.com','cdn.jsdelivr.net','unpkg.com','ajax.googleapis.com','code.jquery.com',
  'threejs.org','cdn.skypack.dev','esm.sh','esm.run','cdn.babylonjs.com','pixijs.download',
  'cdn.jsdelivr.net','d3js.org','cdn.plot.ly','cdn.tailwindcss.com','fonts.googleapis.com',
  'fonts.gstatic.com','burak-code.github.io',
  'cdn.skypack.dev','ga.jspm.io','jspm.dev','cdn.phaserjs.com','phaser.io','cdn.jsdelivr.net','p5js.org','code.createjs.com',
  'cdn.babylonjs.com','playcanvas.com','code.playcanvas.com','cdn.rawgit.com','rawcdn.githack.com','raw.githack.com',
  'stackpath.bootstrapcdn.com','maxcdn.bootstrapcdn.com','cdn.statically.io','www.gstatic.com','kaboomjs.com','cdn.kaboomjs.com'
];
function isTrustedScriptHost(url) {
  try {
    const u = new URL(url.startsWith('//') ? 'https:' + url : url);
    const h = u.hostname.toLowerCase();
    return TRUSTED_SCRIPT_HOSTS.some(d => h === d || h.endsWith('.' + d));
  } catch (e) { return false; }
}
function findUntrustedExternalUrls(rawText) {
  const bad = new Set();
  const patterns = [
    /<script[^>]+src\s*=\s*['"]((?:https?:)?\/\/[^'"]+)['"]/gi,      // <script src="...">
    /(?:from|import\s*\(|import)\s*['"](https?:\/\/[^'"]+)['"]/gi,   // ES import
    /<script[^>]+type\s*=\s*['"]importmap['"][^>]*>([\s\S]*?)<\/script>/gi, // importmap (special)
    /fetch\s*\(\s*['"](https?:\/\/[^'"]+)['"]/gi                    // fetch
  ];
  patterns.forEach((re, i) => {
    let m;
    while ((m = re.exec(rawText)) !== null) {
      if (i === 2) {
        (m[1].match(/https?:\/\/[^"'\s,}]+/g) || []).forEach(u => { if (!isTrustedScriptHost(u)) bad.add(u); });
      } else if (!isTrustedScriptHost(m[1])) bad.add(m[1]);
    }
  });
  return [...bad];
}

function scanGameFiles(files) {
  const rawJoined = files.map(f => f.content || '').join('\n');
  const joined = rawJoined.toLowerCase();
  const block = [], warn = [];
  // Kesin red: çerez hırsızlığı / üst pencereyi yönlendirme
  const hard = [
    { re: /document\.cookie/, msg: 'cookie erişimi' },
    { re: /(?:window\.)?(?:top|parent)\.location\s*(?:=|\.href\s*=)/, msg: 'üst pencereyi yönlendirme' }
  ];
  // Uyarı: Three.js vb. kütüphaneler bunları meşru olarak kullanabilir
  const soft = [
    { re: /\beval\s*\(/, msg: 'eval kullanımı' },
    { re: /new\s+function\s*\(/, msg: 'dinamik function' },
    { re: /xmlhttprequest/, msg: 'XHR isteği' },
    { re: /document\.write\s*\(/, msg: 'document.write' },
    { re: /window\.location\s*=[^=]/, msg: 'yönlendirme' },
    { re: /localstorage\.(clear|removeitem)/, msg: 'storage silme' }
  ];
  hard.forEach(r => { if (r.re.test(joined)) block.push(r.msg); });
  soft.forEach(r => { if (r.re.test(joined)) warn.push(r.msg); });
  findUntrustedExternalUrls(rawJoined).forEach(u => warn.push('bilinmeyen dış kaynak: ' + u.slice(0, 70)));
  return { block, warn };
}

function buildGameSrcdoc(game) {
  if (game.srcdoc) return game.srcdoc;
  const files = game.files || [];
  if (files.length === 1 && /\.html?$/i.test(files[0].name)) return files[0].content;
  let html = '', css = '', js = '';
  files.forEach(f => {
    const n = (f.name || '').toLowerCase();
    if (n.endsWith('.html') || n.endsWith('.htm')) html += f.content + '\n';
    else if (n.endsWith('.css')) css += f.content + '\n';
    else if (n.endsWith('.js')) js += f.content + '\n';
  });
  if (!html.trim()) html = '<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body></body></html>';
  let out = html;
  if (css.trim()) {
    if (out.includes('</head>')) out = out.replace('</head>', '<style>' + css + '</style></head>');
    else out = '<style>' + css + '</style>' + out;
  }
  if (js.trim()) {
    if (out.includes('</body>')) out = out.replace('</body>', '<script>' + js + '<\/script></body>');
    else out = out + '<script>' + js + '<\/script>';
  }
  return out;
}

function getDisplayGames() {
  let list = (gamesDb || []).filter(g => g.status === 'approved');
  // Official seed games (read-only, always shown)
  const official = (typeof OYUNLAR !== 'undefined' ? OYUNLAR : []).map(o => ({
    id: 'official_' + o.id,
    name: o.name,
    desc: o.desc,
    emoji: o.emoji,
    category: o.category,
    url: o.url,
    official: true,
    author: 'msz',
    likes: o.likes || [],
    dislikes: o.dislikes || [],
    hearts: o.hearts || [],
    status: 'approved',
    logo: null
  }));
  // merge: user games + official (official only if not duplicated)
  const ids = new Set(list.map(g => g.id));
  official.forEach(o => { if (!ids.has(o.id)) list.push(o); });
  if (gamesViewMode === 'mine' && currentUser) {
    list = list.filter(g => g.author === currentUser.username);
  }
  list.sort((a, b) => gameScore(b) - gameScore(a));
  return list;
}

function renderGames() {
  const container = document.getElementById('games-container');
  if (!container) return;
  const countEl = document.getElementById('games-count');
  const list = getDisplayGames();
  if (countEl) countEl.innerText = list.length + ' Oyun';
  const filterBar = document.getElementById('games-filter-bar');
  if (filterBar) {
    if (gamesViewMode === 'mine') { filterBar.classList.remove('hidden'); }
    else filterBar.classList.add('hidden');
  }
  if (list.length === 0) {
    container.innerHTML = `<div class="col-span-full p-8 text-center text-slate-500 text-xs bg-slate-900 border border-slate-800 rounded-xl">
      ${gamesViewMode === 'mine' ? 'Henüz oyun eklemedin. <button onclick="openAddGameModal()" class="text-emerald-400 hover:underline">Oyun Ekle</button>' : 'Henüz oyun yok. İlk oyunu sen ekle!'}
    </div>`;
    return;
  }
  container.innerHTML = list.map(g => createGameCard(g)).join('');
}

function createGameCard(g) {
  const score = gameScore(g);
  const likes = Array.isArray(g.likes) ? g.likes : [];
  const dislikes = Array.isArray(g.dislikes) ? g.dislikes : [];
  const hearts = Array.isArray(g.hearts) ? g.hearts : [];
  const me = currentUser?.username;
  const liked = me && likes.includes(me);
  const disliked = me && dislikes.includes(me);
  const hearted = me && hearts.includes(me);
  const canHeart = currentUser && currentUser.hasTik;
  const isOwner = me && g.author === me;
  const logoHtml = g.logo
    ? `<img src="${g.logo}" class="w-full h-full object-cover" alt="">`
    : `<span class="game-thumbnail-emoji">${g.emoji || '🎮'}</span>`;
  const authorLabel = g.official ? 'MSZ Resmi' : ('@' + escapeHtml(g.author || '?'));
  return `<div class="game-card-v4" data-gid="${escapeHtml(g.id)}">
    <div class="game-thumb-v4">${logoHtml}</div>
    <div class="game-body-v4">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1">
          <h4 class="font-bold text-xs text-white truncate">${escapeHtml(g.name)}</h4>
          <p class="text-[10px] text-slate-500 truncate">${authorLabel}${g.desc ? ' · ' + escapeHtml(g.desc) : ''}</p>
        </div>
        <div class="text-[10px] font-mono text-amber-400 shrink-0" title="Puan">${score}p</div>
      </div>
      <div class="flex items-center justify-between gap-2 mt-2">
        <div class="flex items-center gap-1">
          <button onclick="event.stopPropagation();voteGame('${escapeHtml(g.id)}','like')" class="vote-btn vote-like ${liked ? 'active' : ''}" title="Beğen (+1)"><i class="fa-solid fa-thumbs-up"></i> <span>${likes.length}</span></button>
          <button onclick="event.stopPropagation();voteGame('${escapeHtml(g.id)}','dislike')" class="vote-btn vote-dislike ${disliked ? 'active' : ''}" title="Beğenme (-1)"><i class="fa-solid fa-thumbs-down"></i> <span>${dislikes.length}</span></button>
          <button onclick="event.stopPropagation();voteGame('${escapeHtml(g.id)}','heart')" class="vote-btn vote-heart ${hearted ? 'active' : ''}" title="Kalp (+5) — sadece Tik${canHeart ? '' : ' (Tik gerekli)'}" ${canHeart || hearted ? '' : 'disabled'}><i class="fa-solid fa-heart"></i> <span>${hearts.length}</span></button>
        </div>
        <div class="flex items-center gap-1">
          ${isOwner && !g.official ? `<button onclick="event.stopPropagation();deleteUserGame('${escapeHtml(g.id)}')" class="px-2 py-1 text-[10px] text-red-400 hover:bg-red-500/10 rounded-lg" title="Sil"><i class="fa-solid fa-trash"></i></button>` : ''}
          <button onclick="event.stopPropagation();playUserGame('${escapeHtml(g.id)}')" class="game-play-btn-v4"><i class="fa-solid fa-play text-[9px]"></i> Oyna</button>
        </div>
      </div>
    </div>
  </div>`;
}

function openMyGamesView() {
  gamesViewMode = 'mine';
  renderGames();
}
function showAllGames() {
  gamesViewMode = 'all';
  renderGames();
}

function openAddGameModal() {
  if (!currentUser) return;
  if (isBanned()) { showToast('Banlıyken oyun ekleyemezsin.', 'error'); return; }
  const m = $('add-game-modal');
  if (!m) return;
  $('ugame-name').value = '';
  const desc = $('ugame-desc'); if (desc) desc.value = '';
  const logo = $('ugame-logo'); if (logo) logo.value = '';
  const files = $('ugame-files'); if (files) files.value = '';
  const lp = $('ugame-logo-preview'); if (lp) { lp.classList.add('hidden'); lp.innerHTML = ''; }
  const fl = $('ugame-files-list'); if (fl) fl.innerHTML = '';
  window._ugameLogo = null;
  window._ugameFiles = [];
  m.classList.remove('hidden'); m.style.display = 'flex';
  // bind file list once
  if (files && !files._bound) {
    files._bound = true;
    files.addEventListener('change', async (e) => {
      const arr = Array.from(e.target.files || []);
      window._ugameFiles = [];
      for (const f of arr) {
        const content = await new Promise(res => {
          const r = new FileReader();
          r.onload = () => res(String(r.result || ''));
          r.onerror = () => res('');
          r.readAsText(f);
        });
        window._ugameFiles.push({ name: f.name, content });
      }
      const listEl = $('ugame-files-list');
      if (listEl) listEl.innerHTML = window._ugameFiles.map(f => `<div class="text-emerald-400/80">📄 ${escapeHtml(f.name)} (${Math.round((f.content||'').length/1024)}KB)</div>`).join('');
    });
  }
  if (logo && !logo._bound) {
    logo._bound = true;
    logo.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > 200 * 1024) { showToast('Logo max 200KB', 'warning'); e.target.value = ''; return; }
      const r = new FileReader();
      r.onload = () => {
        window._ugameLogo = r.result;
        const prev = $('ugame-logo-preview');
        if (prev) { prev.classList.remove('hidden'); prev.innerHTML = `<img src="${r.result}" class="h-16 rounded-lg object-cover">`; }
      };
      r.readAsDataURL(f);
    });
  }
}
function closeAddGameModal() {
  const m = $('add-game-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
}

async function submitUserGame(e) {
  e.preventDefault();
  if (!currentUser) return;
  const name = ($('ugame-name')?.value || '').trim();
  const desc = ($('ugame-desc')?.value || '').trim();
  const files = window._ugameFiles || [];
  if (!name) { showToast('Oyun adı gerekli', 'error'); return; }
  if (!files.length) { showToast('En az bir dosya yükle (HTML)', 'error'); return; }
  const hasHtml = files.some(f => /\.html?$/i.test(f.name));
  if (!hasHtml) { showToast('En az bir .html dosyası gerekli', 'error'); return; }
  // size limit total ~1.5MB text
  const totalSize = files.reduce((s, f) => s + (f.content?.length || 0), 0);
  if (totalSize > 1.5 * 1024 * 1024) { showToast('Dosyalar çok büyük (max ~1.5MB)', 'error'); return; }

  const scan = scanGameFiles(files);
  if (scan.block.length) {
    showToast('Oyun reddedildi: ' + scan.block.join(', '), 'error');
    return;
  }
  if (scan.warn.length) {
    const ok = confirm('Oyunda şu noktalar bulundu:\n\n• ' + scan.warn.join('\n• ') + '\n\nOyun korumalı (sandbox) bir çerçevede çalışır. Yine de yayınlansın mı?');
    if (!ok) return;
  }

  const game = {
    id: 'ugame_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    name,
    desc,
    logo: window._ugameLogo || null,
    emoji: '🎮',
    author: currentUser.username,
    files: files.map(f => ({ name: f.name, content: f.content })),
    likes: [],
    dislikes: [],
    hearts: [],
    status: 'approved',
    createdAt: new Date().toISOString(),
    official: false
  };

  gamesDb.push(game);
  await saveGamesToDB();
  await saveGameToFirebase(game);
  if (mqttClient?.connected) {
    try { mqttClient.publish(TOPICS.GROUPS, JSON.stringify({ type: 'NEW_GAME', game: { ...game, files: undefined } })); } catch(_) {}
  }
  closeAddGameModal();
  gamesViewMode = 'all';
  renderGames();
  showToast('Oyun yayınlandı! 🎮', 'success');
}

async function voteGame(gameId, type) {
  if (!currentUser) return;
  if (isBanned()) { showToast('Banlıyken oy veremezsin.', 'error'); return; }
  let g = gamesDb.find(x => x.id === gameId);
  // official games stored lightly in gamesDb when voted
  if (!g && String(gameId).startsWith('official_')) {
    const oid = gameId.replace('official_', '');
    const o = OYUNLAR.find(x => x.id === oid);
    if (!o) return;
    g = {
      id: gameId, name: o.name, desc: o.desc, emoji: o.emoji, category: o.category, url: o.url,
      official: true, author: 'msz', likes: [], dislikes: [], hearts: [], status: 'approved', logo: null
    };
    gamesDb.push(g);
  }
  if (!g) return;
  if (!Array.isArray(g.likes)) g.likes = [];
  if (!Array.isArray(g.dislikes)) g.dislikes = [];
  if (!Array.isArray(g.hearts)) g.hearts = [];
  const me = currentUser.username;

  if (type === 'heart') {
    if (!currentUser.hasTik) { showToast('Kalp sadece Tik sahiplerine özel!', 'warning'); return; }
    if (g.hearts.includes(me)) g.hearts = g.hearts.filter(u => u !== me);
    else g.hearts.push(me);
  } else if (type === 'like') {
    if (g.likes.includes(me)) g.likes = g.likes.filter(u => u !== me);
    else {
      g.likes.push(me);
      g.dislikes = g.dislikes.filter(u => u !== me);
    }
  } else if (type === 'dislike') {
    if (g.dislikes.includes(me)) g.dislikes = g.dislikes.filter(u => u !== me);
    else {
      g.dislikes.push(me);
      g.likes = g.likes.filter(u => u !== me);
    }
  }
  await saveGamesToDB();
  await saveGameToFirebase(g);
  renderGames();
}

async function deleteUserGame(gameId) {
  if (!currentUser) return;
  const g = gamesDb.find(x => x.id === gameId);
  if (!g || g.author !== currentUser.username) return;
  if (!confirm('Bu oyunu silmek istiyor musun?')) return;
  gamesDb = gamesDb.filter(x => x.id !== gameId);
  await saveGamesToDB();
  try { await remove(ref(rtdb, 'games/' + gameId)); } catch(_) {}
  renderGames();
  showToast('Oyun silindi.', 'success');
}

function playUserGame(gameId) {
  let g = gamesDb.find(x => x.id === gameId);
  if (!g && String(gameId).startsWith('official_')) {
    const oid = gameId.replace('official_', '');
    const o = OYUNLAR.find(x => x.id === oid);
    if (o) return openGame(o.id); // existing official player
  }
  if (!g) return;
  if (g.official && g.url) return openGame(g.id.replace('official_', ''));

  currentGameUrl = null;
  currentGameName = g.name;
  const modal = document.getElementById('game-modal');
  const iframeContainer = document.getElementById('game-iframe-container');
  const loading = document.getElementById('game-loading');
  const error = document.getElementById('game-error');
  const emojiEl = document.getElementById('game-modal-emoji');
  const titleEl = document.getElementById('game-modal-title');
  const catEl = document.getElementById('game-modal-category');
  if (emojiEl) emojiEl.innerText = g.emoji || '🎮';
  if (titleEl) titleEl.innerText = g.name;
  if (catEl) catEl.innerText = '@' + (g.author || '');
  if (loading) { loading.classList.remove('hidden'); loading.style.display = 'flex'; }
  if (error) { error.classList.add('hidden'); error.style.display = 'none'; }
  if (modal) { modal.classList.remove('hidden'); modal.style.display = 'flex'; }
  document.body.style.overflow = 'hidden';
  if (iframeContainer) {
    iframeContainer.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.sandbox = 'allow-scripts allow-modals allow-forms allow-pointer-lock';
    iframe.allow = 'fullscreen; autoplay; gamepad';
    iframe.style.cssText = 'width:100%;height:100%;border:0;background:#000';
    const srcdoc = buildGameSrcdoc(g);
    iframe.srcdoc = srcdoc;
    iframe.onload = function() {
      if (loading) { loading.classList.add('hidden'); loading.style.display = 'none'; }
    };
    iframeContainer.appendChild(iframe);
  }
}

function openGame(gameId) {
  const game = OYUNLAR.find(g => g.id === gameId);
  if (!game) {
    // try user game
    playUserGame(gameId);
    return;
  }
  currentGameUrl = game.url; currentGameName = game.name;
  const modal = document.getElementById('game-modal');
  const iframeContainer = document.getElementById('game-iframe-container');
  const loading = document.getElementById('game-loading');
  const error = document.getElementById('game-error');
  document.getElementById('game-modal-emoji').innerText = game.emoji;
  document.getElementById('game-modal-title').innerText = game.name;
  document.getElementById('game-modal-category').innerText = game.category;
  loading.classList.remove('hidden'); loading.style.display = 'flex';
  error.classList.add('hidden'); error.style.display = 'none';
  modal.classList.remove('hidden'); modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  iframeContainer.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.src = game.url;
  iframe.allow = 'fullscreen; autoplay; encrypted-media; gyroscope; accelerometer';
  iframe.allowFullscreen = true;
  const loadTimeout = setTimeout(function() { loading.classList.add('hidden'); loading.style.display = 'none'; error.classList.remove('hidden'); error.style.display = 'flex'; }, 10000);
  iframe.onload = function() { clearTimeout(loadTimeout); setTimeout(function() { loading.classList.add('hidden'); loading.style.display = 'none'; }, 500); };
  iframe.onerror = function() { clearTimeout(loadTimeout); loading.classList.add('hidden'); loading.style.display = 'none'; error.classList.remove('hidden'); error.style.display = 'flex'; };
  iframeContainer.appendChild(iframe);
}
function closeGameModal() {
  const modal = document.getElementById('game-modal');
  const iframeContainer = document.getElementById('game-iframe-container');
  modal.classList.add('hidden'); modal.style.display = 'none';
  iframeContainer.innerHTML = '';
  document.body.style.overflow = '';
  currentGameUrl = null; currentGameName = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(function() {});
}
function openGameInNewTab() { if (!currentGameUrl) return; window.open(currentGameUrl, '_blank', 'noopener,noreferrer'); }
function toggleGameFullscreen() {
  const modal = document.getElementById('game-modal');
  if (!document.fullscreenElement) {
    if (modal.requestFullscreen) modal.requestFullscreen().catch(function() {});
  } else document.exitFullscreen().catch(function() {});
}

async function saveGameToFirebase(game) {
  try {
    // don't store huge files twice if too big — store meta + files
    const payload = { ...game };
    await set(ref(rtdb, 'games/' + game.id), payload);
  } catch (e) { console.error('game save fb', e); }
}
async function loadGamesFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'games'));
    if (!snap.exists()) return [];
    return Object.values(snap.val()).filter(g => g && g.id);
  } catch (e) { return []; }
}
const saveGamesToDB = () => {
  try { return saveToDBAll('games', gamesDb); } catch (e) { return Promise.resolve(); }
};

// ============================================================
// LEADERBOARD
// ============================================================
function renderUsersLeaderboard() {
  const container = $('users-leaderboard-container');
  const badge = $('total-users-badge');
  if (!container) return;
  const allUsers = Object.values(usersDb);
  if (badge) badge.innerText = `${allUsers.length} Kayıtlı Üye`;
  allUsers.sort((a,b) => (b.followers||[]).length - (a.followers||[]).length);
  if (allUsers.length === 0) { container.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">Henüz kimse yok.</div>`; return; }
  container.innerHTML = allUsers.map((u, i) => {
    const followerCount = (u.followers||[]).length;
    const isMe = u.username === currentUser.username;
    const isFollowing = currentUser.following?.includes(u.username);
    const groupEmoji = getGroupEmojiForUser(u.username);
    let rank = `<span class="w-7 h-7 rounded-lg bg-slate-800 text-slate-500 font-bold text-xs flex items-center justify-center shrink-0">${i+1}</span>`;
    let cardClass = 'bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm';
    if (i === 0) {
      rank = `<span class="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 font-extrabold text-sm flex items-center justify-center shrink-0">🥇</span>`;
      cardClass = 'leaderboard-gold bg-slate-900 rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm';
    } else if (i === 1) {
      rank = `<span class="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-300 font-extrabold text-sm flex items-center justify-center shrink-0">🥈</span>`;
      cardClass = 'leaderboard-blue bg-slate-900 rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm';
    } else if (i === 2) {
      rank = `<span class="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 font-extrabold text-sm flex items-center justify-center shrink-0">🥉</span>`;
      cardClass = 'leaderboard-purple bg-slate-900 rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm';
    }
    return `<div class="${cardClass}"><div class="flex items-center gap-2 overflow-hidden min-w-0 flex-1">${rank}<div class="w-9 h-9 shrink-0 cursor-pointer" onclick="openPublicProfileModal('${escapeHtml(u.username)}')">${renderAvatar(u, "w-9 h-9 text-xs")}</div><div class="overflow-hidden cursor-pointer min-w-0" onclick="openPublicProfileModal('${escapeHtml(u.username)}')"><div class="flex items-center gap-1.5 flex-wrap"><h4 class="font-bold text-xs text-white truncate">${groupEmoji}${getUserDisplayName(u)}</h4>${isMe ? `<span class="text-[8px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-semibold">Sen</span>` : ''}</div><p class="text-[10px] text-slate-500 truncate">@${escapeHtml(u.username)} • ${followerCount} Takipçi</p></div></div><div class="shrink-0">${!isMe ? `<button onclick="toggleFollowUser('${escapeHtml(u.username)}')" class="px-2 sm:px-3 py-1.5 text-[10px] font-semibold rounded-lg transition ${isFollowing ? 'bg-slate-800 text-slate-300' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'}">${isFollowing ? 'Takiptesin' : 'Takip Et'}</button>` : `<button onclick="switchTab('profile')" class="px-2 py-1.5 bg-slate-800 text-slate-300 text-[10px] font-semibold rounded-lg">Profilim</button>`}</div></div>`;
  }).join('');
}
async function toggleFollowUser(targetUsername) {
  if (isBanned()) { showToast('🚫 Banlıyken takip edemezsin!', 'warning'); return; }
  if (targetUsername === currentUser.username) return;
  const target = ensureUserExists(targetUsername);
  if (!target) return;
  if (!target.followers) target.followers = [];
  if (!currentUser.following) currentUser.following = [];
  const idx = target.followers.indexOf(currentUser.username);
  const followingIdx = currentUser.following.indexOf(targetUsername);
  if (idx === -1) {
    target.followers.push(currentUser.username);
    currentUser.following.push(targetUsername);
    if (target.followers.length >= 10 && !target.neonColor) { target.neonColor = '#7c3aed'; showToast(`🎉 @${targetUsername} 10 takipçiye ulaştı!`, 'success'); }
    showToast(`@${targetUsername} takip edildi.`, 'info');
  } else {
    target.followers.splice(idx, 1);
    if (followingIdx !== -1) currentUser.following.splice(followingIdx, 1);
    showToast(`@${targetUsername} takipten çıkarıldı.`, 'info');
  }
  usersDb[targetUsername] = target;
  usersDb[currentUser.username] = currentUser;
  await saveUsersToDB();
  await saveUserToFirebase(target);
  await saveUserToFirebase(currentUser);
  if (mqttClient?.connected) mqttClient.publish(TOPICS.FOLLOWS, JSON.stringify({ type: 'FOLLOW_UPDATE', targetUsername, followerUsername: currentUser.username, followers: target.followers, following: currentUser.following }));
  renderUsersLeaderboard(); updateUserUI();
  if (viewingPublicUsername === targetUsername) renderPublicProfileModal(targetUsername);
}

// ============================================================
// DM
// ============================================================
function renderDmSearchResults() {
  const q = $('dm-user-search')?.value.trim().toLowerCase();
  const results = $('dm-search-results');
  if (!results) return;
  if (!q) { results.classList.add('hidden'); results.style.display = 'none'; results.innerHTML = ''; return; }
  const matches = Object.values(usersDb).filter(u => u.username !== currentUser.username && (u.username.includes(q) || (u.fullname || '').toLowerCase().includes(q)));
  if (matches.length === 0) { results.innerHTML = `<div class="text-center text-xs text-slate-500 py-3">Kullanıcı yok.</div>`; results.classList.remove('hidden'); results.style.display = 'block'; return; }
  results.innerHTML = matches.slice(0, 8).map(u => {
    const status = getDmRequestStatus(u.username);
    const canMsg = canMessageUser(u.username);
    let actionBtn = '';
    if (canMsg) {
      actionBtn = `<button onclick="event.stopPropagation(); selectChatUser('${u.username}')" class="px-2 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-lg">Sohbet</button>`;
    } else if (status === 'pending') {
      const pendingToMe = dmRequestsDb.find(r => r.from === u.username && r.to === currentUser.username && r.status === 'pending');
      if (pendingToMe) {
        actionBtn = `<button onclick="event.stopPropagation(); openDmRequestModal('${pendingToMe.id}')" class="px-2 py-1 bg-amber-600 text-white text-[10px] font-bold rounded-lg">İncele</button>`;
      } else {
        actionBtn = `<span class="text-[10px] text-amber-400 font-semibold">Bekliyor</span>`;
      }
    } else {
      actionBtn = `<button onclick="event.stopPropagation(); sendDmRequest('${u.username}')" class="px-2 py-1 bg-indigo-600 text-white text-[10px] font-bold rounded-lg">${status === 'rejected' ? 'Tekrar İstek' : 'İstek'}</button>`;
    }
    return `<div class="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-slate-800 transition"><div class="flex items-center gap-2 min-w-0 flex-1"><div class="w-7 h-7 shrink-0">${renderAvatar(u, "w-7 h-7 text-[10px]")}</div><div class="min-w-0"><div class="text-xs font-bold text-white truncate">${getUserDisplayName(u)}</div><div class="text-[9px] text-slate-500 truncate">@${u.username}</div></div></div>${actionBtn}</div>`;
  }).join('');
  results.classList.remove('hidden'); results.style.display = 'block';
}
function filterDmSearch() { renderDmSearchResults(); }
function renderDmUserList() {
  const container = $('dm-users-list');
  if (!container) return;
  const activeUsers = new Set();
  dmsDb.forEach(m => { if (m.sender === currentUser.username) activeUsers.add(m.recipient); if (m.recipient === currentUser.username) activeUsers.add(m.sender); });
  dmRequestsDb.forEach(r => { if (r.status === 'accepted') { if (r.from === currentUser.username) activeUsers.add(r.to); if (r.to === currentUser.username) activeUsers.add(r.from); } });
  activeUsers.delete(currentUser.username);
  if (activeUsers.size === 0) { container.innerHTML = `<div class="p-4 text-center text-xs text-slate-500">Henüz sohbet yok.<br><span class="text-[10px] text-slate-600 mt-1 block">Topluluktan birine istek gönder.</span></div>`; return; }
  const users = [...activeUsers].map(u => ensureUserExists(u)).filter(u => u);
  const sorted = users.sort((a,b) => (dmLastMessageTime[b.username]||0) - (dmLastMessageTime[a.username]||0));
  container.innerHTML = sorted.map(u => {
    const isSelected = selectedDmUser === u.username;
    const unread = dmUnreadCounts[u.username] || 0;
    return `<div onclick="selectChatUser('${u.username}')" class="dm-item p-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition ${isSelected ? 'dm-item-selected' : ''}"><div class="w-8 h-8 shrink-0">${renderAvatar(u, "w-8 h-8 text-xs")}</div><div class="overflow-hidden min-w-0 flex-1"><div class="font-bold text-xs text-white truncate">${getUserDisplayName(u)}</div><div class="text-[10px] text-slate-500 truncate">@${escapeHtml(u.username)}</div></div>${unread > 0 ? `<span class="dm-unread-badge">${unread}</span>` : ''}</div>`;
  }).join('');
}
function startDirectMessageWith(username) {
  if (isBanned()) { showToast('🚫 Banlıyken mesaj isteği gönderemezsin.', 'warning'); return; }
  if (username === currentUser.username) { showToast('Kendine mesaj atamazsın.', 'warning'); return; }
  closePublicProfileModal(); closeNotificationModal();
  switchTab('messages');
  if (canMessageUser(username)) {
    selectChatUser(username);
  } else {
    const status = getDmRequestStatus(username);
    if (status === 'pending') {
      const pendingToMe = dmRequestsDb.find(r => r.from === username && r.to === currentUser.username && r.status === 'pending');
      if (pendingToMe) openDmRequestModal(pendingToMe.id);
      else showToast('İstek bekliyor.', 'info');
    } else {
      sendDmRequest(username);
    }
  }
}
function selectChatUser(username) {
  if (!canMessageUser(username)) { showToast('Önce istek gönder.', 'warning'); return; }
  selectedDmUser = username;
  if (dmUnreadCounts[username]) { dmUnreadCounts[username] = 0; renderDmUserList(); }
  const target = ensureUserExists(username);
  $('chat-target-avatar').innerHTML = renderAvatar(target, "w-10 h-10 text-base");
  $('chat-target-name').innerHTML = getUserDisplayName(target);
  $('chat-target-handle').innerText = '@' + target.username;
  $('chat-view-profile-btn').classList.remove('hidden');
  $('dm-input-text').disabled = false;
  $('dm-send-btn').disabled = false;
  cancelReply();
  renderDmUserList(); renderChatMessages();
  updateBanRestrictions();
}
function openChatUserProfile() { if (selectedDmUser) openPublicProfileModal(selectedDmUser); }
function sendFileAttachment(event) {
  if (isBanned()) { showToast('🚫 Banlıyken dosya gönderemezsin!', 'error'); event.target.value = ''; return; }
  const file = event.target.files[0];
  if (!file) return;
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');
  if (!isImage && !isVideo && !isAudio) { showToast('Sadece foto/video/ses!', 'error'); event.target.value = ''; return; }
  const maxSize = isImage ? 2*1024*1024 : isVideo ? 5*1024*1024 : 2*1024*1024;
  if (file.size > maxSize) { showToast(`Max ${maxSize/(1024*1024)}MB!`, 'error'); event.target.value = ''; return; }
  const reader = new FileReader();
  reader.onload = function(e) {
    let data = e.target.result;
    const finish = (finalData) => {
      const text = isImage ? `📷 Resim: ${file.name}` : isVideo ? `🎥 Video: ${file.name}` : `🎵 Ses: ${file.name}`;
      const msg = { id: 'dm_' + Date.now() + '_' + Math.random().toString(36).substring(2,6), sender: currentUser.username, recipient: selectedDmUser, text, timestamp: new Date().toISOString(), replyTo: replyToMessage, attachment: { data: finalData, type: file.type, name: file.name, size: file.size } };
      dmsDb.push(msg);
      saveMessagesToDB();
      saveDmToFirebase(msg);
      dmLastMessageTime[selectedDmUser] = Date.now();
      if (mqttClient?.connected) mqttClient.publish(TOPICS.DM + selectedDmUser, JSON.stringify({ type: 'DIRECT_MESSAGE', message: msg }));
      cancelReply(); renderChatMessages();
      showToast('📎 Gönderildi!', 'success');
    };
    if (isImage) {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        let w = img.width, h = img.height;
        const maxDim = 1200;
        if (w > h) { if (w > maxDim) { h *= maxDim / w; w = maxDim; } } else { if (h > maxDim) { w *= maxDim / h; h = maxDim; } }
        canvas.width = w; canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);
        finish(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = data;
    } else finish(data);
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}
async function toggleMicRecording() {
  if (isBanned()) { showToast('🚫 Banlıyken ses kaydedemezsin!', 'warning'); return; }
  if (!selectedDmUser) { showToast('Önce sohbet seç.', 'warning'); return; }
  if (mediaRecorder && mediaRecorder.state === 'recording') return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = []; recordingSeconds = 0;
    mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = () => stream.getTracks().forEach(t => t.stop());
    mediaRecorder.start();
    $('mic-recording-bar').classList.remove('hidden');
    $('mic-recording-bar').style.display = 'flex';
    $('mic-timer').innerText = '0:00';
    if (recordingTimer) clearInterval(recordingTimer);
    recordingTimer = setInterval(() => {
      recordingSeconds++;
      const m = Math.floor(recordingSeconds / 60);
      const s = (recordingSeconds % 60).toString().padStart(2, '0');
      $('mic-timer').innerText = `${m}:${s}`;
      if (recordingSeconds >= 120) stopAndSendMicRecording();
    }, 1000);
  } catch(e) { showToast('Mikrofon izni gerekli.', 'error'); }
}
function cancelMicRecording() {
  if (recordingTimer) { clearInterval(recordingTimer); recordingTimer = null; }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') { mediaRecorder.onstop = null; mediaRecorder.stop(); }
  mediaRecorder = null; audioChunks = [];
  $('mic-recording-bar').classList.add('hidden'); $('mic-recording-bar').style.display = 'none';
  showToast('Kayıt iptal.', 'info');
}
function stopAndSendMicRecording() {
  if (!mediaRecorder || mediaRecorder.state !== 'recording') return;
  mediaRecorder.onstop = () => {
    if (recordingTimer) { clearInterval(recordingTimer); recordingTimer = null; }
    const blob = new Blob(audioChunks, { type: 'audio/webm' });
    if (blob.size > 2*1024*1024) { showToast('Kayıt çok uzun!', 'error'); $('mic-recording-bar').classList.add('hidden'); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      const msg = { id: 'dm_' + Date.now() + '_' + Math.random().toString(36).substring(2,6), sender: currentUser.username, recipient: selectedDmUser, text: '🎤 Sesli mesaj', timestamp: new Date().toISOString(), replyTo: replyToMessage, attachment: { data: e.target.result, type: 'audio/webm', name: 'sesli.webm', size: blob.size } };
      dmsDb.push(msg);
      saveMessagesToDB();
      saveDmToFirebase(msg);
      dmLastMessageTime[selectedDmUser] = Date.now();
      if (mqttClient?.connected) mqttClient.publish(TOPICS.DM + selectedDmUser, JSON.stringify({ type: 'DIRECT_MESSAGE', message: msg }));
      cancelReply(); renderChatMessages();
      showToast('🎤 Sesli mesaj gönderildi!', 'success');
    };
    reader.readAsDataURL(blob);
    audioChunks = [];
    $('mic-recording-bar').classList.add('hidden'); $('mic-recording-bar').style.display = 'none';
  };
  mediaRecorder.stop();
}
async function sendDirectMessage(e) {
  e.preventDefault();
  const input = $('dm-input-text');
  let text = input.value.trim();
  if (!text || !selectedDmUser) return;
  if (containsForbidden(text)) { showToast('Yasaklı içerik!', 'error'); return; }
  text = censorText(text);
  const msg = { id: 'dm_' + Date.now() + '_' + Math.random().toString(36).substring(2,6), sender: currentUser.username, recipient: selectedDmUser, text, timestamp: new Date().toISOString(), replyTo: replyToMessage };
  dmsDb.push(msg);
  await saveMessagesToDB();
  await saveDmToFirebase(msg);
  dmLastMessageTime[selectedDmUser] = Date.now();
  if (mqttClient?.connected) mqttClient.publish(TOPICS.DM + selectedDmUser, JSON.stringify({ type: 'DIRECT_MESSAGE', message: msg }));
  input.value = '';
  cancelReply(); renderChatMessages();
}
function startReply(msgId) {
  const msg = dmsDb.find(m => m.id === msgId);
  if (!msg) return;
  replyToMessage = { id: msg.id, text: (msg.text || '').substring(0, 60), sender: msg.sender };
  $('reply-preview-text').innerText = replyToMessage.text;
  $('reply-preview-user').innerText = `@${msg.sender}`;
  const bar = $('reply-preview-bar'); if (bar) { bar.style.display = 'block'; bar.classList.remove('hidden'); }
}
function cancelReply() { replyToMessage = null; const bar = $('reply-preview-bar'); if (bar) { bar.style.display = 'none'; bar.classList.add('hidden'); } }
async function deleteDmMessage(msgId) {
  const msg = dmsDb.find(m => m.id === msgId);
  if (!msg) return;
  if (msg.sender !== currentUser.username) { showToast('Sadece kendi mesajını silebilirsin.', 'warning'); return; }
  if (!confirm('Bu mesajı silmek istediğine emin misin?')) return;
  dmsDb = dmsDb.filter(m => m.id !== msgId);
  await saveMessagesToDB();
  try { const cid = getChatId(msg.sender, msg.recipient); await remove(ref(rtdb, `dms/${cid}/${msgId}`)); } catch(e) {}
  if (mqttClient?.connected) mqttClient.publish(TOPICS.DM + msg.recipient, JSON.stringify({ type: 'DELETE_DM', messageId: msgId }));
  renderChatMessages();
  showToast('Mesaj silindi.', 'info');
}
function renderChatMessages() {
  const container = $('chat-messages-inner');
  if (!container) return;
  if (!selectedDmUser) { container.innerHTML = `<div class="h-full flex items-center justify-center text-slate-500 text-xs text-center p-4">Sohbet seç.</div>`; return; }
  const convo = dmsDb
    .filter(m => (m.sender === currentUser.username && m.recipient === selectedDmUser) || (m.sender === selectedDmUser && m.recipient === currentUser.username))
    .sort((a, b) => {
      const ta = new Date(a.timestamp || 0).getTime() || 0;
      const tb = new Date(b.timestamp || 0).getTime() || 0;
      if (ta !== tb) return ta - tb;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  if (convo.length === 0) { container.innerHTML = `<div class="h-full flex items-center justify-center text-slate-500 text-xs text-center p-4">@${selectedDmUser} ile hiç mesajın yok.</div>`; return; }
  container.innerHTML = convo.map(m => {
    const isMe = m.sender === currentUser.username;
    const time = formatTimeAgo(m.timestamp);
    let content = '';
    if (m.replyTo) {
      const origMsg = dmsDb.find(x => x.id === m.replyTo.id);
      const replyText = origMsg ? (origMsg.text || '').substring(0, 60) : (m.replyTo.text || '');
      content += `<div class="text-[10px] ${isMe ? 'bg-blue-700/50 text-blue-100' : 'bg-slate-700 text-slate-300'} rounded-lg p-1.5 mb-1.5 border-l-2 border-blue-400"><div class="font-bold">@${m.replyTo.sender}</div><div class="truncate">${escapeHtml(replyText)}</div></div>`;
    }
    content += renderText(m.text);
    if (m.attachment) {
      if (m.attachment.type?.startsWith('image/')) content += `<div class="mt-2 max-w-[240px] rounded-lg overflow-hidden border border-slate-700 bg-slate-950"><img src="${m.attachment.data}" class="w-full h-auto object-contain cursor-zoom-in" loading="lazy" onclick="openMediaLightbox('${m.attachment.data}', 'image')"></div>`;
      else if (m.attachment.type?.startsWith('audio/')) content += `<div class="mt-2"><audio controls class="w-full max-w-[240px] h-9"><source src="${m.attachment.data}" type="${m.attachment.type}"></audio></div>`;
      else if (m.attachment.type?.startsWith('video/')) content += `<div class="mt-2 max-w-[240px] rounded-lg overflow-hidden border border-slate-700 bg-slate-950"><video src="${m.attachment.data}" controls class="w-full h-auto max-h-60 object-contain"></video></div>`;
    }
    return `<div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}"><div class="max-w-[85%] rounded-2xl px-3 py-2 text-xs ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'} shadow break-words">${content}</div><div class="flex items-center gap-1 mt-0.5 px-1"><span class="text-[9px] text-slate-500 font-mono">${time}</span><button onclick="startReply('${m.id}')" class="text-[9px] text-slate-500 hover:text-blue-400 p-0.5"><i class="fa-solid fa-reply"></i></button>${isMe ? `<button onclick="deleteDmMessage('${m.id}')" class="text-[9px] text-slate-500 hover:text-red-400 p-0.5"><i class="fa-solid fa-trash-can"></i></button>` : ''}</div></div>`;
  }).join('');
  const box = $('chat-messages-box');
  if (box) box.scrollTop = box.scrollHeight;
}
function updateUnreadBadge() {
  const badge = $('unread-dm-badge'), badgeDesk = $('unread-dm-badge-desk');
  let total = 0;
  for (const key in dmUnreadCounts) total += dmUnreadCounts[key];
  const txt = total > 99 ? '99+' : total;
  [badge, badgeDesk].forEach(b => {
    if (!b) return;
    if (total > 0) { b.innerText = txt; b.classList.remove('hidden'); b.style.display = 'flex'; }
    else { b.classList.add('hidden'); b.style.display = 'none'; }
  });
}

// ============================================================
// PROFILE
// ============================================================
function renderProfileTab() {
  if (!currentUser) return;
  $('profile-main-avatar').innerHTML = renderAvatar(currentUser, "w-20 h-20 sm:w-24 sm:h-24 text-2xl");
  $('profile-fullname').innerHTML = getUserDisplayName(currentUser);
  $('profile-username-display').innerHTML = '@' + currentUser.username + showTikBadge(currentUser);
  const metaEl = $('profile-meta');
  if (metaEl) {
    const parts = [];
    if (currentUser.country) {
      parts.push(`<span title="${escapeHtml(getCountryName(currentUser.country))}">${countryCodeToFlagEmoji(currentUser.country)} ${escapeHtml(getCountryName(currentUser.country))}</span>`);
    }
    const age = calcAge(currentUser.birthDate);
    if (age !== null) parts.push(`<span>${age} yaş</span>`);
    metaEl.innerHTML = parts.length ? parts.join('<span class="text-slate-600">·</span>') : '<span class="text-amber-400">Ülke / doğum tarihi eksik — profili düzenle</span>';
  }
  $('profile-bio').innerText = currentUser.bio || '';
  const myPosts = postsDb.filter(p => p.author?.username === currentUser.username).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  $('profile-stat-posts').innerText = getTotalPostCount(currentUser.username);
  $('profile-stat-followers').innerText = (currentUser.followers||[]).length;
  $('profile-stat-following').innerText = (currentUser.following||[]).length;
  renderRewardSelector();
  const container = $('profile-posts-container');
  if (myPosts.length === 0) container.innerHTML = `<div class="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-xs">Henüz gönderin yok.</div>`;
  else container.innerHTML = myPosts.map(p => createPostCard(p)).join('');
}
function openPublicProfileModal(username) {
  if (username === currentUser.username) { switchTab('profile'); return; }
  viewingPublicUsername = username;
  ensureUserExists(username);
  renderPublicProfileModal(username);
  const m = $('public-profile-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
  document.body.style.overflow = 'hidden';
}
function closePublicProfileModal() {
  viewingPublicUsername = null;
  const m = $('public-profile-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
  document.body.style.overflow = '';
}
function renderPublicProfileModal(username) {
  const u = ensureUserExists(username);
  if (!u) return;
  const groupEmoji = getGroupEmojiForUser(username);
  $('pub-profile-avatar').innerHTML = renderAvatar(u, "w-24 h-24 sm:w-28 sm:h-28 text-3xl");
  $('pub-profile-fullname').innerHTML = groupEmoji + getUserDisplayName(u);
  $('pub-profile-username').innerHTML = '@' + u.username + showTikBadge(u);
  const pubMeta = $('pub-profile-meta');
  if (pubMeta) {
    const parts = [];
    if (u.country) parts.push(`<span title="${escapeHtml(getCountryName(u.country))}">${countryCodeToFlagEmoji(u.country)} ${escapeHtml(getCountryName(u.country))}</span>`);
    const age = calcAge(u.birthDate);
    if (age !== null) parts.push(`<span>${age} yaş</span>`);
    pubMeta.innerHTML = parts.length ? parts.join('<span class="text-slate-600">·</span>') : '';
  }
  $('pub-profile-bio').innerText = u.bio || 'Biyografi yok.';
  const followers = u.followers || [], following = u.following || [];
  const userPosts = postsDb.filter(p => p.author?.username === username).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totalPostCount = getTotalPostCount(username);
  $('pub-profile-posts-count').innerText = totalPostCount;
  $('pub-profile-followers-count').innerText = followers.length;
  $('pub-profile-following-count').innerText = following.length;
  const isFollowing = currentUser.following?.includes(username);
  const followBtn = $('pub-profile-follow-btn');
  if (followBtn) { followBtn.innerText = isFollowing ? 'Takiptesin' : 'Takip Et'; followBtn.className = isFollowing ? 'flex-1 px-4 py-2 bg-slate-800 text-slate-300 text-sm font-semibold rounded-xl border border-slate-700 transition' : 'flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl shadow transition'; }
  const postsList = $('pub-profile-posts-list');
  if (userPosts.length === 0) {
    if (totalPostCount > 0) postsList.innerHTML = `<div class="p-6 text-center text-sm text-slate-500 bg-slate-950 rounded-xl"><i class="fa-solid fa-lock text-slate-600 mb-2 text-xl"></i><br>Bu kullanıcının <strong class="text-blue-400">${totalPostCount}</strong> gönderisi arşivde.</div>`;
    else postsList.innerHTML = `<div class="p-6 text-center text-sm text-slate-500 bg-slate-950 rounded-xl">Gönderi yok.</div>`;
  } else postsList.innerHTML = userPosts.map(p => createPostCard(p)).join('');
}
function toggleFollowPublicUser() { if (viewingPublicUsername) toggleFollowUser(viewingPublicUsername); }
function messagePublicUser() { if (viewingPublicUsername) startDirectMessageWith(viewingPublicUsername); }

// ============================================================
// EDIT PROFILE
// ============================================================
function openEditProfileModal() {
  $('edit-fullname').value = currentUser.fullname || '';
  $('edit-bio').value = currentUser.bio || '';
  const countrySel = $('edit-country');
  if (countrySel) {
    countrySel.innerHTML = `<option value="">Ülke seç...</option>` + buildCountrySelectOptions(currentUser.country || '');
  }
  const birthInput = $('edit-birthdate');
  if (birthInput) birthInput.value = currentUser.birthDate || '';
  $('edit-avatar-preview').innerHTML = renderAvatar(currentUser, "w-16 h-16 text-xl");
  tempAvatarBase64 = null;
  const m = $('edit-profile-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeEditProfileModal() { tempAvatarBase64 = null; const m = $('edit-profile-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
function handleAvatarSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      let w = img.width, h = img.height;
      const maxDim = 250;
      if (w > h) { if (w > maxDim) { h *= maxDim / w; w = maxDim; } } else { if (h > maxDim) { w *= maxDim / h; h = maxDim; } }
      canvas.width = w; canvas.height = h;
      ctx.drawImage(img, 0, 0, w, h);
      tempAvatarBase64 = canvas.toDataURL('image/jpeg', 0.85);
      // Geçici önizleme + bayrak
      const previewUser = { ...currentUser, avatarUrl: tempAvatarBase64 };
      $('edit-avatar-preview').innerHTML = renderAvatar(previewUser, "w-16 h-16 text-xl");
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}
async function saveProfileChanges(e) {
  e.preventDefault();
  const newFullname = $('edit-fullname').value.trim();
  const newBio = $('edit-bio').value.trim();
  const newCountry = ($('edit-country')?.value || '').trim();
  const newBirthDate = ($('edit-birthdate')?.value || '').trim();

  if (!newCountry) { showToast('Ülke seçimi zorunlu!', 'error'); return; }
  if (newCountry === 'IL') { showToast('Geçersiz ülke.', 'error'); return; }
  if (!newBirthDate) { showToast('Doğum tarihi zorunlu!', 'error'); return; }
  const age = calcAge(newBirthDate);
  if (age === null) { showToast('Geçerli doğum tarihi gir!', 'error'); return; }
  if (age < 13) { showToast('En az 13 yaşında olmalısın.', 'error'); return; }

  currentUser.fullname = newFullname;
  currentUser.bio = newBio;
  currentUser.country = newCountry;
  currentUser.birthDate = newBirthDate;
  if (tempAvatarBase64) currentUser.avatarUrl = tempAvatarBase64;
  usersDb[currentUser.username] = currentUser;
  await saveUsersToDB();
  await saveUserToFirebase(currentUser);
  postsDb.forEach(p => {
    if (p.author?.username === currentUser.username) {
      p.author.fullname = newFullname;
      p.author.avatarUrl = currentUser.avatarUrl;
      p.author.country = newCountry;
    }
  });
  await savePostsToDB();
  commentsDb.forEach(c => {
    if (c.author?.username === currentUser.username) {
      c.author.fullname = newFullname;
      c.author.avatarUrl = currentUser.avatarUrl;
    }
  });
  await saveCommentsToDB();
  publishPresence();
  closeEditProfileModal();
  updateUserUI(); renderProfileTab(); renderFeed(); renderUsersLeaderboard();
  showToast('Profil güncellendi.', 'success');
}

// ============================================================
// TİK
// ============================================================
function openTikModal() { const m = $('tik-terms-modal'); if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; } }
function closeTikTermsModal() { const m = $('tik-terms-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
function closeTikTermsAndContinue() {
  const tm = $('tik-terms-modal'); if (tm) { tm.classList.add('hidden'); tm.style.display = 'none'; }
  const m = $('tik-modal'); if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
  const i = $('tik-input'); if (i) i.value = '';
  const s = $('tik-sonuc'); if (s) s.innerText = '';
}
function closeTikModal() { const m = $('tik-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
function closeTikGoster() { const m = $('tik-goster'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } }
async function tikKontrolEt() {
  const code = $('tik-input').value.trim();
  const result = $('tik-sonuc');
  if (code === gecerliKod) {
    currentUser.hasTik = true;
    currentUser.tikRengi = tikRengi;
    usersDb[currentUser.username] = currentUser;
    await saveUsersToDB();
    await saveUserToFirebase(currentUser);
    postsDb.forEach(p => { if (p.author?.username === currentUser.username) { p.author.hasTik = true; p.author.tikRengi = tikRengi; } });
    await savePostsToDB();
    commentsDb.forEach(c => { if (c.author?.username === currentUser.username) { c.author.hasTik = true; c.author.tikRengi = tikRengi; } });
    await saveCommentsToDB();
    const tm = $('tik-modal'); if (tm) { tm.classList.add('hidden'); tm.style.display = 'none'; }
    const img = $('tik-goster-img');
    if (img) img.src = tikRengi === 'purple' ? 'tick-p.png' : tikRengi === 'red' ? 'tick-r.png' : 'tick-b.png';
    const g = $('tik-goster'); if (g) { g.classList.remove('hidden'); g.style.display = 'flex'; }
    publishPresence();
    updateUserUI(); updateModUI(); renderFeed(); renderUsersLeaderboard();
    renderDmUserList(); renderProfileTab(); renderGroups(); updateGroupCreateButton();
  } else { if (result) { result.style.color = "red"; result.innerText = "❌ Kod hatalı!"; } }
}

// ============================================================
// MOD PANEL
// ============================================================
function renderModPanel() {
  if (!hasModPermission()) return;
  renderModBannedList();
  renderModUserSearch();
}
function renderModBannedList() {
  const container = $('mod-banned-list');
  if (!container) return;
  const now = Date.now();
  const activeBans = bannedUsers.filter(b => new Date(b.until).getTime() > now);
  const count = $('mod-ban-count');
  if (count) count.innerText = `${activeBans.length} kişi`;
  if (activeBans.length === 0) { container.innerHTML = `<div class="text-center text-xs text-slate-500 py-4">Banlı kullanıcı yok.</div>`; return; }
  container.innerHTML = activeBans.map(b => {
    const u = ensureUserExists(b.username);
    return `<div class="mod-banned-card rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap"><div class="flex items-center gap-2 min-w-0 flex-1"><div class="w-8 h-8 shrink-0">${renderAvatar(u, "w-8 h-8 text-xs")}</div><div class="min-w-0"><div class="flex items-center gap-1 flex-wrap"><span class="font-bold text-xs text-red-200">${getUserDisplayName(u)}</span><span class="text-[9px] text-slate-500">@${b.username}</span></div><p class="text-[10px] text-red-300/70 truncate">Sebep: ${escapeHtml(b.reason)}</p><p class="text-[9px] text-slate-500">Banlayan: @${b.by} • Kalan: ${getBanRemaining(b)}</p></div></div><button onclick="modUnbanUser('${b.username}')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition shrink-0"><i class="fa-solid fa-unlock mr-1"></i>Kaldır</button></div>`;
  }).join('');
}
function filterModUserSearch() {
  const q = $('mod-user-search').value.trim().toLowerCase();
  const container = $('mod-user-search-results');
  if (!container) return;
  if (!q) { container.innerHTML = `<div class="text-center text-xs text-slate-500 py-3">Kullanıcı ara...</div>`; return; }
  const matches = Object.values(usersDb).filter(u => u.username !== currentUser.username && (u.username.includes(q) || (u.fullname || '').toLowerCase().includes(q)));
  if (matches.length === 0) { container.innerHTML = `<div class="text-center text-xs text-slate-500 py-3">Kullanıcı yok.</div>`; return; }
  container.innerHTML = matches.slice(0, 15).map(u => {
    const isBannedUser = isUserBanned(u.username);
    const canRemoveTik = hasSuperModPermission() && u.hasTik && u.username !== currentUser.username;
    const canBan = u.username !== currentUser.username && (!isMod() || (u.tikRengi !== 'purple'));
    return `<div class="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap"><div class="flex items-center gap-2 min-w-0 flex-1 cursor-pointer" onclick="openPublicProfileModal('${u.username}')"><div class="w-8 h-8 shrink-0">${renderAvatar(u, "w-8 h-8 text-xs")}</div><div class="min-w-0"><div class="flex items-center gap-1 flex-wrap"><span class="font-bold text-xs text-white">${getUserDisplayName(u)}</span>${isBannedUser ? `<span class="text-[8px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold">BANLI</span>` : ''}</div><p class="text-[9px] text-slate-500">@${u.username} • ${(u.followers||[]).length} takipçi</p></div></div><div class="flex items-center gap-1 flex-wrap">${canRemoveTik ? `<button onclick="modRemoveTik('${u.username}')" class="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold rounded-lg transition"><i class="fa-solid fa-certificate"></i></button>` : ''}${isBannedUser ? `<button onclick="modUnbanUser('${u.username}')" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition"><i class="fa-solid fa-unlock"></i></button>` : (canBan ? `<button onclick="openModBanModal('${u.username}')" class="px-2 py-1 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold rounded-lg transition"><i class="fa-solid fa-gavel"></i></button>` : '')}</div></div>`;
  }).join('');
}
function renderModUserSearch() {
  const container = $('mod-user-search-results');
  if (container && !container.innerHTML.trim()) container.innerHTML = `<div class="text-center text-xs text-slate-500 py-3">Kullanıcı ara...</div>`;
}
function openModBanModal(username) {
  if (!hasModPermission()) return;
  const u = ensureUserExists(username);
  modBanTarget = username;
  $('mod-ban-target-info').innerHTML = `<div class="flex items-center gap-3"><div class="w-10 h-10 shrink-0">${renderAvatar(u, "w-10 h-10 text-sm")}</div><div><div class="font-bold text-xs text-white">${escapeHtml(u.fullname)}</div><div class="text-[10px] text-slate-500">@${u.username}</div></div></div>`;
  $('mod-ban-hours').value = 1;
  $('mod-ban-reason').value = '';
  const m = $('mod-ban-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeModBanModal() { const m = $('mod-ban-modal'); if (m) { m.classList.add('hidden'); m.style.display = 'none'; } modBanTarget = null; }
async function confirmModBan() {
  if (!modBanTarget || !hasModPermission()) return;
  const hours = parseInt($('mod-ban-hours').value) || 1;
  const reason = $('mod-ban-reason').value.trim();
  if (!reason) { showToast('Açıklama zorunludur!', 'error'); return; }
  if (hours < BAN_MIN_HOURS || hours > BAN_MAX_HOURS) { showToast(`Süre ${BAN_MIN_HOURS}-${BAN_MAX_HOURS} saat arası!`, 'warning'); return; }
  await modBanUser(modBanTarget, hours, reason);
  closeModBanModal();
}


// ============================================================
// KOD KÜTÜPHANESİ (Kodx entegrasyonu)
// ============================================================
const LIBRARY_TAGS = [
  'html','css','javascript','typescript','react','vue',
  'python','c++','c#','java','php','go','rust','swift',
  'sql','mongodb','bash','git','docker','node.js',
  'api','algoritma','veri-yapısı','regex','ui','animasyon',
  'performans','güvenlik','test','utility'
];
const LIBRARY_TAG_ICONS = {
  'html':'🌐','css':'🎨','javascript':'🟨','typescript':'🔷','react':'⚛️',
  'vue':'💚','python':'🐍','c++':'⚙️','c#':'🎯','java':'☕','php':'🐘',
  'go':'🐹','rust':'🦀','swift':'🕊️','sql':'🗄️','mongodb':'🍃',
  'bash':'💻','git':'🌿','docker':'🐳','node.js':'🟢','api':'🔌',
  'algoritma':'🧮','veri-yapısı':'📊','regex':'🔍','ui':'🎭',
  'animasyon':'✨','performans':'⚡','güvenlik':'🛡️','test':'🧪','utility':'🧰'
};

const saveCodesToDB = () => {
  try { return saveToDBAll('codes', codesDb); } catch (e) { return Promise.resolve(); }
};
async function saveCodeToFirebase(code) {
  try { await set(ref(rtdb, 'codes/' + code.id), code); } catch (e) { console.error('code save fb', e); }
}
async function loadCodesFromFirebase() {
  try {
    const snap = await get(ref(rtdb, 'codes'));
    if (!snap.exists()) return [];
    return Object.values(snap.val()).filter(c => c && c.id);
  } catch (e) { return []; }
}
async function removeCodeFromFirebase(id) {
  try { await remove(ref(rtdb, 'codes/' + id)); } catch (e) {}
}

function libraryCodeScore(c) {
  const likes = Array.isArray(c.likes) ? c.likes.length : 0;
  const dislikes = Array.isArray(c.dislikes) ? c.dislikes.length : 0;
  const hearts = Array.isArray(c.hearts) ? c.hearts.length : 0;
  return likes - dislikes + hearts * 5;
}

function getFilteredLibraryCodes() {
  const q = (libraryQuery || '').trim().toLowerCase();
  let list = (codesDb || []).slice();
  if (libraryActiveTag !== 'all') {
    list = list.filter(c => Array.isArray(c.tags) && c.tags.includes(libraryActiveTag));
  }
  if (q) {
    list = list.filter(c => {
      const title = (c.title || '').toLowerCase();
      const code = (c.code || '').toLowerCase();
      const author = (c.author?.fullname || c.author?.username || '').toLowerCase();
      const tags = (c.tags || []).join(' ').toLowerCase();
      return title.includes(q) || code.includes(q) || author.includes(q) || tags.includes(q);
    });
  }
  if (librarySort === 'score') {
    list.sort((a, b) => libraryCodeScore(b) - libraryCodeScore(a) || (b.createdAt || 0) - (a.createdAt || 0));
  } else if (librarySort === 'new') {
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } else {
    list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'tr'));
  }
  return list;
}

function renderLibraryStats(list) {
  const tagSet = new Set();
  const authorSet = new Set();
  let totalScore = 0;
  (codesDb || []).forEach(c => {
    (c.tags || []).forEach(t => tagSet.add(t));
    if (c.author?.username) authorSet.add(c.author.username);
    totalScore += libraryCodeScore(c);
  });
  const sc = $('lib-stat-count'); if (sc) sc.innerText = String((codesDb || []).length);
  const st = $('lib-stat-tags'); if (st) st.innerText = String(tagSet.size);
  const sa = $('lib-stat-authors'); if (sa) sa.innerText = String(authorSet.size);
  const ss = $('lib-stat-score'); if (ss) ss.innerText = String(totalScore);
  const lc = $('library-count'); if (lc) lc.innerText = list.length + ' Kod';
}

function renderLibraryChips() {
  const row = $('library-chip-row');
  if (!row) return;
  const tagSet = new Set();
  (codesDb || []).forEach(c => (c.tags || []).forEach(t => tagSet.add(t)));
  if (tagSet.size === 0) { row.innerHTML = ''; return; }
  const sorted = [...tagSet].sort();
  const parts = [];
  parts.push(`<button type="button" class="lib-chip ${libraryActiveTag === 'all' ? 'active' : ''}" onclick="setLibraryTag('all')">Tümü <span class="count">${(codesDb||[]).length}</span></button>`);
  sorted.forEach(tag => {
    const count = (codesDb || []).filter(c => (c.tags || []).includes(tag)).length;
    const icon = LIBRARY_TAG_ICONS[tag] || '#';
    parts.push(`<button type="button" class="lib-chip ${libraryActiveTag === tag ? 'active' : ''}" onclick="setLibraryTag('${escapeHtml(tag)}')">${icon} #${escapeHtml(tag)} <span class="count">${count}</span></button>`);
  });
  row.innerHTML = parts.join('');
}

function createLibraryCard(c, isTop) {
  const score = libraryCodeScore(c);
  const likes = Array.isArray(c.likes) ? c.likes : [];
  const dislikes = Array.isArray(c.dislikes) ? c.dislikes : [];
  const hearts = Array.isArray(c.hearts) ? c.hearts : [];
  const me = currentUser?.username;
  const liked = me && likes.includes(me);
  const disliked = me && dislikes.includes(me);
  const hearted = me && hearts.includes(me);
  const canHeart = currentUser && currentUser.hasTik;
  const isOwner = me && c.author?.username === me;
  const authorUser = ensureUserExists(c.author?.username || 'anon', {
    fullname: c.author?.fullname,
    avatarUrl: c.author?.avatarUrl
  });
  const tagsHTML = (c.tags || []).map(t => `<span class="lib-tag-pill">#${escapeHtml(t)}</span>`).join('');
  return `<article class="lib-code-card ${isTop ? 'gold' : ''}" data-id="${escapeHtml(c.id)}">
    ${isTop ? `<div class="lib-gold-banner"><i class="fa-solid fa-crown"></i> Lider</div>` : ''}
    <div class="lib-card-header">
      <div class="min-w-0 flex-1">
        <div class="lib-card-title">${escapeHtml(c.title)}</div>
        <div class="flex flex-wrap gap-1 mt-1">${tagsHTML}</div>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="copyLibraryCode('${escapeHtml(c.id)}')" class="px-2.5 py-1.5 bg-slate-800 hover:bg-violet-600 text-slate-300 hover:text-white text-[10px] font-bold rounded-lg transition"><i class="fa-regular fa-copy mr-1"></i>Kopyala</button>
        ${isOwner ? `<button type="button" onclick="deleteLibraryCode('${escapeHtml(c.id)}')" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 flex items-center justify-center transition" title="Sil"><i class="fa-solid fa-trash text-[10px]"></i></button>` : ''}
      </div>
    </div>
    <pre class="lib-code-block custom-scrollbar">${escapeHtml(c.code)}</pre>
    <div class="lib-card-footer">
      <div class="flex items-center gap-2 min-w-0 cursor-pointer" onclick="openPublicProfileModal('${escapeHtml(c.author?.username || '')}')">
        <div class="w-6 h-6 shrink-0">${renderAvatar(authorUser, 'w-6 h-6 text-[9px]')}</div>
        <span class="text-[10px] text-slate-400 truncate"><strong class="text-slate-300">${escapeHtml(c.author?.fullname || c.author?.username || 'Anonim')}</strong></span>
        ${c.author?.hasTik ? showTikBadge(ensureUserExists(c.author.username, c.author)) : ''}
      </div>
      <div class="flex items-center gap-1 flex-wrap">
        <button type="button" class="lib-vote-btn ${liked ? 'active-up' : ''}" onclick="voteLibraryCode('${escapeHtml(c.id)}','like')" title="+1"><i class="fa-solid fa-thumbs-up"></i>+1</button>
        <button type="button" class="lib-vote-btn ${disliked ? 'active-down' : ''}" onclick="voteLibraryCode('${escapeHtml(c.id)}','dislike')" title="-1"><i class="fa-solid fa-thumbs-down"></i>-1</button>
        <button type="button" class="lib-vote-btn ${hearted ? 'active-heart' : ''}" onclick="voteLibraryCode('${escapeHtml(c.id)}','heart')" title="Kalp +5 (Tik gerekli)" ${!canHeart ? 'disabled' : ''}><i class="fa-solid fa-heart"></i>+5</button>
        <span class="lib-score-badge"><i class="fa-solid fa-star text-[9px]"></i> ${score}</span>
      </div>
    </div>
  </article>`;
}

function renderLibrary() {
  const container = $('library-container');
  if (!container) return;
  const list = getFilteredLibraryCodes();
  renderLibraryChips();
  renderLibraryStats(list);

  // sort button styles
  ['score','new','title'].forEach(s => {
    const btn = $(`lib-sort-${s}`);
    if (!btn) return;
    if (librarySort === s) {
      btn.className = 'px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-violet-600 text-white';
    } else {
      btn.className = 'px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-400 hover:text-white';
    }
  });

  if (list.length === 0) {
    container.innerHTML = `<div class="col-span-full p-10 text-center text-slate-500 text-xs bg-slate-900 border border-dashed border-slate-800 rounded-xl">
      <div class="text-3xl mb-2">📭</div>
      <div class="font-semibold text-slate-300 mb-1">${(codesDb||[]).length === 0 ? 'Henüz kod eklenmemiş' : 'Sonuç bulunamadı'}</div>
      <p class="mb-3">${(codesDb||[]).length === 0 ? 'İlk kodu sen paylaş, topluluğa katkıda bulun!' : 'Farklı bir arama veya etiket dene.'}</p>
      ${(codesDb||[]).length === 0 ? '<button onclick="openLibraryAddModal()" class="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold rounded-lg">Kod Ekle</button>' : ''}
    </div>`;
    return;
  }
  let maxScore = -Infinity, topId = null;
  list.forEach(c => {
    const s = libraryCodeScore(c);
    if (s > maxScore) { maxScore = s; topId = c.id; }
  });
  if (maxScore <= 0) topId = null;
  container.innerHTML = list.map(c => createLibraryCard(c, c.id === topId)).join('');
}

function setLibrarySort(sort) {
  librarySort = sort;
  renderLibrary();
}
function setLibraryTag(tag) {
  libraryActiveTag = tag;
  renderLibrary();
}
function filterLibrarySearch() {
  const inp = $('library-search');
  libraryQuery = inp ? inp.value : '';
  renderLibrary();
}

async function copyLibraryCode(id) {
  const c = codesDb.find(x => x.id === id);
  if (!c) return;
  try {
    await navigator.clipboard.writeText(c.code);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = c.code; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    ta.remove();
  }
  showToast('Kod panoya kopyalandı.', 'success');
}

async function voteLibraryCode(id, type) {
  if (!currentUser) return;
  if (isBanned()) { showToast('Banlıyken oy veremezsin.', 'error'); return; }
  const c = codesDb.find(x => x.id === id);
  if (!c) return;
  if (!Array.isArray(c.likes)) c.likes = [];
  if (!Array.isArray(c.dislikes)) c.dislikes = [];
  if (!Array.isArray(c.hearts)) c.hearts = [];
  const me = currentUser.username;

  if (type === 'heart') {
    if (!currentUser.hasTik) { showToast('Kalp sadece Tik sahiplerine özel!', 'warning'); return; }
    if (c.hearts.includes(me)) c.hearts = c.hearts.filter(u => u !== me);
    else c.hearts.push(me);
  } else if (type === 'like') {
    if (c.likes.includes(me)) c.likes = c.likes.filter(u => u !== me);
    else {
      c.likes.push(me);
      c.dislikes = c.dislikes.filter(u => u !== me);
    }
  } else if (type === 'dislike') {
    if (c.dislikes.includes(me)) c.dislikes = c.dislikes.filter(u => u !== me);
    else {
      c.dislikes.push(me);
      c.likes = c.likes.filter(u => u !== me);
    }
  }
  await saveCodesToDB();
  await saveCodeToFirebase(c);
  renderLibrary();
}

async function deleteLibraryCode(id) {
  if (!currentUser) return;
  const c = codesDb.find(x => x.id === id);
  if (!c || c.author?.username !== currentUser.username) {
    showToast('Sadece kendi kodlarını silebilirsin.', 'warning');
    return;
  }
  if (!confirm('Bu kodu kalıcı olarak silmek istiyor musun?')) return;
  codesDb = codesDb.filter(x => x.id !== id);
  await saveCodesToDB();
  await removeCodeFromFirebase(id);
  renderLibrary();
  showToast('Kod silindi.', 'success');
}

function openLibraryAddModal() {
  if (!currentUser) return;
  if (isBanned()) { showToast('Banlıyken kod paylaşamazsın.', 'error'); return; }
  librarySelectedTags = new Set();
  const title = $('lib-inp-title'); if (title) title.value = '';
  const code = $('lib-inp-code'); if (code) code.value = '';
  const cc = $('lib-char-count'); if (cc) cc.innerText = '0 karakter';
  const ts = $('lib-tag-search'); if (ts) ts.value = '';
  renderLibraryTagPicker();
  validateLibraryForm();
  const preview = $('library-user-preview');
  if (preview) {
    preview.innerHTML = `<div class="w-7 h-7 shrink-0">${renderAvatar(currentUser, 'w-7 h-7 text-[10px]')}</div>
      <span>Paylaşan: <strong class="text-white">${escapeHtml(currentUser.fullname || currentUser.username)}</strong> @${escapeHtml(currentUser.username)} ${showTikBadge(currentUser)}</span>`;
  }
  const m = $('library-add-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function closeLibraryAddModal() {
  const m = $('library-add-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
}
function renderLibraryTagPicker() {
  const picker = $('lib-tag-picker');
  if (!picker) return;
  const q = ($('lib-tag-search')?.value || '').trim().toLowerCase();
  const parts = [];
  LIBRARY_TAGS.forEach(tag => {
    if (q && !tag.toLowerCase().includes(q)) return;
    const sel = librarySelectedTags.has(tag) ? 'selected' : '';
    const icon = LIBRARY_TAG_ICONS[tag] || '#';
    parts.push(`<span class="lib-tag-option ${sel}" data-tag="${tag}" onclick="toggleLibraryTag('${tag}')">${icon} #${tag}</span>`);
  });
  picker.innerHTML = parts.length ? parts.join('') : '<span class="text-[11px] text-slate-500 italic p-1">Etiket bulunamadı</span>';
}
function filterLibraryTagPicker() { renderLibraryTagPicker(); }
function toggleLibraryTag(tag) {
  if (librarySelectedTags.has(tag)) librarySelectedTags.delete(tag);
  else librarySelectedTags.add(tag);
  renderLibraryTagPicker();
  validateLibraryForm();
}
function validateLibraryForm() {
  const title = ($('lib-inp-title')?.value || '').trim();
  const code = ($('lib-inp-code')?.value || '').trim();
  const btn = $('lib-submit-btn');
  if (btn) btn.disabled = !(title && code && librarySelectedTags.size > 0);
}
async function submitLibraryCode() {
  if (!currentUser) return;
  if (isBanned()) { showToast('Banlıyken kod paylaşamazsın.', 'error'); return; }
  const title = ($('lib-inp-title')?.value || '').trim();
  const codeText = ($('lib-inp-code')?.value || '').trim();
  const tags = [...librarySelectedTags];
  if (!title || !codeText || tags.length === 0) {
    showToast('Başlık, kod ve en az bir etiket gerekli.', 'warning');
    return;
  }
  if (codeText.length > 50000) {
    showToast('Kod çok uzun (max 50.000 karakter).', 'warning');
    return;
  }
  const newCode = {
    id: 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title,
    code: codeText,
    tags,
    author: {
      username: currentUser.username,
      fullname: currentUser.fullname || currentUser.username,
      avatarUrl: currentUser.avatarUrl || null,
      hasTik: !!currentUser.hasTik,
      tikRengi: currentUser.tikRengi || null,
      color: currentUser.color || 'bg-blue-600'
    },
    likes: [],
    dislikes: [],
    hearts: [],
    createdAt: Date.now()
  };
  codesDb.push(newCode);
  await saveCodesToDB();
  await saveCodeToFirebase(newCode);
  closeLibraryAddModal();
  librarySort = 'new';
  libraryActiveTag = 'all';
  libraryQuery = '';
  const search = $('library-search'); if (search) search.value = '';
  renderLibrary();
  showToast('Kod paylaşıldı! 🎉', 'success');
}

// Live input handlers for library form
document.addEventListener('input', function(e) {
  if (e.target && e.target.id === 'lib-inp-code') {
    const cc = $('lib-char-count');
    if (cc) cc.innerText = e.target.value.length + ' karakter';
    validateLibraryForm();
  }
  if (e.target && e.target.id === 'lib-inp-title') validateLibraryForm();
});


// ============================================================
// GLOBAL BINDINGS
// ============================================================

// ============================================================
// v3.6 — MSZ AI + BOOT + CANVAS + CODE POSTS
// ============================================================

// ---- BOOT SCREEN ----
function hideBootScreen() {
  const screen = document.getElementById('boot-screen');
  if (!screen) return;
  screen.classList.add('hidden');
  screen.style.display = 'none';
  screen.style.pointerEvents = 'none';
  screen.style.opacity = '0';
  document.querySelectorAll('.boot-particle').forEach(el => el.remove());
}

/** Boot animasyonu index.html inline script'te. Burada sadece kapat. */
function runBootSequence() {
  return Promise.resolve();
}


// ---- CODE FILES IN COMPOSER ----
function handlePostCodeSelect(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;
  const readers = files.map(file => new Promise(res => {
    const r = new FileReader();
    r.onload = () => res({ name: file.name, content: String(r.result || '') });
    r.onerror = () => res(null);
    r.readAsText(file);
  }));
  Promise.all(readers).then(results => {
    results.filter(Boolean).forEach(f => {
      if (!pendingCodeFiles.find(x => x.name === f.name)) pendingCodeFiles.push(f);
    });
    renderPostCodePreview();
    event.target.value = '';
  });
}
function renderPostCodePreview() {
  const box = $('post-code-preview');
  if (!box) return;
  if (!pendingCodeFiles.length) {
    box.classList.add('hidden'); box.style.display = 'none'; box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden'); box.style.display = 'block';
  box.innerHTML = `<div class="flex items-center justify-between mb-1"><span class="text-[10px] text-emerald-400 font-semibold"><i class="fa-solid fa-code mr-1"></i>${pendingCodeFiles.length} dosya</span>
    <button type="button" onclick="clearPendingCodeFiles()" class="text-[10px] text-slate-500 hover:text-red-400">Temizle</button></div>
    ${pendingCodeFiles.map((f,i) => `<span class="code-chip">${escapeHtml(f.name)} <button type="button" onclick="removePendingCodeFile(${i})" class="text-slate-500 hover:text-red-400 ml-1">×</button></span>`).join('')}`;
}
function removePendingCodeFile(i) {
  pendingCodeFiles.splice(i, 1);
  renderPostCodePreview();
}
function clearPendingCodeFiles() {
  pendingCodeFiles = [];
  renderPostCodePreview();
}

// ---- CODE POST RENDER + DOWNLOAD / RUN ----
function renderCodePostBlock(post) {
  if (!post.codeFiles || !post.codeFiles.length) return '';
  const files = post.codeFiles;
  const id = post.id;
  return `<div class="code-post-box mt-2">
    <div class="code-post-header">
      <span class="text-[11px] font-semibold text-emerald-400"><i class="fa-solid fa-code mr-1"></i> Kod Paketi</span>
      <span class="text-[10px] text-slate-500">${files.length} dosya</span>
    </div>
    <div class="code-post-files">${files.map(f => `<span class="code-file-chip">${escapeHtml(f.name)}</span>`).join('')}</div>
    <div class="code-post-actions">
      <button class="btn-code-dl" onclick="requestCodeDownload('${id}')"><i class="fa-solid fa-download"></i> İndir</button>
      <button class="btn-code-run" onclick="runCodeInCanvas('${id}')"><i class="fa-solid fa-play"></i> Çalıştır</button>
    </div>
  </div>`;
}
function requestCodeDownload(postId) {
  const post = postsDb.find(p => p.id === postId);
  if (!post || !post.codeFiles) return;
  pendingDownloadFiles = post.codeFiles;
  const m = $('code-download-modal');
  if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
}
function cancelCodeDownload() {
  pendingDownloadFiles = null;
  const m = $('code-download-modal');
  if (m) { m.classList.add('hidden'); m.style.display = 'none'; }
}
function confirmCodeDownload() {
  if (!pendingDownloadFiles) { cancelCodeDownload(); return; }
  if (pendingDownloadFiles.length > 1) {
    downloadBlob(buildZip(pendingDownloadFiles.map(f => ({ name: f.name || 'file.txt', content: f.content }))), 'msz-kod-paketi.zip');
    showToast('📦 Dosyalar ZIP olarak indirildi.', 'success');
  } else {
    const f = pendingDownloadFiles[0];
    downloadBlob(new Blob([f.content], { type: 'text/plain;charset=utf-8' }), f.name || 'file.txt');
    showToast('Dosya indirildi.', 'success');
  }
  cancelCodeDownload();
}
function runCodeInCanvas(postId) {
  const post = postsDb.find(p => p.id === postId);
  if (!post || !post.codeFiles) return;
  canvasFiles = post.codeFiles.map(f => ({ name: f.name, content: f.content }));
  canvasActiveFile = 0;
  switchTab('canvas');
  renderCanvasUI();
  setTimeout(() => runCanvas(), 200);
  showToast('Kod Canvas\'a yüklendi.', 'success');
}

// ---- CANVAS ----
function renderCanvasUI() {
  const tabs = $('canvas-file-tabs');
  const editor = $('canvas-editor');
  if (!tabs || !editor) return;
  if (!canvasFiles.length) {
    canvasFiles = [{ name: 'index.html', content: '' }];
    canvasActiveFile = 0;
  }
  if (canvasActiveFile >= canvasFiles.length) canvasActiveFile = 0;
  tabs.innerHTML = canvasFiles.map((f, i) =>
    `<button type="button" class="canvas-file-tab ${i === canvasActiveFile ? 'active' : ''}" onclick="canvasSelectFile(${i})">${escapeHtml(f.name)}
      ${canvasFiles.length > 1 ? `<span class="tab-close" onclick="event.stopPropagation();canvasRemoveFile(${i})">×</span>` : ''}</button>`
  ).join('');
  editor.value = canvasFiles[canvasActiveFile].content;
  editor.oninput = () => {
    if (canvasFiles[canvasActiveFile]) canvasFiles[canvasActiveFile].content = editor.value;
  };
  // drop support
  const pane = editor.parentElement;
  if (pane && !pane._dropBound) {
    pane._dropBound = true;
    pane.addEventListener('dragover', e => { e.preventDefault(); $('canvas-drop-overlay')?.classList.remove('hidden'); });
    pane.addEventListener('dragleave', () => $('canvas-drop-overlay')?.classList.add('hidden'));
    pane.addEventListener('drop', e => {
      e.preventDefault();
      $('canvas-drop-overlay')?.classList.add('hidden');
      const files = Array.from(e.dataTransfer.files || []);
      files.forEach(file => {
        const r = new FileReader();
        r.onload = () => {
          const name = file.name;
          const existing = canvasFiles.findIndex(x => x.name === name);
          if (existing >= 0) canvasFiles[existing].content = String(r.result);
          else canvasFiles.push({ name, content: String(r.result) });
          canvasActiveFile = existing >= 0 ? existing : canvasFiles.length - 1;
          renderCanvasUI();
        };
        r.readAsText(file);
      });
    });
  }
}
function canvasSelectFile(i) {
  const editor = $('canvas-editor');
  if (editor && canvasFiles[canvasActiveFile]) canvasFiles[canvasActiveFile].content = editor.value;
  canvasActiveFile = i;
  renderCanvasUI();
}
function canvasAddFile() {
  const name = prompt('Dosya adı (örn: style.css, script.js, index.html):', 'style.css');
  if (!name) return;
  if (canvasFiles.find(f => f.name === name)) { showToast('Bu isimde dosya var.', 'warning'); return; }
  canvasFiles.push({ name, content: '' });
  canvasActiveFile = canvasFiles.length - 1;
  renderCanvasUI();
}
function canvasRemoveFile(i) {
  if (canvasFiles.length <= 1) { showToast('En az bir dosya gerekli.', 'warning'); return; }
  canvasFiles.splice(i, 1);
  if (canvasActiveFile >= canvasFiles.length) canvasActiveFile = canvasFiles.length - 1;
  renderCanvasUI();
}
function canvasClearAll() {
  if (!confirm('Tüm dosyalar silinsin mi?')) return;
  canvasFiles = [{ name: 'index.html', content: '' }];
  canvasActiveFile = 0;
  renderCanvasUI();
  const prev = $('canvas-preview');
  if (prev) prev.srcdoc = '';
}
function runCanvas() {
  const editor = $('canvas-editor');
  if (editor && canvasFiles[canvasActiveFile]) canvasFiles[canvasActiveFile].content = editor.value;
  let html = '', css = '', js = '';
  canvasFiles.forEach(f => {
    const n = f.name.toLowerCase();
    if (n.endsWith('.html') || n.endsWith('.htm')) html += f.content + '\n';
    else if (n.endsWith('.css')) css += f.content + '\n';
    else if (n.endsWith('.js')) js += f.content + '\n';
  });
  // single-file mode: if only one html and no separate css/js, use as-is
  if (canvasFiles.length === 1 && (canvasFiles[0].name.toLowerCase().endsWith('.html') || canvasFiles[0].name.toLowerCase().endsWith('.htm'))) {
    const prev = $('canvas-preview');
    if (prev) prev.srcdoc = canvasFiles[0].content;
    return;
  }
  // multi-file: inject
  if (!html.trim()) {
    html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Canvas</title></head><body></body></html>`;
  }
  // inject css/js into html
  let out = html;
  if (css.trim()) {
    if (out.includes('</head>')) out = out.replace('</head>', `<style>${css}</style></head>`);
    else out = `<style>${css}</style>` + out;
  }
  if (js.trim()) {
    if (out.includes('</body>')) out = out.replace('</body>', `<script>${js}<\/script></body>`);
    else out = out + `<script>${js}<\/script>`;
  }
  const prev = $('canvas-preview');
  if (prev) prev.srcdoc = out;
}
// ---- ZIP (bağımsız, kütüphanesiz) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function buildZip(files) {
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [], central = [];
  let offset = 0;
  files.forEach(f => {
    const name = enc.encode(f.name);
    const data = enc.encode(f.content || '');
    const crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(8, 0, true); lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
    ch.setUint16(28, name.length, true); ch.setUint16(30, 0, true); ch.setUint16(32, 0, true);
    ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + data.length;
  });
  let centralSize = 0;
  central.forEach(c => { centralSize += c.length; });
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(4, 0, true); end.setUint16(6, 0, true);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true); end.setUint32(16, offset, true); end.setUint16(20, 0, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}
function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
function canvasDownloadZip() {
  const editor = $('canvas-editor');
  if (editor && canvasFiles[canvasActiveFile]) canvasFiles[canvasActiveFile].content = editor.value;
  const files = canvasFiles.filter(f => (f.name || '').trim());
  if (!files.length) { showToast('İndirilecek dosya yok.', 'warning'); return; }
  const d = new Date();
  downloadBlob(buildZip(files), `msz-canvas-${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}.zip`);
  showToast(`📦 ${files.length} dosya ZIP olarak indirildi.`, 'success');
}
function canvasOpenPreviewFullscreen() {
  const prev = $('canvas-preview');
  if (!prev) return;
  const old = $('canvas-fullscreen'); if (old) old.remove();
  const wrap = document.createElement('div');
  wrap.id = 'canvas-fullscreen';
  wrap.className = 'fixed inset-0 z-[110] bg-slate-950 flex flex-col';
  wrap.innerHTML = `<div class="flex items-center justify-between p-2 border-b border-slate-800 shrink-0"><span class="text-xs font-semibold text-slate-300"><i class="fa-solid fa-expand mr-1"></i>Önizleme</span><button type="button" id="canvas-fs-close" class="w-8 h-8 rounded-lg bg-red-600 hover:bg-red-500 text-white flex items-center justify-center"><i class="fa-solid fa-xmark text-xs"></i></button></div>`;
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms');
  f.className = 'flex-1 w-full bg-white border-0';
  f.srcdoc = prev.srcdoc || '<p style="font-family:sans-serif;padding:1rem">Önizleme boş. Önce Çalıştır.</p>';
  wrap.appendChild(f);
  document.body.appendChild(wrap);
  wrap.querySelector('#canvas-fs-close').onclick = () => wrap.remove();
}


Object.assign(window, {
  signInWithGoogle, handleLogin, handleRegister, logout, switchAuthTab,
  sendPasswordReset, openForgotPasswordModal, closeForgotPasswordModal,
  openChangePasswordModal, closeChangePasswordModal, changePassword,
  openDeleteAccountModal, closeDeleteAccountModal, deleteAccount,
  switchTab, handleBannedClick, toggleHamburgerMenu, closeHamburgerMenu,
  toggleSettingsDropdown, toggleAnimations,
  closeModal, closeNotificationModal, clearAllNotifications, closeBanWarningModal,
  openFollowersModal, closeFollowersModal, openFollowingModal, closeFollowingModal,
  openFollowersModalFromPublic, openFollowingModalFromPublic,
  openCreateGroupModal, closeCreateGroupModal, createGroup, openGroupDetail,
  closeGroupDetailModal, joinGroup, leaveGroup, deleteGroup, switchGroupTab, sendGroupChatMessage,
  submitPost, toggleLike, toggleComments, submitComment, deleteComment, deletePost,
  handlePostMediaSelect, removePostMedia, openMediaLightbox,
  openEmojiPanel, closeEmojiPanel, insertEmoji,
  selectChatUser, openChatUserProfile, sendDirectMessage, startReply, cancelReply,
  deleteDmMessage, sendFileAttachment, toggleMicRecording, cancelMicRecording,
  stopAndSendMicRecording, filterDmSearch, startDirectMessageWith,
  sendDmRequest, acceptDmRequest, rejectDmRequest, closeDmRequestModal, openDmRequestModal,
  openPublicProfileModal, closePublicProfileModal, toggleFollowPublicUser,
  messagePublicUser, openEditProfileModal, closeEditProfileModal,
  handleAvatarSelect, saveProfileChanges, toggleFollowUser, applyNeonColor,
  openTikModal, closeTikModal, closeTikTermsModal, closeTikTermsAndContinue,
  handleTikButtonClick, tikKontrolEt, closeTikGoster,
  openModBanModal, closeModBanModal, confirmModBan,
  openModDeletePostModal, closeModDeletePostModal, confirmModDeletePost,
  modUnbanUser, modRemoveTik, filterModUserSearch,
  openGame, closeGameModal, openGameInNewTab, toggleGameFullscreen,
  openAddGameModal, closeAddGameModal, submitUserGame, openMyGamesView, showAllGames,
  voteGame, deleteUserGame, playUserGame,
  openSafeLink, openNotificationModal,
  handlePostCodeSelect, clearPendingCodeFiles, removePendingCodeFile,
  requestCodeDownload, cancelCodeDownload, confirmCodeDownload, runCodeInCanvas,
  openScheduleModal, closeScheduleModal, applySchedule, resetSchedule, cancelScheduledPost, publishScheduledNow, canvasDownloadZip,
  renderCanvasUI, canvasSelectFile, canvasAddFile, canvasRemoveFile, canvasClearAll, runCanvas, canvasOpenPreviewFullscreen,
  renderLibrary, setLibrarySort, setLibraryTag, filterLibrarySearch, copyLibraryCode, voteLibraryCode, deleteLibraryCode,
  openLibraryAddModal, closeLibraryAddModal, filterLibraryTagPicker, toggleLibraryTag, submitLibraryCode, validateLibraryForm
});

// ============================================================
// INIT
// ============================================================
window.addEventListener('DOMContentLoaded', async () => {
  // Boot ekranını index.html içindeki animasyon kendisi kapatır.

  try {
    await openDatabase();
    const data = await loadAllFromDB();
    if (data) {
      usersDb = data.users || {};
      postsDb = (data.posts || []).map(normalizePost).filter(Boolean);
      commentsDb = data.comments || [];
      dmsDb = data.messages || [];
      groupsDb = data.groups || [];
      dmRequestsDb = data.dmReqs || [];
      bannedUsers = data.bans || [];
      gamesDb = data.games || [];
      codesDb = data.codes || [];
      scheduledDb = data.scheduled || [];
      Object.values(usersDb).forEach(u => { if (typeof u.postCount !== 'number') u.postCount = postsDb.filter(p => p.author?.username === u.username).length; });
      await saveUsersToDB();
    }
  } catch(err) { console.error('DB hatası:', err); }

  loadAnimationSettings();

  // Ülke select'lerini doldur
  const regCountry = $('reg-country');
  if (regCountry) {
    regCountry.innerHTML = `<option value="">Ülke seç (zorunlu)...</option>` + buildCountrySelectOptions('');
  }
  const editCountry = $('edit-country');
  if (editCountry) {
    editCountry.innerHTML = `<option value="">Ülke seç (zorunlu)...</option>` + buildCountrySelectOptions('');
  }

  const tabLoginBtn = document.getElementById('tab-login-btn');
  const tabRegBtn = document.getElementById('tab-register-btn');
  if (tabLoginBtn) tabLoginBtn.addEventListener('click', (e) => { e.preventDefault(); switchAuthTab('login'); });
  if (tabRegBtn) tabRegBtn.addEventListener('click', (e) => { e.preventDefault(); switchAuthTab('register'); });

  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  if (loginForm) loginForm.addEventListener('submit', (e) => { e.preventDefault(); handleLogin(e); });
  if (regForm) regForm.addEventListener('submit', (e) => { e.preventDefault(); handleRegister(e); });

  const postInput = $('post-input');
  if (postInput) {
    postInput.addEventListener('input', (e) => {
      e.target.style.height = 'auto';
      e.target.style.height = Math.min(e.target.scrollHeight, 300) + 'px';
      const counter = $('char-counter');
      if (counter) counter.innerText = `${e.target.value.length} / 280`;
    });
    postInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitPost(); }
    });
  }
  const dmInput = $('dm-input-text');
  if (dmInput) {
    dmInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('dm-form').dispatchEvent(new Event('submit')); }
    });
  }
  const groupChatInput = $('group-chat-input');
  if (groupChatInput) {
    groupChatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendGroupChatMessage(); }
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.target?.id?.startsWith('comment-input-') && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitComment(e.target.id.replace('comment-input-', ''));
    }
  });

  const savedUsername = localStorage.getItem('sp_social_username');
  localStorage.removeItem('sp_social_password');
  if (savedUsername) {
    const lu = $('login-username');
    if (lu) lu.value = savedUsername;
    const rm = $('remember-me');
    if (rm) rm.checked = true;
  }
  // Kullanıcı oyunlarını Firebase'den çek
  try {
    const remoteGames = await loadGamesFromFirebase();
    if (remoteGames.length) {
      const map = new Map();
      gamesDb.forEach(g => map.set(g.id, g));
      remoteGames.forEach(g => map.set(g.id, g));
      gamesDb = Array.from(map.values());
      await saveGamesToDB();
    }
  } catch (e) { console.warn('games fb load', e); }

  try {
    const remoteCodes = await loadCodesFromFirebase();
    if (remoteCodes.length) {
      const map = new Map();
      codesDb.forEach(c => map.set(c.id, c));
      remoteCodes.forEach(c => map.set(c.id, c));
      codesDb = Array.from(map.values());
      await saveCodesToDB();
    }
  } catch (e) { console.warn('codes fb load', e); }

  onAuthStateChanged(auth, async fbUser => {
    if (!fbUser || currentUser) return;
    const username = (fbUser.email || '').split('@')[0].toLowerCase();
    if (!username) return;
    let user = usersDb[username] || Object.values(usersDb).find(u => u.firebaseUid === fbUser.uid);
    if (!user) user = ensureUserExists(username, { fullname: fbUser.displayName || username, avatarUrl: fbUser.photoURL || null });
    user.firebaseUid = fbUser.uid;
    if (!user.followers) user.followers = [];
    if (!user.following) user.following = [];
    if (typeof user.postCount !== 'number') user.postCount = postsDb.filter(p => p.author?.username === user.username).length;
    usersDb[user.username] = user;
    currentUser = user;
    sessionStorage.setItem('sp_social_active_user', user.username);
    await saveUsersToDB();
    await launchMainApp();
  });
});
