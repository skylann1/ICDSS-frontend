"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, CheckCircle2, AlertCircle, Plus, Trash2, Search, User as UserIcon } from "lucide-react";
import { supabase } from "@/lib/supabase";

type SubjectEntry = {
  id: string;
  semester: string;
  subject: string;
  grade: number | "";
};

const SEMESTER_OPTIONS = [
  "Kelas 10 - Semester 1", "Kelas 10 - Semester 2", "Kelas 11 - Semester 1", "Kelas 11 - Semester 2", "Kelas 12 - Semester 1", "Kelas 12 - Semester 2",
];

export default function TeacherAcademicInput() {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  
  const [entries, setEntries] = useState<SubjectEntry[]>([
    { id: "1", semester: SEMESTER_OPTIONS[0], subject: "", grade: "" },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [result, setResult] = useState<{ score: number; text: string } | null>(null);
  const [errorInfo, setErrorInfo] = useState<string | null>(null);

  useEffect(() => {
    async function loadStudents() {
      try {
        const { data, error } = await supabase.from('profiles').select('id, full_name, student_details, is_academic_completed').eq('role', 'siswa');
        if (data) {
          setStudents(data);
        }
      } catch (err) {
        console.error("Failed to load students", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadStudents();
  }, []);

  const handleStudentSelect = async (studentId: string) => {
    setSelectedStudentId(studentId);
    setResult(null);
    setErrorInfo(null);
    if (!studentId) {
      setEntries([{ id: "1", semester: SEMESTER_OPTIONS[0], subject: "", grade: "" }]);
      return;
    }

    try {
      setIsLoading(true);
      const { data } = await supabase.from('profiles').select('academic_data').eq('id', studentId).single();
      if (data && data.academic_data && data.academic_data.length > 0) {
        setEntries(data.academic_data);
      } else {
        setEntries([{ id: "1", semester: SEMESTER_OPTIONS[0], subject: "", grade: "" }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const updateEntry = (id: string, field: keyof SubjectEntry, value: string | number) => {
    setEntries(entries.map((entry) => (entry.id === id ? { ...entry, [field]: value } : entry)));
  };

  const addEntry = () => {
    setEntries([...entries, { id: Date.now().toString(), semester: SEMESTER_OPTIONS[0], subject: "", grade: "" }]);
  };

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  const processRAG = async () => {
    if (!selectedStudentId) {
      alert("Harap pilih siswa terlebih dahulu!");
      return;
    }

    setIsProcessing(true);
    setResult(null);
    setErrorInfo(null);

    try {
      if (entries.some(e => e.grade === "" || !e.subject)) {
        alert("Harap isi semua mata pelajaran dan nilai!");
        setIsProcessing(false);
        return;
      }

      const avgNormalization = entries.reduce((acc, curr) => acc + (Number(curr.grade) / 100), 0) / entries.length;
      const finalScore = Math.min(avgNormalization, 1.0);

      // THE UPSERT CALL - Save to selected student profile
      const { error: saveError } = await supabase.from("profiles").update({
        academic_score: Number(finalScore.toFixed(3)),
        academic_data: entries,
        is_academic_completed: true
      }).eq('id', selectedStudentId);

      if (saveError) {
        console.error("Supabase Save Error:", saveError);
        setErrorInfo(`Gagal menyimpan ke database: ${saveError.message}`);
        setIsProcessing(false);
        return;
      }

      // Refresh student list to update the completed status
      const { data: updatedStudents } = await supabase.from('profiles').select('id, full_name, student_details, is_academic_completed').eq('role', 'siswa');
      if (updatedStudents) {
        setStudents(updatedStudents);
      }

      setResult({ 
        score: Number(finalScore.toFixed(3)), 
        text: "Analisis akademik berhasil disinkronisasi ke Dashboard Siswa." 
      });
    } catch (err: any) {
      console.error("Critical Runtime Error:", err);
      setErrorInfo(`Terjadi kesalahan: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const completedStudents = students.filter(s => s.is_academic_completed);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans flex justify-center">
      <div className="w-full max-w-6xl">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Panel Guru BK: Input Rapor</h1>
          <p className="text-slate-500 font-medium">Pilih siswa dan masukkan/edit nilai rapor mereka.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Column: Selector & Input Form */}
          <div className="lg:col-span-3">
            {/* Student Selector */}
            <div className="mb-8 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Pilih Siswa</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <select 
                    value={selectedStudentId} 
                    onChange={(e) => handleStudentSelect(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-12 pr-4 py-3 text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none appearance-none"
                  >
                    <option value="">-- Pilih Siswa --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.full_name || "Siswa Tanpa Nama"} {s.student_details?.nisn ? `(NISN: ${s.student_details.nisn})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {selectedStudentId ? (
              isLoading ? (
                <div className="flex items-center justify-center p-12 bg-white rounded-[2.5rem] border border-slate-100">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                  <span className="ml-3 font-bold text-slate-500">Memuat data siswa...</span>
                </div>
              ) : (
                <>
                  {errorInfo && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 font-bold text-sm">
                      <AlertCircle className="w-5 h-5" />
                      <span>{errorInfo}</span>
                    </motion.div>
                  )}

                  <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
                    <div className="space-y-4">
                      {entries.map((entry) => (
                        <div key={entry.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                          <div className="col-span-4">
                            <select value={entry.semester} onChange={(e) => updateEntry(entry.id, 'semester', e.target.value)} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-medium">
                              {SEMESTER_OPTIONS.map(o => <option key={o}>{o}</option>)}
                            </select>
                          </div>
                          <div className="col-span-5">
                            <input placeholder="Mata Pelajaran (e.g. Matematika)" value={entry.subject} onChange={(e) => updateEntry(entry.id, 'subject', e.target.value)} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-medium"/>
                          </div>
                          <div className="col-span-2">
                            <input type="number" placeholder="Nilai" value={entry.grade} onChange={(e) => updateEntry(entry.id, 'grade', e.target.value)} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-bold text-center"/>
                          </div>
                          <div className="col-span-1">
                            <button onClick={() => removeEntry(entry.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-10 pt-10 border-t border-slate-50 flex justify-between items-center">
                      <button onClick={addEntry} className="text-sm font-black text-indigo-600 hover:text-indigo-700 flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Tambah Baris
                      </button>
                      <button onClick={processRAG} disabled={isProcessing} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl active:scale-95 flex items-center gap-3">
                        {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Save & Sync Data <ArrowRight className="w-5 h-5" /></>}
                      </button>
                    </div>
                  </div>
                </>
              )
            ) : (
              <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-[2.5rem] p-16 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                  <UserIcon className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-black text-slate-500">Belum Ada Siswa Terpilih</h3>
                <p className="text-slate-400 mt-2 max-w-sm">Pilih siswa pada menu di atas untuk mulai melihat atau mengedit nilai rapor mereka.</p>
              </div>
            )}
          </div>

          {/* Right Column: Result & Completed Students */}
          <div className="lg:col-span-1 space-y-6">
            {result && selectedStudentId && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-indigo-900 p-8 rounded-[2.5rem] text-white shadow-2xl">
                <div className="flex items-center gap-2 mb-6">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Success</span>
                </div>
                <div className="text-5xl font-black mb-4">{result.score}</div>
                <div className="text-xs font-medium text-indigo-200 leading-relaxed mb-6">
                  Skor akademik telah berhasil disimpan ke profil {selectedStudent?.full_name}.
                </div>
              </motion.div>
            )}
            
            {/* List of completed students ALWAYS VISIBLE */}
            <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h3 className="text-sm font-black text-slate-800 tracking-tight mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Siswa Selesai Input ({completedStudents.length})
              </h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {completedStudents.length > 0 ? (
                  completedStudents.map(student => (
                    <div 
                      key={student.id} 
                      onClick={() => handleStudentSelect(student.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedStudentId === student.id 
                          ? 'bg-indigo-50 border-indigo-200' 
                          : 'bg-slate-50 border-slate-100 hover:border-indigo-200'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-800 truncate">{student.full_name || "Tanpa Nama"}</p>
                      <p className="text-[10px] text-slate-500 font-medium mt-1">
                        {student.student_details?.nisn ? `NISN: ${student.student_details.nisn}` : "NISN tidak tersedia"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 font-medium text-center py-4">Belum ada siswa yang selesai.</p>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
