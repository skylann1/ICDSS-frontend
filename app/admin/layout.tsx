"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, BrainCircuit, LogOut, ShieldAlert, Sparkles, GraduationCap, BarChart3 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  
  const navItems = [
    { name: 'Overview', path: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Deep Analytics', path: '/admin/analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'Manajemen Akun', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { name: 'Knowledge Base', path: '/admin/riasec', icon: <BrainCircuit className="w-5 h-5" /> },
    { name: 'Major Database', path: '/admin/majors', icon: <GraduationCap className="w-5 h-5" /> },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900 relative overflow-hidden">
      
      {/* Decorative Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none" />

      {/* Floating Sidebar */}
      <aside className="w-[300px] hidden md:flex flex-col p-6 z-10">
        <div className="flex-1 bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_40px_rgb(0,0,0,0.04)] rounded-[2.5rem] flex flex-col overflow-hidden">
          
          <div className="p-10 pb-6 relative">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-50/50 to-transparent pointer-events-none" />
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2 relative z-10">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-2">
                <ShieldAlert className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter">ICDSS Nexus</h1>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Command Center
              </p>
            </motion.div>
          </div>

          <nav className="flex-1 px-6 space-y-3 mt-4 overflow-y-auto pb-6">
            {navItems.map((item) => {
              const isActive = pathname === item.path || (pathname.startsWith(item.path) && item.path !== '/admin');
              return (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className="block relative group"
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeNav"
                      className="absolute inset-0 bg-white rounded-2xl shadow-sm border border-slate-100/50"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <div className={`relative px-5 py-4 flex items-center gap-4 rounded-2xl font-bold transition-colors ${
                    isActive 
                    ? 'text-indigo-600' 
                    : 'text-slate-400 group-hover:text-slate-700'
                  }`}>
                    <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-indigo-50' : 'group-hover:bg-slate-50'}`}>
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
              Terminate Session
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden z-10 relative">
        <header className="h-24 flex items-center px-8 md:hidden bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-50">
           <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
             <ShieldAlert className="w-5 h-5 text-white" />
           </div>
           <h1 className="text-xl font-black text-slate-900 tracking-tight">ICDSS Nexus</h1>
        </header>
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 md:p-10 lg:p-12 max-w-[1600px] mx-auto min-h-full">
            {children}
          </div>
        </div>
      </main>

    </div>
  );
}
