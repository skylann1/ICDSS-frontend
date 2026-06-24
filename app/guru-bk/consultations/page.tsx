"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, MessageSquare, CheckCircle2, XCircle, Clock, Calendar, User } from "lucide-react";
import { motion } from "framer-motion";

export default function GuruConsultations() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConsultations();
  }, []);

  async function fetchConsultations() {
    setLoading(true);
    const { data } = await supabase
      .from('consultations')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setConsultations(data);
    setLoading(false);
  }

  const updateStatus = async (id: number, newStatus: string) => {
    const { error } = await supabase
      .from('consultations')
      .update({ status: newStatus })
      .eq('id', id);
    
    if (!error) fetchConsultations();
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
          <MessageSquare className="w-3 h-3 text-emerald-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Consultation Manager</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-2">Daftar Konsultasi</h1>
        <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">Kelola permintaan bimbingan karir dari siswa.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {consultations.length > 0 ? consultations.map((item, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: idx * 0.05 }}
            key={item.id} 
            className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-6 group"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 font-black text-2xl group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                {item.full_name[0]}
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">{item.full_name}</h3>
                <div className="flex flex-wrap gap-4 mt-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {item.date}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {item.time}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <p className="text-xs font-black text-slate-300 uppercase tracking-widest mb-1">Topic & Notes</p>
              <p className="text-sm font-bold text-slate-700">{item.topic}</p>
              <p className="text-xs font-medium text-slate-400 mt-1 italic">"{item.notes || 'No notes provided'}"</p>
            </div>

            <div className="flex items-center gap-4">
              <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                item.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                item.status === 'Rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                'bg-amber-50 text-amber-600 border-amber-100'
              }`}>
                {item.status}
              </div>
              
              <div className="flex gap-2">
                {item.status === 'Pending' && (
                  <>
                    <button onClick={() => updateStatus(item.id, 'Approved')} className="p-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-100">
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <button onClick={() => updateStatus(item.id, 'Rejected')} className="p-3 bg-rose-50 text-rose-400 rounded-xl hover:bg-rose-500 hover:text-white transition-colors">
                      <XCircle className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="bg-white rounded-[2rem] p-20 border border-dashed border-slate-200 text-center">
            <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-bold">Belum ada permintaan konsultasi masuk.</p>
          </div>
        )}
      </div>
    </div>
  );
}
