import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Plus, Book, Clock, Star, Zap, Globe, Sparkles, MessageSquare, User as UserIcon, X, SlidersHorizontal, LogIn } from 'lucide-react';
import { getSkills, createBooking, getAllUsers, findOrCreateChat, postSkill } from '../services/firebaseService';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { signInWithGoogle } from '../lib/firebase';

export default function Marketplace() {
  const { user, profile } = useAuth();
  const { showToast } = useNotification();
  const [skills, setSkills] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'skills' | 'members'>('skills');
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutSkill, setCheckoutSkill] = useState<any | null>(null);

  useEffect(() => {
    if (activeTab === 'skills') {
      loadSkills();
    } else {
      loadMembers();
    }
  }, [activeTab]);

  const loadSkills = async () => {
    setLoading(true);
    const data = await getSkills();
    if (!data || data.length === 0) {
      // Auto-init if empty
      const { seedDatabase } = await import('../services/seedService');
      await seedDatabase(false);
      const freshData = await getSkills();
      setSkills(freshData || []);
    } else {
      setSkills(data || []);
    }
    setLoading(false);
  };

  const loadMembers = async () => {
    setLoading(true);
    const data = await getAllUsers();
    if (!data || data.length === 0) {
      const { seedDatabase } = await import('../services/seedService');
      await seedDatabase(false);
      const freshData = await getAllUsers();
      setMembers(freshData || []);
    } else {
      setMembers(data || []);
    }
    setLoading(false);
  };

  const handleBook = async (skill: any) => {
    if (!user) {
      setCheckoutSkill(skill);
      return;
    }
    
    if (profile && profile.time_balance < skill.hourly_rate) {
      showToast('Insufficient time balance! Earn more by helping others.', 'error');
      return;
    }

    try {
      setBookingLoading(skill.id);
      await createBooking(skill, skill.hourly_rate);
      showToast('Booking successful! A bridge forged in Communities.', 'success');
      loadSkills(); 
    } catch (e: any) {
      console.error(e);
      showToast(e.message || 'Booking failed', 'error');
    } finally {
      setBookingLoading(null);
    }
  };

  const handleCheckoutGuest = async () => {
    if (!checkoutSkill) return;
    try {
      const { signInAsGuest } = await import('../lib/firebase');
      await signInAsGuest();
      showToast('Guest profile forged! Authenticating transaction...', 'success');
      const targetSkill = checkoutSkill;
      setCheckoutSkill(null);
      setTimeout(async () => {
        try {
          await createBooking(targetSkill, targetSkill.hourly_rate);
          showToast('Booking successful! Enjoy your forged trade.', 'success');
          loadSkills();
        } catch (err: any) {
          showToast('Created guest profile, but purchase failed: ' + (err.message || ''), 'error');
        }
      }, 1500);
    } catch (err) {
      showToast('Guest checkout failed', 'error');
    }
  };

  const handleCheckoutGoogle = async () => {
    if (!checkoutSkill) return;
    try {
      await signInWithGoogle();
      const targetSkill = checkoutSkill;
      setCheckoutSkill(null);
      setTimeout(async () => {
        try {
          await createBooking(targetSkill, targetSkill.hourly_rate);
          showToast('Booking successful! Enjoy your forged trade.', 'success');
          loadSkills();
        } catch (err) {
          showToast('Signed in with Google! Tap Book to complete.', 'info');
        }
      }, 1500);
    } catch (err) {
      showToast('Google authentication failed', 'error');
    }
  };

  const handleChat = async (otherUserId: string) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    try {
      await findOrCreateChat(otherUserId);
      showToast('Forge thread ready in Communities!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Failed to initialize thread', 'error');
    }
  };

  const handleSeed = async () => {
    setLoading(true);
    const { seedDatabase } = await import('../services/seedService');
    const success = await seedDatabase(true); // Scale for Marketplace
    if (success) {
      showToast('Community initialized with Founding Members!', 'success');
      loadSkills();
      loadMembers();
    } else {
      showToast('Initialization failed', 'error');
    }
  };

  const filteredSkills = skills.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.bio && m.bio.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-bold text-on-surface tracking-tight">The Forge Explorer</h2>
          <p className="text-lg text-on-surface-variant font-medium mt-2">Surf skills and connect with elite members of the time economy.</p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
           <div className="flex gap-4 p-1.5 bg-surface-container-low rounded-2xl w-fit border border-outline-variant items-center">
            <button 
              onClick={() => setActiveTab('skills')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'skills' ? 'bg-white shadow-lg text-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              Skills
            </button>
            <button 
              onClick={() => setActiveTab('members')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'members' ? 'bg-white shadow-lg text-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              Members
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center w-full md:w-auto">
            <button 
              onClick={() => handleSeed()}
              className="flex-1 sm:flex-initial px-5 py-3 bg-surface-container-high border border-outline-variant rounded-2xl text-on-surface-variant hover:text-primary hover:border-primary/40 focus:ring-2 focus:ring-primary/20 transition-all flex items-center justify-center gap-2.5 whitespace-nowrap group text-xs font-black uppercase tracking-widest cursor-pointer h-[48px]"
              title="Add more varied skills to the forge"
            >
              <Sparkles size={18} className="text-primary group-hover:animate-spin" />
              <span>Explore Random</span>
            </button>
            <div className="relative group flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                placeholder={`Search ${activeTab}...`} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-12 py-3 bg-surface-container-low border border-outline-variant rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none w-full md:w-80 group-focus-within:border-primary transition-all font-medium text-sm h-[48px]"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-surface-container rounded-lg"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button className="flex-1 sm:flex-none p-3 bg-surface-container-low border border-outline-variant rounded-2xl text-on-surface-variant hover:text-primary transition-colors h-[48px] flex items-center justify-center max-sm:w-full">
              <SlidersHorizontal size={20} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {loading ? (
             Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-64 bg-surface-container-low animate-pulse rounded-3xl border border-outline-variant" />
             ))
          ) : activeTab === 'skills' ? (
            filteredSkills.length === 0 ? (
              <div className="col-span-full py-24 text-center space-y-6">
                <div className="w-24 h-24 bg-surface-container rounded-[40px] flex items-center justify-center mx-auto opacity-30">
                  <Sparkles size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-on-surface">No skills in range</h3>
                  <p className="text-sm text-on-surface-variant opacity-60 max-w-sm mx-auto">
                    The Forge is waiting to be ignited. Explore random community skills or post your own to start the trade.
                  </p>
                </div>
                <div className="flex justify-center gap-4">
                  <button 
                    onClick={handleSeed}
                    className="px-8 py-3.5 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20 flex items-center gap-2"
                  >
                    <Sparkles size={16} /> Explore Random
                  </button>
                  <button 
                    onClick={() => setShowPostModal(true)}
                    className="px-8 py-3.5 bg-surface-container-high text-on-surface rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-white transition-all border border-outline-variant"
                  >
                    Post Skill
                  </button>
                </div>
              </div>
            ) : (
              filteredSkills.map((skill) => (
                <motion.div 
                  key={skill.id}
                  layout
                  className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl hover:border-primary/40 transition-all group hover:shadow-xl hover:shadow-primary/5"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-primary/5 relative">
                      <img 
                        src={skill.ownerAvatar || `https://api.dicebear.com/7.x/shapes/svg?seed=${skill.ownerId}`} 
                        alt={skill.ownerName}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="bg-secondary-container/20 text-secondary px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                      <Clock size={12} />
                      {skill.hourly_rate} hrs/unit
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-on-surface group-hover:text-primary transition-colors">{skill.title}</h3>
                  <p className="text-sm text-on-surface-variant font-medium mt-2 line-clamp-3 opacity-80 leading-relaxed">
                    {skill.description}
                  </p>

                  <div className="mt-6 pt-6 border-t border-outline-variant flex items-center justify-between">
                    <div className="flex flex-col">
                      <p className="text-xs font-bold text-on-surface">{skill.ownerName}</p>
                      <p className="text-[10px] uppercase font-black tracking-widest text-primary opacity-60">Verified</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleChat(skill.ownerId)}
                        className="p-3 bg-surface-container-low text-on-surface-variant rounded-xl hover:text-primary hover:bg-primary/5 transition-all active:scale-95 border border-outline-variant"
                      >
                        <MessageSquare size={16} />
                      </button>
                      <button 
                        onClick={() => handleBook(skill)}
                        disabled={bookingLoading === skill.id}
                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/20 disabled:opacity-50"
                      >
                        {bookingLoading === skill.id ? '...' : 'Book'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )
          ) : (
            filteredMembers.length === 0 ? (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-surface-container rounded-[32px] flex items-center justify-center mx-auto opacity-40">
                  <UserIcon size={32} />
                </div>
                <h3 className="text-xl font-bold text-on-surface opacity-60">No members found</h3>
                <p className="text-sm text-on-surface-variant opacity-40 max-w-xs mx-auto">Broaden your search to find the right partner.</p>
              </div>
            ) : (
              filteredMembers.map((member) => (
                <motion.div 
                  key={member.id}
                  layout
                  className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl hover:border-primary/40 transition-all group overflow-hidden"
                >
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl -z-10" />
                    <div className="flex items-center gap-4 p-4">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-xl">
                        <img 
                          src={member.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.id}`} 
                          alt={member.name}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-on-surface">{member.name}</h3>
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">Member since {new Date(member.createdAt?.seconds * 1000).getFullYear() || '2024'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-bold text-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <Star size={14} className="text-amber-500 fill-amber-500" />
                        <span>{member.rating || '5.0'} Rating</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-secondary" />
                        <span>{member.time_balance?.toFixed(1) || '0.0'} hrs</span>
                      </div>
                    </div>

                    <p className="text-xs text-on-surface-variant font-medium line-clamp-2 leading-relaxed opacity-70 italic">
                      "{member.bio || 'Crafting the future of time exchange one block at a time.'}"
                    </p>

                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => handleChat(member.id)}
                        className="flex-1 py-3 bg-surface-container-high text-on-surface font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-primary hover:text-white transition-all active:scale-95 border border-outline-variant flex items-center justify-center gap-2"
                      >
                        <MessageSquare size={14} /> Message
                      </button>
                      <button className="p-3 bg-surface-container-low text-on-surface-variant rounded-xl hover:bg-secondary-container transition-all border border-outline-variant">
                        <UserIcon size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {user && activeTab === 'skills' && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowPostModal(true)}
            className="fixed right-8 bottom-24 lg:bottom-8 w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 z-50 group"
          >
            <Plus size={32} strokeWidth={3} />
            <span className="absolute right-full mr-4 px-3 py-1.5 bg-on-surface text-surface text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Forge a Skill
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {showPostModal && (
        <PostSkillModal 
          onClose={() => setShowPostModal(false)} 
          onSuccess={() => {
            setShowPostModal(false);
            loadSkills();
          }} 
        />
      )}

      <AnimatePresence>
        {checkoutSkill && (
          <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCheckoutSkill(null)}
              className="absolute inset-0 bg-on-surface/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              className="relative bg-white w-full sm:max-w-md rounded-t-[32px] sm:rounded-3xl p-8 shadow-2xl space-y-6 z-10 border border-outline-variant max-sm:pb-12"
            >
              <div className="flex justify-between items-center pb-4 border-b border-outline-variant">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">TimeForge Express Pay</p>
                  <h3 className="text-xl font-bold text-on-surface">Confirm Skill Booking</h3>
                </div>
                <button 
                  onClick={() => setCheckoutSkill(null)} 
                  className="p-2 hover:bg-surface-container rounded-full transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant space-y-4">
                <div className="flex justify-between items-start">
                  <div className="max-w-[70%]">
                    <h4 className="font-extrabold text-on-surface text-base truncate">{checkoutSkill.title}</h4>
                    <p className="text-xs text-on-surface-variant font-medium mt-1">Instructor: {checkoutSkill.ownerName}</p>
                  </div>
                  <div className="bg-secondary-container/20 text-secondary px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-widest shrink-0">
                    {checkoutSkill.hourly_rate} Credit
                  </div>
                </div>
                <div className="h-px bg-outline-variant" />
                <div className="flex justify-between text-xs font-bold text-on-surface-variant">
                  <span>Total G-Pay Charge</span>
                  <span className="text-primary font-black">{checkoutSkill.hourly_rate.toFixed(1)} HR</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleCheckoutGuest}
                  className="w-full py-4 px-6 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-900 font-black text-xs uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap size={16} className="fill-slate-900 text-slate-950" />
                  <span>Pay Instantly as Guest</span>
                </button>

                <button
                  onClick={handleCheckoutGoogle}
                  className="w-full py-3 px-6 bg-primary text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn size={14} />
                  <span>Pay with Google Sign-In</span>
                </button>

                <button
                  onClick={() => setCheckoutSkill(null)}
                  className="w-full py-2 text-center text-xs font-extrabold uppercase tracking-widest text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                >
                  Cancel Checkout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PostSkillModal({ onClose, onSuccess }: any) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    hourly_rate: 1.0,
    category: 'Design'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await postSkill({
        ...form,
        ownerId: user?.uid,
        ownerName: profile?.name || user?.displayName,
        ownerAvatar: profile?.avatar || user?.photoURL
      });
      onSuccess();
    } catch (e) {
      console.error(e);
      alert('Failed to post skill');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-on-surface/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: 50, scale: 0.9, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        className="relative bg-surface-container-lowest w-full max-w-lg rounded-3xl p-10 shadow-2xl space-y-8"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-on-surface">Forge New Skill</h2>
          <button onClick={onClose} className="p-2 hover:bg-surface-container rounded-full transition-colors">
            <Plus className="rotate-45" size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Skill Title</label>
            <input 
              required
              value={form.title}
              onChange={(e) => setForm({...form, title: e.target.value})}
              placeholder="e.g. Expert Figma Mentorship" 
              className="w-full px-5 py-3.5 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Description</label>
            <textarea 
              required
              value={form.description}
              onChange={(e) => setForm({...form, description: e.target.value})}
              rows={4}
              placeholder="What value are you forging?..." 
              className="w-full px-5 py-3.5 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium"
            />
          </div>
          <div className="flex gap-6">
            <div className="flex-1 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Time Cost (Hrs)</label>
              <input 
                type="number"
                step="0.5"
                min="0.5"
                required
                value={form.hourly_rate}
                onChange={(e) => setForm({...form, hourly_rate: parseFloat(e.target.value)})}
                className="w-full px-5 py-3.5 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-bold"
              />
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Category</label>
              <select 
                value={form.category}
                onChange={(e) => setForm({...form, category: e.target.value})}
                className="w-full px-5 py-3.5 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-bold appearance-none"
              >
                <option>Design</option>
                <option>Development</option>
                <option>Strategy</option>
                <option>Marketing</option>
              </select>
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 disabled:opacity-50"
          >
            {loading ? 'Forging...' : 'List on Marketplace'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
