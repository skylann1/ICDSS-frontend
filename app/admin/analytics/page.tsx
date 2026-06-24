"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, BarChart3, PieChart } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart as RechartsPieChart, Pie, Legend } from "recharts";

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [riasecData, setRiasecData] = useState<any[]>([]);
  const [academicData, setAcademicData] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      const { data: profiles } = await supabase.from('profiles').select('riasec_scores, academic_score').eq('role', 'siswa');
      
      if (profiles) {
        // Calculate RIASEC Distribution
        let rStats = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
        let totalRiasecUsers = 0;

        // Calculate Academic Distribution ranges (e.g. 0-50, 51-60, 61-70, 71-80, 81-90, 91-100)
        let acadStats = { '<60': 0, '60-70': 0, '71-80': 0, '81-90': 0, '91-100': 0 };

        profiles.forEach(p => {
          if (p.riasec_scores) {
            totalRiasecUsers++;
            // Find dominant trait
            let dominant = 'R';
            let maxScore = -1;
            Object.entries(p.riasec_scores).forEach(([key, val]) => {
              if (Number(val) > maxScore) {
                maxScore = Number(val);
                dominant = key;
              }
            });
            rStats[dominant as keyof typeof rStats]++;
          }

          if (p.academic_score !== null) {
            const score = p.academic_score * 100;
            if (score < 60) acadStats['<60']++;
            else if (score <= 70) acadStats['60-70']++;
            else if (score <= 80) acadStats['71-80']++;
            else if (score <= 90) acadStats['81-90']++;
            else acadStats['91-100']++;
          }
        });

        setRiasecData([
          { name: 'Realistic', value: rStats.R, color: '#3b82f6' },
          { name: 'Investigative', value: rStats.I, color: '#10b981' },
          { name: 'Artistic', value: rStats.A, color: '#8b5cf6' },
          { name: 'Social', value: rStats.S, color: '#f43f5e' },
          { name: 'Enterprising', value: rStats.E, color: '#f59e0b' },
          { name: 'Conventional', value: rStats.C, color: '#64748b' },
        ]);

        setAcademicData([
          { range: '<60', count: acadStats['<60'] },
          { range: '60-70', count: acadStats['60-70'] },
          { range: '71-80', count: acadStats['71-80'] },
          { range: '81-90', count: acadStats['81-90'] },
          { range: '91-100', count: acadStats['91-100'] },
        ]);
      }
      setLoading(false);
    }
    fetchData();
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

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
            <BarChart3 className="w-3 h-3 text-indigo-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Analytics Engine</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-2">Deep Analytics</h1>
          <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">Visualisasi distribusi populasi akademik dan kecenderungan karir siswa secara makro.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* RIASEC Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <PieChart className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">RIASEC Dominance Trend</h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Distribusi kecenderungan tipe kepribadian utama siswa.</p>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={riasecData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riasecData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Academic Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Academic Distribution</h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Persebaran rata-rata nilai rapor siswa (Skala 100).</p>
            </div>
          </div>
          
          <div className="h-[300px] w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={academicData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
