import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { History, ArrowUpRight, ArrowDownLeft, ShieldCheck, ChevronLeft, Search, Filter } from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { completeTransaction } from '../services/firebaseService';

interface TransactionsProps {
  onBack: () => void;
}

export default function Transactions({ onBack }: TransactionsProps) {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'spent' | 'earned'>('all');

  useEffect(() => {
    if (!user) return;

    // We use a larger limit for the dedicated page, or could implement pagination
    const q1 = query(
      collection(db, 'transactions'),
      where('buyerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const q2 = query(
      collection(db, 'transactions'),
      where('sellerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsub1 = onSnapshot(q1, (snapshot) => {
      const buyTx = snapshot.docs.map(doc => ({ id: doc.id, type: 'spent', ...doc.data() }));
      setTransactions(prev => {
        const other = prev.filter(t => t.type !== 'spent');
        return [...buyTx, ...other].sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      });
      setLoading(false);
    }, (error) => {
      console.error('Transactions Query 1 Error:', error);
      setLoading(false);
    });

    const unsub2 = onSnapshot(q2, (snapshot) => {
      const sellTx = snapshot.docs.map(doc => ({ id: doc.id, type: 'earned', ...doc.data() }));
      setTransactions(prev => {
        const other = prev.filter(t => t.type !== 'earned');
        return [...sellTx, ...other].sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      });
    }, (error) => {
      console.error('Transactions Query 2 Error:', error);
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, [user]);

  const handleApprove = async (txId: string) => {
    try {
      await completeTransaction(txId);
      showToast('Transaction approved!', 'success');
    } catch (e: any) {
      showToast(e.message || 'Approval failed', 'error');
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = (tx.skillTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (tx.id || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || tx.type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-surface-container hover:bg-surface-container-high rounded-2xl transition-all active:scale-95"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h2 className="text-3xl font-black text-on-surface tracking-tight">Ledger History</h2>
            <p className="text-sm font-medium text-on-surface-variant opacity-60">Complete record of your forged time exchanges.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
            <input 
              type="text"
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-6 py-3 bg-surface-container-lowest border border-outline-variant rounded-2xl outline-none focus:border-primary transition-all text-sm font-medium w-full md:w-64"
            />
          </div>
          <div className="flex bg-surface-container p-1 rounded-2xl">
             {(['all', 'spent', 'earned'] as const).map((f) => (
               <button
                 key={f}
                 onClick={() => setFilter(f)}
                 className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white text-primary shadow-sm' : 'opacity-40 hover:opacity-60'}`}
               >
                 {f}
               </button>
             ))}
          </div>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-[40px] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-bottom border-outline-variant bg-surface-container-low">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Transaction</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Reference ID</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-40 text-center">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-40 text-right">Amount</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] opacity-40 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-20 text-center text-on-surface-variant font-medium">Decrypting ledger...</td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-20 text-center">
                    <History size={48} className="mx-auto opacity-10 mb-4" />
                    <p className="font-bold text-on-surface-variant opacity-60">No matching transactions found.</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${tx.type === 'earned' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}>
                          {tx.type === 'earned' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                        </div>
                        <div>
                          <p className="font-bold text-on-surface">{tx.skillTitle || 'Skill Exchange'}</p>
                          <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-0.5">
                            {tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <code className="text-[10px] font-mono bg-surface-container px-2 py-1 rounded opacity-60">{tx.id}</code>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                        tx.status === 'completed' ? 'border-secondary/20 bg-secondary/5 text-secondary' : 
                        tx.status === 'pending' ? 'border-amber-500/20 bg-amber-500/5 text-amber-500' : 
                        'border-outline-variant text-on-surface-variant'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <p className={`text-lg font-black ${tx.type === 'earned' ? 'text-secondary' : 'text-primary'}`}>
                        {tx.type === 'earned' ? '+' : '-'}{tx.amount.toFixed(1)} <span className="text-[10px] opacity-60">HR</span>
                      </p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      {tx.type === 'spent' && tx.status === 'pending' && (
                        <button 
                          onClick={() => handleApprove(tx.id)}
                          className="px-4 py-2 bg-secondary text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-secondary/20"
                        >
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
