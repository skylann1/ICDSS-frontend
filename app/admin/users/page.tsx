"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Plus, AlertCircle, CheckCircle2, Edit2, Trash2, Users, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UserManagement() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ 
    id: '', email: '', password: '', fullName: '', role: 'siswa',
    studentDetails: { nisn: '', school: 'SMAN 7 Tambun Selatan', grade: 'Kelas 10', birthDate: '' },
    teacherDetails: { nip: '', subjectCode: 'BK' }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setProfiles(data);
    setLoading(false);
  }

  const openAddModal = () => {
    setIsEditing(false);
    setFormData({ 
      id: '', email: '', password: '', fullName: '', role: 'siswa',
      studentDetails: { nisn: '', school: 'SMAN 7 Tambun Selatan', grade: 'Kelas 10', birthDate: '' },
      teacherDetails: { nip: '', subjectCode: 'BK' }
    });
    setMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user: any) => {
    setIsEditing(true);
    setFormData({
      id: user.id, email: user.email || 'Hidden', password: '', 
      fullName: user.full_name || '', role: user.role || 'siswa',
      studentDetails: user.student_details || { nisn: '', school: 'SMAN 7 Tambun Selatan', grade: 'Kelas 10', birthDate: '' },
      teacherDetails: user.teacher_details || { nip: '', subjectCode: 'BK' }
    });
    setMessage(null);
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin memusnahkan akses user ${name}?`)) return;
    try {
      const res = await fetch(`/api/admin/update-user?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete user');
      fetchUsers();
    } catch (err: any) {
      alert("Gagal menghapus user: " + err.message);
    }
  };

  const handleResetTest = async (id: string, name: string) => {
    if (!confirm(`Yakin ingin mereset status Tes Biometrik (Video) untuk siswa ${name}? Siswa harus mengulang tes jika ini direset.`)) return;
    try {
      const { error } = await supabase.from('profiles').update({ is_bio_completed: false }).eq('id', id);
      if (error) throw error;
      alert(`Berhasil mereset Tes Biometrik untuk ${name}`);
      fetchUsers();
    } catch (err: any) {
      alert("Gagal mereset tes: " + err.message);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    try {
      const endpoint = isEditing ? '/api/admin/update-user' : '/api/admin/create-user';
      const method = isEditing ? 'PUT' : 'POST';
      const res = await fetch(endpoint, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed');
      setMessage({ type: 'success', text: isEditing ? 'Berhasil memperbarui data user!' : 'Berhasil membuat user baru!' });
      fetchUsers(); 
      setTimeout(() => { setIsModalOpen(false); setMessage(null); }, 2000);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-100 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin absolute inset-0"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
            <Users className="w-3 h-3 text-indigo-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Access Control Module</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-2">User Directory</h1>
          <p className="text-slate-500 font-medium text-lg max-w-xl leading-relaxed">Kelola semua identitas dan hak akses di dalam sistem ICDSS.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-slate-900 text-white px-8 py-4 rounded-[1.5rem] font-bold hover:bg-indigo-600 transition-all flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-indigo-500/30 hover:-translate-y-1"
        >
          <Plus className="w-5 h-5" /> 
          <span>Tambah Akun</span>
        </button>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Identity</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Metadata</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Access Level</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {profiles.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-10 py-6">
                    <div className="font-bold text-slate-900 text-lg">{p.full_name || 'Anonymous User'}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-1 uppercase tracking-widest">{p.id}</div>
                  </td>
                  <td className="px-10 py-6">
                    {p.role === 'siswa' && p.student_details?.nisn && <div className="font-bold text-slate-700">NISN: {p.student_details.nisn}</div>}
                    {p.role === 'siswa' && p.student_details?.grade && <div className="text-xs text-slate-500 font-medium">{p.student_details.grade}</div>}
                    {p.role === 'guru_bk' && p.teacher_details?.nip && <div className="font-bold text-slate-700">NIP: {p.teacher_details.nip}</div>}
                    {p.role === 'guru_bk' && p.teacher_details?.subjectCode && <div className="text-xs text-slate-500 font-medium">Subject: {p.teacher_details.subjectCode}</div>}
                    {!p.student_details && !p.teacher_details && <span className="text-slate-300">-</span>}
                  </td>
                  <td className="px-10 py-6">
                    <span className={`inline-flex px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                      p.role === 'admin' ? 'bg-purple-50 text-purple-600 border-purple-100 shadow-sm' : 
                      p.role === 'guru_bk' ? 'bg-amber-50 text-amber-600 border-amber-100 shadow-sm' : 
                      'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {p.role || 'siswa'}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      {p.role === 'siswa' && (
                        <button onClick={() => handleResetTest(p.id, p.full_name)} title="Reset Tes Biometrik" className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50 rounded-xl transition-all shadow-sm">
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => openEditModal(p)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 rounded-xl transition-all shadow-sm">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteUser(p.id, p.full_name)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 rounded-xl transition-all shadow-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modal Add / Edit User */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/20 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white border border-white/50 p-10 rounded-[3rem] w-full max-w-2xl shadow-[0_20px_60px_rgb(0,0,0,0.1)] relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-3xl font-black text-slate-900 mb-8 tracking-tighter">
                {isEditing ? 'Update Access' : 'Provision New Identity'}
              </h3>
              
              {message && (
                <div className={`p-5 rounded-2xl mb-8 flex items-center gap-3 text-sm font-bold ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                  {message.type === 'success' ? <CheckCircle2 className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSaveUser} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Authorization Level</label>
                    <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all appearance-none">
                      <option value="siswa">Standard (Siswa)</option>
                      <option value="guru_bk">Counselor (Guru BK)</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Full Name</label>
                    <input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" />
                  </div>
                  
                  {!isEditing && (
                    <>
                      <div>
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Email Address</label>
                        <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" />
                      </div>
                      <div>
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Master Password</label>
                        <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} minLength={6} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" />
                      </div>
                    </>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {formData.role === 'siswa' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-6 pt-6 border-t border-slate-100">
                      <h4 className="text-sm font-black text-slate-900 tracking-tight">Student Specific Metadata</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">NISN</label>
                          <input required value={formData.studentDetails.nisn} onChange={e => setFormData({...formData, studentDetails: {...formData.studentDetails, nisn: e.target.value}})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
                        </div>
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Date of Birth</label>
                          <input type="date" required value={formData.studentDetails.birthDate} onChange={e => setFormData({...formData, studentDetails: {...formData.studentDetails, birthDate: e.target.value}})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
                        </div>
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Grade Level</label>
                          <select value={formData.studentDetails.grade} onChange={e => setFormData({...formData, studentDetails: {...formData.studentDetails, grade: e.target.value}})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all appearance-none">
                            <option>Kelas 10</option><option>Kelas 11</option><option>Kelas 12</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Institution</label>
                          <input value={formData.studentDetails.school} onChange={e => setFormData({...formData, studentDetails: {...formData.studentDetails, school: e.target.value}})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {formData.role === 'guru_bk' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-6 pt-6 border-t border-slate-100">
                      <h4 className="text-sm font-black text-slate-900 tracking-tight">Counselor Specific Metadata</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">NIP ID</label>
                          <input required value={formData.teacherDetails.nip} onChange={e => setFormData({...formData, teacherDetails: {...formData.teacherDetails, nip: e.target.value}})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
                        </div>
                        <div>
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Subject Code</label>
                          <input value={formData.teacherDetails.subjectCode} onChange={e => setFormData({...formData, teacherDetails: {...formData.teacherDetails, subjectCode: e.target.value}})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 outline-none transition-all" />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="flex justify-end gap-4 pt-8 mt-8 border-t border-slate-100">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-4 rounded-[1.5rem] font-bold text-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-colors">
                    Cancel Operation
                  </button>
                  <button type="submit" disabled={isSubmitting} className="bg-slate-900 text-white px-10 py-4 rounded-[1.5rem] font-bold hover:bg-indigo-600 transition-all flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-indigo-500/30 hover:-translate-y-1 active:scale-95">
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (isEditing ? "Apply Changes" : "Provision Identity")}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
