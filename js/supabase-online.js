import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "const SUPABASE_URL = "https://rtsmbqskedqkjpwuecug.supabase.co";";
const SUPABASE_ANON_KEY = "sb_publishable_9fD9NnZAelIYpSmE3Zlo_A_c70_Gfrx";
const ROW_ID = "shared_live_db";

window.RealtimeSync = {
  isOnline: navigator.onLine,
  client: null,
  channel: null,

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
          .single();

        if (!error && data && window.AppController) {
          window.AppController.applyRemoteSnapshot({
            pelajaran: data.pelajaran,
            userData: data.user_data,
            fitur: data.fitur,
            akademik: data.akademik
          });
        }

        this.channel = this.client
          .channel("tholabul-ilmi-realtime")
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
        console.warn("Supabase fallback ke cache lokal:", err);
      }
    }

    this.localChannel = new BroadcastChannel("tholabul_ilmi_realtime_channel");
    this.localChannel.onmessage = (event) => {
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

  async pushState(payload) {
    if (this.client && this.isOnline) {
      const dbPayload = {
        id: ROW_ID,
        updated_at: new Date().toISOString()
      };
      if (payload.pelajaran) dbPayload.pelajaran = payload.pelajaran;
      if (payload.userData) dbPayload.user_data = payload.userData;
      if (payload.fitur) dbPayload.fitur = payload.fitur;
      if (payload.akademik) dbPayload.akademik = payload.akademik;

      const { error } = await this.client
        .from("tholabul_ilmi_state")
        .upsert(dbPayload, { onConflict: "id" });

      if (error) console.warn("Gagal push ke Supabase:", error.message);
    }

    if (this.localChannel) {
      this.localChannel.postMessage({ type: "SYNC_STATE", payload });
    }
    this.updateStatusBadge();
  },

  updateStatusBadge() {
    const badge = document.getElementById("online-status-badge");
    if (!badge) return;
    if (this.isOnline) {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis`;
    } else {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span> Offline (Cache Lokal)`;
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  window.RealtimeSync.init();
});





