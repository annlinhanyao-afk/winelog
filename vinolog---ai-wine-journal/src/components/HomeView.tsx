/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay } from 'date-fns';
import { MapPin, Grape, Clock, X, Share2, Scan } from 'lucide-react';
import { Wine, WineLog } from '../types';

interface HomeViewProps {
  logs: WineLog[];
  library: Record<string, Wine>;
}

export default function HomeView({ logs, library }: HomeViewProps) {
  const [selectedLogs, setSelectedLogs] = useState<WineLog[]>([]);
  const today = new Date();
  
  // Calendar days for current month
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Padding for start of week (Sunday start)
  const startDay = getDay(monthStart);
  const padding = Array.from({ length: startDay }).map((_, i) => i);

  const getLogsForDay = (day: Date) => {
    return logs.filter(log => isSameDay(new Date(log.date), day));
  };

  const lastLog = logs.length > 0 ? logs[0] : null;

  const [preSelectedDate, setPreSelectedDate] = useState<Date | null>(null);

  const onOpenScan = (date: Date) => {
    setPreSelectedDate(date);
    // This is a bit tricky since scanner is a different view in App.tsx
    // We should probably lift state or use a prop-based approach.
    // For now, let's update App.tsx to handle this or provide a way.
    window.dispatchEvent(new CustomEvent('open-scanner', { detail: { date: date.toISOString() } }));
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary/70 leading-relaxed font-sans">
            {format(today, 'MMMM yyyy')}
          </p>
          <h2 className="text-4xl font-serif font-bold text-text-heading tracking-tight leading-none">品味档案</h2>
        </div>
      </header>

      <section className="paper-card p-6">
        <div className="grid grid-cols-7 gap-3 mb-4">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
            <div key={d} className="text-center text-[10px] font-bold text-slate-400 py-1 tracking-[0.2em]">{d}</div>
          ))}
          
          {padding.map(i => (
            <div key={`p-${i}`} className="aspect-square bg-surface/30 border border-dashed border-border-warm rounded-2xl opacity-20"></div>
          ))}
          
          {daysInMonth.map(day => {
            const dayLogs = getLogsForDay(day);
            const isToday = isSameDay(day, today);
            
            return (
              <div 
                key={day.toISOString()}
                onClick={() => dayLogs.length > 0 ? setSelectedLogs(dayLogs) : onOpenScan(day)}
                className={`relative aspect-square flex items-center justify-center rounded-2xl cursor-pointer transition-all active:scale-95 ${
                  dayLogs.length > 0 ? 'bg-white shadow-md border border-border-warm' : 'bg-surface/50 border border-dashed border-border-warm hover:bg-surface-accent'
                } ${isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''}`}
              >
                <span className={`text-[11px] font-sans font-bold ${dayLogs.length > 0 ? 'text-primary' : 'text-slate-400 opacity-60'}`}>
                  {format(day, 'd')}
                </span>
                
                {dayLogs.length > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 bg-primary text-white text-[9px] rounded-full flex items-center justify-center px-1.5 border-2 border-white shadow-lg font-bold">
                    {dayLogs.length}
                  </div>
                )}

                {dayLogs.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Scan size={12} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-6">
        <div className="paper-card p-6 flex flex-col justify-between h-40 hover:shadow-lg transition-all group">
          <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-primary text-white shadow-inner transition-transform group-hover:scale-110">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">总打卡数</p>
            <div className="flex items-baseline gap-1">
              <p className="text-4xl font-serif font-bold text-text-heading">{logs.length}</p>
              <p className="text-xs text-slate-400 italic">次</p>
            </div>
          </div>
        </div>

        <div className="paper-card p-2 flex flex-col h-40 hover:shadow-lg transition-all group overflow-hidden relative">
          {lastLog ? (
            <>
              <img 
                src={lastLog.stickerUrl} 
                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity" 
                alt="Latest" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent" />
              <div className="relative p-4 h-full flex flex-col justify-between">
                <div className="h-12 w-12 rounded-xl overflow-hidden shadow-md border-2 border-white rotate-[-3deg] transition-transform group-hover:rotate-0">
                  <img src={lastLog.stickerUrl} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">最近酒标</p>
                  <p className="text-sm font-serif font-bold text-text-heading truncate">
                    {library[lastLog.wineId]?.name || '未知酒款'}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2">
              <Grape size={32} opacity={0.3} />
              <p className="text-[10px] uppercase font-bold tracking-widest">暂无记录</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedLogs.length > 0 && (
          <DailyLogsModal 
            logs={selectedLogs} 
            library={library} 
            onClose={() => setSelectedLogs([])} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DailyLogsModal({ logs, library, onClose }: { logs: WineLog[], library: Record<string, Wine>, onClose: () => void }) {
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, Wine>>({});

  const startEditing = (logId: string, wine: Wine) => {
    setEditingLogId(logId);
    setEditValues({ ...editValues, [logId]: { ...wine } });
  };

  const handleEdit = (logId: string, field: keyof Wine, value: string) => {
    setEditValues({
      ...editValues,
      [logId]: { ...editValues[logId], [field]: value }
    });
  };

  const saveEdit = (logId: string) => {
    const updatedWine = editValues[logId];
    if (updatedWine) {
      // In a real app, persistent save here. For now, we update local library
      library[updatedWine.id] = updatedWine;
      // We could also call a service to save to localStorage
      const wines = JSON.parse(localStorage.getItem('vinolog_wines') || '[]');
      const idx = wines.findIndex((w: Wine) => w.id === updatedWine.id);
      if (idx !== -1) {
        wines[idx] = updatedWine;
        localStorage.setItem('vinolog_wines', JSON.stringify(wines));
      }
    }
    setEditingLogId(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="max-w-md w-full max-h-[80vh] overflow-y-auto no-scrollbar space-y-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center bg-white/20 backdrop-blur-md p-4 rounded-2xl border border-white/30 sticky top-0 z-10 text-white">
          <h3 className="font-serif font-bold text-lg">{format(new Date(logs[0].date), 'M月d日')} 品鉴记录</h3>
          <button onClick={onClose} className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
            <X size={18} />
          </button>
        </div>

        {logs.map(log => {
          const wine = editingLogId === log.id ? editValues[log.id] : library[log.wineId];
          const isEditing = editingLogId === log.id;
          if (!wine) return null;
          
          return (
            <div key={log.id} className="glass-card !p-0 overflow-hidden shadow-xl bg-white">
              <div className="relative h-40 w-full">
                <img src={log.photoUrl} alt="Wine" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-6">
                  <span className="px-3 py-1 bg-primary/20 text-white backdrop-blur-md border border-white/30 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    {wine.category.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6 bg-surface-accent">
                <div className="space-y-2">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input 
                        className="text-2xl font-serif font-bold text-text-heading bg-white/50 border-b border-primary/20 outline-none w-full px-2 py-1 rounded"
                        value={wine.name}
                        onChange={e => handleEdit(log.id, 'name', e.target.value)}
                      />
                      <input 
                        className="text-sm font-bold text-text-main/70 bg-white/50 border-b border-primary/20 outline-none w-20 px-2 py-1 rounded"
                        value={wine.year || ''}
                        onChange={e => handleEdit(log.id, 'year', e.target.value)}
                        placeholder="年份"
                      />
                    </div>
                  ) : (
                    <h3 className="text-2xl font-serif font-bold text-text-heading leading-tight">{wine.name} {wine.year}</h3>
                  )}
                  
                  {isEditing ? (
                    <textarea 
                      className="text-sm italic text-text-main/70 leading-relaxed font-serif bg-white/50 border border-primary/10 rounded w-full p-2 outline-none resize-none h-20"
                      value={wine.description}
                      onChange={e => handleEdit(log.id, 'description', e.target.value)}
                    />
                  ) : (
                    <p className="text-text-main/70 text-sm leading-relaxed italic">"{wine.description}"</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">产地</p>
                    <div className="flex items-center gap-1">
                      <MapPin size={14} className="text-primary/60" />
                      {isEditing ? (
                        <input 
                          className="text-sm font-bold text-slate-700 bg-white/50 border-b border-primary/20 outline-none w-full px-1"
                          value={wine.origin}
                          onChange={e => handleEdit(log.id, 'origin', e.target.value)}
                        />
                      ) : (
                        <p className="text-sm font-bold text-slate-700 truncate">{wine.origin}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">品种</p>
                    <div className="flex items-center gap-1">
                      <Grape size={14} className="text-primary/60" />
                      {isEditing ? (
                        <input 
                          className="text-sm font-bold text-slate-700 bg-white/50 border-b border-primary/20 outline-none w-full px-1"
                          value={wine.grapes}
                          onChange={e => handleEdit(log.id, 'grapes', e.target.value)}
                        />
                      ) : (
                        <p className="text-sm font-bold text-slate-700 truncate">{wine.grapes.split(',')[0]}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  {isEditing ? (
                    <button 
                      onClick={() => saveEdit(log.id)}
                      className="flex-1 btn-primary text-sm !py-3"
                    >
                      确认修改
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={() => startEditing(log.id, library[log.wineId])}
                        className="flex-1 py-3 px-6 rounded-2xl border border-border-warm bg-white text-text-main font-serif font-bold text-sm shadow-sm hover:bg-surface transition-colors"
                      >
                        修改记录
                      </button>
                      <button 
                        onClick={onClose}
                        className="flex-[2] btn-primary text-sm !py-3"
                      >
                        确认
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

function InfoItem({ icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold text-slate-400 uppercase">{label}</p>
      <div className="flex items-center gap-1">
        {icon}
        <p className="text-sm font-bold text-slate-700 truncate">{value}</p>
      </div>
    </div>
  );
}

function BarChartIcon({ index }: { index: number }) {
  if (index === 0) return <Clock size={20} />;
  return <Grape size={20} />;
}
