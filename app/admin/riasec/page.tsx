"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Plus, Trash2, Edit2, AlertCircle, BrainCircuit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RiasecBank() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null as number | null, text: '', category: 'R' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  async function fetchQuestions() {
    setLoading(true);
    const { data } = await supabase.from('riasec_questions').select('*').order('id', { ascending: true });
    if (data) setQuestions(data);
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (formData.id) {
        await supabase.from('riasec_questions').update({
          question_text: formData.text,
          category: formData.category
        }).eq('id', formData.id);
      } else {
        await supabase.from('riasec_questions').insert({
          question_text: formData.text,
          category: formData.category
        });
      }
      setIsModalOpen(false);
      fetchQuestions();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan soal");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this item?")) return;
    await supabase.from('riasec_questions').delete().eq('id', id);
    fetchQuestions();
  };

  const openAdd = () => {
    setFormData({ id: null, text: '', category: 'R' });
    setIsModalOpen(true);
  }

  const openEdit = (q: any) => {
    setFormData({ id: q.id, text: q.question_text, category: q.category });
    setIsModalOpen(true);
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-100 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin absolute inset-0"></div>
        </div>
      </div>
    );
  }

  const categories = ['R', 'I', 'A', 'S', 'E', 'C'];
  const catNames: Record<string, string> = {
    'R': 'Realistic', 'I': 'Investigative', 'A': 'Artistic',
    'S': 'Social', 'E': 'Enterprising', 'C': 'Conventional'
  };
  const catColors: Record<string, string> = {
    'R': 'bg-blue-50 text-blue-600 border-blue-100', 
    'I': 'bg-emerald-50 text-emerald-600 border-emerald-100', 
    'A': 'bg-purple-50 text-purple-600 border-purple-100',
    'S': 'bg-rose-50 text-rose-600 border-rose-100', 
    'E': 'bg-amber-50 text-amber-600 border-amber-100', 
    'C': 'bg-slate-100 text-slate-600 border-slate-200'
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
            <BrainCircuit className="w-3 h-3 text-indigo-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Knowledge Base</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-2">RIASEC Bank</h1>
          <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">Kelola {questions.length} modul pertanyaan psikotes untuk inference model AI.</p>
        </div>
        <button 
          onClick={openAdd}
          className="bg-slate-900 text-white px-8 py-4 rounded-[1.5rem] font-bold hover:bg-indigo-600 transition-all flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-indigo-500/30 hover:-translate-y-1"
        >
          <Plus className="w-5 h-5" /> 
          <span>Append Record</span>
        </button>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] w-20">ID</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] w-40">Classification</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] w-full">Dataset Entry</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {questions.map((q, idx) => (
                <tr key={q.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="px-10 py-6 text-sm text-slate-400 font-mono font-bold">{q.id}</td>
                  <td className="px-10 py-6">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${catColors[q.category]}`}>
                      <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-sm text-[8px]">{q.category}</span>
                      {catNames[q.category]}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-slate-700 font-medium text-lg tracking-tight leading-snug">{q.question_text}</td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(q)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 rounded-xl transition-all shadow-sm">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(q.id)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 rounded-xl transition-all shadow-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/20 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white border border-white/50 p-10 rounded-[3rem] w-full max-w-xl shadow-[0_20px_60px_rgb(0,0,0,0.1)] relative z-10"
            >
              <h3 className="text-3xl font-black text-slate-900 mb-8 tracking-tighter">{formData.id ? 'Modify Dataset' : 'Append Knowledge Record'}</h3>
              
              <form onSubmit={handleSave} className="space-y-6">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Classification Model</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all appearance-none">
                    {categories.map(c => <option key={c} value={c}>{c} - {catNames[c]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Raw Query Text</label>
                  <textarea required rows={5} value={formData.text} onChange={e => setFormData({...formData, text: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-5 text-lg font-medium text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none placeholder-slate-300" placeholder="e.g., Saya tertarik untuk merakit komponen perangkat keras..." />
                </div>
                
                <div className="flex justify-end gap-4 pt-8 mt-8 border-t border-slate-100">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-4 rounded-[1.5rem] font-bold text-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-colors">
                    Abort
                  </button>
                  <button type="submit" disabled={isSubmitting} className="bg-slate-900 text-white px-10 py-4 rounded-[1.5rem] font-bold hover:bg-indigo-600 transition-all flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-indigo-500/30 hover:-translate-y-1 active:scale-95">
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Commit Record"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
