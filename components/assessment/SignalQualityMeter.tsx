"use client"

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle } from 'lucide-react'

interface SignalQualityMeterProps {
  quality: 'high' | 'low'
}

export const SignalQualityMeter: React.FC<SignalQualityMeterProps> = ({ quality }) => {
  const isHigh = quality === 'high'

  // Shake animation for low quality
  const shakeAnimation = {
    x: [0, -10, 10, -10, 10, 0],
    transition: { duration: 0.4, repeat: isHigh ? 0 : Infinity, repeatDelay: 2 }
  }

  return (
    <motion.div 
      animate={!isHigh ? shakeAnimation : {}}
      className="flex flex-col gap-2 p-5 bg-white rounded-3xl shadow-sm border border-slate-100 w-full max-w-xs relative overflow-hidden"
    >
      {!isHigh && (
        <div className="absolute inset-0 bg-amber-500/5 animate-pulse" />
      )}
      
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <Activity className={`w-5 h-5 ${isHigh ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Signal Health</span>
        </div>
        {isHigh ? (
          <CheckCircle className="w-4 h-4 text-emerald-500" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" />
        )}
      </div>

      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden relative z-10">
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: isHigh ? '100%' : '20%' }}
          className={`h-full ${isHigh ? 'bg-emerald-500' : 'bg-amber-500'}`}
          transition={{ duration: 0.5 }}
        />
      </div>

      <AnimatePresence>
        {!isHigh && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-start gap-2 p-3 bg-amber-50 rounded-2xl border border-amber-100 relative z-10"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] font-bold text-amber-700 leading-normal uppercase">
              Sinyal Tidak Stabil - Harap Jangan Gerakkan Jari
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
