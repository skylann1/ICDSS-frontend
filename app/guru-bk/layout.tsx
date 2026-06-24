"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, GraduationCap, MessageSquare, LogOut, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';

export default function GuruBKLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  
  const navItems = [
    { name: 'Statistik Siswa', path: '/guru-bk/students', icon: <Users className="w-5 h-5" /> },
    { name: 'Input Rapor', path: '/guru-bk/input-rapor', icon: <GraduationCap className="w-5 h-5" /> },
    { name: 'Daftar Konsultasi', path: '/guru-bk/consultations', icon: <MessageSquare className="w-5 h-5" /> },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900 relative overflow-hidden">
      
      {/* Decorative Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-teal-500/5 blur-[150px] pointer-events-none" />

      {/* Sidebar */}
      <aside className="w-[300px] hidden md:flex flex-col p-6 z-10">
        <div className="flex-1 bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_40px_rgb(0,0,0,0.04)] rounded-[2.5rem] flex flex-col overflow-hidden">
          
          <div className="p-10 pb-6 relative">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2 relative z-10">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-2">
                <ShieldCheck className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter">ICDSS Guru BK</h1>
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Counseling Portal
              </p>
            </motion.div>
          </div>

          <nav className="flex-1 px-6 space-y-3 mt-4">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className="block relative group"
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeNavBK"
                      className="absolute inset-0 bg-white rounded-2xl shadow-sm border border-slate-100/50"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <div className={`relative px-5 py-4 flex items-center gap-4 rounded-2xl font-bold transition-colors ${
                    isActive 
                    ? 'text-emerald-600' 
                    : 'text-slate-400 group-hover:text-slate-700'
                  }`}>
                    <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-emerald-50' : 'group-hover:bg-slate-50'}`}>
                      {item.icon}
                    </div>
                    {item.name}
                  </div>
                </Link>
              )
            })}
          </nav>

          <div className="p-6 border-t border-slate-100/50 bg-white/40">
            <button 
              onClick={handleLogout}
              className="flex items-center justify-center gap-3 w-full px-4 py-4 rounded-2xl text-sm font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all group"
            >
              <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden z-10 relative">
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 md:p-10 lg:p-12 max-w-[1600px] mx-auto min-h-full">
            {children}
          </div>
        </div>
      </main>

    </div>
  );
}
