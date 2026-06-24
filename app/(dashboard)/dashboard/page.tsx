"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  GraduationCap, 
  Brain, 
  Activity, 
  Lock, 
  CheckCircle2, 
  Sparkles,
  ChevronRight,
  User,
  ArrowRight,
  MessageSquare,
  FileText,
  Clock,
  Calendar,
  Zap,
  LogOut,
  BrainCircuit
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function UserDashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [consultations, setConsultations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserEmail(user.email ?? null)
        let { data: p, error: pError } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        
        if (pError || !p) {
          const defaultProfile = {
            id: user.id,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Siswa Baru',
            role: user.user_metadata?.role || 'siswa',
            is_academic_completed: false,
            is_riasec_completed: false,
            is_bio_completed: false,
            academic_score: 0.0,
            bio_score: 0.0
          }
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .upsert(defaultProfile)
            .select()
            .single()
          
          if (!insertError && newProfile) {
            p = newProfile
          } else {
            console.error("Error creating default profile:", insertError)
            p = defaultProfile as any
          }
        }
        setProfile(p)

        const { data: c } = await supabase
          .from('consultations')
          .select('*')
          .eq('student_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3)
        if (c) setConsultations(c)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center font-sans">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-indigo-100 rounded-full"></div>
        <div className="w-20 h-20 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin absolute inset-0"></div>
      </div>
      <p className="mt-6 text-slate-400 font-bold tracking-widest uppercase text-xs animate-pulse">Initializing Nexus Dashboard</p>
    </div>
  )

  const stages = [
    {
      id: 'academic',
      title: 'Academic Records',
      desc: 'Siklus verifikasi nilai rapor oleh Guru BK untuk pemetaan dasar.',
      icon: <GraduationCap className="w-7 h-7" />,
      status: profile?.is_academic_completed,
      link: '/onboarding/academic',
      unlocked: true,
      color: "blue"
    },
    {
      id: 'riasec',
      title: 'Psychological Test',
      desc: 'Uji minat bakat berbasis teori RIASEC untuk profil kepribadian.',
      icon: <Brain className="w-7 h-7" />,
      status: profile?.is_riasec_completed,
      link: '/assessment/riasec',
      unlocked: profile?.is_academic_completed,
      color: "purple"
    },
    {
      id: 'bio',
      title: 'Biosensor Validation',
      desc: 'Validasi respon emosional melalui tracking klaster video.',
      icon: <Activity className="w-7 h-7" />,
      status: profile?.is_bio_completed,
      link: '/assessment/video-test',
      unlocked: profile?.is_riasec_completed,
      color: "rose"
    }
  ]

  const allCompleted = profile?.is_academic_completed && profile?.is_riasec_completed && profile?.is_bio_completed
  const completedCount = stages.filter(s => s.status).length

  return (
    <div className="min-h-screen bg-[#F8FAFC] relative overflow-hidden font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Premium Background Elements */}
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[50%] h-[50%] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 py-12 md:py-20 relative z-10 space-y-16">
        
        {/* Navigation & Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-6">
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Student Command Center</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-tight">
              Hello, <span className="text-indigo-600">{profile?.full_name?.split(' ')[0] || 'Explorer'}</span>.
            </h1>
            <p className="text-slate-500 mt-4 font-medium text-lg max-w-xl leading-relaxed">
              Selamat datang kembali. Selesaikan seluruh tahapan evaluasi untuk membuka algoritma rekomendasi karir masa depan Anda.
            </p>
          </motion.div>
          
          <div className="flex flex-wrap items-center gap-4">
             {/* Profile Box */}
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white/60 backdrop-blur-xl p-2 pr-6 rounded-[2rem] border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center gap-4">
                <Link href="/profile" className="w-12 h-12 bg-indigo-600 rounded-[1.25rem] flex items-center justify-center text-white shadow-lg shadow-indigo-200 hover:scale-105 transition-transform">
                  <User className="w-6 h-6" />
                </Link>
                <div>
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Logged in as</p>
                   <p className="text-sm font-bold text-slate-800">{userEmail || 'Anonymous'}</p>
                </div>
             </motion.div>

             <div className="flex items-center gap-3">
               {/* AI Chat Button */}
               <Link href="/chat" className="bg-indigo-600 text-white px-8 py-4 rounded-[1.5rem] font-bold text-sm tracking-widest uppercase hover:bg-indigo-700 transition-all shadow-[0_10px_40px_rgb(79,70,229,0.2)] hover:-translate-y-1 active:scale-95 flex items-center gap-3">
                  <BrainCircuit className="w-5 h-5" />
                  AI Chat
               </Link>

               <Link href="/consultation" className="bg-white text-slate-900 border border-slate-100 px-8 py-4 rounded-[1.5rem] font-bold text-sm tracking-widest uppercase hover:bg-slate-50 transition-all shadow-sm active:scale-95 flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-indigo-600" />
                  Counseling
               </Link>

               <button 
                 onClick={handleLogout}
                 className="bg-rose-50 text-rose-600 p-4 rounded-[1.5rem] border border-rose-100 hover:bg-rose-600 hover:text-white transition-all shadow-sm group"
               >
                  <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
               </button>
             </div>
          </div>
        </div>

        {/* Global Progress Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Main Stage Gated Cards */}
          <div className="lg:col-span-8 space-y-10">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stages.map((stage, idx) => (
                  <StageCard key={stage.id} stage={stage} index={idx} />
                ))}
             </div>

             {/* Decision Engine Epic Card */}
             <motion.div 
               initial={{ opacity: 0, y: 30 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.4 }}
               className={`p-1 w-full rounded-[3.5rem] bg-gradient-to-br transition-all duration-700 ${
                 allCompleted 
                 ? 'from-indigo-600 via-purple-600 to-blue-600 shadow-[0_20px_70px_rgb(79,70,229,0.25)]' 
                 : 'from-slate-200 to-slate-200'
               }`}
             >
                <div className={`p-10 md:p-14 rounded-[3.25rem] h-full relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12 ${allCompleted ? 'bg-slate-900/90' : 'bg-white'}`}>
                   {allCompleted && (
                     <div className="absolute top-0 right-0 w-full h-full pointer-events-none">
                        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/20 blur-[100px] rounded-full" />
                        <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-purple-500/20 blur-[100px] rounded-full" />
                     </div>
                   )}

                   <div className="relative z-10 space-y-6 text-center md:text-left flex-1">
                      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${allCompleted ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                        <Sparkles className="w-3.5 h-3.5" />
                        {allCompleted ? 'Engine Ready' : 'Optimization Required'}
                      </div>
                      <h2 className={`text-4xl md:text-5xl font-black tracking-tighter leading-none ${allCompleted ? 'text-white' : 'text-slate-900'}`}>Decision Engine <span className={allCompleted ? 'text-indigo-400' : 'text-slate-300'}>(AHP)</span></h2>
                      <p className={`text-lg font-medium leading-relaxed max-w-lg ${allCompleted ? 'text-slate-400' : 'text-slate-400'}`}>
                        {allCompleted 
                          ? 'Seluruh parameter data telah dikalkulasi. AI siap menyajikan peta jalan karir masa depan Anda yang paling relevan.'
                          : 'Selesaikan 3 modul evaluasi utama untuk melakukan kalkulasi pada 45 parameter psikologis dan akademik.'}
                      </p>
                   </div>

                   {allCompleted ? (
                     <Link href="/report" className="relative z-10 group bg-white text-slate-900 px-12 py-7 rounded-[2rem] font-black text-lg tracking-tight hover:bg-indigo-500 hover:text-white transition-all shadow-2xl flex items-center gap-4 active:scale-95">
                        Open Report
                        <ChevronRight className="w-7 h-7 group-hover:translate-x-2 transition-transform duration-300" />
                     </Link>
                   ) : (
                     <div className="relative z-10 w-28 h-28 bg-slate-50 rounded-[2.5rem] flex items-center justify-center border border-slate-100 shadow-inner">
                        <Lock className="w-10 h-10 text-slate-200" />
                     </div>
                   )}
                </div>
             </motion.div>
          </div>

          {/* Sidebar Area: Consultations & Progress */}
          <div className="lg:col-span-4 space-y-10">
             
             {/* Progress Summary Card */}
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="bg-white p-10 rounded-[3rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100">
                <div className="flex justify-between items-center mb-10">
                   <h3 className="text-xl font-black text-slate-900 tracking-tight">System Progress</h3>
                   <div className="text-sm font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg tracking-widest">{Math.round((completedCount/3)*100)}%</div>
                </div>
                
                <div className="relative h-4 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-0.5 mb-8">
                   <motion.div initial={{ width: 0 }} animate={{ width: `${(completedCount/3)*100}%` }} transition={{ duration: 1.5, ease: "circOut" }} className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 shadow-[0_0_20px_rgb(79,70,229,0.3)]" />
                </div>

                <div className="space-y-4">
                   {stages.map(s => (
                     <div key={s.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className={`w-2 h-2 rounded-full ${s.status ? 'bg-emerald-500 shadow-[0_0_8px_rgb(16,185,129,0.5)]' : 'bg-slate-200'}`} />
                           <span className="text-xs font-bold text-slate-500">{s.title}</span>
                        </div>
                        {s.status && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                     </div>
                   ))}
                </div>
             </motion.div>

             {/* Consultation Tracker Card */}
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-white/40 backdrop-blur-xl p-10 rounded-[3rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white/60">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-xl font-black text-slate-900 tracking-tight">Consultations</h3>
                   <Link href="/consultation" className="p-3 bg-white text-slate-400 hover:text-indigo-600 rounded-2xl border border-slate-100 transition-all shadow-sm">
                      <PlusIcon className="w-5 h-5" />
                   </Link>
                </div>

                <div className="space-y-4">
                   {consultations.length > 0 ? consultations.map((c, i) => (
                     <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + (i*0.1) }} key={c.id} className="p-6 rounded-[2rem] bg-white border border-slate-50 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                           <div className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                             c.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                             c.status === 'Rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                             'bg-amber-50 text-amber-600 border-amber-100'
                           }`}>
                             {c.status}
                           </div>
                           <span className="text-[10px] font-bold text-slate-300 font-mono tracking-tighter">{new Date(c.created_at).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-sm font-black text-slate-800 mb-4 line-clamp-1 leading-tight">{c.topic}</h4>
                        <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400">
                           <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg"><Calendar className="w-3.5 h-3.5" /> {c.date}</div>
                           <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg"><Clock className="w-3.5 h-3.5" /> {c.time}</div>
                        </div>
                     </motion.div>
                   )) : (
                     <div className="text-center py-10">
                        <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-inner">
                           <MessageSquare className="w-7 h-7 text-slate-200" />
                        </div>
                        <p className="text-xs font-bold text-slate-400 leading-relaxed px-6">Belum ada sesi konsultasi yang terdaftar.</p>
                     </div>
                   )}
                </div>
             </motion.div>

          </div>
        </div>

      </div>
    </div>
  )
}

function StageCard({ stage, index }: { stage: any, index: number }) {
  const isLocked = !stage.unlocked

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + (index * 0.1) }}
      className={`h-full flex flex-col group`}
    >
      <div className={`p-10 rounded-[3rem] border transition-all h-full flex flex-col ${
        stage.status 
        ? 'bg-white border-emerald-100 shadow-[0_8px_30px_rgb(16,185,129,0.05)] ring-1 ring-emerald-50' 
        : isLocked 
          ? 'bg-slate-50 border-slate-100 opacity-40 grayscale pointer-events-none' 
          : 'bg-white border-slate-100 hover:border-indigo-200 shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.06)] hover:-translate-y-3'
      }`}>
        <div className="flex justify-between items-start mb-10">
          <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-500 ${
            stage.status ? 'bg-emerald-50 text-emerald-600' : isLocked ? 'bg-slate-100 text-slate-300' : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-12 group-hover:scale-110'
          }`}>
            {isLocked ? <Lock className="w-8 h-8" /> : stage.icon}
          </div>
          {stage.status && <CheckCircle2 className="w-8 h-8 text-emerald-500" />}
        </div>

        <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">{stage.title}</h3>
        <p className="text-sm font-medium text-slate-500 leading-relaxed mb-10">
          {stage.desc}
        </p>

        <div className="mt-auto">
          {stage.status ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
              <CheckCircle2 className="w-4 h-4" />
              Verified
            </div>
          ) : isLocked ? (
            <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Lock className="w-4 h-4" />
              Locked State
            </div>
          ) : stage.id === 'academic' ? (
            <div className="inline-flex items-center gap-2 px-4 py-3 bg-amber-50 text-amber-500 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-amber-100">
              <Clock className="w-4 h-4" />
              Pending Guru BK
            </div>
          ) : (
            <Link 
              href={stage.link}
              className="inline-flex items-center gap-2 text-base font-black text-indigo-600 hover:text-indigo-700 transition-all group-hover:gap-4"
            >
              Start Session
              <ArrowRight className="w-5 h-5" />
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function PlusIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
