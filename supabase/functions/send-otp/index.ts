import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

// Pengaturan CORS wajib agar fungsi bisa dipanggil dari website Anda
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Menangani preflight request dari browser (CORS)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Menangkap data (nomor WA dan OTP) yang dikirim dari Frontend
    const { target, otp } = await req.json()
    
    // Mengambil Token rahasia dari Supabase Secrets (Bukan dari teks biasa)
    const FONNTE_TOKEN = Deno.env.get('FONNTE_TOKEN')

    // Merakit pesan
    const pesan = `Halo, ini adalah kode verifikasi pesanan *VI PRINTING* Anda:\n\n*${otp}*\n\nKode ini berlaku selama 2 menit. Mohon jangan bagikan kode ini kepada siapapun.`;

    const formData = new FormData();
    formData.append("target", target);
    formData.append("message", pesan);

    // Mengeksekusi API Fonnte dari dalam server Supabase
    const fonnteRes = await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: { "Authorization": FONNTE_TOKEN! },
        body: formData
    });

    const data = await fonnteRes.json()

    // Mengembalikan hasil ke Frontend
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})