"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { BrainCircuit, ShieldCheck, BarChart3, Users, ArrowRight, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tighter">ICDSS</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <Link href="/analytics" className="hover:text-indigo-600 transition-colors">Analytics</Link>
            <Link href="/team" className="hover:text-indigo-600 transition-colors">Research Team</Link>
            <Link href="/login" className="bg-slate-900 text-white px-5 py-2 rounded-xl hover:bg-slate-800 transition-all shadow-lg active:scale-95">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>PKM-KC 2024 Project</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
              Future Careers, <br />
              <span className="text-indigo-600">AI Verified.</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-xl leading-relaxed">
              Intelligent Career Decision Support System (ICDSS) mengintegrasikan Biometrik Real-time, Analisis RIASEC, dan Mapping Akademik berbasis RAG untuk masa depan Anda.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                href="/assessment/test"
                className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95"
              >
                Mulai Assessment
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                href="/onboarding/academic"
                className="flex items-center justify-center gap-2 bg-white text-slate-700 px-8 py-4 rounded-2xl font-bold text-lg border border-slate-200 hover:bg-slate-50 transition-all active:scale-95"
              >
                Input Rapor
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-transparent rounded-3xl -rotate-3" />
            <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 relative z-10">
              <div className="flex justify-between items-center mb-8">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Neural Analysis</div>
              </div>
              <div className="space-y-6">
                <MockStatItem label="Biometric Engagement" value="92%" color="bg-rose-500" />
                <MockStatItem label="RIASEC Consistency" value="88%" color="bg-amber-500" />
                <MockStatItem label="Academic Relevance" value="95%" color="bg-emerald-500" />
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-800">Final Recommendation</span>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-black rounded-lg">DATA SCIENTIST</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<ShieldCheck className="w-6 h-6" />}
              title="AHP Multi-Criteria"
              desc="Metode Analytic Hierarchy Process memastikan rekomendasi yang objektif dan terukur."
            />
            <FeatureCard 
              icon={<BarChart3 className="w-6 h-6" />}
              title="Semantic RAG Mapping"
              desc="Mapping historis nilai rapor terhadap syarat masuk jurusan menggunakan AI Vector Store."
            />
            <FeatureCard 
              icon={<Users className="w-6 h-6" />}
              title="Research Portal"
              desc="Dashboard kolaboratif untuk memantau tren keterlibatan emosional subjek penelitian."
            />
          </div>
        </div>
      </section>
    </div>
  )
}

const MockStatItem = ({ label, value, color }: { label: string, value: string, color: string }) => (
  <div className="space-y-2">
    <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-tighter">
      <span>{label}</span>
      <span>{value}</span>
    </div>
    <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: value }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className={`h-full ${color}`} 
      />
    </div>
  </div>
)

const FeatureCard = ({ icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="space-y-4 group">
    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900">{title}</h3>
    <p className="text-slate-500 leading-relaxed text-sm">
      {desc}
    </p>
  </div>
)
