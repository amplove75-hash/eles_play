// 반과 학생 정보를 저장하는 곳. config.js에 Firebase 설정이 있으면 서버에, 없으면 이 브라우저에만 저장한다.
import { firebaseConfig } from './config.js';

const LEN = 6, V = '12.0.0';
export const newCode = () => {
  // 000000~999999 를 고르게 뽑는다
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= 4294000000);
  return String(a[0] % 1000000).padStart(LEN, '0');
};
const uid = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => b.toString(16).padStart(2, '0')).join('');
export const title = c => `${c.school} ${c.grade}학년${c.room ? ` ${c.room}반` : ''}`;

// ---------- 연습 모드 ----------
const localStore = () => {
  const KEY = 'eles_classes', subs = new Set();
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = d => { localStorage.setItem(KEY, JSON.stringify(d)); subs.forEach(f => f()); };
  addEventListener('storage', e => e.key === KEY && subs.forEach(f => f()));
  const sub = f => { subs.add(f); f(); return () => subs.delete(f); };
  return {
    mode: 'local',
    onTeacher(cb) { cb({ name: '연습 모드' }); },
    async signIn() {}, async signOut() {},
    async createClass({ school, grade, room }) {
      const d = read(); let code; do code = newCode(); while (d[code]);
      d[code] = { school, grade, room, open: true, at: Date.now(), members: {} }; write(d); return code;
    },
    watchClasses: cb => sub(() => cb(Object.entries(read()).map(([code, c]) => ({ ...c, code })).sort((a, b) => b.at - a.at))),
    watchMembers: (code, cb) => sub(() => cb(Object.entries(read()[code]?.members || {}).map(([id, m]) => ({ ...m, id })).sort((a, b) => a.at - b.at))),
    async setOpen(code, open) { const d = read(); if (d[code]) { d[code].open = open; write(d); } },
    async removeMember(code, id) { const d = read(); delete d[code]?.members[id]; write(d); },
    async removeClass(code) { const d = read(); delete d[code]; write(d); },
    async getClass(code) { return read()[code] || null; },
    async hall(code) { return Object.values(read()[code]?.members || {}); },
    async join(code, nick) { const d = read(), id = uid(); d[code].members[id] = { nick, stars: 0, plays: 0, at: Date.now() }; write(d); return id; },
    async progress(code, id, stars, plays) { const d = read(), m = d[code]?.members[id]; if (m) { Object.assign(m, { stars, plays }); write(d); } }
  };
};

// ---------- Firebase ----------
const fireStore = async () => {
  const at = n => import(`https://www.gstatic.com/firebasejs/${V}/firebase-${n}.js`);
  const [{ initializeApp }, A, F] = await Promise.all([at('app'), at('auth'), at('firestore')]);
  const app = initializeApp(firebaseConfig), auth = A.getAuth(app), db = F.getFirestore(app);
  const cls = code => F.doc(db, 'classes', code), mem = code => F.collection(db, 'classes', code, 'members');
  const ms = t => t?.toMillis?.() ?? Date.now();
  // 학생은 이메일 없이 익명으로 연결한다
  const guest = async () => { await auth.authStateReady(); if (!auth.currentUser) await A.signInAnonymously(auth); return auth.currentUser.uid; };
  return {
    mode: 'firebase',
    onTeacher(cb) { A.onAuthStateChanged(auth, u => cb(u && !u.isAnonymous ? { name: u.displayName || u.email } : null)); },
    async signIn() { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await A.signInWithPopup(auth, p); },
    signOut: () => A.signOut(auth),
    async createClass({ school, grade, room }) {
      for (let i = 0; i < 8; i++) {
        const code = newCode();
        const ok = await F.runTransaction(db, async t => {
          if ((await t.get(cls(code))).exists()) return false; // 이미 쓰는 비밀번호면 다시 뽑는다
          t.set(cls(code), { school, grade, room, open: true, owner: auth.currentUser.uid, at: F.serverTimestamp() });
          return true;
        });
        if (ok) return code;
      }
      throw Error('code');
    },
    watchClasses: (cb, bad) => F.onSnapshot(F.query(F.collection(db, 'classes'), F.where('owner', '==', auth.currentUser.uid)),
      s => cb(s.docs.map(d => ({ ...d.data(), code: d.id, at: ms(d.data().at) })).sort((a, b) => b.at - a.at)), bad),
    watchMembers: (code, cb, bad) => F.onSnapshot(mem(code), s => cb(s.docs.map(d => ({ ...d.data(), id: d.id, at: ms(d.data().at) })).sort((a, b) => a.at - b.at)), bad),
    setOpen: (code, open) => F.updateDoc(cls(code), { open }),
    removeMember: (code, id) => F.deleteDoc(F.doc(mem(code), id)),
    async removeClass(code) {
      await F.updateDoc(cls(code), { open: false }); // 지우는 동안 새로 들어오지 못하게
      const s = await F.getDocs(mem(code));
      for (let i = 0; i < s.docs.length; i += 400) { const b = F.writeBatch(db); s.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); }
      await F.deleteDoc(cls(code));
    },
    async getClass(code) { await guest(); const s = await F.getDoc(cls(code)); return s.exists() ? s.data() : null; },
    async hall(code) { await guest(); return (await F.getDocs(mem(code))).docs.map(d => d.data()); },
    async join(code, nick) { const u = await guest(); return (await F.addDoc(mem(code), { nick, uid: u, stars: 0, plays: 0, at: F.serverTimestamp() })).id; },
    async progress(code, id, stars, plays) { await guest(); await F.updateDoc(F.doc(mem(code), id), { stars, plays }); }
  };
};
export const openStore = async () => firebaseConfig ? fireStore() : localStore();

// ---------- 들어온 학생 (브라우저를 닫으면 사라진다) ----------
const SK = 'eles_me';
export const session = {
  get() { try { return JSON.parse(sessionStorage.getItem(SK)); } catch { return null; } },
  set(v) { try { v ? sessionStorage.setItem(SK, JSON.stringify(v)) : sessionStorage.removeItem(SK); } catch {} }
};
