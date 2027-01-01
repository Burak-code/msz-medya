// ============================================================
// MSZ MEDYA v3.11 — HYBRID CORE (Firebase + MQTT)
// Firebase (Auth + Realtime DB) ve MQTT ile ilgili HER ŞEY burada.
// script.js sadece buradaki fonksiyonları import edip kullanır.
//
//  • Firebase  = kalıcı veri (kaynak of truth)
//  • MQTT      = anlık bildirim / canlı yayın
//  • uids/{uid} = Firebase hesabı → kullanıcı adı eşlemesi
//    (çık-gir yapınca aynı hesabın ikinci kez açılmasını engeller)
//  • Realtime DB kuralları database.rules.json dosyasındadır
//    (Firebase konsolunda Rules sekmesine yapıştırılır).
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, updatePassword, setPersistence,
  browserLocalPersistence, browserSessionPersistence, onAuthStateChanged,
  EmailAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup,
  deleteUser, signOut
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  getDatabase, ref, set, get, onValue, remove,
  query, orderByChild, limitToLast, endBefore
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-database.js";

// ============================================================
// KONFİG
// ============================================================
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

export const BROKER_URL = 'wss://broker.emqx.io:8084/mqtt';
export const TOPIC_PREFIX = 'social_pulse_net_v3/';
export const TOPICS = {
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

const LOCAL_EMAIL_DOMAIN = 'mszmedya.local';

// ============================================================
// KÜÇÜK YARDIMCILAR
// ============================================================
/** undefined değerleri temizle (Firebase undefined kabul etmez) */
function clean(obj) { return JSON.parse(JSON.stringify(obj)); }
function listFrom(snap) { return snap.exists() ? Object.values(snap.val()).filter(Boolean) : []; }

/** v3.11: HTML'e basılacak kullanıcı metni için kaçış (XSS koruması) */
export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Kullanıcı adını Firebase-güvenli hale getir: a-z 0-9 _ */
export function sanitizeUsername(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 30);
}
export function isValidUsername(s) { return /^[a-z0-9_]{2,30}$/.test(String(s || '')); }

// ============================================================
// v3.11: ÇEVRİMDIŞI KUYRUK (outbox)
// Yazma ağ yokken ya da zaman aşımına uğrarsa localStorage'a alınır,
// bağlantı gelince yeniden denenir. Yetki hataları kuyruğa alınmaz.
// Tüm yazmalar tam değer (set) veya silme olduğu için tekrar denemek güvenlidir.
// ============================================================
const OUTBOX_KEY = 'msz_outbox_v1';
const OUTBOX_MAX = 500;
const WRITE_TIMEOUT_MS = 8000;
let outboxBusy = false;

function outboxLoad() { try { return JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]'); } catch (e) { return []; } }
function outboxSave(q) { try { localStorage.setItem(OUTBOX_KEY, JSON.stringify(q.slice(-OUTBOX_MAX))); } catch (e) {} }
export function outboxCount() { return outboxLoad().length; }

function outboxEnqueue(op, path, value) {
  const q = outboxLoad().filter(x => x.path !== path); // aynı yol → son yazma kazanır
  q.push({ op, path, value, t: Date.now() });
  outboxSave(q);
}
function outboxDrop(path) {
  const q = outboxLoad();
  const r = q.filter(x => x.path !== path);
  if (r.length !== q.length) outboxSave(r);
}

function withTimeout(promise) {
  let timer;
  const t = new Promise((_, rej) => {
    timer = setTimeout(() => { const e = new Error('timeout'); e.code = 'core/timeout'; rej(e); }, WRITE_TIMEOUT_MS);
  });
  return Promise.race([promise, t]).finally(() => clearTimeout(timer));
}
function isOnline() { return typeof navigator === 'undefined' || navigator.onLine !== false; }
function isTransient(e) {
  if (e && e.code === 'core/timeout') return true;
  const msg = String((e && e.message) || '');
  return !/permission/i.test(msg) && /network|offline|unavailable|timeout/i.test(msg);
}

async function writeOp(op, path, value) {
  if (!isOnline()) { outboxEnqueue(op, path, value); return false; }
  try {
    const p = op === 'set' ? set(ref(rtdb, path), value) : remove(ref(rtdb, path));
    await withTimeout(p);
    outboxDrop(path);
    return true;
  } catch (e) {
    if (isTransient(e)) outboxEnqueue(op, path, value);
    else console.error('[core] yazma reddedildi:', path, e);
    return false;
  }
}
async function put(path, value, label) {
  const ok = await writeOp('set', path, clean(value));
  if (!ok) console.warn('[core] ' + (label || path) + ' kuyruğa alındı veya reddedildi');
  return ok;
}
async function del(path) { return writeOp('remove', path, null); }

/** Bekleyen yazmaları sırayla gönderir. Kalıcı hatalar düşer, geçici olanlar kalır. */
export async function flushOutbox() {
  if (outboxBusy || !isOnline()) return outboxCount();
  outboxBusy = true;
  try {
    const q = outboxLoad();
    const rest = [];
    for (const item of q) {
      try {
        const p = item.op === 'set' ? set(ref(rtdb, item.path), item.value) : remove(ref(rtdb, item.path));
        await withTimeout(p);
      } catch (e) {
        if (isTransient(e)) rest.push(item);
      }
    }
    // Gönderim sırasında eklenen yeni kayıtları koru
    const cur = outboxLoad();
    const isOld = x => q.some(y => y.path === x.path && y.t === x.t);
    const added = cur.filter(x => !isOld(x));
    const keptOld = rest.filter(r => !added.some(a => a.path === r.path));
    outboxSave([...keptOld, ...added]);
  } finally {
    outboxBusy = false;
  }
  return outboxCount();
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { flushOutbox(); });
  setTimeout(() => { flushOutbox(); }, 3000);
}

