"use client"

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Activity, CheckCircle2, Loader2, Sparkles, Zap, Brain, Heart, AlertCircle, Lock } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts'

const VIDEOS = [
  { id: 'R', title: 'Realistic (Teknik & Mekanik)', url: '/vidio/realistic/realistic.mp4', desc: 'Bekerja dengan alat, mesin, dan objek fisik.' },
  { id: 'I', title: 'Investigative (Sains & Riset)', url: '/vidio/realistic/realistic.mp4', desc: 'Penelitian, analisis data, dan pemecahan masalah.' },
  { id: 'A', title: 'Artistic (Seni & Kreativitas)', url: '/vidio/realistic/realistic.mp4', desc: 'Ekspresi diri, desain, dan kreativitas tanpa batas.' },
  { id: 'S', title: 'Social (Pelayanan & Sosial)', url: '/vidio/realistic/realistic.mp4', desc: 'Membantu, mengajar, dan berinteraksi dengan orang lain.' },
  { id: 'E', title: 'Enterprising (Bisnis & Lead)', url: '/vidio/realistic/realistic.mp4', desc: 'Kepemimpinan, persuasi, dan manajemen bisnis.' },
  { id: 'C', title: 'Conventional (Admin & Data)', url: '/vidio/realistic/realistic.mp4', desc: 'Keteraturan, akurasi data, dan efisiensi sistem.' },
]

