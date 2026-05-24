import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Clock, ShieldCheck, History, AlertCircle, Zap, CheckCircle2 } from 'lucide-react';
import { collection, query, where, getDocs, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { completeTransaction, claimDailyBonus } from '../services/firebaseService';
import { View } from '../types';

export default function Wallet({ onNavigate }: { onNavigate: (view: View) => void }) {
  const { user, profile } = useAuth();
  const { showToast } = useNotification();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'transactions'),
      where('buyerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const q2 = query(
      collection(db, 'transactions'),
      where('sellerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const buyTx = snapshot.docs.map(doc => ({ id: doc.id, type: 'spent', ...doc.data() }));
      setTransactions(prev => {
        const other = prev.filter(t => t.type !== 'spent');
        return [...buyTx, ...other].sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      });
      setLoading(false);
    }, (error) => {
       console.error(error);
       setLoading(false);
       // We don't throw here to avoid crashing the whole view 
       // but we could call a handler if we want to follow the 8 Pillars strictly in-situ
    });

    const unsub2 = onSnapshot(q2, (snapshot) => {
      const sellTx = snapshot.docs.map(doc => ({ id: doc.id, type: 'earned', ...doc.data() }));
      setTransactions(prev => {
        const other = prev.filter(t => t.type !== 'earned');
        return [...sellTx, ...other].sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      });
    }, (error) => {
      console.error(error);
    });

    return () => {
      unsub();
      unsub2();
    };
  }, [user]);

  const [claiming, setClaiming] = useState(false);

  const handleClaim = async () => {
    try {
      setClaiming(true);
      await claimDailyBonus();
      showToast('1.0 HR Grant Received!', 'success');
    } catch (e: any) {
      showToast(e.message || 'Grant failed', 'error');
    } finally {
      setClaiming(false);
    }
  };

  const handleApprove = async (txId: string) => {
    try {
      await completeTransaction(txId);
      showToast('Transaction approved!', 'success');
    } catch (e: any) {
      showToast(e.message || 'Approval failed', 'error');
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-bold text-on-surface tracking-tight">Time Wallet</h2>
          <p className="text-lg text-on-surface-variant font-medium mt-2">Manage your forged time and active exchanges.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Balance Card */}
        <div className="lg:col-span-12">
          <div className="bg-primary text-white rounded-3xl p-12 shadow-2xl shadow-primary/20 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3 opacity-80">
                <WalletIcon size={20} />
                <span className="text-sm font-bold uppercase tracking-widest">Available Balance</span>
              </div>
              <h3 className="text-7xl font-black">{profile?.time_balance?.toFixed(1) || '0.0'} <span className="text-3xl font-normal opacity-80">Hrs</span></h3>
              <p className="text-sm font-medium opacity-70">≈ Initial Welcome Credits Included</p>
            </div>
            
            <div className="relative z-10 flex gap-4">
              <button className="px-8 py-4 bg-white/10 backdrop-blur-md rounded-2xl font-bold hover:bg-white/20 transition-all flex items-center gap-2">
                <ArrowDownLeft size={20} /> Request
              </button>
              <button className="px-8 py-4 bg-white text-primary rounded-2xl font-bold hover:scale-105 transition-all flex items-center gap-2 shadow-xl shadow-black/10">
                <ArrowUpRight size={20} /> Send Time
              </button>
            </div>

            {/* Background Texture */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-3xl" />
          </div>
        </div>

        {/* Transaction History */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xl font-bold flex items-center gap-3">
              <History size={20} /> Transaction History
            </h4>
            <button 
              onClick={() => onNavigate('transactions')}
              className="text-xs font-black uppercase tracking-widest text-primary hover:bg-primary/5 px-4 py-2 rounded-xl transition-all"
            >
              View All
            </button>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl overflow-hidden divide-y divide-outline-variant shadow-sm">
            {loading ? (
              <div className="p-10 text-center text-on-surface-variant font-medium">Scanning the forge...</div>
            ) : transactions.length === 0 ? (
              <div className="p-20 text-center space-y-4">
                <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mx-auto text-on-surface-variant/40">
                  <ShieldCheck size={32} />
                </div>
                <p className="font-bold text-on-surface-variant">No transactions yet recorded.</p>
                <button className="text-primary font-bold text-sm hover:underline">Start an exchange</button>
              </div>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-surface-container-low transition-colors group">
                  <div className="flex items-center gap-6">
                    <div className={`p-4 rounded-2xl ${tx.type === 'earned' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}>
                      {tx.type === 'earned' ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
                    </div>
                    <div>
                      <p className="font-bold text-on-surface">{tx.skillTitle || 'Skill Exchange'}</p>
                      <p className="text-xs font-bold text-on-surface-variant opacity-60 uppercase tracking-widest mt-1">
                        {tx.type === 'earned' ? `From: ${tx.buyerId.slice(0, 8)}...` : `To: ${tx.sellerId.slice(0, 8)}...`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-6">
                    <div>
                      <p className={`text-xl font-black ${tx.type === 'earned' ? 'text-secondary' : 'text-primary'}`}>
                        {tx.type === 'earned' ? '+' : '-'}{tx.amount.toFixed(1)} <span className="text-xs">hrs</span>
                      </p>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                        tx.status === 'completed' ? 'border-secondary/20 bg-secondary/5 text-secondary' : 
                        tx.status === 'pending' ? 'border-amber-500/20 bg-amber-500/5 text-amber-500' : 
                        'border-outline-variant text-on-surface-variant'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                    {tx.type === 'spent' && tx.status === 'pending' && (
                      <button 
                        onClick={() => handleApprove(tx.id)}
                        className="p-3 bg-secondary text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-secondary/20"
                        title="Approve & Release Funds"
                      >
                        <ShieldCheck size={20} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info Area */}
        <div className="lg:col-span-4 space-y-6">
          {/* Liquidity Section */}
          <div className="bg-primary/5 border border-primary/10 rounded-3xl p-8 space-y-4">
             <div className="flex items-center gap-3 text-primary">
              <Zap size={20} />
              <h4 className="font-bold tracking-tight">Need time?</h4>
            </div>
            <p className="text-xs font-medium text-on-surface-variant leading-relaxed">
              If your balance is low, you can request a 1.0 HR Community Grant every 24 hours to keep moving.
            </p>
            <button 
              onClick={handleClaim}
              disabled={claiming}
              className="w-full py-3 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {claiming ? 'Requesting...' : 'Request 1.0 HR Grant'}
            </button>
          </div>

          <div className="bg-secondary/5 border border-secondary/10 rounded-3xl p-8 space-y-6">
            <div className="flex items-center gap-3 text-secondary">
              <AlertCircle size={20} />
              <h4 className="font-bold tracking-tight">How it works</h4>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 font-bold text-xs">1</div>
                <p className="text-sm font-medium text-on-surface-variant leading-relaxed">Book a session with any expert in the global marketplace.</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 font-bold text-xs">2</div>
                <p className="text-sm font-medium text-on-surface-variant leading-relaxed">Time credits are moved into <span className="text-secondary font-bold">Escrow</span> immediately, protecting both parties.</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 font-bold text-xs">3</div>
                <p className="text-sm font-medium text-on-surface-variant leading-relaxed">Once the work is done, click approve to release the forged time.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
