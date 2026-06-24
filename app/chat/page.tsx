"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { supabase } from '@/lib/supabase'
import { BrainCircuit, GraduationCap, Heart, Sparkles, ChevronLeft } from 'lucide-react'
import Link from 'next/link'

export default function ChatPage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        setProfile(data)
      }
      setLoading(false)
    }
    getProfile()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans flex justify-center">
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar: Profile Summary */}
        <div className="lg:col-span-1 space-y-6">
          <Link 
            href="/dashboard"
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold text-sm transition-colors mb-4 group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100"
          >
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 bg-slate-900 rounded-[1.25rem] flex items-center justify-center shadow-lg">
                <BrainCircuit className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Neural Profile</h2>
            </div>

            <div className="space-y-8">
              <ProfileStat 
                icon={<Sparkles className="w-4 h-4 text-rose-500" />} 
                label="Bio Confidence" 
                value={profile?.bio_score ? `${Math.round(profile.bio_score * 100)}%` : 'Locked'} 
              />
              <ProfileStat 
                icon={<Heart className="w-4 h-4 text-purple-500" />} 
                label="Dominant Type" 
                value={profile?.riasec_scores ? 'Calculated' : 'Waiting'} 
              />
              <ProfileStat 
                icon={<GraduationCap className="w-4 h-4 text-indigo-500" />} 
                label="Academic Rank" 
                value={profile?.academic_score ? `${Math.round(profile.academic_score * 100)}%` : 'None'} 
              />
            </div>

            <div className="mt-12 pt-10 border-t border-slate-100">
               <div className="bg-indigo-50 p-6 rounded-3xl">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">AI Context Status</p>
                  <p className="text-xs font-medium text-indigo-900 leading-relaxed">
                    {profile?.is_academic_completed && profile?.is_riasec_completed && profile?.is_bio_completed
                      ? "AI memiliki data lengkap untuk memberikan saran karir yang presisi."
                      : "AI beroperasi dengan data terbatas. Selesaikan tes untuk hasil lebih akurat."}
                  </p>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Main Chat Area */}
        <div className="lg:col-span-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ChatInterface profile={profile} />
          </motion.div>
          
          <p className="text-center mt-10 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] max-w-md mx-auto leading-relaxed">
            Neural Counselor AI dapat memberikan informasi yang tidak akurat. Harap verifikasi hasil bimbingan dengan Guru BK Anda.
          </p>
        </div>
      </div>
    </div>
  )
}

const ProfileStat = ({ icon, label, value }: { icon: any, label: string, value: string }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100/50">
        {icon}
      </div>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <span className="text-sm font-black text-slate-900">{value}</span>
  </div>
)

function Loader2(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4"></path>
      <path d="m16.2 7.8 2.9-2.9"></path>
      <path d="M18 12h4"></path>
      <path d="m16.2 16.2 2.9 2.9"></path>
      <path d="M12 18v4"></path>
      <path d="m4.9 19.1 2.9-2.9"></path>
      <path d="M2 12h4"></path>
      <path d="m4.9 4.9 2.9 2.9"></path>
    </svg>
  );
}
