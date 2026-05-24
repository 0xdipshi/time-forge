import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db, onAuthStateChangedSimulated } from '../lib/firebase';

interface AuthContextType {
  user: any | null;
  profile: any | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChangedSimulated(async (user) => {
      setUser(user);
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const localProfileKey = `profile_${user.uid}`;
        
        // Initial fetch then listen
        const loadProfile = async () => {
          try {
            console.log('Fetching initial profile for:', user.uid);
            const docSnap = await getDoc(userRef);
            if (docSnap.exists()) {
              const data = docSnap.data();
              localStorage.setItem(localProfileKey, JSON.stringify(data));
              setProfile(data);
              setLoading(false);
            } else {
              console.log('Profile does not exist, creating for:', user.uid);
              const newProfile = {
                uid: user.uid,
                name: user.displayName || 'Anonymous',
                email: user.email,
                avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
                time_balance: 5.0,
                time_earned: 0.0,
                bio: '',
                rating: 5.0,
                createdAt: serverTimestamp()
              };
              try {
                await setDoc(userRef, newProfile);
              } catch (writeErr) {
                console.warn('Could not register profile on backend Firestore, saving locally:', writeErr);
              }
              localStorage.setItem(localProfileKey, JSON.stringify(newProfile));
              setProfile(newProfile);
              setLoading(false);
            }
          } catch (err) {
            console.warn('Error fetching/creating profile on firestore. Loading local profile:', err);
            // Fallback load
            let fallback: any = null;
            try {
              const stored = localStorage.getItem(localProfileKey);
              if (stored) {
                fallback = JSON.parse(stored);
              }
            } catch {}
            
            if (!fallback) {
              fallback = {
                uid: user.uid,
                name: user.displayName || user.email?.split('@')[0] || 'Anonymous Forger',
                email: user.email,
                avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
                time_balance: 5.0,
                time_earned: 0.0,
                bio: 'A passionate enthusiast seeking to forge trades in the digital economy.',
                rating: 5.0,
                createdAt: new Date().toISOString()
              };
              localStorage.setItem(localProfileKey, JSON.stringify(fallback));
            }
            setProfile(fallback);
            setLoading(false);
          }
        };

        loadProfile();

        // Still listen for changes (updates to balance etc)
        let unsub = () => {};
        try {
          unsub = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              localStorage.setItem(localProfileKey, JSON.stringify(data));
              setProfile(data);
            }
          }, (error) => {
            console.warn('Profile snapshot error (listening):', error.code, error.message);
            // Ensure we keep local profile set
            const stored = localStorage.getItem(localProfileKey);
            if (stored) {
              try {
                setProfile(JSON.parse(stored));
              } catch {}
            }
          });
        } catch (e) {
          console.warn('Could not subscribe to profile changes:', e);
        }

        return () => unsub();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    const handleProfileUpdate = () => {
      if (user) {
        const localProfileKey = `profile_${user.uid}`;
        try {
          const stored = localStorage.getItem(localProfileKey);
          if (stored) {
            setProfile(JSON.parse(stored));
          }
        } catch (err) {
          console.warn('Failed to reload local profile:', err);
        }
      }
    };

    window.addEventListener('timeforge_profile_updated', handleProfileUpdate);
    return () => {
      window.removeEventListener('timeforge_profile_updated', handleProfileUpdate);
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
