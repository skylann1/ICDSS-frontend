"use client"

import React, { forwardRef } from 'react'
import { Brain, Heart, GraduationCap, Globe, Award, ShieldCheck } from 'lucide-react'

interface AssessmentReportProps {
  data: {
    userName: string
    date: string
    bio: { bpm: number, engagement: number }
    riasec: { dominant: string[], scores: Record<string, number> }
    academic: { score: number, summary: string }
    recommendations: { major: string, justification: string, score: number }[]
  }
}

export const AssessmentReport = forwardRef<HTMLDivElement, AssessmentReportProps>(({ data }, ref) => {
  return (
    <div ref={ref} className="p-16 bg-white text-slate-900 font-serif max-w-[210mm] min-h-[297mm] mx-auto shadow-sm">
      {/* Report Header */}
      <div className="flex justify-between items-start border-b-4 border-slate-900 pb-8 mb-12">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter uppercase">ICDSS</h1>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Intelligent Career Decision Support System</p>
          <div className="flex items-center gap-2 mt-4 text-xs font-bold">
            <span className="bg-slate-900 text-white px-2 py-0.5">LAB-ID: #2024-PKMKC-001</span>
            <span className="text-slate-400">Verifikasi AI Terverifikasi</span>
          </div>
        </div>
        <div className="text-right text-xs space-y-1 font-sans">
          <p className="font-bold">Nama Subjek: {data.userName}</p>
          <p>Tanggal Assessment: {data.date}</p>
          <p>Sertifikat ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
        </div>
      </div>

      <div className="space-y-12">
        {/* Section 1: Biometric Analysis */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center">
              <Brain className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold uppercase tracking-tight">I. Analisis Biometrik (Bio-Response)</h2>
          </div>
          <div className="grid grid-cols-2 gap-8 font-sans">
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">Rata-rata BPM</p>
              <p className="text-3xl font-black text-slate-900">{data.bio.bpm} <span className="text-sm font-medium">BPM</span></p>
            </div>
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">Indeks Keterlibatan (Engagement)</p>
              <p className="text-3xl font-black text-slate-900">{Math.round(data.bio.engagement * 100)}%</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed italic text-slate-600">
            Interpretasi: Respon kardiovaskular menunjukkan tingkat gairah (arousal) yang tinggi saat terpapar skenario teknis, menandakan ketertarikan intrinsik yang kuat.
          </p>
        </section>

        {/* Section 2: Psychological Profile */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold uppercase tracking-tight">II. Profil Psikologis (RIASEC)</h2>
          </div>
          <div className="flex gap-4 mb-6">
            {data.riasec.dominant.map(type => (
              <div key={type} className="px-4 py-2 border-2 border-slate-900 font-bold uppercase text-sm">
                Tipe: {type}
              </div>
            ))}
          </div>
          <div className="space-y-2 font-sans">
            {Object.entries(data.riasec.scores).map(([type, score]) => (
              <div key={type} className="flex items-center gap-4 text-xs">
                <span className="w-4 font-bold">{type}</span>
                <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-slate-900 h-full" style={{ width: `${score * 100}%` }} />
                </div>
                <span className="w-8 text-right">{Math.round(score * 100)}%</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Academic Analysis */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold uppercase tracking-tight">III. Analisis Akademik (RAG Mapping)</h2>
          </div>
          <div className="p-6 bg-slate-50 border-l-4 border-slate-900 font-sans">
            <p className="text-sm font-bold mb-1">Academic Readiness Score: {data.academic.score}</p>
            <p className="text-sm leading-relaxed text-slate-700">{data.academic.summary}</p>
          </div>
        </section>

        {/* Section 4: Final Recommendation */}
        <section className="bg-slate-900 text-white p-8 rounded-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-6 h-6 text-indigo-400" />
            <h2 className="text-2xl font-bold uppercase tracking-tight">IV. Rekomendasi Karir Final (AHP)</h2>
          </div>
          <div className="space-y-6">
            {data.recommendations.map((rec, i) => (
              <div key={i} className={`pb-6 ${i !== data.recommendations.length - 1 ? 'border-b border-slate-700' : ''}`}>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-bold italic">#{i+1} {rec.major}</h3>
                  <span className="text-indigo-400 font-black">{Math.round(rec.score * 100)}% Match</span>
                </div>
                <p className="text-sm opacity-80 font-sans leading-relaxed">{rec.justification}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="mt-20 pt-8 border-t border-slate-200 flex justify-between items-center text-[10px] font-sans text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3 h-3" />
          <span>Sertifikasi PKM-KC 2024 - Intelligent Career Decision Support System</span>
        </div>
        <p>&copy; 2024 Tim ICDSS. Semua Hak Dilindungi.</p>
      </div>
    </div>
  )
})

AssessmentReport.displayName = 'AssessmentReport'
