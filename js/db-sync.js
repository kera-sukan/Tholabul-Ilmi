import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://rtsmbqskedqkjpwuecug.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9fD9NnZAelIYpSmE3Zlo_A_c70_Gfrx";
const ROW_ID = "shared_live_db";

function triggerAppToast(msg, color = "blue") {
  if (window.AppController && typeof window.AppController.toast === "function") {
    window.AppController.toast(msg, color);
  }
}

window.RealtimeSync = {
  isOnline: navigator.onLine,
  client: null,
  ready: false,
  cloudError: "",
  channel: null,
  _applyingRemote: false,

  async init() {
    this.bindNetworkListeners();

    try {
      this.channel = new BroadcastChannel("tholabul_ilmi_realtime_channel");
      this.channel.onmessage = (ev) => {
        if (ev && ev.data && ev.data.type === "SYNC_STATE" && window.AppController) {
          this._applyingRemote = true;
          try {
            window.AppController.applyRemoteSnapshot(ev.data.payload);
          } finally {
            this._applyingRemote = false;
          }
        }
      };
    } catch (e) {}

    if (SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 10) {
      try {
        this.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: { persistSession: false, autoRefreshToken: false }
        });
        this.ready = true;

        const { data, error } = await this.client
          .from("tholabul_ilmi_state")
          .select("*")
          .eq("id", ROW_ID)
          .maybeSingle();

        if (error) {
          this.cloudError = error.message || "Gagal baca tabel";
          console.error("[DBSync] Gagal baca shared_live_db:", error);
        } else if (data) {
          const hasRemoteData = Boolean(data.pelajaran || data.user_data || data.fitur || data.akademik);
          if (hasRemoteData && window.AppController) {
            this._applyingRemote = true;
            try {
              window.AppController.applyRemoteSnapshot({
                pelajaran: data.pelajaran,
                userData: data.user_data,
                fitur: data.fitur,
                akademik: data.akademik
              });
            } finally {
              this._applyingRemote = false;
            }
          } else {
            await this.pushState();
          }
        }

        this.client
          .channel("tholabul_ilmi_state_live")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "tholabul_ilmi_state", filter: "id=eq." + ROW_ID },
            (payload) => {
              const row = payload && payload.new;
              if (row && window.AppController) {
                this._applyingRemote = true;
                try {
                  window.AppController.applyRemoteSnapshot({
                    pelajaran: row.pelajaran,
                    userData: row.user_data,
                    fitur: row.fitur,
                    akademik: row.akademik
                  });
                } finally {
                  this._applyingRemote = false;
                }
              }
            }
          )
          .subscribe();
      } catch (err) {
        this.cloudError = (err && err.message) || String(err);
        console.warn("[DBSync] Mode cache lokal aktif:", err);
      }
    }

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
    const snapshot = {
      pelajaran: payload.pelajaran ?? (window.SavePelajaran ? window.SavePelajaran.load() : null),
      userData: payload.userData ?? payload.user_data ?? (window.SaveUser ? window.SaveUser.load() : null),
      fitur: payload.fitur ?? (window.SaveFitur ? window.SaveFitur.load() : null),
      akademik: payload.akademik ?? (window.SaveAkademik ? window.SaveAkademik.load() : null)
    };

    if (this.channel) {
      try {
        this.channel.postMessage({ type: "SYNC_STATE", payload: snapshot });
      } catch (e) {}
    }

    if (!this._applyingRemote && this.client && this.ready && this.isOnline) {
      const rowData = {
        id: ROW_ID,
        pelajaran: snapshot.pelajaran,
        user_data: snapshot.userData,
        fitur: snapshot.fitur,
        akademik: snapshot.akademik,
        updated_at: new Date().toISOString()
      };

      const { error } = await this.client
        .from("tholabul_ilmi_state")
        .upsert(rowData, { onConflict: "id" });

      if (error) {
        this.cloudError = error.message || JSON.stringify(error);
        console.error("[DBSync] Gagal upsert ke Supabase:", error);
        triggerAppToast("Sync Cloud gagal: " + this.cloudError, "red");
      } else {
        this.cloudError = "";
        console.log("[DBSync] Berhasil upsert shared_live_db:", rowData.updated_at);
      }
    }

    this.updateStatusBadge();
  },

  updateStatusBadge() {
    const badge = document.getElementById("online-status-badge");
    if (!badge) return;
    if (this.isOnline && !this.cloudError) {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis`;
    } else if (this.isOnline && this.cloudError) {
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
