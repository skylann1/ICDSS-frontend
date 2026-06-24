"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Calendar, Clock, MessageSquare, Send, CheckCircle2, ChevronLeft, Trash2, Edit2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function ConsultationPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ date: '', time: '08:00 - 09:00', topic: 'Diskusi Rencana Karir', notes: '' });

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        setProfile(p);
        fetchConsultations(user.id);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  async function fetchConsultations(userId: string) {
    const { data } = await supabase
      .from('consultations')
      .select('*')
      .eq('student_id', userId)
      .order('created_at', { ascending: false });
    if (data) setConsultations(data);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Authentication required");

      if (editingId) {
        // Update existing
        const { error: updateError } = await supabase
          .from('consultations')
          .update({
            date: formData.date,
            time: formData.time,
            topic: formData.topic,
            notes: formData.notes,
          })
          .eq('id', editingId);
        if (updateError) throw updateError;
        setEditingId(null);
      } else {
        // Create new
        const { error: insertError } = await supabase.from('consultations').insert({
          student_id: user.id,
          full_name: profile?.full_name || 'Anonymous',
          date: formData.date,
          time: formData.time,
          topic: formData.topic,
          notes: formData.notes,
          status: 'Pending'
        });
        if (insertError) throw insertError;
      }

      setFormData({ date: '', time: '08:00 - 09:00', topic: 'Diskusi Rencana Karir', notes: '' });
      fetchConsultations(user.id);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus permintaan konsultasi ini?")) return;
    const { error } = await supabase.from('consultations').delete().eq('id', id);
    if (!error && profile) fetchConsultations(profile.id);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      date: item.date,
      time: item.time,
      topic: item.topic,
      notes: item.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left: Form */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
                <MessageSquare className="w-3 h-3 text-indigo-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Counseling Access</span>
              </motion.div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter">{editingId ? 'Edit Request' : 'Book Session'}</h1>
            </div>

            <AnimatePresence>
              {isSuccess && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-emerald-600 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Request processed successfully!
                </motion.div>
              )}
            </AnimatePresence>

            <motion.form 
              onSubmit={handleSubmit} 
              className="bg-white p-10 rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100 space-y-6"
            >
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Preferred Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-5 top-5 w-5 h-5 text-slate-400" />
                    <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-14 pr-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Time Slot</label>
                  <div className="relative">
                    <Clock className="absolute left-5 top-5 w-5 h-5 text-slate-400" />
                    <select value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-14 pr-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all appearance-none">
                      <option>08:00 - 09:00</option>
                      <option>10:00 - 11:00</option>
                      <option>13:00 - 14:00</option>
                      <option>15:00 - 16:00</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Consultation Topic</label>
                <input required value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Additional Notes</label>
                <textarea rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-5 text-sm font-medium text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all resize-none" placeholder="Apa yang ingin didiskusikan?" />
              </div>

              <div className="flex gap-4">
                {editingId && (
                  <button type="button" onClick={() => { setEditingId(null); setFormData({ date: '', time: '08:00 - 09:00', topic: 'Diskusi Rencana Karir', notes: '' }); }} className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all">
                    Cancel
                  </button>
                )}
                <button type="submit" disabled={isSubmitting} className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-indigo-600 transition-all shadow-xl flex items-center justify-center gap-3">
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : editingId ? 'Update Session' : 'Send Request'}
                </button>
              </div>
            </motion.form>
          </div>

          {/* Right: History */}
          <div className="lg:col-span-7 space-y-8">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Request History</h2>
            
            <div className="grid grid-cols-1 gap-4">
              {consultations.length > 0 ? consultations.map((item) => (
                <motion.div key={item.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:border-indigo-100 transition-all">
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                          item.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          item.status === 'Rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                          'bg-amber-50 text-amber-600 border-amber-100'
                        }`}>
                          {item.status}
                        </span>
                        <span className="text-xs font-bold text-slate-400">{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-lg font-black text-slate-800 mb-1">{item.topic}</h4>
                      <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                         <div className="flex items-center gap-1"><Calendar className="w-4 h-4 text-indigo-400" /> {item.date}</div>
                         <div className="flex items-center gap-1"><Clock className="w-4 h-4 text-indigo-400" /> {item.time}</div>
                      </div>
                   </div>

                   <div className="flex gap-2">
                      {item.status === 'Pending' && (
                        <>
                          <button onClick={() => handleEdit(item)} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-3 bg-rose-50 text-rose-400 rounded-xl hover:bg-rose-600 hover:text-white transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                   </div>
                </motion.div>
              )) : (
                <div className="bg-white p-20 rounded-[3rem] border border-dashed border-slate-200 text-center">
                   <p className="text-slate-400 font-bold">Belum ada riwayat permintaan.</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
