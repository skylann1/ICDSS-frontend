"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import { Brain, Heart, GraduationCap, ChevronRight } from 'lucide-react'

interface Recommendation {
  major: string
  total_score: number
  breakdown: {
    bio: number
    riasec: number
    academic: number
  }
  justification: string
}

interface RecommendationEngineProps {
  recommendations: Recommendation[]
}

export const RecommendationEngine: React.FC<RecommendationEngineProps> = ({ recommendations }) => {
  const topMajor = recommendations[0]

  const radarData = [
    { subject: 'Biometrik', A: topMajor?.breakdown.bio * 100, fullMark: 100 },
    { subject: 'Psikologis', A: topMajor?.breakdown.riasec * 100, fullMark: 100 },
    { subject: 'Akademik', A: topMajor?.breakdown.academic * 100, fullMark: 100 },
  ]

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Main Recommendation Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-indigo-600 rounded-2xl">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Rekomendasi Utama</p>
              <h2 className="text-3xl font-bold text-slate-900">{topMajor?.major}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Decision Breakdown */}
            <div className="flex flex-col gap-4">
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Analisis Keputusan</h3>
              
              <div className="space-y-4">
                <BreakdownItem 
                  icon={<Brain className="w-4 h-4" />}
                  label="Bio-Response (45%)"
                  value={topMajor?.breakdown.bio}
                  color="bg-rose-500"
                />
                <BreakdownItem 
                  icon={<Heart className="w-4 h-4" />}
                  label="RIASEC (30%)"
                  value={topMajor?.breakdown.riasec}
                  color="bg-amber-500"
                />
                <BreakdownItem 
                  icon={<GraduationCap className="w-4 h-4" />}
                  label="Akademik (25%)"
                  value={topMajor?.breakdown.academic}
                  color="bg-indigo-500"
                />
              </div>

              <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-sm text-slate-600 italic">
                  "{topMajor?.justification}"
                </p>
              </div>
            </div>

            {/* Radar Visualization */}
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Radar
                    name="Student Profile"
                    dataKey="A"
                    stroke="#4f46e5"
                    fill="#4f46e5"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Alternative Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.slice(1, 3).map((rec, i) => (
          <motion.div
            key={rec.major}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * (i + 1) }}
            className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow group cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                {i === 0 ? '2' : '3'}
              </div>
              <h4 className="font-semibold text-slate-800">{rec.major}</h4>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-400 transition-colors" />
          </motion.div>
        ))}
      </div>
    </div>
  )
}

const BreakdownItem = ({ icon, label, value, color }: { icon: any, label: string, value: number, color: string }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center text-xs font-medium text-slate-500">
      <div className="flex items-center gap-2">
        {icon}
        <span>{label}</span>
      </div>
      <span>{Math.round(value * 100)}%</span>
    </div>
    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value * 100}%` }}
        className={`h-full ${color}`}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </div>
  </div>
)