// ============================================================
// FIREBASE AUTH
// ============================================================
export function emailForUsername(username) { return username + '@' + LOCAL_EMAIL_DOMAIN; }
export function fbCurrentUser() { return auth.currentUser; }
export function fbOnAuthChange(cb) { return onAuthStateChanged(auth, cb); }

export async function fbRegister(username, password) {
  const cred = await createUserWithEmailAndPassword(auth, emailForUsername(username), password);
  return cred.user;
}
export async function fbLogin(username, password, remember) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  const cred = await signInWithEmailAndPassword(auth, emailForUsername(username), password);
  return cred.user;
}
export async function fbGoogleLogin() {
  await setPersistence(auth, browserLocalPersistence);
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}
export async function fbSignOut() {
  try { await signOut(auth); } catch (e) {}
}
export async function fbSendPasswordReset(email) {
  await sendPasswordResetEmail(auth, email);
}
function hasPasswordProvider(u) { return (u.providerData || []).some(p => p.providerId === 'password'); }

async function fbReauth(password) {
  const u = auth.currentUser;
  if (!u) throw Object.assign(new Error('Oturum yok'), { code: 'app/no-session' });
  if (hasPasswordProvider(u)) {
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password));
  } else {
    await reauthenticateWithPopup(u, googleProvider);
  }
}
export async function fbChangePassword(currentPassword, newPassword) {
  const u = auth.currentUser;
  if (!u) throw Object.assign(new Error('Oturum yok'), { code: 'app/no-session' });
  if (!hasPasswordProvider(u)) throw Object.assign(new Error('Google hesabında şifre yok'), { code: 'app/no-password' });
  await fbReauth(currentPassword);
  await updatePassword(u, newPassword);
}
/** Hesap silme 2 adım: önce yeniden doğrula, (veriler silinsin), sonra Auth hesabını sil */
export async function fbReauthenticate(password) { await fbReauth(password); }
export async function fbDeleteCurrentUser() {
  const u = auth.currentUser;
  if (!u) throw Object.assign(new Error('Oturum yok'), { code: 'app/no-session' });
  await del('uids/' + u.uid);
  await deleteUser(u);
}

/**
 * Firebase hesabı → kullanıcı adı. HER giriş yolu (şifre / Google / oturum geri yükleme)
 * aynı fonksiyonu kullanır, böylece aynı hesap için ikinci bir kullanıcı oluşmaz.
 */
