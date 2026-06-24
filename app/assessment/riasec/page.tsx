"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, ArrowRight, ArrowLeft, CheckCircle2, Loader2, Lock } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface Question {
  id: number
  question_text: string
  category: string
}

export default function RIASECAssessment() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [loading, setLoading] = useState(true)

  const questionsPerPage = 6

  useEffect(() => {
    async function initAssessment() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          setLoading(false)
          return
        }

        // 1. Check if already completed (Safely)
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('is_riasec_completed, is_academic_completed')
          .eq('id', user.id)
          .maybeSingle() // Use maybeSingle to avoid errors if profile is missing

        if (!profile?.is_academic_completed) {
          setIsLocked(true)
          setLoading(false)
          return
        }

        if (profile?.is_riasec_completed) {
          setCompleted(true)
          setLoading(false)
          return
        }

        // 2. Fetch Questions
        const { data, error: qError } = await supabase
          .from('riasec_questions')
          .select('id, question_text, category')
        
        if (qError) throw qError
        
        if (data) {
          const categories: Record<string, Question[]> = { R: [], I: [], A: [], S: [], E: [], C: [] }
          data.forEach((q: any) => {
            const firstChar = q.category.trim().charAt(0).toUpperCase()
            if (categories[firstChar]) categories[firstChar].push(q)
          })

          let selectedQuestions: Question[] = []
          Object.keys(categories).forEach((cat) => {
            if (categories[cat].length > 0) {
              const shuffledCat = [...categories[cat]].sort(() => 0.5 - Math.random())
              selectedQuestions = [...selectedQuestions, ...shuffledCat.slice(0, 6)]
            }
          })

          setQuestions(selectedQuestions.sort(() => 0.5 - Math.random()))
        }
      } catch (err) {
        console.error("Error initializing assessment:", err)
      } finally {
        setLoading(false)
      }
    }
    initAssessment()
  }, [])

  const totalSteps = Math.ceil(questions.length / questionsPerPage)
  const progress = questions.length > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0

  const handleAnswer = (questionId: number, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }))
  }

  const nextStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      handleSubmit()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      alert("Harap jawab semua pertanyaan.")
      return
    }

    setIsSubmitting(true)
    
    try {
      const scores: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }
      questions.forEach(q => {
        const firstChar = q.category.trim().charAt(0).toUpperCase()
        if (scores[firstChar] !== undefined) {
          scores[firstChar] += (answers[q.id] || 0)
        }
      })

      const normalizedScores: Record<string, number> = {}
      Object.entries(scores).forEach(([key, val]) => {
        normalizedScores[key] = Number((val / 30).toFixed(3))
      })

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("User not authenticated")

      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        riasec_scores: normalizedScores,
        is_riasec_completed: true
      })

      if (error) throw error

      setCompleted(true)
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 2500)

    } catch (err: any) {
      console.error("Submit Error:", err)
      alert(`Gagal menyimpan: ${err.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
      <p className="text-slate-500 font-bold">Checking Status...</p>
    </div>
  )

  if (completed) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-lg w-full text-center border border-slate-100">
          <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">Assessment Selesai</h2>
          <p className="text-slate-500 mb-10 leading-relaxed font-medium">Anda sudah menyelesaikan tahap ini. Silakan lanjut ke tahap berikutnya di dashboard.</p>
          <button onClick={() => window.location.href = '/dashboard'} className="w-full bg-indigo-600 text-white px-8 py-5 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl active:scale-95">
            Kembali ke Dashboard
          </button>
        </motion.div>
      </div>
    )
  }

  if (isLocked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-lg w-full text-center border border-slate-100">
          <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Lock className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">Akses Terkunci</h2>
          <p className="text-slate-500 mb-10 leading-relaxed font-medium">Anda harus menyelesaikan tahapan sebelumnya (Rapor Akademik) sebelum dapat mengikuti tes ini.</p>
          <button onClick={() => window.location.href = '/dashboard'} className="w-full bg-slate-900 text-white px-8 py-5 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-95">
            Kembali ke Dashboard
          </button>
        </motion.div>
      </div>
    )
  }

  if (questions.length === 0) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-sans">
      <Brain className="w-12 h-12 text-slate-200 mb-6" />
      <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Initialization</h2>
      <p className="text-slate-400 font-medium max-w-xs mt-2">Menyiapkan modul pertanyaan. Jika ini berlanjut, hubungi admin.</p>
      <button onClick={() => window.location.reload()} className="mt-8 bg-white border border-slate-200 px-6 py-2 rounded-xl text-sm font-bold shadow-sm">Retry Connection</button>
    </div>
  )

  const currentQuestions = questions.slice(currentStep * questionsPerPage, (currentStep + 1) * questionsPerPage)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-12 font-sans flex flex-col items-center">
      <div className="w-full max-w-3xl">
        <div className="mb-12 flex flex-col items-center text-center">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4">
            <Brain className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">RIASEC Assessment</h1>
          <p className="text-slate-500 font-medium max-w-md">{questions.length} pertanyaan terpilih secara acak.</p>
        </div>

        <div className="mb-12 px-1">
          <div className="flex justify-between items-end mb-2 text-[10px] font-black uppercase tracking-widest">
            <span className="text-indigo-600">Progres: {Math.round(progress)}%</span>
            <span className="text-slate-400">Step {currentStep + 1} of {totalSteps}</span>
          </div>
          <div className="w-full bg-white h-3 rounded-full overflow-hidden shadow-inner border border-slate-100">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-gradient-to-r from-indigo-500 to-indigo-700"/>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          <AnimatePresence mode="wait">
            <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
              {currentQuestions.map((q, idx) => (
                <div key={q.id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:border-indigo-100 transition-all group">
                  <h3 className="text-lg font-bold text-slate-800 mb-8 group-hover:text-indigo-600 transition-colors">
                    {currentStep * questionsPerPage + idx + 1}. {q.question_text}
                  </h3>
                  <div className="flex justify-between gap-3">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button key={val} onClick={() => handleAnswer(q.id, val)} className={`flex-1 py-4 rounded-xl border text-sm font-bold transition-all active:scale-95 ${answers[q.id] === val ? "bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100" : "bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-200 hover:bg-indigo-50/50"}`}>
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-between items-center bg-white p-4 rounded-[1.5rem] shadow-xl border border-slate-100 sticky bottom-8">
          <button onClick={prevStep} disabled={currentStep === 0 || isSubmitting} className="flex items-center gap-2 px-8 py-3 text-slate-500 font-bold hover:text-indigo-600 disabled:opacity-30 transition-colors">
            <ArrowLeft className="w-5 h-5" /> Kembali
          </button>
          <button onClick={nextStep} disabled={isSubmitting} className="flex items-center gap-2 bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-xl active:scale-95">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{currentStep === totalSteps - 1 ? "Finish Assessment" : "Lanjut"} <ArrowRight className="w-5 h-5" /></>}
          </button>
        </div>
      </div>
    </div>
  )
}
