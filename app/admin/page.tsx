"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Users, BookOpen, Brain, Activity, Loader2, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      const { data } = await supabase.from('profiles').select('*').or('role.eq.siswa,role.is.null');
      if (data) setProfiles(data);
      setLoading(false);
    }
    loadStats();
  }, []);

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

  const totalStudents = profiles.length;
  const academicCompleted = profiles.filter(p => p.is_academic_completed).length;
  const riasecCompleted = profiles.filter(p => p.is_riasec_completed).length;
  const bioCompleted = profiles.filter(p => p.is_bio_completed).length;

  const statCards = [
    { title: "Total Siswa Aktif", value: totalStudents, icon: <Users className="w-6 h-6" />, color: "from-blue-500 to-indigo-600", light: "bg-blue-50 text-blue-600" },
    { title: "Selesai Akademik", value: academicCompleted, icon: <BookOpen className="w-6 h-6" />, color: "from-emerald-400 to-teal-500", light: "bg-emerald-50 text-emerald-600" },
    { title: "Selesai RIASEC", value: riasecCompleted, icon: <Brain className="w-6 h-6" />, color: "from-purple-500 to-fuchsia-600", light: "bg-purple-50 text-purple-600" },
    { title: "Selesai Biometrik", value: bioCompleted, icon: <Activity className="w-6 h-6" />, color: "from-rose-400 to-red-500", light: "bg-rose-50 text-rose-600" },
  ];

  return (
    <div className="space-y-10">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live System Status</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-2">Global Overview</h1>
          <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">Pantau metrik analitik dan pergerakan seluruh siswa secara real-time dari pusat komando.</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, type: "spring", bounce: 0.4 }}
            key={stat.title} 
            className="group relative bg-white rounded-[2rem] p-1 overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100"
          >
            <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-500 ease-out" />
            <div className="relative bg-white rounded-[1.85rem] p-6 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${stat.light} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  {stat.icon}
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                </div>
              </div>
              <div>
                <p className="text-5xl font-black text-slate-900 tracking-tighter mb-1">{stat.value}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.title}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Data Grid */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500" />
        
        <div className="p-8 md:p-10 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Student Progression Radar</h2>
            <p className="text-sm font-medium text-slate-500 mt-1">Status penyelesaian 3 tahap utama (*Academic, RIASEC, Biometric*).</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Student Identifier</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-center w-48">Academic</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-center w-48">RIASEC</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-center w-48">Biometric</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {profiles.map(p => (
                <tr key={p.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-black text-lg group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                        {(p.full_name || 'U')[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-lg">{p.full_name || 'Unknown Student'}</div>
                        <div className="text-xs font-mono text-slate-400 mt-1">{p.student_details?.nisn ? `NISN: ${p.student_details.nisn}` : 'Unregistered ID'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6 text-center">
                    <StatusBadge status={p.is_academic_completed} />
                  </td>
                  <td className="px-10 py-6 text-center">
                    <StatusBadge status={p.is_riasec_completed} />
                  </td>
                  <td className="px-10 py-6 text-center">
                    <StatusBadge status={p.is_bio_completed} />
                  </td>
                </tr>
              ))}
              {profiles.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-10 py-20 text-center">
                    <div className="inline-flex flex-col items-center justify-center text-slate-400">
                      <Users className="w-12 h-12 mb-4 opacity-20" />
                      <p className="font-bold text-lg text-slate-600">No students found in the database.</p>
                      <p className="text-sm font-medium">Wait for users to register or add them manually.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

    </div>
  );
}

function StatusBadge({ status }: { status: boolean }) {
  if (status) {
    return (
      <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Selesai
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-50 text-slate-400 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest">
      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
      Menunggu
    </span>
  );
}
