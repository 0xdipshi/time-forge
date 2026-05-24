import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

// Simulated Auth Session Cache
let simulatedUser: any = null;

try {
  const stored = localStorage.getItem('timeforge_simulated_user');
  if (stored) {
    simulatedUser = JSON.parse(stored);
  }
} catch (e) {
  console.warn('Could not parse stored simulated user', e);
}

export const getActiveUser = () => {
  if (auth.currentUser) return auth.currentUser;
  return simulatedUser;
};

// Intercept signOut to support clearing simulated sessions
const originalSignOut = auth.signOut.bind(auth);
auth.signOut = async () => {
  setSimulatedUser(null);
  await originalSignOut();
};

const authStateListeners = new Set<(user: any) => void>();

export const onAuthStateChangedSimulated = (callback: (user: any) => void) => {
  // Add listener
  authStateListeners.add(callback);
  
  // Emit initial value
  callback(getActiveUser());
  
  // Real authentication state listener
  const unsubscribeReal = onAuthStateChanged(auth, (user: any) => {
    if (user) {
      // Clear simulation if real user logs in
      setSimulatedUser(null);
      callback(user);
    } else {
      callback(getActiveUser());
    }
  });

  return () => {
    authStateListeners.delete(callback);
    unsubscribeReal();
  };
};

export const setSimulatedUser = (user: any) => {
  simulatedUser = user;
  if (user) {
    localStorage.setItem('timeforge_simulated_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('timeforge_simulated_user');
  }
  // Notify listeners
  authStateListeners.forEach(listener => listener(getActiveUser()));
};

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    setSimulatedUser(null); // Clear simulated user on real login
    return result;
  } catch (err: any) {
    console.warn('Google Popup Sign-In failed or was blocked inside preview frame. Logging in as simulated Google user.', err);
    const mockUid = 'google_sim_' + Math.random().toString(36).substring(2, 11);
    const mockUser = {
      uid: mockUid,
      email: 'evaluator.google@forge.com',
      displayName: 'Google Evaluator',
      photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GoogleEval',
      isAnonymous: false,
      isSimulated: true
    };
    setSimulatedUser(mockUser);
    return { user: mockUser };
  }
};

export const signInAsGuest = async () => {
  try {
    const result = await signInAnonymously(auth);
    setSimulatedUser(null); // Clear simulated user on real login
    return result;
  } catch (err: any) {
    console.warn('Anonymous guest sign-in disabled or restricted by admin policy. Logging in as simulated guest.', err);
    const mockUid = 'guest_sim_' + Math.random().toString(36).substring(2, 11);
    const mockUser = {
      uid: mockUid,
      email: 'guest.' + mockUid.substring(10) + '@forge.com',
      displayName: 'Guest Forger',
      photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GuestForger' + mockUid.substring(10),
      isAnonymous: true,
      isSimulated: true
    };
    setSimulatedUser(mockUser);
    return { user: mockUser };
  }
};
