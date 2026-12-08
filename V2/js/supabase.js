
/* =====================================
   THOLABUL ILMI
   SUPABASE CONNECTION
===================================== */

const SUPABASE_URL = "https://hyggeexvajezqyvzoofi.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_W042L8B9T9vL_7WqKe2pnA_xROq66_S";

// Periksa apakah library Supabase berhasil dimuat
if (!window.supabase) {
  console.error("Library Supabase gagal dimuat.");
  alert("Koneksi Supabase belum tersedia. Periksa koneksi internet.");
} else {

  // Buat koneksi Supabase
  window.db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  console.log("Supabase berhasil diinisialisasi.");

}

// Fungsi pemeriksaan koneksi
window.SupabaseConnection = {

  async check() {

    if (!window.db) {
      return {
        success: false,
        message: "Supabase belum terhubung."
      };
    }

    try {

      const { error } = await window.db
        .from("profiles")
        .select("id")
        .limit(1);

      if (error) {
        console.error("Pemeriksaan Supabase:", error);

        return {
          success: false,
          message: error.message
        };
      }

      return {
        success: true,
        message: "Koneksi Supabase berhasil."
      };

    } catch (error) {

      console.error(error);

      return {
        success: false,
        message: "Tidak dapat menghubungi Supabase."
      };

    }

  }

};
