"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Plus, Trash2, Edit2, AlertCircle, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function MajorManagement() {
  const [majors, setMajors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null as number | null, name: '', university: '', category: 'Saintek', riasecCode: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchMajors();
  }, []);

  async function fetchMajors() {
    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase.from('majors').select('*').order('university', { ascending: true });
      if (dbError) throw dbError;
      if (data) setMajors(data);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("relation \"majors\" does not exist")) {
        setError("Tabel 'majors' belum ada di database. Silakan jalankan migrasi SQL untuk membuat tabel ini.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (formData.id) {
        await supabase.from('majors').update({
          name: formData.name,
          university: formData.university,
          category: formData.category,
          riasec_code: formData.riasecCode
        }).eq('id', formData.id);
      } else {
        await supabase.from('majors').insert({
          name: formData.name,
          university: formData.university,
          category: formData.category,
          riasec_code: formData.riasecCode
        });
      }
      setIsModalOpen(false);
      fetchMajors();
    } catch (err: any) {
      alert("Gagal menyimpan jurusan: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this major?")) return;
    await supabase.from('majors').delete().eq('id', id);
    fetchMajors();
  };

  const openAdd = () => {
    setFormData({ id: null, name: '', university: '', category: 'Saintek', riasecCode: '' });
    setIsModalOpen(true);
  }

  const openEdit = (m: any) => {
    setFormData({ id: m.id, name: m.name, university: m.university, category: m.category, riasecCode: m.riasec_code });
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

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
            <GraduationCap className="w-3 h-3 text-indigo-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Career Knowledge Base</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-2">Major Database</h1>
          <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">Kelola data referensi jurusan universitas sebagai otak utama Decision Engine AI.</p>
        </div>
        <button 
          onClick={openAdd}
          className="bg-slate-900 text-white px-8 py-4 rounded-[1.5rem] font-bold hover:bg-indigo-600 transition-all flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-indigo-500/30 hover:-translate-y-1"
        >
          <Plus className="w-5 h-5" /> 
          <span>Add Major Reference</span>
        </button>
      </div>

      {error ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-50 border border-rose-100 rounded-[2rem] p-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
            <AlertCircle className="w-8 h-8 text-rose-500" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Database Error</h3>
            <p className="text-slate-600 font-medium">{error}</p>
            <p className="text-sm font-bold text-rose-500 mt-4 font-mono bg-rose-100/50 inline-block px-3 py-1.5 rounded-lg">
              CREATE TABLE majors (id SERIAL PRIMARY KEY, name TEXT, university TEXT, category TEXT, riasec_code TEXT);
            </p>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] w-1/3">Major / University</th>
                  <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Category</th>
                  <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Dominant RIASEC</th>
                  <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50">
                {majors.map((m) => (
                  <tr key={m.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-10 py-6">
                      <div className="font-bold text-slate-900 text-lg tracking-tight leading-snug">{m.name}</div>
                      <div className="text-xs text-slate-500 font-medium mt-1">{m.university}</div>
                    </td>
                    <td className="px-10 py-6">
                      <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${
                        m.category === 'Saintek' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                      }`}>
                        {m.category}
                      </span>
                    </td>
                    <td className="px-10 py-6">
                      <div className="font-mono font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg inline-block text-sm tracking-widest border border-indigo-100 shadow-sm">
                        {m.riasec_code || '---'}
                      </div>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(m)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 rounded-xl transition-all shadow-sm">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(m.id)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 rounded-xl transition-all shadow-sm">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {majors.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-10 py-20 text-center text-slate-500 font-medium">Belum ada data referensi jurusan universitas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/20 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white border border-white/50 p-10 rounded-[3rem] w-full max-w-2xl shadow-[0_20px_60px_rgb(0,0,0,0.1)] relative z-10"
            >
              <h3 className="text-3xl font-black text-slate-900 mb-8 tracking-tighter">{formData.id ? 'Modify Major Reference' : 'Append Major Reference'}</h3>
              
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Major Name</label>
                    <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" placeholder="e.g. Teknik Informatika" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Institution</label>
                    <input required value={formData.university} onChange={e => setFormData({...formData, university: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" placeholder="e.g. Universitas Indonesia" />
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Category Group</label>
                    <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all appearance-none">
                      <option>Saintek</option><option>Soshum</option><option>Kedinasan</option><option>Campuran</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Dominant RIASEC (Ex: IRC)</label>
                    <input required value={formData.riasecCode} onChange={e => setFormData({...formData, riasecCode: e.target.value.toUpperCase()})} maxLength={3} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all font-mono tracking-widest uppercase" placeholder="IRC" />
                  </div>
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
