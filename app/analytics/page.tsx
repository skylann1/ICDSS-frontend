"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RecommendationEngine } from '@/components/analytics/RecommendationEngine'
import { supabase } from '@/lib/supabase'
import { Loader2, Download, Share2, Sparkles } from 'lucide-react'

export default function AnalyticsDashboard() {
  const [profile, setProfile] = useState<any>(null)
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single()
          setProfile(p)

          let acadRecs = [];
          try {
            if (process.env.NEXT_PUBLIC_USE_MOCK_API === 'true') {
              acadRecs = [
                { major: "Computer Science", academic_score: 0.92 },
                { major: "Information Systems", academic_score: 0.85 },
                { major: "Data Science", academic_score: 0.88 }
              ]
            } else {
              // Trigger AHP Calculation via Backend
              const res = await fetch("http://localhost:8000/api/academic/relevance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  subjects: [
                    { name: "Matematika", grade: 90, kkm: 75 },
                    { name: "Fisika", grade: 85, kkm: 75 }
                  ] // In a real app, these are fetched from assessment_results or state
                })
              })
              if (res.ok) {
                 acadRecs = await res.json()
              } else {
                 throw new Error("Backend non-200 response")
              }
            }
          } catch (fetchError) {
            console.warn("Backend unavailable, using dummy AHP data:", fetchError)
            acadRecs = [
              { major: "Computer Science", academic_score: 0.92 },
              { major: "Information Systems", academic_score: 0.85 },
              { major: "Data Science", academic_score: 0.88 }
            ]
          }

          // Mocking the RIASEC and BIO scores for this demo if not fully populated
          const riasec = p?.riasec_scores || { R: 0.8, I: 0.9, A: 0.6, S: 0.7, E: 0.8, C: 0.5 }
          const bio = p?.bio_score || 0.85

          // Simple AHP simulation for the UI
          const finalRecs = acadRecs.map((r: any) => ({
            major: r.major,
            total_score: (bio * 0.45) + (Math.max(...Object.values(riasec) as number[]) * 0.30) + (r.academic_score * 0.25),
            breakdown: {
              bio: bio,
              riasec: Math.max(...Object.values(riasec) as number[]),
              academic: r.academic_score
            },
            justification: `Jurusan ${r.major} direkomendasikan karena kecocokan profil biometrik Anda (Bio) sebesar ${Math.round(bio * 100)}% dan rekam jejak akademik yang kuat.`
          })).sort((a: any, b: any) => b.total_score - a.total_score)

          setRecommendations(finalRecs)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-500 font-medium">Menganalisis Data Profil Anda...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans flex justify-center">
      <div className="w-full max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3 h-3" />
              <span>AHP Neural Results</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Analytics Dashboard</h1>
            <p className="text-slate-500 mt-2">Berdasarkan integrasi data Biometrik, RIASEC, dan Akademik.</p>
          </div>

          <div className="flex gap-3">
            <button className="flex items-center gap-2 bg-white text-slate-700 px-5 py-2.5 rounded-xl border border-slate-200 font-semibold hover:bg-slate-50 transition-colors shadow-sm">
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
            <button 
              onClick={() => window.location.href = '/reports'}
              className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-slate-800 transition-colors shadow-lg"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Laporan</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12">
          <section>
            <RecommendationEngine recommendations={recommendations} />
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard 
              label="Bio-Engagement" 
              value={`${Math.round((profile?.bio_score || 0.85) * 100)}%`} 
              desc="Rata-rata fokus & antusiasme"
              color="text-rose-600"
            />
            <StatsCard 
              label="Academic Readiness" 
              value={`${Math.round((profile?.academic_score || 0.82) * 100)}%`} 
              desc="Kesesuaian riwayat nilai"
              color="text-indigo-600"
            />
            <StatsCard 
              label="Top RIASEC Type" 
              value="Investigative" 
              desc="Dominasi minat psikologis"
              color="text-amber-600"
            />
          </section>
        </div>
      </div>
    </div>
  )
}

const StatsCard = ({ label, value, desc, color }: { label: string, value: string, desc: string, color: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
  >
    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <h4 className={`text-2xl font-black ${color} mb-1`}>{value}</h4>
    <p className="text-xs text-slate-500">{desc}</p>
  </motion.div>
)
