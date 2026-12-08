
/* =========================================
   THOLABUL ILMI V2
   SUPABASE CONNECTION
========================================= */

const SUPABASE_URL = "https://hyggeexvajezqyvzoofi.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_W042L8B9T9vL_7WqKe2pnA_xROq66_S";

if (!window.supabase) {
  console.error("Library Supabase belum berhasil dimuat.");
  window.db = null;
} else {
  window.db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  console.log("Koneksi Supabase berhasil dibuat.");
}

window.SupabaseConnection = {
  check() {
    return !!window.db;
  }
};
