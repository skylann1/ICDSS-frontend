"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, BarChart3, TrendingUp, ShieldCheck, Search, Filter } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { supabase } from '@/lib/supabase'

const MOCK_TRENDS = [
  { day: 'Mon', count: 12, engagement: 75 },
  { day: 'Tue', count: 18, engagement: 82 },
  { day: 'Wed', count: 15, engagement: 78 },
  { day: 'Thu', count: 25, engagement: 88 },
  { day: 'Fri', count: 22, engagement: 85 },
  { day: 'Sat', count: 30, engagement: 92 },
  { day: 'Sun', count: 28, engagement: 90 },
]

export default function TeamDashboard() {
  const [stats, setStats] = useState({
    total: 154,
    avgEngagement: 84.5,
    activeSessions: 5
  })

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans flex justify-center">
      <div className="w-full max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Research Collaboration</h1>
            <p className="text-slate-500">Monitoring sistem-wide assessment trends untuk PKM-KC.</p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari User ID..." 
                className="bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <button className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <TeamStatCard 
            label="Total Assessments" 
            value={stats.total} 
            icon={<Users className="w-5 h-5" />}
            trend="+12% dari minggu lalu"
          />
          <TeamStatCard 
            label="Avg. Engagement" 
            value={`${stats.avgEngagement}%`} 
            icon={<TrendingUp className="w-5 h-5" />}
            trend="+2.4% peningkatan emosional"
          />
          <TeamStatCard 
            label="Active Test Rooms" 
            value={stats.activeSessions} 
            icon={<ShieldCheck className="w-5 h-5" />}
            trend="Real-time monitoring aktif"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Trend Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold text-slate-800">Engagement Trends</h3>
              <select className="bg-slate-50 border-none rounded-lg text-xs font-bold text-slate-500 px-3 py-1">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_TRENDS}>
                  <defs>
                    <linearGradient id="colorEng" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="engagement" 
                    stroke="#4f46e5" 
                    fillOpacity={1} 
                    fill="url(#colorEng)" 
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1 bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
          >
            <h3 className="text-xl font-bold text-slate-800 mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">User #2024-{item}82</p>
                    <p className="text-xs text-slate-500">Completed assessment with 92% engagement.</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">2 mins ago</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
              View All History
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

const TeamStatCard = ({ label, value, icon, trend }: { label: string, value: any, icon: any, trend: string }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
  >
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
        {icon}
      </div>
      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{trend}</span>
    </div>
    <h4 className="text-3xl font-black text-slate-900 mb-1">{value}</h4>
    <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">{label}</p>
  </motion.div>
)
