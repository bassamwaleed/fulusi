// Stand-in for src/firebase.js so unit tests can import feature modules in Node.
// Every export records its call and runs an override the test installs, so a test
// can make runTransaction throw or updateDoc succeed without a real Firebase.
const noop = () => {};
const box = (globalThis.__fbStub = globalThis.__fbStub || { calls: [], over: {} });
const mk = (name) => (...args) => {
  box.calls.push({ name, args });
  const f = box.over[name];
  return f ? f(...args) : undefined;
};
export const fbCalls = () => box.calls;
export const fbReset = () => { box.calls.length = 0; box.over = {}; };
export const fbStub = (name, fn) => { box.over[name] = fn; };

export const initializeApp = noop;
export const getAuth = noop;
export const onAuthStateChanged = noop;
export const createUserWithEmailAndPassword = noop;
export const signInWithEmailAndPassword = noop;
export const signOut = noop;
export const connectAuthEmulator = noop;
export const sendPasswordResetEmail = noop;
export const sendEmailVerification = noop;
export const deleteUser = mk('deleteUser');
export const reauthenticateWithCredential = mk('reauthenticateWithCredential');
export const reauthenticateWithPopup = mk('reauthenticateWithPopup');
export const signInWithPopup = noop;
export class GoogleAuthProvider {}
export class EmailAuthProvider { static credential(email, password) { return { providerId: 'password', email, password }; } }
export const initializeFirestore = noop;
export const persistentLocalCache = noop;
export const connectFirestoreEmulator = noop;
export const doc = mk('doc');
export const onSnapshot = mk('onSnapshot');
export const setDoc = mk('setDoc');
export const getDoc = mk('getDoc');
export const getDocFromServer = mk('getDocFromServer');
export const getDocs = mk('getDocs');
export const collection = mk('collection');
export const updateDoc = mk('updateDoc');
export const deleteDoc = mk('deleteDoc');
export const deleteField = mk('deleteField');
export const serverTimestamp = mk('serverTimestamp');
export const arrayUnion = mk('arrayUnion');
export const arrayRemove = mk('arrayRemove');
export const query = mk('query');
export const where = mk('where');
export const writeBatch = mk('writeBatch');
export const increment = mk('increment');
export const runTransaction = mk('runTransaction');
export const waitForPendingWrites = mk('waitForPendingWrites');
