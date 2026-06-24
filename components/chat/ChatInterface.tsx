"use client"

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, User, Bot, Sparkles, Loader2, AlertCircle, Zap } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface Message {
  role: 'user' | 'assistant'
  text: string
}

export const ChatInterface = ({ profile }: { profile: any }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Halo! Saya Konselor Karir AI ICDSS. Berdasarkan data biometrik dan minat Anda, saya siap membantu Anda mengeksplorasi masa depan. Ada yang ingin ditanyakan?' }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [messageCount, setMessageCount] = useState(0)
  const MAX_MESSAGES = 5;
  const scrollRef = useRef<HTMLDivElement>(null)

  const isCompleted = profile?.is_academic_completed && profile?.is_riasec_completed && profile?.is_bio_completed;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Initial reminder if not completed
  useEffect(() => {
    if (profile && !isCompleted) {
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: '⚠️ Catatan: Anda belum menyelesaikan semua tahapan tes (Akademik/RIASEC/Bio). Hasil obrolan ini mungkin kurang akurat. Saya sarankan Anda menyelesaikan tes terlebih dahulu untuk hasil maksimal!' 
        }])
      }, 1000);
    }
  }, [profile, isCompleted]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return
    if (messageCount >= MAX_MESSAGES) return

    const userMsg = input
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: userMsg }])
    setIsLoading(true)
    setMessageCount(prev => prev + 1)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      if (process.env.NEXT_PUBLIC_USE_MOCK_API === 'true') {
        try {
          const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: userMsg,
              context: isCompleted ? "FULL_DATA" : "LIMITED_DATA"
            })
          });
          const data = await res.json();
          if (data.error) {
            setMessages(prev => [...prev, { 
              role: 'assistant', 
              text: `⚠️ Maaf, terjadi kesalahan: ${data.error} ${data.details ? '(' + data.details + ')' : ''}` 
            }]);
          } else {
            setMessages(prev => [...prev, { role: 'assistant', text: data.answer }]);
          }
        } catch (error: any) {
          console.error("Gemini Error:", error);
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            text: `⚠️ Maaf, gagal menyambung ke server internal: ${error.message}` 
          }]);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      // In a real app, this would hit your Python backend
      // We simulate the response here for robustness
      const res = await fetch("http://localhost:8000/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          message: userMsg,
          context: isCompleted ? "FULL_DATA" : "LIMITED_DATA"
        })
      })
      
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', text: data.answer }])
    } catch (e) {
      console.error(e)
      // Fallback mock response if backend is offline
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: `[AI Mode: Simulation] Anda menanyakan: "${userMsg}". Berdasarkan profil Anda, saya menyarankan Anda untuk terus mengeksplorasi bidang yang relevan dengan minat Anda.` 
        }])
        setIsLoading(false)
      }, 1500);
      return;
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[650px] bg-white rounded-[3rem] shadow-[0_20px_70px_rgb(0,0,0,0.06)] border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Neural Counselor</h3>
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Active • Gemini Engine</p>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-1">
           <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full">
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{MAX_MESSAGES - messageCount} Prompts Left</span>
           </div>
           {!isCompleted && (
             <div className="text-[9px] font-bold text-rose-500 animate-pulse flex items-center gap-1">
               <AlertCircle className="w-3 h-3" /> Limited Context Mode
             </div>
           )}
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
      >
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                  msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`p-5 rounded-[2rem] text-sm leading-relaxed font-medium ${
                  msg.role === 'user' 
                  ? 'bg-slate-900 text-white rounded-tr-none shadow-xl shadow-slate-100' 
                  : 'bg-slate-50 text-slate-700 rounded-tl-none border border-slate-100'
                }`}>
                  {msg.text}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-50 p-5 rounded-[2rem] rounded-tl-none border border-slate-100 flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Counselor is thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-8 border-t border-slate-100 bg-white">
        {messageCount >= MAX_MESSAGES ? (
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Batas Prompt Harian Tercapai</p>
            <p className="text-[10px] text-slate-400 mt-1">Upgrade profil Anda dengan menyelesaikan semua tes untuk akses lebih luas.</p>
          </div>
        ) : (
          <div className="flex gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isCompleted ? "Tanyakan apapun tentang karir Anda..." : "Tanya AI (Context Terbatas)..."}
              className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-medium focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="bg-indigo-600 text-white p-5 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 disabled:scale-95 active:scale-90"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
