import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hash, 
  Video, 
  Info, 
  PlusCircle, 
  Smile, 
  Send,
  Search,
  MessageSquare,
  User as UserIcon,
  MoreVertical,
  CheckCheck,
  ChevronLeft
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getChats, getMessages, sendMessage } from '../services/firebaseService';
import { useNotification } from '../contexts/NotificationContext';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function Chat() {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const [chats, setChats] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [otherUsers, setOtherUsers] = useState<Record<string, any>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = getChats((data) => {
      setChats(data);
      setLoading(false);
      data.forEach(chat => {
        const otherId = chat.participants.find((id: string) => id !== user.uid);
        if (otherId && !otherUsers[otherId]) {
          fetchUserProfile(otherId);
        }
      });
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    if (activeChat) {
      const unsub = getMessages(activeChat.id, setMessages);
      return unsub;
    }
  }, [activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchUserProfile = async (uid: string) => {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      setOtherUsers(prev => ({ ...prev, [uid]: userDoc.data() }));
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeChat || !inputText.trim()) return;
    try {
      await sendMessage(activeChat.id, inputText);
      setInputText('');
    } catch (e) {
      console.error(e);
      showToast('Failed to send message', 'error');
    }
  };

  const getChatPartner = (chat: any) => {
    const otherId = chat.participants.find((id: string) => id !== user?.uid);
    return otherUsers[otherId] || { name: 'Member', avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherId}` };
  };

  return (
    <div className="fixed inset-0 lg:left-80 top-16 bg-white flex overflow-hidden z-20">
      {/* Left Column: Chat List */}
      <div className={`w-full lg:w-80 border-r border-outline-variant flex flex-col bg-surface-container-low shrink-0 h-full overflow-hidden transition-all ${activeChat ? 'max-lg:hidden' : 'max-lg:flex'}`}>
        <div className="p-6 border-b border-outline-variant shrink-0 bg-white/50 backdrop-blur-xl">
          <h2 className="text-2xl font-black text-on-surface tracking-tight">Communities</h2>
          <div className="mt-4 relative group">
             <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40 group-focus-within:text-primary transition-colors" />
             <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full bg-white border border-outline-variant rounded-2xl py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
             />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading ? (
             Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-16 bg-white/40 rounded-2xl animate-pulse mx-2" />
             ))
          ) : chats.length === 0 ? (
            <div className="p-10 text-center space-y-4 pt-20">
              <div className="w-16 h-16 bg-surface-container rounded-3xl flex items-center justify-center mx-auto opacity-20">
                <MessageSquare size={32} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black opacity-40 uppercase tracking-widest">Quiet Forge</p>
                <p className="text-[10px] opacity-40 font-medium">Initialize a thread from the Explorer</p>
              </div>
            </div>
          ) : (
            chats.map((chat) => {
              const partner = getChatPartner(chat);
              const isActive = activeChat?.id === chat.id;
              return (
                <button
                  key={chat.id}
                  onClick={() => setActiveChat(chat)}
                  className={`w-full p-4 rounded-3xl flex gap-4 transition-all duration-300 group text-left relative overflow-hidden ${isActive ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[0.98]' : 'hover:bg-white hover:shadow-md'}`}
                >
                  <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-outline-variant relative z-10">
                    <img 
                      src={partner.avatar}
                      alt={partner.name}
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-1 right-1 w-3 h-3 bg-secondary border-2 border-white rounded-full"></div>
                  </div>
                  <div className="min-w-0 flex-1 py-1 relative z-10">
                    <div className="flex justify-between items-center mb-1">
                      <p className={`font-black text-sm truncate tracking-tight ${isActive ? 'text-white' : 'text-on-surface'}`}>{partner.name}</p>
                      <span className={`text-[9px] font-black opacity-60 uppercase ${isActive ? 'text-white' : ''}`}>
                        {chat.updatedAt ? new Date(chat.updatedAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <p className={`text-xs truncate font-medium opacity-70 leading-snug ${isActive ? 'text-white' : ''}`}>
                      {chat.lastMessage || 'Channel created...'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Middle Column: Active Chat */}
      <div className={`flex-1 flex flex-col bg-white h-full relative transition-all ${!activeChat ? 'max-lg:hidden' : 'max-lg:flex'}`}>
        <AnimatePresence mode="wait">
          {!activeChat ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex flex-col items-center justify-center p-12 text-center"
            >
              <div className="w-32 h-32 bg-primary/5 rounded-[48px] flex items-center justify-center text-primary mb-10 relative">
                <div className="absolute inset-0 bg-primary/10 rounded-[48px] animate-ping opacity-20" />
                <MessageSquare size={48} className="relative z-10" />
              </div>
              <h3 className="text-3xl font-black text-on-surface tracking-tighter">Forge Community Center</h3>
              <p className="text-sm font-medium text-on-surface-variant max-w-sm mt-4 leading-relaxed opacity-60">
                A private, high-fidelity communication layer for creative collaborations and peer mentorship.
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key={activeChat.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col h-full bg-surface-container-lowest"
            >
              {/* Chat Header */}
              <div className="px-6 lg:px-10 py-5 border-b border-outline-variant flex items-center justify-between bg-white/80 backdrop-blur-xl shrink-0 shadow-sm z-20">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setActiveChat(null)}
                    className="p-2 -ml-2 rounded-xl border border-outline-variant lg:hidden"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="w-12 h-12 rounded-[18px] overflow-hidden border-2 border-primary/10 shadow-sm">
                    <img 
                      src={getChatPartner(activeChat).avatar} 
                      alt="" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h3 className="font-black text-xl text-on-surface tracking-tight leading-none mb-1">{getChatPartner(activeChat).name}</h3>
                    <div className="flex items-center gap-1.5 opacity-60">
                      <div className="w-2 h-2 rounded-full bg-secondary animate-pulse"></div>
                      <span className="text-[10px] font-black uppercase tracking-widest">Active Thread</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-3 text-on-surface-variant hover:bg-surface-container-low hover:text-primary rounded-2xl transition-all border border-outline-variant md:flex hidden"><Video size={20} /></button>
                  <button className="p-3 text-on-surface-variant hover:bg-surface-container-low rounded-2xl transition-all border border-outline-variant"><MoreVertical size={20} /></button>
                </div>
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8 scroll-smooth">
                {messages.length === 0 && (
                  <div className="py-20 text-center opacity-30">
                    <p className="text-xs font-bold uppercase tracking-widest">A bridge is being forged...</p>
                  </div>
                )}
                {messages.map((m, i) => {
                  const isSelf = m.senderId === user?.uid;
                  return (
                    <div key={m.id} className={`flex gap-4 ${isSelf ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-10 h-10 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-md ${isSelf ? 'hidden' : ''}`}>
                        <img src={getChatPartner(activeChat).avatar} alt="" referrerPolicy="no-referrer" />
                      </div>
                      <div className={`max-w-[80%] md:max-w-[60%] space-y-2 ${isSelf ? 'items-end' : ''}`}>
                        <div className={`p-5 rounded-[32px] text-[15px] font-medium leading-relaxed shadow-sm ${
                          isSelf 
                            ? 'bg-primary text-white rounded-tr-sm shadow-primary/20' 
                            : 'bg-white text-on-surface rounded-tl-sm border border-outline-variant shadow-black/5'
                        }`}>
                          {m.text}
                        </div>
                        <div className="flex items-center gap-2 px-2">
                          <span className="text-[9px] font-black opacity-40 uppercase tracking-wider">
                            {m.createdAt ? new Date(m.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                          </span>
                          {isSelf && <CheckCheck size={14} className="text-primary opacity-60" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 lg:p-8 shrink-0 bg-white border-t border-outline-variant">
                <form 
                  onSubmit={handleSend}
                  className="bg-surface-container-low border border-outline-variant rounded-[32px] p-2 flex items-end gap-2 focus-within:border-primary transition-all focus-within:ring-4 focus-within:ring-primary/5 shadow-inner"
                >
                  <button type="button" className="p-4 text-on-surface-variant hover:text-primary transition-colors hover:bg-white rounded-[24px] shrink-0">
                    <PlusCircle size={24} />
                  </button>
                  <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium py-4 px-2 min-h-[56px] max-h-32 resize-none placeholder:text-on-surface-variant/40 tracking-tight" 
                    placeholder={`Message ${getChatPartner(activeChat).name}...`} 
                    rows={1}
                  />
                  <div className="flex items-center gap-2 shrink-0 p-1">
                    <button type="button" className="p-3 text-on-surface-variant hover:text-primary transition-colors hover:bg-white rounded-[20px] md:flex hidden">
                      <Smile size={24} />
                    </button>
                    <button 
                      type="submit"
                      disabled={!inputText.trim()}
                      className="bg-primary text-white p-4 rounded-[24px] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/30 flex items-center justify-center disabled:opacity-30"
                    >
                      <Send size={24} className="fill-white" />
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