export async function resolveUsername(fbUser) {
  const uid = fbUser.uid;
  try {
    const s = await get(ref(rtdb, 'uids/' + uid));
    if (s.exists() && isValidUsername(s.val())) return s.val();
  } catch (e) {}

  const email = (fbUser.email || '').toLowerCase();
  let name;
  if (email.endsWith('@' + LOCAL_EMAIL_DOMAIN)) {
    name = email.split('@')[0];
  } else {
    name = sanitizeUsername(email.split('@')[0]);
    if (name.length < 2) name = 'user_' + uid.slice(0, 6).toLowerCase();
    try {
      const s = await get(ref(rtdb, 'users/' + name));
      if (s.exists()) {
        const other = s.val();
        // Aynı isim başka bir hesaba aitse çakışmayı önle
        if (other && other.firebaseUid && other.firebaseUid !== uid) {
          name = (name.slice(0, 24) + '_' + uid.slice(0, 4)).toLowerCase();
        }
      }
    } catch (e) {}
  }
  try { await set(ref(rtdb, 'uids/' + uid), name); } catch (e) {}
  return name;
}

// ============================================================
// FIREBASE VERİ: KULLANICI
// ============================================================
export async function saveUserToFirebase(user) {
  if (!user?.username) return false;
  return put('users/' + user.username, {
    username: user.username,
    fullname: user.fullname || user.username,
    bio: user.bio || '',
    color: user.color || 'bg-blue-600',
    avatarUrl: user.avatarUrl || null,
    followers: user.followers || [],
    following: user.following || [],
    neonColor: user.neonColor || null,
    hasTik: !!user.hasTik,
    tikRengi: user.tikRengi || null,
    postCount: typeof user.postCount === 'number' ? user.postCount : 0,
    privacy: user.privacy || 'public',
    dmPolicy: user.dmPolicy || 'request',
    links: Array.isArray(user.links) ? user.links : [],
    country: user.country || null,
    birthDate: user.birthDate || null,
    firebaseUid: user.firebaseUid || null,
    joinedAt: user.joinedAt || new Date().toISOString(),
    lastSeen: new Date().toISOString()
  }, 'user');
}
export async function loadUserFromFirebase(username) {
  try {
    const snap = await get(ref(rtdb, 'users/' + username));
    return snap.exists() ? snap.val() : null;
  } catch (e) { return null; }
}
export async function removeUserFromFirebase(username) {
  try { return await del('users/' + username); } catch (e) { return false; }
}

// ============================================================
// FIREBASE VERİ: POST / YORUM
// ============================================================
export const savePostToFirebase = (post) => put('posts/' + post.id, post, 'post');
export const deletePostFromFirebase = (postId) => del('posts/' + postId);
export const saveCommentToFirebase = (c) => put(`comments/${c.postId}/${c.id}`, c, 'yorum');
export const removeCommentFromFirebase = (postId, commentId) => del(`comments/${postId}/${commentId}`);

// ============================================================
// FIREBASE VERİ: DM / İSTEK
// ============================================================
function getChatId(a, b) { return [a, b].sort().join('_'); }
export const saveDmToFirebase = (msg) => put(`dms/${getChatId(msg.sender, msg.recipient)}/${msg.id}`, msg, 'dm');
export const removeDmFromFirebase = (msg) => del(`dms/${getChatId(msg.sender, msg.recipient)}/${msg.id}`);
export const saveDmRequestToFirebase = (req) => put('dm_requests/' + req.id, req, 'dm isteği');

/** Sadece verilen partnerlerle olan sohbetleri çeker (kurallara uygun, tüm dms okunmaz) */
/** v3.11: sayfalı gönderi. before = son gösterilen gönderinin createdAt değeri (ISO). */
export async function fetchPostsPage(before, n = 20) {
  const parts = [orderByChild('createdAt')];
  if (before) parts.push(endBefore(before));
  parts.push(limitToLast(n));
  try {
    const s = await get(query(ref(rtdb, 'posts'), ...parts));
    const arr = listFrom(s);
    arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return arr;
  } catch (e) { return null; }
}

export async function fetchDmsForPartners(username, partners) {
  const out = [];
  for (const p of partners) {
    if (!p || p === username) continue;
    const chatId = [username, p].sort().join('_');
    try {
      const s = await get(query(ref(rtdb, 'dms/' + chatId), orderByChild('timestamp'), limitToLast(100)));
      out.push(...listFrom(s));
    } catch (e) {}
  }
  out.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return out.slice(0, 300);
}

