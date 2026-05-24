import { useState, useEffect } from 'react';
import { 
  Home, 
  Users, 
  BarChart3, 
  MessageCircle, 
  User, 
  Bell, 
  LayoutDashboard,
  TrendingUp,
  Calendar,
  Layers,
  History,
  MessageSquare,
  Search,
  Wallet,
  Timer as TimerIcon,
  LogOut,
  LogIn,
  Check,
  Zap
} from 'lucide-react';
import { View } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { signInWithGoogle, signInAsGuest, auth } from '../lib/firebase';
import { getNotifications, markNotificationRead } from '../services/firebaseService';

interface NavProps {
  currentView: View;
  onNavigate: (view: View) => void;
}

export function TopAppBar({ currentView }: { currentView: View }) {
  const { user, profile } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    if (user) {
      const unsub = getNotifications(setNotifs);
      return unsub;
    }
  }, [user]);

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-outline-variant h-16 flex justify-between items-center px-4 md:px-10">
      <div className="flex items-center gap-4">
        <h1 className="font-black text-2xl text-primary tracking-tight">TimeForge</h1>
      </div>
      <div className="flex items-center gap-4">
        {!user ? (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                signInAsGuest().catch(err => {
                  console.error("Guest login failed:", err);
                });
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500/10 to-amber-600/15 border border-amber-500/20 hover:border-amber-500/40 text-amber-700 hover:text-amber-800 rounded-full text-xs font-black uppercase tracking-widest hover:scale-102 active:scale-95 transition-all shadow-sm cursor-pointer"
              title="Instant single-click anonymous login"
            >
              <Zap size={14} className="text-amber-500 fill-amber-500" />
              <span>Instant Guest</span>
            </button>
            <button 
              onClick={signInWithGoogle}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-full text-xs font-black uppercase tracking-widest hover:scale-102 active:scale-95 transition-all shadow-lg shadow-primary/20 cursor-pointer"
            >
              <LogIn size={15} /> 
              <span className="hidden sm:inline">Google Sign In</span>
              <span className="sm:hidden">Sign In</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4 relative">
            <div className="hidden md:flex flex-col items-end mr-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant opacity-60">Time Balance</span>
              <span className="text-sm font-bold text-secondary">{profile?.time_balance?.toFixed(1) || '0.0'} hrs</span>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setShowNotifs(!showNotifs)}
                className="p-2 rounded-full hover:bg-surface-container transition-colors text-on-surface-variant active:scale-95 relative"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-error text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifs && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white shadow-2xl rounded-3xl border border-outline-variant z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
                        <h3 className="font-black text-xs uppercase tracking-widest opacity-60">Notifications</h3>
                        {unreadCount > 0 && (
                          <button className="text-[10px] font-bold text-primary hover:underline">Mark all read</button>
                        )}
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifs.length === 0 ? (
                          <div className="p-10 text-center space-y-2">
                            <p className="text-sm font-bold opacity-40 italic">Nothing for now...</p>
                          </div>
                        ) : (
                          notifs.map((n) => (
                            <div 
                              key={n.id} 
                              className={`p-4 border-b border-outline-variant flex gap-3 hover:bg-surface-container-lowest transition-colors ${!n.read ? 'bg-primary/5' : ''}`}
                              onClick={() => {
                                if (!n.read) markNotificationRead(n.id);
                              }}
                            >
                              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${!n.read ? 'bg-primary animate-pulse' : 'bg-transparent'}`} />
                              <div className="space-y-1">
                                <p className="text-sm font-bold text-on-surface">{n.title}</p>
                                <p className="text-xs text-on-surface-variant leading-relaxed">{n.message}</p>
                                <p className="text-[10px] font-medium opacity-40">{new Date(n.createdAt?.seconds * 1000).toLocaleTimeString()}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="w-10 h-10 rounded-full border-2 border-primary/20 overflow-hidden shadow-sm">
              <img 
                src={profile?.avatar || user.photoURL || ''} 
                alt="Profile"
                referrerPolicy="no-referrer"
              />
            </div>
            <button 
              onClick={() => auth.signOut()}
              className="p-2 text-on-surface-variant hover:text-error transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export function NavigationDrawer({ currentView, onNavigate }: NavProps) {
  const items = [
    { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Explore (Surf)', icon: Search },
    { id: 'wallet', label: 'Time Wallet', icon: Wallet },
    { id: 'timer', label: 'Focus Engine', icon: TimerIcon },
    { id: 'stats', label: 'Analytics', icon: BarChart3 },
    { id: 'chats', label: 'Communities', icon: MessageSquare },
  ];

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-40 w-80 bg-surface border-r border-outline-variant pt-20">
      <div className="px-6 mb-8 flex flex-col items-start gap-4">
        <div className="flex items-center gap-4 p-5 bg-surface-container-low rounded-3xl w-full border border-transparent hover:border-primary/20 transition-all cursor-default">
          <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 shadow-lg">
             <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBeNBn8ackoO3Px2eIH1kSu5eYuB5NMA57IyBpctFc3OAHAwVVojEXhnIAtY5WkLGRukfdGWSc0W-yTtitH6vM2AdYXL5PnWJ9PonDlWnmbGyXbh4Cc7Q9WJKfYTKR65T1Z6odWo83_c4IFXgrqSeyz6_kpVa8hDaO0qHsd_7gmrlVesVBdmjkyIOaZn1KL6Vu88-lVKJLf3_2BcX30mtsykkXccW2bR7LlCpGwBENdYd_wDmzFqGC4mR0TRS7aD5KoqMCI2mhiVYnEpV66mVHzoIryOkvOMa_SD-QnVQhHmeiojc2zrkkmUNwyRrbq" 
              alt="Expert"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <p className="font-black text-on-surface truncate">Expert Member</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Pro Forger</p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Level 5</span>
          <span className="bg-primary-container/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Elite</span>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5 px-6">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id as View)}
            className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 relative group ${
              currentView === item.id 
                ? 'bg-primary text-white font-bold shadow-lg shadow-primary/20' 
                : 'text-on-surface-variant hover:bg-surface-container hover:text-primary transition-all'
            }`}
          >
            <item.icon size={20} strokeWidth={currentView === item.id ? 2.5 : 2} />
            <span className="tracking-tight">{item.label}</span>
            {currentView === item.id && (
              <motion.div 
                layoutId="active-pill" 
                className="absolute left-0 w-1 h-6 bg-white rounded-r-full" 
              />
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export function BottomNavBar({ currentView, onNavigate }: NavProps) {
  const items = [
    { id: 'home', label: 'Status', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Explore', icon: Search },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'timer', label: 'Timer', icon: TimerIcon },
    { id: 'profile', label: 'Me', icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 w-full z-50 bg-white/90 backdrop-blur-lg border-t border-outline-variant h-20 flex justify-around items-center px-4 pb-safe shadow-2xl">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavigate(item.id as View)}
          className={`flex flex-col items-center justify-center transition-all duration-300 relative px-4 ${
            currentView === item.id ? 'text-primary scale-110' : 'text-on-surface-variant opacity-60'
          }`}
        >
          {currentView === item.id && (
            <motion.div 
              layoutId="nav-bg"
              className="absolute -inset-x-2 -inset-y-2 bg-primary-container/10 rounded-2xl -z-10"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            />
          )}
          <item.icon size={22} strokeWidth={currentView === item.id ? 2.5 : 2} />
          <span className="text-[9px] font-black uppercase tracking-widest mt-1.5">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
