import { motion } from 'motion/react';
import { Zap, LogIn, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { signInAsGuest, signInWithGoogle } from '../lib/firebase';

export default function Landing({ onComplete }: { onComplete: () => void }) {
  const { user, profile } = useAuth();

  const handleGuestLogin = async () => {
    try {
      await signInAsGuest();
      onComplete();
    } catch (err) {
      console.error('Landing guest login failed:', err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      onComplete();
    } catch (err) {
      console.error('Landing Google login failed:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-primary-container text-on-primary flex flex-col justify-between items-center z-[100] overflow-hidden p-6">
      <div className="h-6 shrink-0" /> {/* Spacer */}

      <main className="flex-1 flex flex-col items-center justify-center text-center max-w-lg w-full">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative flex items-center justify-center mb-8"
        >
          <div className="absolute inset-0 bg-on-primary/10 rounded-full blur-3xl opacity-50 animate-pulse"></div>
          <div className="relative z-10 flex items-center justify-center w-36 h-36 md:w-48 md:h-48">
            <Zap size={100} className="text-on-primary opacity-90" />
          </div>
        </motion.div>

        <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ delay: 0.2, duration: 0.6 }}
           className="space-y-4"
        >
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-on-primary">
            TimeForge
          </h1>
          <p className="text-sm uppercase tracking-widest font-black text-amber-300">
            A Premium Skill-Trading Wallet
          </p>
          <div className="h-1.5 w-12 bg-secondary-fixed mx-auto rounded-full"></div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-10 w-full max-w-xs space-y-3 z-20"
        >
          {user ? (
            <button
              onClick={onComplete}
              className="w-full py-4 px-6 bg-white text-primary font-black text-xs uppercase tracking-widest rounded-2xl hover:scale-[1.03] active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Continue as {profile?.name || 'Forger'}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          ) : (
            <>
              <button
                onClick={handleGuestLogin}
                className="w-full py-4 px-6 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl hover:scale-[1.03] active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap size={16} className="fill-slate-950" />
                <span>Single-Tap Guest Entry</span>
              </button>

              <button
                onClick={handleGoogleLogin}
                className="w-full py-3 px-6 bg-on-primary/15 border border-on-primary/20 hover:bg-on-primary/25 text-on-primary font-black text-xs uppercase tracking-widest rounded-2xl hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn size={14} />
                <span>Sign in with Google</span>
              </button>
            </>
          )}
        </motion.div>
      </main>

      <footer className="w-full flex flex-col items-center pb-8 relative">
        <p className="text-sm text-on-primary-container opacity-80 tracking-wide font-medium">
          Forge your future with time.
        </p>
        <div className="mt-4 w-48 h-[2.5px] bg-on-primary/20 rounded-full overflow-hidden relative">
          <motion.div 
            initial={{ left: '-100%' }}
            animate={{ left: '100%' }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 h-full w-1/3 bg-on-primary rounded-full"
          />
        </div>
      </footer>

      {/* Background Decor */}
      <div className="fixed top-[-10%] right-[-5%] w-[350px] h-[350px] bg-secondary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-5%] left-[-5%] w-[250px] h-[250px] bg-on-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
    </div>
  );
}
