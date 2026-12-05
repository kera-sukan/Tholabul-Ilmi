import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://rtsmbqskedqkjpwuecug.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9fD9NnZaEliYpSmE3Zlo_A_c70_Gfrx";
const ROW_ID = "shared_live_db";

const STORAGE_KEYS = {
  LEMBAGA: "tholabul_ilmi_lembaga_v7",
  PELAJARAN: "tholabul_ilmi_pelajaran_v7",
  USERS: "tholabul_ilmi_users_v7",
  FITUR: "tholabul_ilmi_fitur_v7",
  AKADEMIK: "tholabul_ilmi_akademik_v7",
  PREF: "tholabul_ilmi_pref_v7",
  SESSION: "tholabul_ilmi_session_v7"
};

window.STORAGE_KEYS = STORAGE_KEYS;

function triggerAppRender() {
  if (typeof App !== "undefined" && typeof App.render === "function") {
    App.render();
  } else if (window.App && typeof window.App.render === "function") {
    window.App.render();
  } else if (window.AppController && typeof window.AppController.render === "function") {
    window.AppController.render();
  }
}

function triggerAppToast(msg, color = "blue") {
  if (typeof App !== "undefined" && typeof App.toast === "function") {
    App.toast(msg, color);
  } else if (window.App && typeof window.App.toast === "function") {
    window.App.toast(msg, color);
  } else if (window.AppController && typeof window.AppController.toast === "function") {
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
      this.channel = new BroadcastChannel("tholabul_ilmi_sync_v7");
      this.channel.onmessage = (ev) => {
        if (ev && ev.data && ev.data.type === "SYNC_ALL") {
          triggerAppRender();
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
          const hasData = Boolean(data.pelajaran || data.user_data || data.fitur || data.akademik);
          if (hasData) {
            this.applyRowToLocal(data);
          } else {
            await this.pushToSupabase();
          }
        }

        this.client
          .channel("tholabul_ilmi_state_live")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "tholabul_ilmi_state", filter: "id=eq." + ROW_ID },
            (payload) => {
              if (payload && payload.new) {
                this.applyRowToLocal(payload.new);
              }
            }
          )
          .subscribe((status) => {
            console.log("[DBSync] Realtime status:", status);
          });
      } catch (err) {
        this.cloudError = (err && err.message) || String(err);
        console.warn("[DBSync] Fallback cache lokal:", err);
      }
    }

    this.refreshBadge();
  },

  applyRowToLocal(row) {
    if (!row || this._applyingRemote) return;
    this._applyingRemote = true;
    try {
      if (row.pelajaran) localStorage.setItem(STORAGE_KEYS.PELAJARAN, JSON.stringify(row.pelajaran));
      if (row.user_data) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(row.user_data));
      if (row.fitur) localStorage.setItem(STORAGE_KEYS.FITUR, JSON.stringify(row.fitur));
      if (row.akademik) localStorage.setItem(STORAGE_KEYS.AKADEMIK, JSON.stringify(row.akademik));
      if (row.lembaga) localStorage.setItem(STORAGE_KEYS.LEMBAGA, JSON.stringify(row.lembaga));
      triggerAppRender();
    } finally {
      this._applyingRemote = false;
    }
  },

  bindNetworkListeners() {
    window.addEventListener("online", () => {
      this.isOnline = true;
      this.refreshBadge();
      triggerAppToast("Terhubung kembali • Online Otomatis", "emerald");
      this.pushToSupabase();
    });
    window.addEventListener("offline", () => {
      this.isOnline = false;
      this.refreshBadge();
      triggerAppToast("Koneksi terputus • Offline (Cache Lokal)", "amber");
    });
  },

  broadcast() {
    if (this.channel) {
      try {
        this.channel.postMessage({ type: "SYNC_ALL", ts: Date.now() });
      } catch (e) {}
    }
    if (!this._applyingRemote) {
      this.pushToSupabase();
    }
    this.refreshBadge();
  },

  async pushToSupabase() {
    if (!this.client || !this.ready || !this.isOnline) return;

    const parseSafe = (k) => {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    };

    const payload = {
      id: ROW_ID,
      pelajaran: parseSafe(STORAGE_KEYS.PELAJARAN),
      user_data: parseSafe(STORAGE_KEYS.USERS),
      fitur: parseSafe(STORAGE_KEYS.FITUR),
      akademik: parseSafe(STORAGE_KEYS.AKADEMIK),
      updated_at: new Date().toISOString()
    };

    const { error } = await this.client
      .from("tholabul_ilmi_state")
      .upsert(payload, { onConflict: "id" });

    if (error) {
      this.cloudError = error.message || JSON.stringify(error);
      console.error("[DBSync] Gagal upsert ke shared_live_db:", error);
      triggerAppToast("Sync gagal: " + this.cloudError, "red");
    } else {
      this.cloudError = "";
      console.log("[DBSync] Berhasil upsert shared_live_db:", payload.updated_at);
    }
    this.refreshBadge();
  },

  refreshBadge() {
    const el = document.getElementById("online-status-pill");
    if (!el) return;
    if (this.isOnline && !this.cloudError) {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-emerald-700";
      el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis';
    } else if (this.isOnline && this.cloudError) {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200/80 text-[10.5px] font-bold text-red-700";
      el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> Cek RLS / Key';
    } else {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10.5px] font-bold text-amber-700";
      el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Offline (Cache Lokal)';
    }
  }
};