export default function BiosensorVideoTest() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isCalibrating, setIsCalibrating] = useState(true)
  
  // Real-time sensor states
  const [sensorData, setSensorData] = useState<{ value: number }[]>([])
  const [prediction, setPrediction] = useState({ label: 'Neutral', probability: 0 })
  const [bpm, setBpm] = useState(0)
  const [sensorQuality, setSensorQuality] = useState('disconnected')

  const videoRef = useRef<HTMLVideoElement>(null)
  const currentVideo = VIDEOS[currentIndex] || VIDEOS[VIDEOS.length - 1]

  const lastUpdateRef = useRef(0)
  
  // Check prerequisites
  useEffect(() => {
    async function checkStatus() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          setLoading(false)
          return
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('is_riasec_completed, is_bio_completed')
          .eq('id', user.id)
          .maybeSingle()

        if (!profile?.is_riasec_completed) {
          setIsLocked(true)
          setLoading(false)
          return
        }

        if (profile?.is_bio_completed) {
          setCompleted(true)
          setLoading(false)
          return
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    checkStatus()
  }, [])

  // Polling sensor data - Selalu jalan agar grafik muncul sebelum Start
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        if (process.env.NEXT_PUBLIC_USE_MOCK_API === 'true') {
          // Mock data generation
          const mockVal = 40 + Math.random() * 20;
          setSensorData(prev => {
            const newPoints = [...prev, { value: mockVal }];
            return newPoints.slice(-100);
          });
          setPrediction({ label: 'Antusias', probability: 75 + Math.random() * 10 });
          setBpm(Math.floor(70 + Math.random() * 10));
          setSensorQuality('high');
          return;
        }

        const res = await fetch('http://localhost:8000/api/status')
        const data = await res.json()
        
        if (data.status === 'success' || data.status === 'waiting') {
          // Hanya tambahkan data kalau ini adalah paket data BARU
          if (data.last_update && data.last_update > lastUpdateRef.current) {
            lastUpdateRef.current = data.last_update
            // Format batch data dari backend untuk Recharts
            // Backend sekarang mengirimkan 100 sampel terakhir secara utuh (sliding window)
            const newPoints = data.raw_pulse_batch.map((val: number) => ({ value: val }))
            
            setSensorData(newPoints) // Langsung timpa data untuk grafik osiloskop yang mulus
          }
          setPrediction(data.prediction)
          setBpm(data.signal_metrics.bpm || 72)
          setSensorQuality(data.signal_metrics?.quality || 'disconnected')
        }
      } catch (e) {}
    }, 100); 
    
    return () => clearInterval(interval)
  }, []) 


  const handleStart = async () => {
    try {
      if (process.env.NEXT_PUBLIC_USE_MOCK_API !== 'true') {
        await fetch(`http://localhost:8000/api/sensor/start-recording?category=${currentVideo.id}`, { method: 'POST' })
      }
      setIsPlaying(true)
      setIsRecording(true)
      videoRef.current?.play()
    } catch (e) {
      console.error(e)
    }
  }

  const isStoppingRef = useRef(false)

  const handleStop = async () => {
    if (isStoppingRef.current) return;
    isStoppingRef.current = true;
    
    try {
      setIsPlaying(false)
      videoRef.current?.pause()
      
      const { data: { user } } = await supabase.auth.getUser()
      if (user && process.env.NEXT_PUBLIC_USE_MOCK_API !== 'true') {
        await fetch(`http://localhost:8000/api/sensor/stop-recording?user_id=${user.id}`, { method: 'POST' })
      }
      setIsRecording(false)
      
      if (currentIndex < VIDEOS.length - 1) {
        setCurrentIndex(prev => {
          if (prev < VIDEOS.length - 1) return prev + 1;
          return prev;
        })
        setProgress(0)
        isStoppingRef.current = false;
      } else {
        finishTest()
      }
    } catch (e) {
      console.error(e)
      isStoppingRef.current = false;
    }
  }

  const finishTest = async () => {
    setIsSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from("profiles").upsert({
          id: user.id,
          is_bio_completed: true
        })
        setCompleted(true)
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 2500)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    const video = videoRef.current
    if (video) {
      const handleTimeUpdate = () => {
        const p = (video.currentTime / video.duration) * 100
        setProgress(p || 0)
      }
      video.addEventListener('timeupdate', handleTimeUpdate)
      return () => video.removeEventListener('timeupdate', handleTimeUpdate)
    }
  }, [currentIndex])

  useEffect(() => {
    if (isPlaying && sensorQuality === 'disconnected') {
      videoRef.current?.pause()
      setIsPlaying(false)
      setIsRecording(false)
    }
  }, [sensorQuality, isPlaying])

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
      <p className="text-slate-500 font-bold">Checking Status...</p>
    </div>
  )

  if (completed) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-[3.5rem] shadow-[0_32px_120px_rgba(0,0,0,0.08)] max-w-lg w-full text-center border border-slate-100"
        >
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner rotate-3">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter">Neural Validation Success</h2>
          <p className="text-slate-500 mb-10 leading-relaxed font-medium">
            Respon biometrik Anda terhadap klaster karir telah dianalisis oleh Neural Engine.
          </p>
          <button 
            onClick={() => window.location.href = '/dashboard'}
            className="w-full bg-slate-900 text-white px-8 py-5 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
          >
            Kembali ke Dashboard <Zap className="w-5 h-5 text-amber-400" />
          </button>
        </motion.div>
      </div>
    )
  }

  if (isLocked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-12 rounded-[3.5rem] shadow-2xl max-w-lg w-full text-center border border-slate-100">
          <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Lock className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">Akses Terkunci</h2>
          <p className="text-slate-500 mb-10 leading-relaxed font-medium">Anda harus menyelesaikan tahapan sebelumnya (Tes Psikologi RIASEC) sebelum dapat mengakses validasi biometrik.</p>
          <button onClick={() => window.location.href = '/dashboard'} className="w-full bg-slate-900 text-white px-8 py-5 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-95">
            Kembali ke Dashboard
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12 font-sans flex justify-center selection:bg-indigo-100">
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left: Video Player Section (Lg: 3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-[3rem] shadow-[0_8px_40px_rgba(0,0,0,0.02)] border border-slate-100 relative overflow-hidden"
          >
            <div className="aspect-video bg-slate-950 rounded-[2.5rem] overflow-hidden relative shadow-2xl group" onContextMenu={(e) => e.preventDefault()}>
              <video 
                ref={videoRef}
                src={currentVideo.url}
                className="w-full h-full object-cover pointer-events-none"
                onEnded={handleStop}
                controlsList="nodownload nofullscreen noremoteplayback"
                disablePictureInPicture
                onPlay={(e) => {
                  if (sensorQuality === 'disconnected') {
                    e.currentTarget.pause();
                    setIsPlaying(false);
                    setIsRecording(false);
                  }
                }}
              />
              
              <AnimatePresence>
                {isCalibrating ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center bg-slate-900/90 backdrop-blur-md z-30"
                  >
                    <div className="text-center p-8 max-w-md">
                      <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(79,70,229,0.4)] animate-pulse">
                        <Activity className="w-10 h-10 text-white" />
                      </div>
                      <h2 className="text-3xl font-black text-white mb-2 tracking-tighter">Kalibrasi Sensor</h2>
                      <p className="text-slate-300 mb-8 leading-relaxed text-sm">
                        Sebelum memulai tes, pastikan sensor sudah menjepit jari Anda dengan benar. Perhatikan <strong>grafik gelombang (Pulse Waveform)</strong> di bagian bawah layar—pastikan grafiknya bergerak naik turun secara stabil sesuai dengan detak jantung Anda.
                      </p>
                      
                      {sensorQuality === 'disconnected' ? (
                        <div className="bg-rose-500/20 p-4 rounded-2xl border border-rose-500/50">
                          <p className="text-rose-200 font-bold flex items-center justify-center gap-2 mb-1">
                            <AlertCircle className="w-5 h-5" /> Sensor Tidak Terdeteksi
                          </p>
                          <p className="text-rose-300/80 text-[11px]">Pastikan alat menyala dan terhubung.</p>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setIsCalibrating(false)}
                          className="px-8 py-4 w-full bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] flex items-center justify-center gap-3 hover:-translate-y-1"
                        >
                          <CheckCircle2 className="w-5 h-5" /> Grafik Sudah Stabil, Lanjut!
                        </button>
                      )}
                    </div>
                  </motion.div>
                ) : !isPlaying && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-md z-10"
                  >
                    <div className="text-center">
                      {sensorQuality === 'disconnected' ? (
                        <div className="bg-rose-500/20 p-6 rounded-3xl border border-rose-500/50 backdrop-blur-md mx-auto max-w-sm">
                          <Activity className="w-12 h-12 text-rose-400 mx-auto mb-4 animate-pulse" />
                          <h3 className="text-white font-bold text-lg mb-2">Sensor Tidak Terdeteksi</h3>
                          <p className="text-rose-200 text-sm mb-6 leading-relaxed">
                            Pastikan perangkat IoT telah terhubung ke komputer dan <code className="bg-rose-900/50 px-1 py-0.5 rounded">iot_bridge.py</code> sedang berjalan.
                          </p>
                          <button disabled className="px-6 py-3 w-full bg-slate-800 text-slate-400 rounded-xl font-bold cursor-not-allowed">
                            Menunggu Koneksi...
                          </button>
                        </div>
                      ) : (
                        <>
                          <button 
                            onClick={handleStart}
                            className="w-28 h-28 bg-white text-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:scale-110 transition-transform active:scale-95 mb-4 group-hover:rotate-12 transition-all duration-500 mx-auto"
                          >
                            <Play className="w-12 h-12 fill-current translate-x-1" />
                          </button>
                          <p className="text-white font-black text-sm uppercase tracking-widest">Start Neural Scan</p>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {isRecording && (
                <div className="absolute top-8 left-8 flex items-center gap-4 z-20">
                  <div className="flex items-center gap-3 px-5 py-2.5 bg-rose-500/90 backdrop-blur-md text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.15em] animate-pulse border border-rose-400/50 shadow-lg shadow-rose-500/20">
                    <Activity className="w-4 h-4" />
                    Live BVP Tracking
                  </div>
                  <div className="flex items-center gap-3 px-5 py-2.5 bg-indigo-600/90 backdrop-blur-md text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.15em] border border-indigo-400/50 shadow-lg shadow-indigo-500/20">
                    <Heart className="w-4 h-4 fill-current" />
                    {bpm} BPM
                  </div>
                </div>
              )}
            </div>
            
            {/* Real-time Data Visualization - Sekarang selalu muncul untuk preview */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Waveform Chart */}
              <div className="md:col-span-2 bg-slate-50 rounded-[2rem] p-6 h-[180px] border border-slate-100 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Pulse Waveform
                  </span>
                  <div className="flex items-center gap-2">
                    {isRecording && (
                      <span className="px-2 py-0.5 bg-rose-500 text-white text-[8px] font-black rounded-md animate-pulse">RECORDING</span>
                    )}
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Real-time Stream</span>
                  </div>
                </div>
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sensorData}>
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#4F46E5" 
                        strokeWidth={3} 
                        dot={false} 
                        isAnimationActive={false}
                      />
                      <YAxis hide domain={['auto', 'auto']} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Excitement Meter */}
              <div className="bg-indigo-900 rounded-[2rem] p-8 text-white flex flex-col justify-center items-center relative overflow-hidden shadow-xl shadow-indigo-900/20">
                <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-bl-full" />
                <Brain className="w-8 h-8 text-indigo-300 mb-4" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300 mb-1">Emotion Engine</span>
                <h4 className="text-3xl font-black mb-4 tracking-tighter">{prediction.label}</h4>
                
                <div className="w-full bg-indigo-800/50 h-3 rounded-full overflow-hidden mb-2">
                  <motion.div 
                    className={`h-full ${prediction.label === 'Antusias' ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    animate={{ width: `${prediction.probability}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-indigo-200">{Math.round(prediction.probability)}% Intensity</span>
              </div>
            </div>
            
            <div className="mt-8 px-4">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest">Category {currentVideo.id}</span>
                    <Sparkles className="w-4 h-4 text-amber-400" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">{currentVideo.title}</h2>
                  <p className="text-slate-500 font-medium mt-1">{currentVideo.desc}</p>
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-3xl font-black text-slate-200 tracking-tighter tabular-nums">0{currentIndex + 1}</span>
                   <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Module</span>
                </div>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-slate-900 h-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: Steps & Status (Lg: 1 col) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[3rem] shadow-[0_8px_40px_rgba(0,0,0,0.02)] border border-slate-100">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 border-b border-slate-50 pb-4">Test Sequence</h3>
            <div className="space-y-8">
              {VIDEOS.map((vid, idx) => (
                <div key={vid.id} className="flex items-center gap-5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                    idx < currentIndex ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                    idx === currentIndex ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 rotate-12' : 
                    'bg-slate-50 text-slate-300'
                  }`}>
                    {idx < currentIndex ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-sm font-black tracking-tight ${idx === currentIndex ? 'text-slate-900' : 'text-slate-400'}`}>
                      {vid.id} - {vid.title.split(' ')[0]}
                    </span>
                    <span className={`text-[9px] font-black uppercase tracking-widest ${idx === currentIndex ? 'text-indigo-500' : 'text-slate-300'}`}>
                      {idx < currentIndex ? 'Validated' : idx === currentIndex ? 'Processing...' : 'Locked'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white p-8 rounded-[3rem] shadow-[0_8px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col items-center text-center"
          >
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Zap className="w-8 h-8 text-slate-200" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Sensor Status</p>
            <div className="flex items-center gap-3 px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              MAX30102 Ready
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
