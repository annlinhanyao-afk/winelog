/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Scan, 
  BarChart3, 
  User as UserIcon,
  X,
  Share2,
  Grape,
  MapPin,
  Clock,
  Sparkles
} from 'lucide-react';
import { getUserLogs, getWine } from './services/wineService';
import { Wine, WineLog, UserProfile } from './types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

// Views
import HomeView from './components/HomeView';
import ScannerView from './components/ScannerView';
import CollectionView from './components/CollectionView';

export default function App() {
  const [activeView, setActiveView] = useState<'home' | 'scan' | 'stats'>('home');
  const [logs, setLogs] = useState<WineLog[]>([]);
  const [wineLibrary, setWineLibrary] = useState<Record<string, Wine>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshData();
    setLoading(false);

    const handleOpenScan = () => {
      setActiveView('scan');
    };
    window.addEventListener('open-scanner', handleOpenScan);
    return () => window.removeEventListener('open-scanner', handleOpenScan);
  }, []);

  const refreshData = async () => {
    const userLogs = await getUserLogs('guest');
    setLogs(userLogs);
    
    // Fetch wine details for each log if not already in library
    const wineIds = Array.from(new Set(userLogs.map(l => l.wineId)));
    const library: Record<string, Wine> = { ...wineLibrary };
    
    for (const id of wineIds) {
      if (!library[id]) {
        const wine = await getWine(id);
        if (wine) library[id] = wine;
      }
    }
    setWineLibrary(library);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }} 
          transition={{ duration: 2, repeat: Infinity }}
          className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-32 text-text-main font-sans">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface/80 backdrop-blur-md border-b border-border-warm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Grape size={22} className="rotate-[-10deg]" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-tight text-text-heading flex flex-col leading-tight">
                酒迹 <span className="text-[10px] font-sans font-medium opacity-60 uppercase tracking-widest leading-none">VinLog Archive</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-6 pt-24">
        <AnimatePresence mode="wait">
          {activeView === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <HomeView logs={logs} library={wineLibrary} />
            </motion.div>
          )}

          {activeView === 'scan' && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
            >
              <ScannerView onComplete={() => {
                setActiveView('home');
                refreshData();
              }} />
            </motion.div>
          )}

          {activeView === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <CollectionView logs={logs} library={wineLibrary} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-6 left-6 right-6 z-50 flex justify-around border border-border-warm bg-white/90 backdrop-blur-lg px-4 py-3 rounded-[32px] shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
        <NavButton 
          active={activeView === 'home'} 
          icon={<Home size={24} />} 
          onClick={() => setActiveView('home')} 
        />
        <NavButton 
          active={activeView === 'scan'} 
          icon={<Scan size={24} />} 
          onClick={() => setActiveView('scan')} 
        />
        <NavButton 
          active={activeView === 'stats'} 
          icon={<BarChart3 size={24} />} 
          onClick={() => setActiveView('stats')} 
        />
      </nav>
    </div>
  );
}

function NavButton({ active, icon, onClick }: { active: boolean, icon: any, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center rounded-2xl w-14 h-14 transition-all duration-300 ${
        active ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-110' : 'text-slate-400 hover:text-slate-600'
      }`}
    >
      {icon}
    </button>
  );
}
