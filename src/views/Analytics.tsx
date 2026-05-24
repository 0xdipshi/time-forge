import { motion } from 'motion/react';
import { 
  Eye, 
  RefreshCcw, 
  Clock, 
  Star, 
  TrendingUp, 
  ChevronRight,
  Download,
  Edit,
  ArrowLeft
} from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';

const chartData = [
  { name: 'Mon', value: 45 },
  { name: 'Tue', value: 35 },
  { name: 'Wed', value: 75 },
  { name: 'Thu', value: 60 },
  { name: 'Fri', value: 85 },
  { name: 'Sat', value: 25 },
  { name: 'Sun', value: 15 },
];

export default function Analytics() {
  return (
    <div className="space-y-10">
      {/* Breadcrumbs & Title */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-3">
            <span className="hover:text-primary cursor-pointer">Listings</span>
            <ChevronRight size={14} className="opacity-40" />
            <span className="text-primary">Advanced UI Design Systems</span>
          </nav>
          <h2 className="text-3xl font-bold text-on-surface">Skill Performance: UI Design Systems</h2>
          <p className="text-lg text-on-surface-variant max-w-2xl mt-1 font-medium italic opacity-80">
            Deep-dive analytics for your top-performing listing over the last 30 days.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="bg-surface-container-high text-on-surface px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-surface-container-highest transition-colors active:scale-95">
            <Download size={16} /> Export CSV
          </button>
          <button className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
            <Edit size={16} /> Edit Listing
          </button>
        </div>
      </section>

      {/* Metric Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={<Eye size={20} />} 
          label="Total View Counts" 
          value="2,840" 
          trend="+12%" 
          color="bg-primary-container/10"
          textColor="text-primary"
        />
        <MetricCard 
          icon={<RefreshCcw size={20} />} 
          label="Conversion Rate" 
          value="8.5%" 
          trend="+2.4%" 
          color="bg-secondary-container/20"
          textColor="text-secondary"
        />
        <MetricCard 
          icon={<Clock size={20} />} 
          label="Total Time Earned" 
          value="124 hrs" 
          trend="Stable" 
          color="bg-tertiary-container/10"
          textColor="text-tertiary"
        />
        <MetricCard 
          icon={<Star size={20} className="fill-error" />} 
          label="Satisfaction Score" 
          value="4.9/5" 
          trend="New High" 
          color="bg-error-container/20"
          textColor="text-error"
        />
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant p-8 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h4 className="text-xl font-bold text-on-surface">Engagement Over Time</h4>
            <div className="flex bg-surface-container-low p-1 rounded-full border border-outline-variant">
              <button className="bg-primary text-white px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm">Weekly</button>
              <button className="text-on-surface-variant px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider hover:bg-surface-container transition-colors">Monthly</button>
            </div>
          </div>
          <div className="h-72 w-full mt-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData}>
                 <XAxis 
                   dataKey="name" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fontSize: 12, fill: '#464554', fontWeight: 'bold' }} 
                   dy={10}
                 />
                 <Tooltip 
                   cursor={{ fill: '#eceef0' }}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                 />
                 <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                   {chartData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={index === 4 ? '#4648d4' : '#c0c1ff'} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-2xl shadow-sm flex flex-col">
          <h4 className="text-xl font-bold text-on-surface mb-8">Feedback Sentiment</h4>
          <div className="space-y-8 flex-1">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full border-[6px] border-secondary flex items-center justify-center relative shadow-sm">
                <span className="font-extrabold text-secondary text-2xl">92%</span>
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold text-on-surface">Positive Sentiment</p>
                <p className="text-sm text-on-surface-variant font-medium">Based on 45 reviews</p>
              </div>
            </div>
            
            <div className="space-y-5 pt-4">
              <SentimentBar label="Knowledgeable" percentage={88} />
              <SentimentBar label="Responsiveness" percentage={94} />
              <SentimentBar label="Resource Clarity" percentage={76} />
            </div>
          </div>
        </div>
      </section>

      {/* Customer Insights */}
      <section className="space-y-6">
        <h4 className="text-xl font-bold text-on-surface">Recent Customer Insights</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FeedbackCard 
            name="Sarah Jenkins"
            role="Senior Designer at DesignCo"
            rating={5.0}
            comment="The deep dive into design systems was exactly what our team needed. Highly structured and actionable insights."
            avatar="https://lh3.googleusercontent.com/aida-public/AB6AXuAzlUWLabtwpoSykh39Aolq_ggR_FfrexLegggPNkWUfIFZbgX_RQR51hvWpeOWQdhJD1VTUPF83SZNIp2sh9IFXaYIix1hghPtE1uXZRXRv9CxHjZZq1zs-UH05c9zdxVkWzSdCMOOcBm5ff5cLDlm_oQ6BrXGLquGxxYZmzNMmvfsM1OOUHgLx1L5zEQsHoD6rJ1nWCGLLOaI_Mq9i9qDoMwxNqMjT9r25aCXFeAKl73JnR0Vhr2Qt4lDE5gMKvPdjtqsXMXWBWBB"
            tags={['Highly Recommended', 'Clear Expert']}
          />
          <FeedbackCard 
            name="Michael Chen"
            role="Lead Developer at FlowState"
            rating={4.8}
            comment="Excellent sessions. Saved us weeks of trial and error by implementing his tokens logic early in the project."
            avatar="https://lh3.googleusercontent.com/aida-public/AB6AXuCMMxcNpLsvVeyRtl3LmY_3b5sEuk15MAsdYGxSJbxpxKuEhJFBYJrq_1CpHm9LUH6mBpMYtnEmQCa-uja5iZN8Z0KSnoPY1siJrf7Xwei8fb3jJNddgsPM-JHA6hcyPbjyZFV0jD5jXLsUp1tkkVx-xVEqK25Yjr_uR2484Bo609SxrxWvfKt2fitBtT8XVREEkyuVQ1rxOSxeNwhhL_f0VnWguxbUqKiYbgZ_9OzUpZMEZfaQEpPiNUzn1CADrrPlyt8wTuOZ9eAA"
            tags={['Strategic Impact']}
          />
        </div>
      </section>
    </div>
  );
}

function MetricCard({ icon, label, value, trend, color, textColor }: any) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-2xl shadow-sm flex flex-col justify-between hover:border-primary-container/30 transition-all cursor-default">
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-xl ${color} ${textColor}`}>
          {icon}
        </div>
        <div className={`flex items-center gap-1.5 ${trend === 'Stable' ? 'text-on-surface-variant opacity-60' : 'text-secondary'} font-bold text-xs`}>
          {trend !== 'Stable' && trend !== 'New High' && <TrendingUp size={14} />}
          <span>{trend}</span>
        </div>
      </div>
      <div className="mt-6">
        <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{label}</p>
        <h3 className="text-3xl font-bold text-on-surface mt-1">{value}</h3>
      </div>
    </div>
  );
}

function SentimentBar({ label, percentage }: { label: string, percentage: number }) {
  return (
    <div>
      <div className="flex justify-between text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
        <span>{label}</span>
        <span>{percentage}%</span>
      </div>
      <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, delay: 0.8 }}
          className="h-full bg-secondary rounded-full" 
        />
      </div>
    </div>
  );
}

function FeedbackCard({ name, role, rating, comment, avatar, tags }: any) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-2xl hover:shadow-md transition-shadow cursor-pointer group">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0">
          <img src={avatar} alt={name} referrerPolicy="no-referrer" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-on-surface">{name}</p>
          <p className="text-xs text-on-surface-variant font-medium">{role}</p>
        </div>
        <div className="text-tertiary flex items-center gap-1.5 font-bold">
          <Star size={16} fill="currentColor" />
          <span>{rating.toFixed(1)}</span>
        </div>
      </div>
      <p className="text-on-surface-variant font-medium italic leading-relaxed">"{comment}"</p>
      <div className="mt-8 flex flex-wrap gap-2">
        {tags.map((tag: string) => (
          <span 
            key={tag} 
            className="px-3.5 py-1.5 bg-primary-container/5 text-primary text-[10px] font-bold rounded-full border border-primary/10 tracking-wide"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
