"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Activity, Brain, Clock, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react'
import { SignalQualityMeter } from '@/components/assessment/SignalQualityMeter'
import { supabase } from '@/lib/supabase'

export default function AssessmentRoom() {
  const [data, setData] = useState<any[]>([])
  const [status, setStatus] = useState<any>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [timer, setTimer] = useState(180) // 3 minutes test
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let interval: any
    if (isCapturing && timer > 0) {
      interval = setInterval(async () => {
        try {
          if (process.env.NEXT_PUBLIC_USE_MOCK_API === 'true') {
            const mockStatus = {
              status: "success",
              prediction: { probability: 60 + Math.random() * 30, label: "Antusias" },
              signal_metrics: { quality: "high" }
            };
            setStatus(mockStatus);
            setData(prev => {
              const newData = [...prev, { 
                time: new Date().toLocaleTimeString(), 
                val: mockStatus.prediction.probability,
                label: mockStatus.prediction.label 
              }]
              return newData.slice(-30) // Keep last 30 points
            });
            return;
          }

          const res = await fetch("http://localhost:8000/api/status")
          const json = await res.json()
          setStatus(json)

          if (json.status === "success") {
            setData(prev => {
              const newData = [...prev, { 
                time: new Date().toLocaleTimeString(), 
                val: json.prediction.probability,
                label: json.prediction.label 
              }]
              return newData.slice(-30) // Keep last 30 points
            })
          }
        } catch (e) {
          console.error("Failed to fetch status", e)
        }
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isCapturing, timer])

  useEffect(() => {
    let t: any
    if (isCapturing && timer > 0) {
      t = setInterval(() => setTimer(prev => prev - 1), 1000)
    } else if (timer === 0) {
      handleComplete()
    }
    return () => clearInterval(t)
  }, [isCapturing, timer])

  const handleComplete = async () => {
    setIsCapturing(false)
    setIsSaving(true)
    
    // Calculate final bio score (average probability)
    const avgBio = data.reduce((acc, curr) => acc + curr.val, 0) / (data.length || 1)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from("profiles").update({
          bio_score: avgBio / 100
        }).eq("id", user.id)
      }
      window.location.href = '/analytics'
    } catch (e) {
      console.error(e)
    } finally {
      setIsSaving(false)
    }
  }

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60)
    const secs = s % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans flex justify-center">
      <div className="w-full max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Column: Info & Controls */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
            >
              <div className="flex items-center gap-3 mb-6 text-indigo-600">
                <ShieldCheck className="w-6 h-6" />
                <h2 className="font-bold">Assessment Room</h2>
              </div>
              
              <div className="space-y-6">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sisa Waktu</span>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-slate-600" />
                    <span className="text-3xl font-black text-slate-900">{formatTime(timer)}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status AI</span>
                  <div className="flex items-center gap-2">
                    <Brain className={`w-5 h-5 ${status?.status === 'success' ? 'text-indigo-500' : 'text-slate-300'}`} />
                    <span className="font-bold text-slate-700 capitalize">{status?.status || 'Idle'}</span>
                  </div>
                </div>

                <SignalQualityMeter quality={status?.signal_metrics?.quality || 'high'} />

                <button
                  onClick={() => setIsCapturing(!isCapturing)}
                  disabled={timer === 0 || isSaving}
                  className={`w-full py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${
                    isCapturing 
                    ? 'bg-rose-500 text-white hover:bg-rose-600' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isSaving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (isCapturing ? 'Hentikan Sesi' : 'Mulai Sesi')}
                </button>
              </div>
            </motion.div>

            <div className="bg-indigo-900 p-6 rounded-3xl text-white shadow-xl">
              <p className="text-xs font-bold opacity-60 uppercase mb-2">Instruksi</p>
              <p className="text-sm leading-relaxed">
                Harap tenang dan fokus pada pertanyaan karir yang muncul di layar. Sensor BVP akan merekam respon emosional Anda secara real-time.
              </p>
            </div>
          </div>

          {/* Right Column: Visualization & Questions */}
          <div className="lg:col-span-3 space-y-6">
            {/* Live Chart */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Live Biometric Waveform</h3>
                  <p className="text-sm text-slate-500">Probabilitas Keterlibatan Emosional (GRU Inference)</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                  <div className={`w-2 h-2 rounded-full ${isCapturing ? 'bg-rose-500 animate-pulse' : 'bg-slate-300'}`} />
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">Live Stream</span>
                </div>
              </div>

              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" hide />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="val" 
                      stroke="#4f46e5" 
                      strokeWidth={3} 
                      dot={false}
                      animationDuration={300}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Career Scenario Questions */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 min-h-[250px] flex flex-col items-center justify-center text-center">
              {!isCapturing && timer === 180 ? (
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
                    <Activity className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">Siap untuk Memulai?</h3>
                  <p className="text-slate-500 max-w-sm">Tekan tombol Mulai di samping untuk mengaktifkan AI Neural Processor.</p>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <p className="text-xs font-black text-indigo-600 uppercase tracking-[0.2em]">Skenario Karir</p>
                  <h2 className="text-2xl font-bold text-slate-900 max-w-xl">
                    "Bayangkan Anda sedang memimpin tim pengembang software untuk menciptakan solusi AI yang membantu jutaan orang."
                  </h2>
                  <div className="flex gap-4 justify-center">
                    <span className="px-4 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-500">Teknologi</span>
                    <span className="px-4 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-500">Kepemimpinan</span>
                    <span className="px-4 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-500">Dampak Sosial</span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
