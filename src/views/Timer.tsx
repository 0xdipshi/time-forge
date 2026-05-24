import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, CheckCircle, ShieldCheck, Zap, Timer as TimerIcon } from 'lucide-react';

export default function Timer() {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setSeconds(0);
    setIsCompleted(false);
  };

  const completeSession = () => {
    setIsActive(false);
    setIsCompleted(true);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] py-10">
      <div className="max-w-xl w-full text-center space-y-12">
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-on-surface tracking-tight">Focus Engine</h2>
          <p className="text-on-surface-variant font-medium text-lg">Forge your output with intentional time blocks.</p>
        </div>

        {/* Big Radial Timer */}
        <div className="relative flex items-center justify-center">
          <div className="w-80 h-80 rounded-full bg-surface-container-low border-[12px] border-outline-variant relative flex flex-col items-center justify-center shadow-inner overflow-hidden">
             {/* Progress Fill Background Effect */}
             <motion.div 
               className="absolute bottom-0 left-0 right-0 bg-primary/5 w-full" 
               style={{ height: `${(seconds % 3600) / 36} %` }}
             />
             
             <TimerIcon className="text-primary mb-4" size={32} />
             <div className="text-6xl font-black tabular-nums tracking-tighter text-on-surface z-10">
               {formatTime(seconds)}
             </div>
             <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mt-3 opacity-60 z-10">Live Work Block</p>
          </div>
          
          {/* Decorative Sparks */}
          <AnimatePresence>
            {isActive && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[-1]"
              >
                <div className="absolute top-0 left-1/2 w-4 h-4 bg-primary rounded-full blur-xl animate-ping" />
                <div className="absolute bottom-0 right-1/4 w-6 h-6 bg-secondary rounded-full blur-xl animate-bounce" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
          <button 
            onClick={resetTimer}
            className="p-5 bg-surface-container-high rounded-2xl text-on-surface-variant hover:text-primary transition-all active:scale-95 border border-outline-variant"
          >
            <RotateCcw size={28} />
          </button>
          
          <button 
            onClick={toggleTimer}
            className={`p-10 rounded-full shadow-2xl transition-all active:scale-[0.9] flex items-center justify-center group ${
              isActive ? 'bg-amber-500 text-white shadow-amber-500/40' : 'bg-primary text-white shadow-primary/40'
            }`}
          >
            {isActive ? <Pause size={48} className="fill-white" /> : <Play size={48} className="fill-white translate-x-1" />}
          </button>

          <button 
            onClick={completeSession}
            disabled={seconds < 10}
            className={`p-5 rounded-2xl transition-all active:scale-95 border border-outline-variant disabled:opacity-30 ${
              isCompleted ? 'bg-secondary text-white' : 'bg-surface-container-high text-on-surface-variant'
            }`}
          >
            <CheckCircle size={28} />
          </button>
        </div>

        <AnimatePresence>
          {isCompleted && (
            <motion.div 
               initial={{ y: 20, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               className="bg-secondary/10 border border-secondary/10 p-8 rounded-3xl space-y-6"
            >
              <div className="flex flex-col items-center gap-4 text-secondary">
                <ShieldCheck size={48} />
                <div>
                  <h4 className="text-2xl font-black">Work Forged Successfully</h4>
                  <p className="text-sm font-bold opacity-80 mt-1">Found a total of {(seconds / 3600).toFixed(2)} hours of impact.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm space-y-1">
                  <p className="text-[10px] font-black uppercase text-on-surface-variant opacity-60">Status</p>
                  <p className="font-bold text-secondary">Pending Approval</p>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm space-y-1">
                  <p className="text-[10px] font-black uppercase text-on-surface-variant opacity-60">Payout</p>
                  <p className="font-bold text-on-surface">≈ Escrow Held</p>
                </div>
              </div>
              
              <p className="text-xs font-medium text-on-surface-variant max-w-sm mx-auto">
                Notify the client to approve the session in their Time Wallet to release the credits from Escrow.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
