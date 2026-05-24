import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  Rocket, 
  Paintbrush, 
  Code,
  X,
  Check,
  Zap,
  Star,
  Bell,
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import { Booking, Skill, View } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { getSkills, getNotifications, markNotificationRead } from '../services/firebaseService';
import { useNotification } from '../contexts/NotificationContext';

export default function Dashboard({ onNavigate }: { onNavigate: (view: View) => void }) {
  const { user, profile } = useAuth();
  const { showToast } = useNotification();
  const [skills, setSkills] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    loadData();
    if (user) {
      const unsubNotifs = getNotifications(setNotifs);
      return unsubNotifs;
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getSkills();
      setSkills(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const { seedDatabase } = await import('../services/seedService');
      const success = await seedDatabase(true); // Scale it!
      if (success) {
        showToast('Community initialized with Founding Members!', 'success');
        await loadData();
      } else {
        showToast('Initialization failed. Check your connection.', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('Seeding engine failed.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleReadNotif = async (id: string, read: boolean) => {
    if (read) return;
    try {
      await markNotificationRead(id);
    } catch (e) {
      console.error(e);
    }
  };

  const suggestions = skills.filter(s => s.ownerId !== user?.uid).slice(0, 3);
  const recentNotifs = notifs.slice(0, 4);

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-on-surface tracking-tight">Forge Status: <span className="text-primary">{profile?.name?.split(' ')[0] || 'Member'}</span></h2>
          <p className="text-lg text-on-surface-variant font-medium mt-1">Your creative output is currently flowing at <span className="text-secondary font-bold">peak capacity</span>.</p>
        </div>
        <div className="flex bg-surface-container-low p-2 rounded-2xl border border-outline-variant">
           <div className="px-6 py-3">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Time Balance</p>
              <p className="text-xl font-black text-secondary">{profile?.time_balance?.toFixed(1) || '0.0'} HR</p>
           </div>
        </div>
      </section>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Analytics Card */}
        <div className="md:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-[32px] p-10 flex flex-col justify-between shadow-sm overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp size={120} />
          </div>
          
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-8">
              <div>
                <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest opacity-60">Total Impact Earned</p>
                <h3 className="text-4xl font-black text-on-surface mt-1 tabular-nums">{profile?.time_earned?.toFixed(1) || '0.0'} Hours</h3>
              </div>
              <div className="flex bg-secondary/10 px-4 py-1.5 rounded-full items-center gap-2 border border-secondary/20">
                <TrendingUp size={14} className="text-secondary" />
                <span className="text-xs font-bold text-secondary tracking-tight">+8.4% this week</span>
              </div>
            </div>
            
            {/* Chart Area */}
            <div className="h-48 w-full relative mt-4">
              <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
                <motion.path 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  d="M0,180 Q100,160 200,100 T400,140 T600,60 T800,100" 
                  fill="none" 
                  stroke="#4648d4" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex justify-between px-2 mt-4">
                {['M','T','W','T','F','S','S'].map((d, idx) => (
                  <span key={`${d}-${idx}`} className="text-[10px] font-black text-on-surface-variant opacity-40">{d}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Notifications Sidebar Overview */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-white border border-outline-variant rounded-[32px] p-8 h-full shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-on-surface-variant opacity-60 flex items-center gap-2">
                <Bell size={14} /> 
                Recent Activity
              </h3>
              {notifs.filter(n => !n.read).length > 0 && (
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              )}
            </div>
            
            <div className="space-y-6">
              {recentNotifs.length === 0 ? (
                <div className="py-10 text-center space-y-4 opacity-40">
                  <div className="w-12 h-12 bg-surface-container rounded-2xl flex items-center justify-center mx-auto">
                    <ClipboardList size={24} />
                  </div>
                  <p className="text-xs font-bold italic tracking-tight">The forge is calm today. No new requests or updates.</p>
                </div>
              ) : (
                recentNotifs.map((n) => (
                  <div 
                    key={n.id} 
                    onClick={() => {
                      handleReadNotif(n.id, n.read);
                      if (n.type === 'message') onNavigate('chats');
                      if (n.type === 'booking') onNavigate('transactions');
                    }}
                    className="flex gap-4 group cursor-pointer hover:bg-surface-container-low p-2 -mx-2 rounded-2xl transition-colors"
                  >
                    <div className={`w-1 h-10 rounded-full mt-1 shrink-0 ${!n.read ? 'bg-primary' : 'bg-outline-variant opacity-20'}`} />
                    <div className="min-w-0">
                      <p className={`text-sm font-bold text-on-surface line-clamp-1 ${!n.read ? '' : 'opacity-60'}`}>{n.title}</p>
                      <p className="text-xs text-on-surface-variant line-clamp-2 mt-0.5 opacity-60 leading-relaxed font-medium">{n.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button 
              onClick={() => onNavigate('chats')}
              className="w-full mt-10 py-3 border border-outline-variant rounded-xl text-[10px] font-black uppercase tracking-widest text-on-surface-variant hover:text-primary hover:border-primary transition-all"
            >
              View All Notifications
            </button>
          </div>
        </div>

        {/* Suggested Skills Section */}
        <div className="md:col-span-12">
          <div className="flex justify-between items-end mb-8">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-on-surface tracking-tight">Suggested For Your Stack</h3>
              <p className="text-sm font-medium text-on-surface-variant opacity-60">Hand-picked experts ready to trade time for your progress.</p>
            </div>
            <button 
              onClick={() => onNavigate('marketplace')}
              className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary group"
            >
              Explore All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loading ? (
              Array(3).fill(0).map((_, i) => <div key={i} className="h-64 bg-surface-container-low rounded-[32px] animate-pulse" />)
            ) : suggestions.length === 0 ? (
              <div className="md:col-span-3 bg-surface-container-low p-12 rounded-[32px] text-center space-y-6">
                <Rocket className="mx-auto opacity-20" size={48} />
                <div className="max-w-md mx-auto space-y-2">
                  <p className="font-black text-on-surface text-lg">The Forge is currently empty.</p>
                  <p className="text-sm font-medium text-on-surface-variant opacity-60">
                    Be the first to list a skill, or initialize the community with Founding Members to explore the economy.
                  </p>
                </div>
                <button 
                  onClick={handleSeed}
                  disabled={seeding}
                  className="px-8 py-3 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center gap-2 mx-auto justify-center"
                >
                  <Rocket size={16} />
                  {seeding ? 'Initializing...' : 'Initialize Founding Members'}
                </button>
              </div>
            ) : (
              suggestions.map((skill) => (
                <div 
                  key={skill.id} 
                  onClick={() => onNavigate('marketplace')}
                  className="bg-white border border-outline-variant p-8 rounded-[32px] shadow-sm hover:border-primary/40 transition-all group relative overflow-hidden cursor-pointer"
                >
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
                  
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg">
                      <img 
                        src={skill.ownerAvatar || `https://api.dicebear.com/7.x/shapes/svg?seed=${skill.ownerId}`} 
                        alt=""
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <p className="font-black text-sm text-on-surface">{skill.ownerName}</p>
                      <div className="flex items-center gap-1 text-[10px] font-black text-primary uppercase tracking-widest">
                        <Star size={10} className="fill-primary" /> Elite Forger
                      </div>
                    </div>
                  </div>

                  <h4 className="text-lg font-black text-on-surface group-hover:text-primary transition-colors">{skill.title}</h4>
                  <p className="text-xs text-on-surface-variant font-medium mt-2 line-clamp-2 opacity-60 leading-relaxed">
                    {skill.description}
                  </p>

                  <div className="mt-8 flex items-center justify-between">
                    <div className="flex items-center gap-2 px-3 py-1 bg-surface-container rounded-lg text-on-surface-variant font-bold text-[10px] uppercase tracking-widest">
                      <Zap size={10} className="text-secondary" /> {skill.hourly_rate} HR/U
                    </div>
                    <button className="text-xs font-black text-primary uppercase tracking-widest hover:underline underline-offset-4">Learn More</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