window.DBSync = {
  todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  },

  _readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },

  _writeJson(key, val, syncCloud = true) {
    localStorage.setItem(key, JSON.stringify(val));
    if (syncCloud && window.RealtimeSync) {
      RealtimeSync.broadcast();
    }
  },

  loadLembaga() {
    return this._readJson(STORAGE_KEYS.LEMBAGA, {
      nama: "Tholabul Ilmi",
      tagline: "Mengaji & Les Membaca",
      alamat: "",
      kontak: ""
    });
  },

  saveLembaga(data) {
    this._writeJson(STORAGE_KEYS.LEMBAGA, data, true);
  },

  loadPelajaran() {
    return this._readJson(STORAGE_KEYS.PELAJARAN, []);
  },

  savePelajaran(data) {
    this._writeJson(STORAGE_KEYS.PELAJARAN, data, true);
  },

  loadUsers() {
    return this._readJson(STORAGE_KEYS.USERS, { users: [], murid: [], pendaftaranPending: [], kelompok: [] });
  },

  saveUsers(data) {
    this._writeJson(STORAGE_KEYS.USERS, data, true);
  },

  loadFitur() {
    return this._readJson(STORAGE_KEYS.FITUR, {});
  },

  saveFitur(data) {
    this._writeJson(STORAGE_KEYS.FITUR, data, true);
  },

  loadPref() {
    return this._readJson(STORAGE_KEYS.PREF, {});
  },

  savePref(data) {
    this._writeJson(STORAGE_KEYS.PREF, data, false);
  },

  getSession() {
    return this._readJson(STORAGE_KEYS.SESSION, null);
  },

  setSession(session) {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  },

  loadAkademik() {
    const raw = localStorage.getItem(STORAGE_KEYS.AKADEMIK);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    const initial = {
      absensi: [],
      progress: [],
      notifikasi: [
        {
          id: "NTF-01",
          kategori: "Sistem",
          judul: "Sinkronisasi Aktif",
          pesan: "Data tersimpan lokal dan siap disinkronkan.",
          waktu: "Baru saja",
          dibaca: false
        }
      ],
      aktivitasLog: []
    };
    localStorage.setItem(STORAGE_KEYS.AKADEMIK, JSON.stringify(initial));
    return initial;
  },

  saveAkademik(data) {
    localStorage.setItem(STORAGE_KEYS.AKADEMIK, JSON.stringify(data));
    RealtimeSync.broadcast();
  },

  logAktivitas(aktor, aksi) {
    const ak = this.loadAkademik();
    ak.aktivitasLog = ak.aktivitasLog || [];
    ak.aktivitasLog.unshift({
      id: "LOG-" + Date.now(),
      waktu: "Baru saja",
      aktor,
      aksi
    });
    this.saveAkademik(ak);
  },

  computeCapaianPct(progressList) {
    if (!progressList || progressList.length === 0) return 0;
    const mapSkor = {
      "Sangat Lancar": 95,
      "Lancar": 85,
      "Perlu Muraja'ah": 70,
      "Perlu Latihan Ulang": 70
    };
    const total = progressList.reduce((acc, item) => {
      const val = typeof item.skor === "number" ? item.skor : (mapSkor[item.kelancaran] || 80);
      return acc + val;
    }, 0);
    return Math.min(100, Math.max(0, Math.round(total / progressList.length)));
  }
};

window.DB = window.DBSync;

window.addEventListener("DOMContentLoaded", () => {
  window.RealtimeSync.init();
});
