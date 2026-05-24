export type View = 'landing' | 'home' | 'marketplace' | 'network' | 'stats' | 'chats' | 'profile' | 'wallet' | 'timer' | 'transactions';

export interface Booking {
  id: string;
  name: string;
  avatar: string;
  skill: string;
  duration: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface Skill {
  name: string;
  capacity: number;
  icon: string;
}

export interface Match {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  matchPercentage: number;
  tags: string[];
}
