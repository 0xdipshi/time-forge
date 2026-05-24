import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  Filter, 
  Bolt, 
  Bookmark, 
  ChevronRight,
  Sparkles,
  Zap
} from 'lucide-react';
import { Match } from '../types';

const mockMatches: Match[] = [
  {
    id: '2',
    name: 'Marcus Vance',
    role: 'Backend Lead • Python / Go',
    bio: 'Specializing in distributed systems and real-time data pipelines.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJK13EjPn15gTX3xh-L3ZnYPf_XwOhVazIgugDX2g-SmSii3sroPvawzGeW-Y2EeejpU0Z__8c0vDR7js457f8igXAB3AKxQm9c2TMrTeeaUkqIUdflq1FfynlNZgh2jW8kWz0itOmDlTXI-rQB_8XmtMQwy1UAg9Ca0a04aMer77bFKVwpJ3fKnK_H0X5m-75oxYem6cFL3MARjRdGlXcjvyyng0FIfl9EVkhjSnBXdYgXfAMWnZfucPc-PLAk9I7pJyvOiUm4XpK',
    matchPercentage: 84,
    tags: []
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    role: 'UX Researcher • Ethno-Design',
    bio: 'Helping teams understand user behaviors through deep qualitative analysis.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAStQeZYgBtAAEJadiJFCMgLFhN0CLIxUAU92xXlwzHIg4GtKhPKnDl9oE5xtNujFVFvgp2nTFfAJaPGE7-SeJ-LUJV1mselyzc8kBceFEXuAsCyrXQ1Px2jUL44N4DhMHyrF2NElIZ_0ZU1yB8je1vLS43dKrmV4pxINkCDnLC5VQ7LvGYxUnmP8lvUpsqEFDPOhTPWElYU_i3-U6axf0Ip3DvkRqFAqyH-ZGv5vtvyVm7xCwWm7MPVvId9AaKRfUDp9LWG7FfHxRx',
    matchPercentage: 79,
    tags: []
  },
  {
    id: '4',
    name: 'David Kim',
    role: 'DevOps Engineer • Kubernetes',
    bio: 'Optimization expert for cloud-native applications and CI/CD automation.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAggS9pzu-jyc22nBhZ1xLo98UA5cYLnQNgTVs-g4k9P2dAZBoLcVfwWn7fxxD5w8EdEQ6q8W6FDOCkoWWvOsa6wtA1Jx2A9OuAdSnsMlwskjZECoQZm8dzrUJEvLX4PTLazDTzHzZZakSoGXQa3QcjsJpyk1J_n1PrPeaO-RcYvb-1KY6u2WgHeQ-B1R-f1Isb0CT8-XKVsxXeGEWxdlc3Trj01RJf5OdrcKI6Ayvl0hMczE5IxVWglc5-LhDtzBNwXVJEL5F-PHMb',
    matchPercentage: 72,
    tags: []
  }
];

