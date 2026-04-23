/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Loader2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { analyzeWineLabel } from '../services/geminiService';
import { findOrCreateWine, addLog } from '../services/wineService';
import { AnalysisResult } from '../types';

interface ScannerViewProps {
  onComplete: () => void;
}

export default function ScannerView({ onComplete }: ScannerViewProps) {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [editResult, setEditResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        processImage(base64.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
    // Reset so same file can be selection again
    e.target.value = '';
  };

  const processImage = async (base64Data: string) => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeWineLabel(base64Data);
      setEditResult(analysis);
    } catch (err) {
      setError("无法识别酒标，请尝试拍得更清楚一点。");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const saveLog = async () => {
    if (!editResult || !image) return;
    setLoading(true);
    try {
      const wineId = await findOrCreateWine({
        name: editResult.name,
        grapes: editResult.grapes,
        origin: editResult.origin,
        region: editResult.region,
        year: editResult.year,
        category: editResult.category,
        description: editResult.description,
        stickerUrl: image 
      });

      await addLog('guest', wineId, image, image);
      onComplete();
    } catch (err) {
      setError("保存失败，请稍后再试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary/70 italic">Scanner</p>
        <h2 className="text-4xl font-serif font-bold text-text-heading">拍摄识酒</h2>
      </header>

      {!image && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="paper-card flex flex-col items-center justify-center gap-10 py-20 bg-white"
        >
          <div className="relative">
            <div className="absolute -inset-6 rounded-full bg-primary/5 animate-pulse" />
            <div className="relative h-28 w-28 rounded-3xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/30 rotate-[-4deg]">
              <Camera size={48} />
            </div>
          </div>
          
          <div className="text-center space-y-3">
            <h3 className="text-2xl font-serif font-bold text-text-heading italic">记录每一瓶值得被记住的酒</h3>
            <p className="text-slate-400 text-sm px-16 leading-relaxed font-medium">上传酒标正反面照片，AI 档案官将为您<br/>检索品种、产地及浪漫的品鉴笔记</p>
          </div>

          <div className="flex gap-8 w-full justify-center px-10">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="h-24 w-24 flex items-center justify-center btn-primary !rounded-full shadow-2xl transition-transform active:scale-90"
              title="拍照识别"
            >
              <Camera size={40} />
            </button>
            <button 
              onClick={() => albumInputRef.current?.click()}
              className="h-24 w-24 flex items-center justify-center rounded-full bg-white border-2 border-border-warm text-primary hover:bg-surface transition-all shadow-xl active:scale-90"
              title="相册导入"
            >
              <Upload size={40} />
            </button>
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
          />
          <input 
            type="file" 
            ref={albumInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </motion.div>
      )}

      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-8"
        >
          <div className="sticker-effect !p-4 max-h-[420px] mx-auto overflow-hidden relative shadow-2xl bg-white rotate-[-1deg]">
            <div className="rounded-xl overflow-hidden h-full">
              <img src={image} className="w-full h-full object-cover" />
            </div>
            {loading && (
              <div className="absolute inset-0 bg-surface/50 backdrop-blur-md flex flex-col items-center justify-center text-primary space-y-6">
                <Loader2 className="animate-spin" size={56} />
                <div className="text-center">
                  <p className="font-serif font-bold text-xl animate-pulse">品鉴官正在斟酌...</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">AI Analysis in Progress</p>
                </div>
                <button 
                  onClick={() => { setLoading(false); setImage(null); }}
                  className="mt-4 px-6 py-2 rounded-full border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest hover:bg-primary/5 transition-colors"
                >
                  取消分析
                </button>
              </div>
            )}
            {!loading && error && (
              <div className="absolute inset-x-4 bottom-4 p-4 bg-red-50 text-red-700 border border-red-100 rounded-xl flex items-center gap-3 shadow-lg">
                <AlertCircle size={20} />
                <p className="text-sm font-bold font-serif">{error}</p>
              </div>
            )}
          </div>

          {editResult && !loading && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="paper-card !p-8 space-y-8 bg-surface-accent"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2 w-full">
                  <div className="flex items-center gap-2 text-primary">
                    <Sparkles size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">AI 识别建议 (可点击修正)</span>
                  </div>
                  <input 
                    className="text-2xl font-serif font-bold text-text-heading bg-transparent border-b border-transparent focus:border-primary/20 outline-none w-full"
                    value={editResult.name}
                    onChange={e => setEditResult({...editResult, name: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <input 
                      className="px-3 py-1 bg-white border border-border-warm rounded-full text-[10px] font-bold text-text-main uppercase tracking-wider w-20 text-center"
                      value={editResult.year}
                      onChange={e => setEditResult({...editResult, year: e.target.value})}
                    />
                    <select
                      className="px-3 py-1 bg-primary/10 text-primary border border-primary/10 rounded-full text-[10px] font-bold uppercase tracking-wider outline-none"
                      value={editResult.category}
                      onChange={e => setEditResult({...editResult, category: e.target.value as any})}
                    >
                      <option value="red">RED</option>
                      <option value="white">WHITE</option>
                      <option value="sparkling">SPARKLING</option>
                      <option value="rose">ROSE</option>
                      <option value="dessert">DESSERT</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 py-4 border-y border-border-warm/50">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">葡萄品种</p>
                  <input 
                    className="text-sm font-bold text-text-main bg-transparent outline-none w-full"
                    value={editResult.grapes}
                    onChange={e => setEditResult({...editResult, grapes: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">产地信息</p>
                  <input 
                    className="text-sm font-bold text-text-main bg-transparent outline-none w-full"
                    value={editResult.origin}
                    onChange={e => setEditResult({...editResult, origin: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">浪漫笔记</p>
                <textarea 
                  className="text-base italic text-text-main/80 leading-relaxed font-serif bg-transparent w-full h-24 outline-none resize-none"
                  value={editResult.description}
                  onChange={e => setEditResult({...editResult, description: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setImage(null)}
                  className="flex-1 py-4 rounded-2xl bg-white border border-border-warm font-serif font-bold text-slate-500 hover:bg-surface transition-all shadow-sm"
                >
                  重新拍摄
                </button>
                <button 
                  onClick={saveLog}
                  className="flex-[2] btn-primary"
                >
                  确认记录并入册
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}

function ResultItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{label}</p>
      <p className="text-sm font-bold text-slate-700">{value}</p>
    </div>
  );
}
