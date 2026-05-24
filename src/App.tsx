/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { View } from './types';
import Landing from './views/Landing';
import Dashboard from './views/Dashboard';
import Analytics from './views/Analytics';
import Network from './views/Network';
import Chat from './views/Chat';
import Marketplace from './views/Marketplace';
import Wallet from './views/Wallet';
import Transactions from './views/Transactions';
import Timer from './views/Timer';
import { NavigationDrawer, BottomNavBar, TopAppBar } from './components/Navigation';
import { useAuth } from './contexts/AuthContext';
import { useNotification } from './contexts/NotificationContext';
import { updateProfile } from './services/firebaseService';
import { Sparkles, Edit3, Check, X } from 'lucide-react';

export default function App() {
  const { user, profile, loading: authLoading } = useAuth();
  const { showToast } = useNotification();
  const [currentView, setCurrentView] = useState<View>('landing');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');

  const handleUpdateProfile = async () => {
    try {
      await updateProfile({ name: editName, bio: editBio });
      setIsEditing(false);
      showToast('Profile updated successfully!', 'success');
    } catch (e) {
      showToast('Failed to update profile', 'error');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <Landing onComplete={() => setCurrentView('home')} />;
      case 'home':
        return <Dashboard onNavigate={setCurrentView} />;
      case 'marketplace':
        return <Marketplace />;
      case 'wallet':
        return <Wallet onNavigate={setCurrentView} />;
      case 'transactions':
        return <Transactions onBack={() => setCurrentView('wallet')} />;
      case 'timer':
        return <Timer />;
      case 'stats':
        return <Analytics />;
      case 'network':
        return <Network />;
      case 'chats':
        return <Chat />;
      case 'profile':
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-on-surface-variant space-y-12 max-w-lg mx-auto py-10">
            <div className="relative group">
              <div className="w-40 h-40 rounded-[48px] border-4 border-primary/20 p-1.5 rotate-3 group-hover:rotate-6 transition-transform">
                <img 
                  src={profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.uid}`} 
                  className="w-full h-full rounded-[40px] object-cover" 
                  alt="Profile"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-secondary text-white p-3 rounded-2xl shadow-xl">
                <Sparkles size={20} />
              </div>
            </div>

            <div className="w-full space-y-8 bg-white border border-outline-variant p-10 rounded-[40px] shadow-sm">
              <div className="flex justify-between items-start">
                <div className="space-y-1 flex-1">
                  {isEditing ? (
                    <input 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="text-2xl font-black text-on-surface bg-surface-container-low px-3 py-1 rounded-xl w-full border border-primary/20 outline-none"
                      placeholder="Your Name"
                    />
                  ) : (
                    <h2 className="text-3xl font-black text-on-surface tracking-tight">{profile?.name || 'New Forger'}</h2>
                  )}
                  <p className="font-bold text-primary text-sm">{profile?.email}</p>
                </div>
                <button 
                  onClick={() => {
                    if (isEditing) {
                      handleUpdateProfile();
                    } else {
                      setEditName(profile?.name || '');
                      setEditBio(profile?.bio || '');
                      setIsEditing(true);
                    }
                  }}
                  className={`p-3 rounded-2xl transition-all active:scale-90 ${isEditing ? 'bg-secondary text-white' : 'bg-surface-container hover:bg-primary/10 hover:text-primary'}`}
                >
                  {isEditing ? <Check size={20} /> : <Edit3 size={20} />}
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Bio / Forge Mission</p>
                {isEditing ? (
                  <textarea 
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="text-sm font-medium text-on-surface-variant bg-surface-container-low p-4 rounded-2xl w-full border border-primary/20 outline-none h-32 resize-none"
                    placeholder="Describe your creative focus..."
                  />
                ) : (
                  <p className="text-sm font-medium text-on-surface-variant leading-relaxed italic">
                    "{profile?.bio || 'No mission statement forged yet. Click edit to define your path.'}"
                  </p>
                )}
              </div>

              <div className="pt-8 border-t border-outline-variant flex justify-between items-center">
                <div>
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Impact Level</p>
                   <p className="text-lg font-black text-secondary">Elite Craftsman</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Time Balance</p>
                   <p className="text-2xl font-black text-primary">{profile?.time_balance?.toFixed(1) || '0.0'} HR</p>
                </div>
              </div>
            </div>
            {isEditing && (
              <button 
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-on-surface-variant hover:text-error transition-colors"
              >
                <X size={14} /> Cancel Editing
              </button>
            )}
          </div>
        );
      default:
        return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  if (authLoading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background space-y-4">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="text-primary"
        >
          <Sparkles size={48} />
        </motion.div>
        <p className="font-black text-xs uppercase tracking-widest opacity-40">Stoking the Forge...</p>
      </div>
    );
  }

  if (currentView === 'landing') {
    return <Landing onComplete={() => setCurrentView('home')} />;
  }

  return (
    <div className="min-h-screen bg-background text-on-background pb-20 lg:pb-0">
      <TopAppBar currentView={currentView} />
      
      <div className="flex">
        <NavigationDrawer currentView={currentView} onNavigate={setCurrentView} />
        
        <main className="flex-1 w-full lg:ml-80 pt-16 h-screen overflow-hidden overflow-y-auto scroll-smooth">
          <div className="p-6 md:p-12 max-w-[1280px] mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <BottomNavBar currentView={currentView} onNavigate={setCurrentView} />
    </div>
  );
}
