"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, School, Calendar, FileDigit, GraduationCap, Save, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function StudentProfilePage() {
  const [formData, setFormData] = useState({
    fullName: "",
    nisn: "",
    school: "SMAN 7 Tambun Selatan", // Hardcoded per user request
    grade: "Kelas 10",
    birthDate: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase.from('profiles').select('full_name, student_details').eq('id', user.id).single();
          if (data) {
            setFormData(prev => ({
              ...prev,
              fullName: data.full_name || "",
              ...(data.student_details || {}),
              school: "SMAN 7 Tambun Selatan" // Always enforce
            }));
          }
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User tidak terdeteksi. Silakan login kembali.");

      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: formData.fullName,
        role: 'siswa',
        student_details: {
          nisn: formData.nisn,
          school: formData.school,
          grade: formData.grade,
          birthDate: formData.birthDate
        }
      });

      if (error) throw error;

      setSuccessMsg("Profil siswa berhasil disimpan!");
    } catch (err: any) {
      console.error(err);
      
      // Fallback if student_details column doesn't exist
      if (err.message?.includes("column \"student_details\" of relation \"profiles\" does not exist")) {
        setErrorMsg("Kolom student_details belum dibuat di Database Supabase. Harap jalankan migrasi tabel.");
      } else {
        setErrorMsg(`Gagal menyimpan: ${err.message}`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="font-bold text-slate-500">Memuat profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans flex justify-center">
      <div className="w-full max-w-3xl space-y-8">
        
        <div className="flex items-center gap-4 mb-4">
          <Link href="/dashboard" className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
            &larr; Kembali ke Dashboard
          </Link>
        </div>

        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Student Profile</h1>
          <p className="text-slate-500 mt-2 font-medium">Lengkapi data diri Anda untuk keperluan rekapitulasi sekolah.</p>
        </div>

        {successMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-600 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 font-bold text-sm">
            <AlertCircle className="w-5 h-5" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm"
        >
          <form onSubmit={handleSave} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input 
                  type="text" 
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                  placeholder="Masukkan nama lengkap"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">NISN</label>
                <div className="relative">
                  <FileDigit className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input 
                    type="text" 
                    name="nisn"
                    required
                    value={formData.nisn}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                    placeholder="Contoh: 0041234567"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tanggal Lahir</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input 
                    type="date" 
                    name="birthDate"
                    required
                    value={formData.birthDate}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Asal Sekolah</label>
                <div className="relative">
                  <School className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input 
                    type="text" 
                    name="school"
                    readOnly
                    value={formData.school}
                    className="w-full bg-slate-100 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm font-black text-slate-500 cursor-not-allowed outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tingkat Kelas</label>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <select 
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none appearance-none"
                  >
                    <option value="Kelas 10">Kelas 10</option>
                    <option value="Kelas 11">Kelas 11</option>
                    <option value="Kelas 12">Kelas 12</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <button 
                type="submit"
                disabled={isSaving}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 disabled:opacity-80"
              >
                {isSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Simpan Profil Siswa
                  </>
                )}
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </div>
  );
}
