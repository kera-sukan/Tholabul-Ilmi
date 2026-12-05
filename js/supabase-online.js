import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://rtsmbqskedqkjpwuecug.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9fD9NnZaEliYpSmE3Zlo_A_c70_Gfrx";
const ROW_ID = "shared_live_db";

window.RealtimeSync = {
  isOnline: navigator.onLine,
  client: null,
  channel: null,
  ready: false,
  queuedPayload: null,
  lastCloudError: "",

  async init() {
    this.bindNetworkListeners();

    this.channel = new BroadcastChannel("tholabul_ilmi_realtime_channel");
    this.channel.onmessage = (event) => {
      if (event.data && event.data.type === "SYNC_STATE" && window.AppController) {
        window.AppController.applyRemoteSnapshot(event.data.payload);
      }
    };

    const hasConfig =
      typeof SUPABASE_URL === "string" &&
      SUPABASE_URL.startsWith("https://") &&
      typeof SUPABASE_ANON_KEY === "string" &&
      SUPABASE_ANON_KEY.length > 10;

    if (hasConfig) {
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
          this.lastCloudError = error.message || "Gagal baca tabel";
          console.error("[SupabaseSync] Gagal baca shared_live_db:", error);
        } else if (data && window.AppController) {
          const hasRemoteData = Boolean(data.pelajaran || data.user_data || data.fitur || data.akademik);
          if (hasRemoteData) {
            window.AppController.applyRemoteSnapshot({
              pelajaran: data.pelajaran,
              userData: data.user_data,
              fitur: data.fitur,
              akademik: data.akademik
            });
          } else if (this.queuedPayload) {
            await this.pushState(this.queuedPayload);
            this.queuedPayload = null;
          }
        }

        if (this.queuedPayload) {
          const pending = this.queuedPayload;
          this.queuedPayload = null;
          await this.pushState(pending);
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
          .subscribe((status) => {
            console.log("[SupabaseSync] Status realtime:", status);
          });
      } catch (err) {
        this.lastCloudError = err?.message || String(err);
        console.warn("[SupabaseSync] Mode cache lokal aktif:", err);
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

  buildRowData(payload = {}) {
    return {
      id: ROW_ID,
      pelajaran: payload.pelajaran ?? (window.SavePelajaran ? window.SavePelajaran.load() : null),
      user_data: payload.user_data ?? payload.userData ?? (window.SaveUser ? window.SaveUser.load() : null),
      fitur: payload.fitur ?? (window.SaveFitur ? window.SaveFitur.load() : null),
      akademik: payload.akademik ?? (window.SaveAkademik ? window.SaveAkademik.load() : null),
      updated_at: new Date().toISOString()
    };
  },

  async pushState(payload = {}) {
    const rowData = this.buildRowData(payload);

    if (this.channel) {
      this.channel.postMessage({ type: "SYNC_STATE", payload: rowData });
    }

    if (!this.client || !this.ready) {
      this.queuedPayload = rowData;
      this.updateStatusBadge();
      return;
    }

    if (!this.isOnline) {
      this.queuedPayload = rowData;
      this.updateStatusBadge();
      return;
    }

    const { error } = await this.client
      .from("tholabul_ilmi_state")
      .upsert(rowData, { onConflict: "id" });

    if (error) {
      this.lastCloudError = error.message || JSON.stringify(error);
      console.error("[SupabaseSync] Gagal upsert ke Supabase:", error);
      if (window.AppController) {
        window.AppController.toast(`Sync Cloud gagal: ${this.lastCloudError}`, "red");
      }
    } else {
      this.lastCloudError = "";
      console.log("[SupabaseSync] Berhasil upsert ke shared_live_db jam", rowData.updated_at);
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
