// Stand-in for src/firebase.js so unit tests can import feature modules in Node.
const noop = () => {};
export const initializeApp = noop;
export const getAuth = noop;
export const onAuthStateChanged = noop;
export const createUserWithEmailAndPassword = noop;
export const signInWithEmailAndPassword = noop;
export const signOut = noop;
export const connectAuthEmulator = noop;
export const sendPasswordResetEmail = noop;
export const sendEmailVerification = noop;
export const deleteUser = noop;
export const reauthenticateWithCredential = noop;
export const reauthenticateWithPopup = noop;
export const signInWithPopup = noop;
export class GoogleAuthProvider {}
export class EmailAuthProvider {}
export const initializeFirestore = noop;
export const persistentLocalCache = noop;
export const connectFirestoreEmulator = noop;
export const doc = noop;
export const onSnapshot = noop;
export const setDoc = noop;
export const getDoc = noop;
export const getDocFromServer = noop;
export const getDocs = noop;
export const collection = noop;
export const updateDoc = noop;
export const deleteDoc = noop;
export const deleteField = noop;
export const serverTimestamp = noop;
export const arrayUnion = noop;
export const arrayRemove = noop;
export const query = noop;
export const where = noop;
export const writeBatch = noop;
export const increment = noop;
export const runTransaction = noop;
export const waitForPendingWrites = noop;
