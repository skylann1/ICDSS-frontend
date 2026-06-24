import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Inisialisasi Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY tidak dikonfigurasi di server.' },
        { status: 500 }
      );
    }

    const { message, context } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Pesan tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const prompt = `Anda adalah "ICDSS Neural Counselor", sebuah asisten AI canggih dan ramah yang bertugas memberikan bimbingan karir dan jurusan kuliah kepada siswa sekolah menengah.
Konteks Siswa saat ini: ${context === 'FULL_DATA' ? 'Siswa telah melengkapi semua tes (Akademik, Psikologi RIASEC, dan Biometrik/BVP).' : 'Siswa belum melengkapi semua tes (konteks terbatas).'}

Instruksi:
1. Berikan jawaban yang suportif, ramah, dan profesional.
2. Jawab dalam bahasa Indonesia yang baik dan gaul/relate dengan anak muda tapi tetap sopan.
3. Gunakan emoji sesekali agar tidak kaku.
4. Jangan memberikan jawaban terlalu panjang (maksimal 2-3 paragraf singkat).
5. Jangan berhalusinasi data jika tidak diberikan. Arahkan siswa untuk fokus menggali minat mereka.

Pertanyaan Siswa:
"${message}"

Jawaban Anda:`;

    let responseText = "";
    
    // Fallback mechanism untuk mengatasi 503 High Demand
    const modelsToTry = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        responseText = result.response.text();
        break; // Jika sukses, keluar dari loop
      } catch (error: any) {
        lastError = error;
        console.warn(`Model ${modelName} gagal:`, error.message);
        // Jika error bukan 503, kita tidak perlu mencoba model lain
        if (!error.message?.includes('503')) {
          break;
        }
      }
    }

    if (!responseText) {
      if (lastError?.message?.includes('503')) {
        return NextResponse.json({ 
          answer: "Waduh, server Google Gemini saat ini sedang sangat sibuk karena _high demand_ (Overloaded). 🤯 Boleh coba kirim pertanyaanmu lagi dalam beberapa detik ya!" 
        });
      }
      throw lastError;
    }

    return NextResponse.json({ answer: responseText });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghubungi Gemini AI.', details: error.message },
      { status: 500 }
    );
  }
}
