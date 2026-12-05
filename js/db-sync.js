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

window.RealtimeSync = {
  isOnline: navigator.onLine,
  channel: null,

  init() {
    this.bindNetworkListeners();
    try {
      this.channel = new BroadcastChannel("tholabul_ilmi_sync_v7");
      this.channel.onmessage = function (ev) {
        if (ev && ev.data && ev.data.type === "SYNC_ALL") {
          if (typeof App !== "undefined" && typeof App.render === "function") {
            App.render();
          }
        }
      };
    } catch (e) {}
    this.refreshBadge();
  },

  bindNetworkListeners() {
    var self = this;
    window.addEventListener("online", function () {
      self.isOnline = true;
      self.refreshBadge();
      if (typeof App !== "undefined" && typeof App.toast === "function") {
        App.toast("Terhubung kembali • Online Otomatis", "emerald");
      }
    });
    window.addEventListener("offline", function () {
      self.isOnline = false;
      self.refreshBadge();
      if (typeof App !== "undefined" && typeof App.toast === "function") {
        App.toast("Koneksi terputus • Offline (Cache Lokal)", "amber");
      }
    });
  },

  broadcast() {
    if (this.channel) {
      try {
        this.channel.postMessage({ type: "SYNC_ALL", ts: Date.now() });
      } catch (e) {}
    }
    this.refreshBadge();
  },

  refreshBadge() {
    var el = document.getElementById("online-status-pill");
    if (!el) return;
    if (this.isOnline) {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-emerald-700";
      el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis';
    } else {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10.5px] font-bold text-amber-700";
      el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Offline (Cache Lokal)';
    }
  }
};

window.DBSync = {
  todayISO() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  },

  _readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },

  _writeJson(key, val, shouldBroadcast) {
    localStorage.setItem(key, JSON.stringify(val));
    if (shouldBroadcast && window.RealtimeSync) {
      window.RealtimeSync.broadcast();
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
    return this._readJson(STORAGE_KEYS.USERS, {
      users: [],
      murid: [],
      pendaftaranPending: [],
      kelompok: []
    });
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
    var raw = localStorage.getItem(STORAGE_KEYS.AKADEMIK);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    var initial = {
      absensi: [],
      progress: [],
      notifikasi: [
        {
          id: "NTF-01",
          kategori: "Sistem",
          judul: "Sinkronisasi Aktif",
          pesan: "Data tersimpan lokal dan siap digunakan.",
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
    if (window.RealtimeSync) {
      window.RealtimeSync.broadcast();
    }
  },

  logAktivitas(aktor, aksi) {
    var ak = this.loadAkademik();
    ak.aktivitasLog = ak.aktivitasLog || [];
    ak.aktivitasLog.unshift({
      id: "LOG-" + Date.now(),
      waktu: "Baru saja",
      aktor: aktor,
      aksi: aksi
    });
    this.saveAkademik(ak);
  },

  computeCapaianPct(progressList) {
    if (!progressList || progressList.length === 0) return 0;
    var mapSkor = {
      "Sangat Lancar": 95,
      "Lancar": 85,
      "Perlu Muraja'ah": 70,
      "Perlu Latihan Ulang": 70
    };
    var total = progressList.reduce(function (acc, item) {
      var val = typeof item.skor === "number" ? item.skor : (mapSkor[item.kelancaran] || 80);
      return acc + val;
    }, 0);
    return Math.min(100, Math.max(0, Math.round(total / progressList.length)));
  }
};

window.DB = window.DBSync;

window.addEventListener("DOMContentLoaded", function () {
  if (window.RealtimeSync && typeof window.RealtimeSync.init === "function") {
    window.RealtimeSync.init();
  }
});
