import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://rtsmbqskedqkjpwuecug.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9fD9NnZaEliYpSmE3Zlo_A_c70_Gfrx";
const ROW_ID = "shared_live_db";

window.RealtimeSync = {
  isOnline: navigator.onLine,
  client: null,
  channel: null,
  lastCloudError: "",

  async init() {
    this.bindNetworkListeners();
    const hasConfig =
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("ISI_PROJECT_URL") &&
      !SUPABASE_ANON_KEY.includes("ISI_ANON_KEY");

    if (hasConfig) {
      try {
        this.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

        const { data, error } = await this.client
          .from("tholabul_ilmi_state")
          .select("*")
          .eq("id", ROW_ID)
          .maybeSingle();

        if (error) {
          this.lastCloudError = error.message || "Gagal baca tabel";
          console.error("Gagal baca shared_live_db:", error);
        } else if (data && window.AppController) {
          const hasRemoteData = data.pelajaran || data.user_data || data.fitur || data.akademik;
          if (hasRemoteData) {
            window.AppController.applyRemoteSnapshot({
              pelajaran: data.pelajaran,
              userData: data.user_data,
              fitur: data.fitur,
              akademik: data.akademik
            });
          } else {
            await this.pushState();
          }
        }

        this.client
          .channel("tholabul_ilmi_live_channel")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "tholabul_ilmi_state", filter: `id=eq.${ROW_ID}` },
            (payload) => {
              const row = payload.new;
              if (row && window.AppController) {
                window.AppController.applyRemoteSnapshot({
                  pelajaran: row.pelajaran,
                  userData: row.user_data,
                  fitur: row.fitur,
                  akademik: row.akademik
                });
              }
            }
          )
          .subscribe();
      } catch (err) {
        this.lastCloudError = err?.message || String(err);
        console.warn("Mode cache lokal aktif:", err);
      }
    }

    this.channel = new BroadcastChannel("tholabul_ilmi_realtime_channel");
    this.channel.onmessage = (event) => {
      if (event.data && event.data.type === "SYNC_STATE" && window.AppController) {
        window.AppController.applyRemoteSnapshot(event.data.payload);
      }
    };
    this.updateStatusBadge();
  },

  bindNetworkListeners() {
    window.addEventListener("online", () => {
      this.isOnline = true;
      this.updateStatusBadge();
      if (window.AppController) window.AppController.pushAllToCloud();
    });
    window.addEventListener("offline", () => {
      this.isOnline = false;
      this.updateStatusBadge();
    });
  },

  async pushState(payload = {}) {
    const rowData = {
      id: ROW_ID,
      pelajaran: payload.pelajaran ?? (window.SavePelajaran ? window.SavePelajaran.load() : null),
      user_data: payload.user_data ?? payload.userData ?? (window.SaveUser ? window.SaveUser.load() : null),
      fitur: payload.fitur ?? (window.SaveFitur ? window.SaveFitur.load() : null),
      akademik: payload.akademik ?? (window.SaveAkademik ? window.SaveAkademik.load() : null),
      updated_at: new Date().toISOString()
    };

    if (this.client && this.isOnline) {
      const { error } = await this.client
        .from("tholabul_ilmi_state")
        .upsert(rowData, { onConflict: "id" });

      if (error) {
        this.lastCloudError = error.message || JSON.stringify(error);
        console.error("Gagal push ke Supabase:", error);
        if (window.AppController) {
          window.AppController.toast(`Sync Cloud gagal: ${this.lastCloudError}`, "red");
        }
      } else {
        this.lastCloudError = "";
      }
    }

    if (this.channel) {
      this.channel.postMessage({ type: "SYNC_STATE", payload: rowData });
    }
    this.updateStatusBadge();
  },

  updateStatusBadge() {
    const badge = document.getElementById("online-status-badge");
    if (!badge) return;
    if (this.isOnline && !this.lastCloudError) {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis`;
    } else if (this.isOnline && this.lastCloudError) {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-red-500"></span> Cek RLS / Key`;
    } else {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span> Offline (Cache Lokal)`;
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  window.RealtimeSync.init();
});
