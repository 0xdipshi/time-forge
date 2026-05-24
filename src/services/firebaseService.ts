import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  getDoc,
  serverTimestamp,
  runTransaction,
  onSnapshot,
  orderBy
} from 'firebase/firestore';
import { db, auth, getActiveUser } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const activeUser = getActiveUser();
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: activeUser?.uid,
      email: activeUser?.email,
    },
    operationType,
    path
  };
  console.warn(`Firestore Error caught during ${operationType} on path ${path}:`, errInfo.error);
  // Do NOT rethrow list errors to prevent crashing the views, and wrap all errors gracefully
}

// LocalStorage Backup Store
export const localStore = {
  get: (key: string): any[] => {
    try {
      const data = localStorage.getItem(`timeforge_local_${key}`);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  set: (key: string, data: any[]) => {
    try {
      localStorage.setItem(`timeforge_local_${key}`, JSON.stringify(data));
    } catch (e) {
      console.error(e);
    }
  },
  add: (key: string, item: any) => {
    const items = localStore.get(key);
    if (!items.some((x: any) => x.id === item.id)) {
      items.push(item);
      localStore.set(key, items);
    }
  },
  update: (key: string, id: string, updates: any) => {
    const items = localStore.get(key);
    const index = items.findIndex((x: any) => x.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      localStore.set(key, items);
    }
  }
};

const updateLocalUserBalance = (userId: string, delta: number) => {
  const activeUser = getActiveUser();
  if (activeUser && activeUser.uid === userId) {
    const key = `profile_${userId}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const profile = JSON.parse(stored);
        profile.time_balance = Number(((profile.time_balance || 0) + delta).toFixed(2));
        localStorage.setItem(key, JSON.stringify(profile));
        window.dispatchEvent(new Event('timeforge_profile_updated'));
      }
    } catch (e) {
      console.error(e);
    }
  }

  // Update in local users list
  const users = localStore.get('users');
  const index = users.findIndex((u: any) => u.id === userId || u.uid === userId);
  if (index !== -1) {
    users[index].time_balance = Number(((users[index].time_balance || 0) + delta).toFixed(2));
    localStore.set('users', users);
  }
};

// Fallback seed data if we don't have internet or permission
const FALLBACK_SKILLS = [
  {
    id: "system_skill_1",
    title: "High-Fidelity UI Design & Systems",
    description: "Expert level Figma mentorship including auto-layout mastery and component system architecture.",
    hourly_rate: 1.5,
    category: "Design",
    ownerName: "Elena V.",
    ownerId: "system_forge_elena",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena"
  },
  {
    id: "system_skill_2",
    title: "Full-Stack React Architecture",
    description: "Deep dive into performance optimization, custom hooks, and scalable backend integrations.",
    hourly_rate: 2.0,
    category: "Development",
    ownerName: "Marcus J.",
    ownerId: "system_forge_marcus",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus"
  },
  {
    id: "system_skill_3",
    title: "Product Growth Strategy",
    description: "Learn how to build viral loops and retention engines for your SaaS product.",
    hourly_rate: 3.0,
    category: "Strategy",
    ownerName: "Sarah L.",
    ownerId: "system_forge_sarah",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
  },
  {
    id: "system_skill_4",
    title: "Vibe Branding & Layouts",
    description: "Designing gorgeous, distinctive light-mode layout systems using Inter fonts and clean colors.",
    hourly_rate: 1.5,
    category: "Design",
    ownerName: "Kaito M.",
    ownerId: "system_forge_kaito",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kaito"
  }
];

const FALLBACK_USERS = [
  { id: "system_forge_elena", name: "Elena V.", bio: "Design lead at a top fintech. Here to forge the next gen of UI designers.", time_balance: 15.5, time_earned: 42.0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena" },
  { id: "system_forge_marcus", name: "Marcus J.", bio: "Open source contributor and performance nut. React/Node expert.", time_balance: 8.0, time_earned: 120.5, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus" },
  { id: "system_forge_sarah", name: "Sarah L.", bio: "Growth at unicorn scale. Passionate about community-led growth.", time_balance: 22.0, time_earned: 85.0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" },
  { id: "system_forge_kaito", name: "Kaito M.", bio: "Expert mobile designer and flutter widget interaction architect.", time_balance: 12.0, time_earned: 30.0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kaito" }
];

export const postSkill = async (skillData: any) => {
  const path = 'skills';
  const activeUser = getActiveUser();
  const skillId = 'local_ps_' + Math.random().toString(36).substring(2, 11);
  const newSkill = {
    id: skillId,
    ...skillData,
    ownerId: activeUser?.uid || 'anonymous',
    ownerName: activeUser?.displayName || 'Anonymous Forger',
    ownerAvatar: activeUser?.photoURL || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anon',
    createdAt: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(collection(db, path), {
      ...skillData,
      ownerId: activeUser?.uid || 'anonymous',
      ownerName: activeUser?.displayName || 'Anonymous',
      ownerAvatar: activeUser?.photoURL || '',
      createdAt: serverTimestamp()
    });
    const savedSkill = { ...newSkill, id: docRef.id };
    localStore.add('skills', savedSkill);
    return docRef;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    localStore.add('skills', newSkill);
    return { id: skillId };
  }
};

export const getSkills = async () => {
  const path = 'skills';
  try {
    const q = query(collection(db, path));
    const querySnapshot = await getDocs(q);
    const result = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    if (result && result.length > 0) {
      localStore.set('skills', result);
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    const cached = localStore.get('skills');
    if (cached && cached.length > 0) {
      return cached;
    }
    return FALLBACK_SKILLS;
  }
};

export const createBooking = async (skill: any, amount: number) => {
  const path = 'transactions';
  const activeUser = getActiveUser();
  if (!activeUser) throw new Error('Not authenticated');

  const txId = 'local_tx_' + Math.random().toString(36).substring(2, 11);
  const newTx = {
    id: txId,
    buyerId: activeUser.uid,
    sellerId: skill.ownerId,
    skillId: skill.id,
    skillTitle: skill.title,
    amount,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  try {
    const result = await runTransaction(db, async (transaction) => {
      const buyerRef = doc(db, 'users', activeUser.uid);
      const buyerDoc = await transaction.get(buyerRef);
      
      if (!buyerDoc.exists()) throw new Error('User profile not found');
      
      const currentBalance = buyerDoc.data().time_balance;
      if (currentBalance < amount) {
        throw new Error('Insufficient time credits');
      }

      // 1. Create transaction doc
      const txRef = doc(collection(db, 'transactions'));
      transaction.set(txRef, {
        buyerId: activeUser.uid,
        sellerId: skill.ownerId,
        skillId: skill.id,
        skillTitle: skill.title,
        amount,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      // 2. Subtract from buyer (Optimistic/Escrow simulation)
      transaction.update(buyerRef, {
        time_balance: Number((currentBalance - amount).toFixed(2))
      });

      // 3. Notify seller
      const notifRef = doc(collection(db, 'notifications'));
      transaction.set(notifRef, {
        userId: skill.ownerId,
        title: 'New Booking',
        message: `You have a new booking for ${skill.title}. A bridge has been forged in Communities.`,
        type: 'booking',
        read: false,
        createdAt: serverTimestamp()
      });

      // 4. Create chat
      const chatRef = doc(collection(db, 'chats'));
      transaction.set(chatRef, {
        participants: [activeUser.uid, skill.ownerId],
        lastMessage: `System: ${buyerDoc.data().name || 'A member'} booked your skill: ${skill.title}`,
        updatedAt: serverTimestamp()
      });

      return txRef.id;
    });

    localStore.add('transactions', { ...newTx, id: result });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    
    // Simulate Booking Math Locally
    console.log('Simulating booking locally...');
    
    // Check balance
    let currentBalance = 5.0;
    const localProfileKey = `profile_${activeUser.uid}`;
    try {
      const stored = localStorage.getItem(localProfileKey);
      if (stored) {
        currentBalance = JSON.parse(stored).time_balance || 5.0;
      }
    } catch {}

    if (currentBalance < amount) {
      throw new Error('Insufficient time credits');
    }

    // Subtract from buyer locally
    updateLocalUserBalance(activeUser.uid, -amount);

    // Save transaction
    localStore.add('transactions', newTx);

    // Create a local notification for seller
    localStore.add(`notifications_${skill.ownerId}`, {
      id: 'local_nt_' + Math.random().toString(36).substring(2, 11),
      userId: skill.ownerId,
      title: 'New Booking',
      message: `You have a new booking for ${skill.title}. A bridge has been forged in Communities (Offline).`,
      type: 'booking',
      read: false,
      createdAt: new Date().toISOString()
    });

    // Create local chat
    const chatId = 'local_chat_' + Math.random().toString(36).substring(2, 11);
    localStore.add('chats', {
      id: chatId,
      participants: [activeUser.uid, skill.ownerId],
      lastMessage: `System: A member booked your skill: ${skill.title}`,
      updatedAt: new Date().toISOString()
    });

    return txId;
  }
};

export const completeTransaction = async (txId: string) => {
  const path = `transactions/${txId}`;
  try {
    await runTransaction(db, async (transaction) => {
      const txRef = doc(db, 'transactions', txId);
      const txDoc = await transaction.get(txRef);
      
      if (!txDoc.exists()) throw new Error('Transaction not found');
      const txData = txDoc.data();
      
      if (txData.status !== 'pending' && txData.status !== 'active') {
        throw new Error('Transaction already processed');
      }

      const sellerRef = doc(db, 'users', txData.sellerId);
      const sellerDoc = await transaction.get(sellerRef);
      
      if (!sellerDoc.exists()) throw new Error('Seller not found');

      // 3. Update seller balance
      transaction.update(sellerRef, {
        time_balance: Number((sellerDoc.data().time_balance + txData.amount).toFixed(2))
      });

      // 4. Mark transaction as completed
      transaction.update(txRef, {
        status: 'completed',
        completedAt: serverTimestamp()
      });
    });

    localStore.update('transactions', txId, { status: 'completed' });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);

    // Fallback completion locally
    console.log('Completing transaction locally...');
    const localTxs = localStore.get('transactions');
    const tx = localTxs.find((t: any) => t.id === txId);
    if (tx && tx.status !== 'completed') {
      tx.status = 'completed';
      localStore.set('transactions', localTxs);

      // Award seller
      updateLocalUserBalance(tx.sellerId, tx.amount);
    }
  }
};

export const getAllUsers = async () => {
  const path = 'users';
  try {
    const q = query(collection(db, path));
    const snapshot = await getDocs(q);
    const result = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    if (result && result.length > 0) {
      localStore.set('users', result);
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    const cached = localStore.get('users');
    if (cached && cached.length > 0) return cached;
    return FALLBACK_USERS;
  }
};

export const getNotifications = (callback: (notifs: any[]) => void) => {
  const user = getActiveUser();
  if (!user) return () => {};
  const path = 'notifications';

  const localKey = `notifications_${user.uid}`;
  const fireCallbackWithLocal = () => {
    callback(localStore.get(localKey));
  };

  try {
    const q = query(
      collection(db, path), 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      localStore.set(localKey, notifs);
      callback(notifs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      fireCallbackWithLocal();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    fireCallbackWithLocal();
    return () => {};
  }
};

export const markNotificationRead = async (id: string) => {
  const path = 'notifications';
  try {
    await updateDoc(doc(db, path, id), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
  
  // Always mark locally
  const user = getActiveUser();
  if (user) {
    const localKey = `notifications_${user.uid}`;
    const items = localStore.get(localKey);
    const index = items.findIndex((x: any) => x.id === id);
    if (index !== -1) {
      items[index].read = true;
      localStore.set(localKey, items);
    }
  }
};

export const findOrCreateChat = async (otherUserId: string) => {
  const activeUser = getActiveUser();
  if (!activeUser) throw new Error('Not authenticated');
  const myId = activeUser.uid;
  const path = 'chats';
  const chatId = 'local_chat_' + Math.random().toString(36).substring(2, 11);
  
  try {
    const q = query(
      collection(db, path),
      where('participants', 'array-contains', myId)
    );
    const snapshot = await getDocs(q);
    const existingChat = snapshot.docs.find(doc => doc.data().participants.includes(otherUserId));
    
    if (existingChat) {
      return existingChat.id;
    }

    const newChatRef = await addDoc(collection(db, path), {
      participants: [myId, otherUserId],
      lastMessage: '',
      updatedAt: serverTimestamp()
    });
    return newChatRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    
    // Simulate locally
    const existingLocal = localStore.get('chats').find((c: any) => 
      c.participants.includes(myId) && c.participants.includes(otherUserId)
    );
    if (existingLocal) {
      return existingLocal.id;
    }

    localStore.add('chats', {
      id: chatId,
      participants: [myId, otherUserId],
      lastMessage: '',
      updatedAt: new Date().toISOString()
    });
    return chatId;
  }
};

export const sendMessage = async (chatId: string, text: string) => {
  const activeUser = getActiveUser();
  if (!activeUser) throw new Error('Not authenticated');
  const path = `chats/${chatId}/messages`;
  
  try {
    await addDoc(collection(db, path), {
      senderId: activeUser.uid,
      text,
      createdAt: serverTimestamp()
    });
    await updateDoc(doc(db, 'chats', chatId), {
      lastMessage: text,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  // Always save locally to ensure fast instant messaging
  const msg = {
    id: 'local_msg_' + Math.random().toString(36).substring(2, 11),
    senderId: activeUser.uid,
    text,
    createdAt: new Date().toISOString()
  };
  localStore.add(`messages_${chatId}`, msg);
  
  // Update last message in chats
  const localChats = localStore.get('chats');
  const chatIndex = localChats.findIndex((c: any) => c.id === chatId);
  if (chatIndex !== -1) {
    localChats[chatIndex].lastMessage = text;
    localChats[chatIndex].updatedAt = new Date().toISOString();
    localStore.set('chats', localChats);
  } else {
    // Chat doesn't exist locally, create it
    const otherId = chatId.split('_')[2] || 'system_recipient';
    localStore.add('chats', {
      id: chatId,
      participants: [activeUser.uid, otherId],
      lastMessage: text,
      updatedAt: new Date().toISOString()
    });
  }

  // Trigger snapshot dispatch event
  window.dispatchEvent(new CustomEvent('timeforge_messages_updated', { detail: { chatId } }));
};

export const getMessages = (chatId: string, callback: (msgs: any[]) => void) => {
  const path = `chats/${chatId}/messages`;
  const localKey = `messages_${chatId}`;
  
  const fireLocal = () => {
    callback(localStore.get(localKey));
  };

  // Set up window listener for instant updates
  const handleLocalUpdate = (e: Event) => {
    const detail = (e as CustomEvent)?.detail;
    if (detail && detail.chatId === chatId) {
      fireLocal();
    }
  };
  window.addEventListener('timeforge_messages_updated', handleLocalUpdate);

  try {
    const q = query(collection(db, path), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      localStore.set(localKey, msgs);
      callback(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      fireLocal();
    });

    return () => {
      unsub();
      window.removeEventListener('timeforge_messages_updated', handleLocalUpdate);
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    fireLocal();
    return () => {
      window.removeEventListener('timeforge_messages_updated', handleLocalUpdate);
    };
  }
};

export const getChats = (callback: (chats: any[]) => void) => {
  const user = getActiveUser();
  if (!user) return () => {};
  const path = 'chats';
  const localKey = 'chats';

  const fireLocal = () => {
    callback(localStore.get(localKey).filter((c: any) => c.participants.includes(user.uid)));
  };

  try {
    const q = query(
      collection(db, path), 
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const chats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Merge values
      const merged = [...chats];
      const local = localStore.get(localKey);
      local.forEach((lc: any) => {
        if (!merged.some(c => c.id === lc.id)) {
          merged.push(lc);
        }
      });
      localStore.set(localKey, merged);
      callback(merged.filter((c: any) => c.participants.includes(user.uid)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      fireLocal();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    fireLocal();
    return () => {};
  }
};

export const updateProfile = async (data: any) => {
  const user = getActiveUser();
  if (!user) throw new Error('Not authenticated');
  const path = `users/${user.uid}`;
  const localProfileKey = `profile_${user.uid}`;

  try {
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  // Always update locally
  try {
    const stored = localStorage.getItem(localProfileKey);
    let profileObj = stored ? JSON.parse(stored) : { uid: user.uid };
    profileObj = { ...profileObj, ...data, updatedAt: new Date().toISOString() };
    localStorage.setItem(localProfileKey, JSON.stringify(profileObj));
    window.dispatchEvent(new Event('timeforge_profile_updated'));
  } catch (e) {
    console.error(e);
  }
};

export const claimDailyBonus = async () => {
  const user = getActiveUser();
  if (!user) throw new Error('Not authenticated');
  const path = `users/${user.uid}`;
  const localProfileKey = `profile_${user.uid}`;
  
  try {
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await transaction.get(userRef);
      
      if (!userDoc.exists()) throw new Error('User not found');
      
      const data = userDoc.data();
      const lastClaim = data.lastBonusClaim?.toDate() || new Date(0);
      const now = new Date();
      
      if (now.getTime() - lastClaim.getTime() < 24 * 60 * 60 * 1000) {
        throw new Error('Claim available once every 24 hours.');
      }
      
      const currentBalance = data.time_balance || 0;
      transaction.update(userRef, {
        time_balance: Number((currentBalance + 1.0).toFixed(2)),
        lastBonusClaim: serverTimestamp()
      });

      // Log transaction
      const txRef = doc(collection(db, 'transactions'));
      transaction.set(txRef, {
        buyerId: 'SYSTEM',
        sellerId: user.uid,
        amount: 1.0,
        status: 'completed',
        skillTitle: 'Community Liquidity Grant',
        createdAt: serverTimestamp()
      });
    });

    // Sync local
    updateLocalUserBalance(user.uid, 1.0);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);

    // Simulate Daily Grant locally
    let lastClaimDate = new Date(0);
    try {
      const stored = localStorage.getItem(`last_grant_claim_${user.uid}`);
      if (stored) lastClaimDate = new Date(stored);
    } catch {}

    const now = new Date();
    if (now.getTime() - lastClaimDate.getTime() < 24 * 60 * 60 * 1000) {
      throw new Error('Claim available once every 24 hours. (Offline Mode)');
    }

    // Award 1.0 hour
    updateLocalUserBalance(user.uid, 1.0);
    localStorage.setItem(`last_grant_claim_${user.uid}`, now.toISOString());

    // Record local transaction
    localStore.add('transactions', {
      id: 'local_tx_' + Math.random().toString(36).substring(2, 11),
      buyerId: 'SYSTEM',
      sellerId: user.uid,
      amount: 1.0,
      status: 'completed',
      skillTitle: 'Community Liquidity Grant (Offline)',
      createdAt: now.toISOString()
    });
  }
};
