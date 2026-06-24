"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Sparkles, Award, Brain, Activity, Download, Share2, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";

export default function CareerReport() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  useEffect(() => {
    async function fetchReportData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(p);

      if (p?.riasec_scores) {
        // Fetch matching majors from the majors table
        // For simplicity, we match the dominant trait
        let maxTrait = 'R';
        let maxScore = -1;
        Object.entries(p.riasec_scores).forEach(([key, val]) => {
          if (Number(val) > maxScore) {
            maxScore = Number(val);
            maxTrait = key;
          }
        });

        const { data: majorRecs } = await supabase
          .from('majors')
          .select('*')
          .ilike('riasec_code', `%${maxTrait}%`)
          .limit(3);
        
        if (majorRecs) setRecommendations(majorRecs);
      }
      setLoading(false);
    }
    fetchReportData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-100 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin absolute inset-0"></div>
        </div>
        <p className="mt-4 font-bold text-slate-500 animate-pulse">Calculating Your Future...</p>
      </div>
    );
  }

  const radarData = profile?.riasec_scores ? [
    { subject: 'Realistic', A: profile.riasec_scores.R, fullMark: 1 },
    { subject: 'Investigative', A: profile.riasec_scores.I, fullMark: 1 },
    { subject: 'Artistic', A: profile.riasec_scores.A, fullMark: 1 },
    { subject: 'Social', A: profile.riasec_scores.S, fullMark: 1 },
    { subject: 'Enterprising', A: profile.riasec_scores.E, fullMark: 1 },
    { subject: 'Conventional', A: profile.riasec_scores.C, fullMark: 1 },
  ] : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 mb-4">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Final Career Analysis</span>
            </motion.div>
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter">Your Career Verdict</h1>
            <p className="text-slate-500 font-medium text-lg mt-2 leading-relaxed">Analisis komprehensif berdasarkan profil Psikologis, Akademik, dan Biometrik Anda.</p>
          </div>
          
          <div className="flex gap-3">
             <button className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:bg-slate-50 transition-colors">
               <Share2 className="w-5 h-5 text-slate-400" />
             </button>
             <button className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-xl">
               <Download className="w-5 h-5" />
               Download PDF
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: RIASEC Radar */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-[2.5rem] p-10 shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Psychological Profile</h2>
                  <p className="text-sm font-medium text-slate-400 mt-1">Pemetaan 6 tipe kepribadian RIASEC Anda.</p>
                </div>
              </div>

              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="#f1f5f9" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
                    <Radar
                      name={profile?.full_name}
                      dataKey="A"
                      stroke="#4f46e5"
                      fill="#4f46e5"
                      fillOpacity={0.15}
                      strokeWidth={3}
                    />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontWeight: 'bold' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Metrics Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                 <div className="flex items-center gap-4 mb-4">
                   <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
                     <Activity className="w-5 h-5 text-rose-500" />
                   </div>
                   <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Bio-Confidence</p>
                 </div>
                 <h4 className="text-4xl font-black text-slate-900 mb-2">
                   {Math.round((profile?.bio_score || 0) * 100)}%
                 </h4>
                 <p className="text-sm text-slate-500 font-medium">Tingkat stabilitas emosi & fokus selama pengujian video.</p>
               </div>

               <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                 <div className="flex items-center gap-4 mb-4">
                   <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                     <Award className="w-5 h-5 text-emerald-500" />
                   </div>
                   <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Academic Power</p>
                 </div>
                 <h4 className="text-4xl font-black text-slate-900 mb-2">
                   {Math.round((profile?.academic_score || 0) * 100)}%
                 </h4>
                 <p className="text-sm text-slate-500 font-medium">Kekuatan rekam jejak nilai rapor terhadap standar nasional.</p>
               </div>
            </div>
          </div>

          {/* Right Column: Recommendations */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-indigo-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[60px] rounded-full" />
               <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 blur-[60px] rounded-full" />
               
               <div className="relative z-10">
                 <div className="flex items-center gap-4 mb-10">
                   <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/10">
                     <GraduationCap className="w-6 h-6 text-white" />
                   </div>
                   <div>
                     <h2 className="text-2xl font-black text-white tracking-tight">Top Recommendations</h2>
                     <p className="text-sm font-medium text-slate-400 mt-1">3 Jurusan paling relevan untuk Anda.</p>
                   </div>
                 </div>

                 <div className="space-y-6">
                    {recommendations.length > 0 ? recommendations.map((rec, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: 0.3 + (idx * 0.1) }}
                        key={rec.id} 
                        className="bg-white/5 border border-white/5 hover:bg-white/10 transition-colors p-6 rounded-2xl group cursor-default"
                      >
                         <div className="flex items-center justify-between mb-2">
                           <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Rank #{idx + 1}</span>
                           <span className="text-[10px] font-bold text-slate-500 bg-white/5 px-2 py-1 rounded-lg border border-white/5">{rec.category}</span>
                         </div>
                         <h3 className="text-xl font-black text-white mb-1 group-hover:text-indigo-300 transition-colors">{rec.name}</h3>
                         <p className="text-xs font-medium text-slate-500">{rec.university}</p>
                      </motion.div>
                    )) : (
                      <div className="text-center py-10">
                        <p className="text-slate-500 font-bold">Belum ada rekomendasi jurusan yang cocok.</p>
                        <p className="text-xs text-slate-600 mt-2">Admin perlu melengkapi Database Jurusan (Majors) terlebih dahulu.</p>
                      </div>
                    )}
                 </div>

                 <button className="w-full mt-10 py-5 rounded-2xl bg-white text-slate-900 font-black text-sm tracking-widest uppercase hover:bg-indigo-500 hover:text-white transition-all shadow-xl">
                   Explore All Alternatives
                 </button>
               </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-indigo-600 rounded-[2rem] p-8 text-white relative overflow-hidden group cursor-pointer" onClick={() => window.location.href='/consultation'}>
               <div className="relative z-10 flex items-center justify-between">
                 <div>
                   <h4 className="text-xl font-black mb-1">Butuh Diskusi Lanjut?</h4>
                   <p className="text-sm text-indigo-100 font-medium">Jadwalkan konsultasi dengan Guru BK sekarang.</p>
                 </div>
                 <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                   <Award className="w-6 h-6" />
                 </div>
               </div>
            </motion.div>
          </div>

        </div>

      </div>
    </div>
  );
}