// ============================================================
// FIREBASE VERİ: GRUP / GRUP SOHBETİ
// ============================================================
export const saveGroupToFirebase = (g) => put('groups/' + g.id, g, 'grup');
export async function removeGroupFromFirebase(id) {
  await del('groups/' + id);
  await del('group_chats/' + id);
}
export const saveGroupChatMsgToFirebase = (groupId, msg) => put(`group_chats/${groupId}/${msg.id}`, msg, 'grup mesajı');
export async function loadGroupChatsFromFirebase(groupId) {
  try {
    const snap = await get(ref(rtdb, 'group_chats/' + groupId));
    const msgs = listFrom(snap);
    msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    return msgs;
  } catch (e) { return []; }
}

// ============================================================
// FIREBASE VERİ: BAN / OYUN / KOD
// ============================================================
export const saveBanToFirebase = (ban) => put('bans/' + ban.username, ban, 'ban');
export const removeBanFromFirebase = (username) => del('bans/' + username);
export const saveGameToFirebase = (game) => put('games/' + game.id, game, 'oyun');
export const removeGameFromFirebase = (id) => del('games/' + id);
export const saveCodeToFirebase = (code) => put('codes/' + code.id, code, 'kod');
export const removeCodeFromFirebase = (id) => del('codes/' + id);

// ============================================================
// FIREBASE: TOPLU YÜKLEME (giriş sonrası)
// Her alan başarısız olursa null döner → script yerel veriyi korur
// ============================================================
export async function fetchAllFromFirebase(username, postLimit = 100) {
  const safe = async (fn, label) => {
    try { return await fn(); }
    catch (e) { console.warn('[core] ' + label + ' yüklenemedi:', e); return null; }
  };
  const [users, posts, comments, groups, bans, dmReqs, games, codes] = await Promise.all([
    safe(async () => { const s = await get(ref(rtdb, 'users')); return s.exists() ? s.val() : {}; }, 'users'),
    safe(async () => {
      // Tüm gönderiler yerine sadece en yeni postLimit adet çekilir
      const s = await get(query(ref(rtdb, 'posts'), orderByChild('createdAt'), limitToLast(postLimit)));
      const arr = listFrom(s);
      arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return arr;
    }, 'posts'),
    safe(async () => {
      const s = await get(ref(rtdb, 'comments'));
      const all = [];
      if (s.exists()) {
        const data = s.val();
        for (const pid in data) for (const cid in data[pid]) all.push(data[pid][cid]);
      }
      return all;
    }, 'comments'),
    safe(async () => listFrom(await get(ref(rtdb, 'groups'))), 'groups'),
    safe(async () => listFrom(await get(ref(rtdb, 'bans'))), 'bans'),
    safe(async () => listFrom(await get(ref(rtdb, 'dm_requests'))), 'dm_requests'),
    safe(async () => listFrom(await get(ref(rtdb, 'games'))).filter(g => g.id), 'games'),
    safe(async () => listFrom(await get(ref(rtdb, 'codes'))).filter(c => c.id), 'codes')
  ]);
  // dms: kurallar tüm düğümü okumayı engeller; script.js fetchDmsForPartners ile yükler
  return { users, posts, comments, groups, bans, dmReqs, dms: [], games, codes };
}

// ============================================================
// FIREBASE: CANLI DİNLEME
// ============================================================
/** Postlar değişince cb(rawPostArray) çağrılır. Dönen fonksiyon aboneliği kapatır. */
export function subscribePostsRealtime(cb) {
  return onValue(ref(rtdb, 'posts'), (snap) => {
    // Boş düğümde de çağır: başka cihazda silinen postlar yerelden de kalksın
    cb(snap.exists() ? Object.values(snap.val()).filter(Boolean) : []);
  }, (err) => console.warn('[core] posts dinleme hatası:', err));
}
/** Grup sohbeti: cb(sortedMessages) */
export function subscribeGroupChatRealtime(groupId, cb) {
  return onValue(ref(rtdb, 'group_chats/' + groupId), (snap) => {
    const msgs = listFrom(snap);
    msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    cb(msgs);
  }, (err) => console.warn('[core] grup sohbeti dinleme hatası:', err));
}

// ============================================================
// MQTT
// ============================================================
let mqttClient = null;
let mqttOpts = null;              // son bağlantı ayarları (yeniden bağlanma için)
let mqttAttempt = 0;
let mqttRetryTimer = null;
const RETRY_MAX_MS = 30000;
const seenIds = new Set();        // v3.11: aynı yeni-kayıt mesajının ikinci kez işlenmesini önler
const SEEN_MAX = 2000;

export function isMqttLive() { return !!(mqttClient && mqttClient.connected); }

