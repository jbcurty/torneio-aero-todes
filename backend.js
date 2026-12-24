import config from './config.js?v=2';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator,
  collection, doc, getDoc, setDoc, deleteDoc, onSnapshot} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {getAuth, connectAuthEmulator, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

if (!config.apiKey || !config.projectId) throw new Error('config');
const app = initializeApp(config);
const fs = initializeFirestore(app, {localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})});
const auth = getAuth(app);
auth.languageCode = 'pt-BR';
if (config.emulator) { // só para testes locais
  connectFirestoreEmulator(fs, '127.0.0.1', 8080);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true});
}

// Sem sinal, o Firestore guarda a gravação no aparelho e envia depois.
// Por isso a página espera no máximo 4 segundos pela confirmação.
const write = p => { p.catch(e => console.error(e)); return Promise.race([p, new Promise(r => setTimeout(r, 4000))]); };

export default {
  db: {
    doc: path => ({set: d => write(setDoc(doc(fs, path), d)), delete: () => write(deleteDoc(doc(fs, path)))}),
    collection: name => ({onSnapshot: (next, error) => onSnapshot(collection(fs, name), {includeMetadataChanges: true}, next, error)})
  },
  onUser: cb => onAuthStateChanged(auth, async u => {
    if (!u) return cb({email: '', org: false});
    let org = false;
    try { org = (await getDoc(doc(fs, 'admins', u.email))).exists(); } catch (e) { console.error(e); }
    cb({email: u.email, org});
  }),
  toggle: () => auth.currentUser ? signOut(auth) : signInWithPopup(auth, new GoogleAuthProvider()),
  auth
};