export default function Network() {
  return (
    <div className="space-y-10">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-bold text-on-surface tracking-tight">Discover Matches</h2>
          <p className="text-lg text-on-surface-variant font-medium mt-2">AI-driven discovery based on your skill gaps and interests.</p>
        </div>
        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant w-fit">
          <button className="px-8 py-2.5 rounded-full bg-white shadow-sm font-bold text-xs uppercase tracking-widest text-primary">All Experts</button>
          <button className="px-8 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest text-on-surface-variant hover:bg-surface-variant/50 transition-colors">Top Rated</button>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Featured Primary Match */}
        <div className="md:col-span-8 group relative overflow-hidden bg-surface-container-lowest border border-outline-variant rounded-2xl p-10 shadow-sm hover:shadow-lg transition-all hover:border-primary/20">
          <div className="absolute top-10 right-10">
            <div className="flex flex-col items-end">
              <div className="w-16 h-16 rounded-full border-4 border-secondary/10 flex items-center justify-center relative scale-110">
                <svg className="w-full h-full transform -rotate-90 scale-105">
                  <circle className="text-secondary/10" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeWidth="4" />
                  <motion.circle 
                    initial={{ strokeDashoffset: 175.9 }}
                    animate={{ strokeDashoffset: 17.59 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="text-secondary" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeDasharray="175.9" strokeWidth="4" 
                  />
                </svg>
                <span className="absolute font-black text-secondary text-base">90%</span>
              </div>
              <span className="font-bold text-[10px] uppercase tracking-widest text-secondary mt-3">Best Fit Match</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-10 items-start">
            <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-xl border-4 border-white flex-shrink-0">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBmHl1lSLXME4STMR52LPFS0Eqoawi2FpWd-v6gZXbytPgRI074mIEshP2ri8Wa8YimtJMhWirZIDmSj15_AFpGB-G9d5NCAGjrwkQFy0PCTImwwx9Cqufc0PWLyE8REYrte4fbBF6sK4hF6JN8Rn4FJJgMUMJzerTpoS8iGn0bcJQZJ8rPE5E-pwVyj2KxqrqJeAK-cbZGTS7aD5KoqMCI2mhiVYnEpV66mVHzoIryOkvOMa_SD-QnVQhHmeiojc2zrkkmUNwyRrbq" 
                alt="Sarah Chen" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex-1 pt-2">
              <h3 className="text-3xl font-bold text-on-surface">Sarah Chen</h3>
              <p className="text-lg text-primary font-bold mt-1">Senior Product Strategist • Figma Pro</p>
              <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                Expert in bridging the gap between design systems and scalable code. Currently mentoring in Advanced UI Architecture and Atomic Design principles.
              </p>
              
              <div className="flex flex-wrap gap-2 mt-8">
                <Badge label="UI Design" />
                <Badge label="React Architecture" />
                <Badge label="Strategic Mentorship" secondary />
              </div>

              <div className="flex gap-4 mt-10">
                <button className="px-10 py-4 bg-primary text-white rounded-2xl font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">Connect</button>
                <button className="p-4 border border-outline-variant text-on-surface-variant rounded-2xl hover:bg-surface-variant transition-colors shadow-sm">
                  <Bookmark size={22} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Side Panels */}
        <div className="md:col-span-4 space-y-8">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 shadow-sm">
            <h4 className="font-bold text-on-surface mb-6 flex items-center gap-3">
              <Zap size={20} className="fill-secondary text-secondary" />
              Your Skill Gaps
            </h4>
            <div className="space-y-6">
              <GapBar label="System Thinking" status="Critical" color="bg-error" percent={25} />
              <GapBar label="Advanced Tailwind" status="Improving" color="bg-secondary" percent={75} />
            </div>
          </div>

          <div className="bg-primary text-white rounded-2xl p-8 shadow-xl relative overflow-hidden group">
             <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
             <Sparkles size={32} className="mb-4 text-white/50" />
             <h4 className="text-xl font-bold mb-2">AI Recommendation</h4>
             <p className="text-sm font-medium leading-relaxed opacity-90">
               Based on your recent search for "SaaS Architecture," we suggest connecting with experts who specialize in Headless CMS.
             </p>
          </div>
        </div>

        {/* Secondary Matches Grid */}
        <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8 mt-4">
          {mockMatches.map((match) => (
            <div key={match.id} className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 hover:border-primary/40 transition-all group hover:shadow-md cursor-pointer">
              <div className="flex justify-between items-start mb-6">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                  <img src={match.avatar} alt={match.name} referrerPolicy="no-referrer" />
                </div>
                <div className="bg-secondary/10 text-secondary px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{match.matchPercentage}% Match</div>
              </div>
              <h5 className="text-xl font-bold text-on-surface">{match.name}</h5>
              <p className="text-sm text-primary font-bold mt-1 tracking-tight">{match.role}</p>
              <p className="text-sm text-on-surface-variant font-medium mt-4 line-clamp-2 leading-relaxed opacity-80">{match.bio}</p>
              <button className="w-full mt-8 py-3.5 border-2 border-primary/20 text-primary rounded-xl font-bold text-sm hover:bg-primary group-hover:text-white group-hover:border-primary transition-all active:scale-[0.98]">
                Connect Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Badge({ label, secondary }: { label: string, secondary?: boolean }) {
  return (
    <span className={`px-4 py-1.5 ${secondary ? 'bg-secondary/5 text-secondary border-secondary/10' : 'bg-primary/5 text-primary border-primary/10'} text-[10px] font-bold rounded-full border tracking-wide uppercase`}>
      {label}
    </span>
  );
}

function GapBar({ label, status, color, percent }: any) {
  return (
    <div>
      <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2">
        <span className="text-on-surface opacity-80">{label}</span>
        <span className={status === 'Critical' ? 'text-error font-black' : 'text-secondary'}>{status}</span>
      </div>
      <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          className={`h-full ${color} rounded-full`} 
        />
      </div>
    </div>
  );
}
