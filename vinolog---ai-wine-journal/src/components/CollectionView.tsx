/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Wine, WineLog } from '../types';
import { Grape, Trophy, Award, Star, TrendingUp, Map as MapIcon, PieChart as PieChartIcon } from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { format, subDays, isSameDay } from 'date-fns';

interface CollectionViewProps {
  logs: WineLog[];
  library: Record<string, Wine>;
}

export default function CollectionView({ logs, library }: CollectionViewProps) {
  const uniqueWines = Object.values(library);

  // Map coordinates for major wine producing countries
  const countryCoords: Record<string, { top: string, left: string }> = {
    "法国": { top: '35%', left: '48%' },
    "意大利": { top: '38%', left: '52%' },
    "西班牙": { top: '42%', left: '45%' },
    "美国": { top: '35%', left: '16%' },
    "中国": { top: '35%', left: '80%' },
    "澳大利亚": { top: '75%', left: '85%' },
    "阿根廷": { top: '75%', left: '32%' },
    "智利": { top: '75%', left: '26%' },
    "南非": { top: '75%', left: '55%' },
    "葡萄牙": { top: '40%', left: '43%' },
    "德国": { top: '32%', left: '50%' },
    "新西兰": { top: '78%', left: '92%' },
  };

  const wineByCountry: Record<string, number> = {};
  uniqueWines.forEach(wine => {
    wineByCountry[wine.origin] = (wineByCountry[wine.origin] || 0) + 1;
  });

  // Stats Data: Last 7 days drinking curve
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const count = logs.filter(log => isSameDay(new Date(log.date), date)).length;
    return {
      name: format(date, 'MM/dd'),
      count: count
    };
  });

  // Stats Data: Grape Varieties
  const varietyCounts: Record<string, number> = {};
  uniqueWines.forEach(wine => {
    const firstGrape = wine.grapes.split(',')[0].trim();
    varietyCounts[firstGrape] = (varietyCounts[firstGrape] || 0) + 1;
  });
  
  const varietyData = Object.entries(varietyCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const COLORS = ['#722F37', '#9B4D56', '#5A252C', '#D4A373', '#E9EDC9'];

  return (
    <div className="space-y-10 pb-12">
      <header className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70 leading-relaxed">Statistics & Collection</p>
        <h2 className="text-4xl font-serif font-bold text-text-heading">统计与珍藏</h2>
      </header>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Drinking Curve */}
        <div className="paper-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <TrendingUp size={18} className="text-primary" />
            <h3 className="font-serif font-bold text-lg tracking-tight">饮用曲线</h3>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E2D9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#3C3633', opacity: 0.5, fontWeight: 'bold' }}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: '1px solid #E8E2D9',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#722F37" 
                  strokeWidth={4} 
                  dot={{ r: 5, fill: '#722F37', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Variety Distribution */}
        <div className="paper-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <PieChartIcon size={18} className="text-primary" />
            <h3 className="font-serif font-bold text-lg tracking-tight">品种分布</h3>
          </div>
          <div className="h-48 w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={varietyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {varietyData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-3 pl-4">
              {varietyData.map((entry, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-[11px] font-bold text-text-main/70 truncate w-16 tracking-wide">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Simplified World Map */}
      <section className="paper-card p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MapIcon size={20} className="text-primary" />
            <h3 className="font-serif font-bold text-lg tracking-tight">全球品鉴足迹</h3>
          </div>
          <span className="text-[11px] font-bold text-primary px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 tracking-widest uppercase">产地数：{Object.keys(wineByCountry).length}</span>
        </div>
        
        <div className="relative h-[240px] md:h-[320px] bg-surface rounded-3xl overflow-hidden border border-border-warm flex items-center justify-center">
          {/* Simplified linear world representation */}
          <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none p-4" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet">
            <path 
              d="M150,150 Q200,100 300,150 T450,150 T600,100 T850,150 M100,250 Q150,220 200,280 T350,250 T500,280 T700,250 T900,280 M200,400 Q300,350 400,420 T600,380 T800,420" 
              fill="none" 
              stroke="#722F37" 
              strokeWidth="2" 
              strokeDasharray="8 8"
            />
            {/* Minimalist continent outlines */}
            <rect x="150" y="80" width="120" height="80" rx="40" fill="none" stroke="#722F37" strokeWidth="1" />
            <rect x="420" y="70" width="180" height="120" rx="60" fill="none" stroke="#722F37" strokeWidth="1" />
            <rect x="750" y="100" width="100" height="150" rx="50" fill="none" stroke="#722F37" strokeWidth="1" />
            <rect x="220" y="320" width="120" height="100" rx="30" fill="none" stroke="#722F37" strokeWidth="1" />
            <rect x="520" y="330" width="80" height="80" rx="40" fill="none" stroke="#722F37" strokeWidth="1" />
            <rect x="800" y="340" width="120" height="80" rx="40" fill="none" stroke="#722F37" strokeWidth="1" />
          </svg>
          
          <div className="relative w-full h-full max-w-[500px]">
            {Object.entries(wineByCountry).map(([country, count], i) => {
              const pos = countryCoords[country] || { top: `${30 + (i * 10) % 60}%`, left: `${20 + (i * 15) % 80}%` };
              return (
                <motion.div 
                  key={country}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.1, type: 'spring' }}
                  className="absolute p-2 flex flex-col items-center group"
                  style={{ top: pos.top, left: pos.left }}
                >
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-[11px] font-bold shadow-xl shadow-primary/30 z-10 relative group-hover:scale-125 transition-transform">
                      {count}
                    </div>
                    <div className="absolute -inset-2 rounded-full bg-primary/20 animate-ping opacity-30" />
                  </div>
                  <span className="mt-1.5 px-2 py-0.5 bg-white/80 backdrop-blur-sm rounded-full text-[9px] font-bold text-text-main shadow-sm border border-border-warm whitespace-nowrap">
                    {country}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collection Section */}
      <section className="space-y-6">
        <div className="flex items-end justify-between px-2">
          <div className="space-y-1">
            <h3 className="text-2xl font-serif font-bold text-text-heading">酒标收集册</h3>
            <p className="text-xs text-text-main/50 italic font-medium">已珍藏 {uniqueWines.length} 款酒标</p>
          </div>
          <button className="text-[10px] font-bold text-primary border-b-2 border-primary/20 uppercase tracking-widest pb-0.5 hover:border-primary transition-colors">
            展开全部
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 py-4">
          {uniqueWines.map((wine, i) => (
            <motion.div 
              key={wine.id}
              initial={{ rotate: i % 2 === 0 ? -3 : 3, opacity: 0, y: 20 }}
              animate={{ rotate: i % 2 === 0 ? -2 : 2, opacity: 1, y: 0 }}
              whileHover={{ rotate: 0, y: -8, scale: 1.05 }}
              className="group cursor-pointer sticker-effect !p-3 bg-white"
            >
              <div className="aspect-[3/4] bg-surface-accent rounded-xl overflow-hidden mb-3 border border-border-warm/50">
                <img src={wine.stickerUrl} alt={wine.name} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
              </div>
              <h4 className="text-[11px] font-bold text-text-heading truncate font-serif">{wine.name}</h4>
              <p className="text-[9px] text-text-main/50 truncate font-medium flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-primary/30" />
                {wine.origin}
              </p>
              <div className="mt-2 pt-2 border-t border-border-warm flex justify-between items-center">
                <span className="text-[8px] font-bold px-1.5 py-0.5 bg-surface border border-border-warm rounded text-primary/60 uppercase">
                  {wine.grapes.split(',')[0]}
                </span>
                <div className="flex items-center gap-0.5">
                  <span className="text-[8px] text-text-main/40 font-bold uppercase">QTY</span>
                  <span className="text-sm font-serif font-bold text-primary">{logs.filter(l => l.wineId === wine.id).length}</span>
                </div>
              </div>
            </motion.div>
          ))}
          
          {uniqueWines.length === 0 && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white border-2 border-dashed border-border-warm rounded-[40px] text-slate-300">
               <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mb-4 opacity-50">
                 <Grape size={32} />
               </div>
               <p className="text-sm font-serif italic text-text-main/40">尚未有任何酒标记录入册</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