function isDuplicate(data) {
  if (!data || typeof data.type !== 'string') return false;
  if (!/^(NEW_|DIRECT_MESSAGE)/.test(data.type)) return false;
  const id = data.message?.id || data.post?.id || data.comment?.id || data.request?.id || data.group?.id || data.game?.id;
  if (!id) return false;
  const key = data.type + ':' + id;
  if (seenIds.has(key)) return true;
  seenIds.add(key);
  if (seenIds.size > SEEN_MAX) seenIds.delete(seenIds.values().next().value);
  return false;
}

function closeClient() {
  if (mqttClient) { const c = mqttClient; mqttClient = null; try { c.end(true); } catch (e) {} }
}

/** v3.11: üstel geri çekilme (1s, 2s, 4s … en fazla 30s) */
function scheduleMqttRetry() {
  if (!mqttOpts || mqttRetryTimer) return;
  const delay = Math.min(RETRY_MAX_MS, 1000 * Math.pow(2, mqttAttempt));
  mqttAttempt++;
  mqttOpts.onStatus?.('reconnecting');
  mqttRetryTimer = setTimeout(() => {
    mqttRetryTimer = null;
    if (mqttOpts) openMqtt(mqttOpts);
  }, delay);
}

function openMqtt(opts) {
  closeClient();
  const lib = globalThis.mqtt;
  if (!lib) { opts.onStatus?.('error'); return null; }
  let client;
  try {
    // reconnectPeriod 0: yeniden bağlanmayı kendi backoff mantığımız yönetir
    client = lib.connect(BROKER_URL, {
      clientId: opts.clientId, clean: true, connectTimeout: 10000, reconnectPeriod: 0, keepalive: 60
    });
  } catch (e) { opts.onStatus?.('error'); scheduleMqttRetry(); return null; }
  mqttClient = client;

  client.on('connect', () => {
    if (client !== mqttClient) return;
    mqttAttempt = 0;
    (opts.topics || []).forEach(t => client.subscribe(t));
    opts.onStatus?.('connected');
    flushOutbox();
    opts.onConnect?.();
  });
  client.on('message', (topic, payload) => {
    if (client !== mqttClient) return;
    try {
      const data = JSON.parse(payload.toString());
      if (isDuplicate(data)) return;
      opts.onMessage?.(topic, data);
    } catch (e) {}
  });
  client.on('error', () => { if (client === mqttClient) opts.onStatus?.('error'); });
  client.on('offline', () => { if (client === mqttClient) opts.onStatus?.('offline'); });
  client.on('close', () => {
    if (client !== mqttClient) return;
    opts.onStatus?.('offline');
    scheduleMqttRetry();
  });
  return client;
}

/**
 * opts: { clientId, topics: [], onConnect(), onStatus(state), onMessage(topic, data) }
 * state: 'connected' | 'offline' | 'reconnecting' | 'error'
 */
export function mqttConnect(opts) {
  mqttDisconnect(); // çift bağlantıyı engelle
  mqttOpts = opts;
  mqttAttempt = 0;
  return openMqtt(opts);
}

/** payload obje de olabilir string de. Bağlı değilse false döner. */
export function mqttPublish(topic, payload) {
  if (!isMqttLive()) return false;
  try {
    mqttClient.publish(topic, typeof payload === 'string' ? payload : JSON.stringify(payload));
    return true;
  } catch (e) { return false; }
}
export function mqttSubscribe(topic) { if (isMqttLive()) mqttClient.subscribe(topic); }
export function mqttUnsubscribe(topic) { if (isMqttLive()) mqttClient.unsubscribe(topic); }
export function mqttDisconnect() {
  mqttOpts = null;                 // kullanıcı kapattıysa yeniden bağlanma yok
  if (mqttRetryTimer) { clearTimeout(mqttRetryTimer); mqttRetryTimer = null; }
  closeClient();
}

console.log('%c[MSZ] HYBRID CORE v3.11 yüklendi (Firebase + MQTT)', 'color:#06b6d4;font-weight:bold');

// v3.9: şikayet / anket / yazıyor-görüldü
export const mszSet = (p, v) => put(p, v, p);
export const mszDel = (p) => del(p);
export const mszWatch = (p, cb) => onValue(ref(rtdb, p), s => cb(s.val() || {}), e => console.warn('[core] ' + p + ' okunamadı (kurallar?)', e));
