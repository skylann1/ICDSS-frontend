"use client"

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, UserCircle, CheckCircle2, XCircle, BarChart3, Users, Clock } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function StudentsStatisticsPage() {
  const [students, setStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    async function loadStudents() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'siswa')
          .order('full_name', { ascending: true })

        if (data) {
          setStudents(data)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setIsLoading(false)
      }
    }
    loadStudents()
  }, [])

  const filteredStudents = students.filter(s => 
    (s.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (s.student_details?.nisn?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  )

  const completedAll = students.filter(s => s.is_academic_completed && s.is_riasec_completed && s.is_bio_completed).length
  const inProgress = students.length - completedAll

  return (
    <div className="w-full">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Statistik Siswa</h1>
        <p className="text-slate-500 font-medium">Pantau progress pengerjaan tes dan kelengkapan data siswa.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
            <Users className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Siswa</p>
            <h3 className="text-4xl font-black text-slate-800">{students.length}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Selesai Semua Tes</p>
            <h3 className="text-4xl font-black text-emerald-600">{completedAll}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center">
            <Clock className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Dalam Proses</p>
            <h3 className="text-4xl font-black text-amber-600">{inProgress}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {/* Search Bar */}
        <div className="p-8 border-b border-slate-100 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
            <input 
              type="text" 
              placeholder="Cari nama atau NISN siswa..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Siswa</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Rapor Akademik</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Tes RIASEC</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Tes Biometrik</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Status Akhir</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center text-slate-400 font-bold">
                    Memuat data siswa...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center text-slate-400 font-bold">
                    Tidak ada siswa ditemukan.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, idx) => {
                  const allDone = student.is_academic_completed && student.is_riasec_completed && student.is_bio_completed
                  
                  const renderStatus = (isDone: boolean) => (
                    isDone ? (
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 text-emerald-500 mx-auto">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    ) : (
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-50 text-slate-300 mx-auto">
                        <XCircle className="w-5 h-5" />
                      </div>
                    )
                  )

                  return (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      key={student.id} 
                      className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                            {student.full_name ? student.full_name.charAt(0).toUpperCase() : <UserCircle />}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{student.full_name || "Tanpa Nama"}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{student.student_details?.nisn ? `NISN: ${student.student_details.nisn}` : "NISN tidak tersedia"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-center align-middle">
                        {renderStatus(student.is_academic_completed)}
                      </td>
                      <td className="px-8 py-5 text-center align-middle">
                        {renderStatus(student.is_riasec_completed)}
                      </td>
                      <td className="px-8 py-5 text-center align-middle">
                        {renderStatus(student.is_bio_completed)}
                      </td>
                      <td className="px-8 py-5 text-center align-middle">
                        {allDone ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest">
                            Selesai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-widest">
                            Proses
                          </span>
                        )}
                      </td>
                    </motion.tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
