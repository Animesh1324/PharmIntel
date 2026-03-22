// Firebase compatibility entrypoint.
// Single global instances are initialized in src/config/firebase.ts.

export {
  default as app,
  auth,
  googleAuthProvider,
  getDb,
  checkFirebaseConnection,
} from '../config/firebase';
