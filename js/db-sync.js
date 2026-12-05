const STORAGE_KEYS = {
  LEMBAGA: "tholabul_ilmi_lembaga_v7",
  PELAJARAN: "tholabul_ilmi_pelajaran_v7",
  USERS: "tholabul_ilmi_users_v7",
  FITUR: "tholabul_ilmi_fitur_v7",
  AKADEMIK: "tholabul_ilmi_akademik_v7",
  PREF: "tholabul_ilmi_pref_v7",
  SESSION: "tholabul_ilmi_session_v7"
};

const RealtimeSync = {
  isOnline: navigator.onLine,
  channel: null,

  init() {
    try {
      this.channel = new BroadcastChannel("tholabul_ilmi_realtime_v7");
      this.channel.onmessage = (event) => {
        if (event.data && event.data.type === "SYNC_ALL" && window.App) {
          App.render(false);
        }
      };
    } catch (e) {
      this.channel = null;
    }

    window.addEventListener("storage", (e) => {
      if (e.key && Object.values(STORAGE_KEYS).includes(e.key) && window.App) {
        App.render(false);
      }
    });

    window.addEventListener("online", () => {
      this.isOnline = true;
      this.refreshBadge();
      if (window.App) App.toast("Terhubung kembali • Online Otomatis", "emerald");
    });

    window.addEventListener("offline", () => {
      this.isOnline = false;
      this.refreshBadge();
      if (window.App) App.toast("Koneksi terputus • Offline (Cache Lokal)", "amber");
    });
  },

  broadcast() {
    if (this.channel) {
      try {
        this.channel.postMessage({ type: "SYNC_ALL", ts: Date.now() });
      } catch (e) {}
    }
  },

  refreshBadge() {
    const el = document.getElementById("online-status-pill");
    if (!el) return;
    if (this.isOnline) {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-emerald-700";
      el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis`;
    } else {
      el.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10.5px] font-bold text-amber-700";
      el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Offline (Cache Lokal)`;
    }
  }
};

const DB = {
  todayISO() {
    return new Date().toISOString().slice(0, 10);
  },

  formatDateShort(iso) {
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const d = iso ? new Date(iso + "T00:00:00") : new Date();
    if (isNaN(d.getTime())) return "5 Des 2026";
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  },

  loadLembaga() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LEMBAGA);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = {
      nama: "Tholabul Ilmi",
      alamat: "Jl. Pendidikan Islam No. 14, Balikpapan",
      waAdmin: "6281234567890",
      tahunAjaran: "2026 / 2027",
      hariJam: "Senin - Jumat • 15.30 - 17.30 WITA",
      kriteriaPenilaian: "Sangat Lancar (95), Lancar (85), Perlu Muraja'ah (70)",
      formatLaporan: "Ringkasan Sesi + Catatan Guru + Kirim WhatsApp Wali"
    };
    localStorage.setItem(STORAGE_KEYS.LEMBAGA, JSON.stringify(initial));
    return initial;
  },

  saveLembaga(data) {
    localStorage.setItem(STORAGE_KEYS.LEMBAGA, JSON.stringify(data));
    RealtimeSync.broadcast();
  },

  loadPelajaran() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PELAJARAN);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = [
      { id: "PLJ-01", kategori: "Mengaji", subJenis: "Iqro", nama: "Iqro Jilid 1 - 6", target: "Huruf hijaiyah, harakat, tanwin, mad & tajwid dasar", aktif: true },
      { id: "PLJ-02", kategori: "Mengaji", subJenis: "Al-Qur'an", nama: "Al-Qur'an (Tilawah & Tahfidz)", target: "Kelancaran tilawah tartil, makhraj, & hafalan Juz 30", aktif: true },
      { id: "PLJ-03", kategori: "Les Membaca", subJenis: "Les Membaca", nama: "Les Membaca (Tahap 1 - 5)", target: "Huruf vokal/konsonan, suku kata, & kalimat lancar", aktif: true }
    ];
    localStorage.setItem(STORAGE_KEYS.PELAJARAN, JSON.stringify(initial));
    return initial;
  },

  savePelajaran(data) {
    localStorage.setItem(STORAGE_KEYS.PELAJARAN, JSON.stringify(data));
    RealtimeSync.broadcast();
  },

  loadUsers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USERS);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = {
      users: [
        { id: "ADM01", pin: "1234", password: "admin123", role: "admin", nama: "Ustadz Ridwan", jabatan: "Administrator Lembaga", hp: "6281234567890", email: "ridwan@tholabulilmi.id", status: "aktif" },
        { id: "GRU01", pin: "1234", password: "guru123", role: "guru", nama: "Ustadzah Aisyah", jabatan: "Pengajar • Mengaji & Les Membaca", hp: "6281298765432", email: "aisyah@tholabulilmi.id", assignedKelompok: ["KLP-01", "KLP-02"], status: "aktif" },
        { id: "WLI02", pin: "1234", password: "wali123", role: "wali", nama: "Ibu Siti Aminah", statusWali: "Ibu", jabatan: "Wali Murid • Ahmad & Fatimah", hp: "6285711223344", email: "sitiaminah@email.com", muridId: "MRD-002", status: "aktif" },
        { id: "WLI03", pin: "1234", password: "wali123", role: "wali", nama: "Bapak Budi Santoso", statusWali: "Bapak", jabatan: "Wali Murid • Nadia Putri", hp: "6285755667788", email: "budisantoso@email.com", muridId: "MRD-003", status: "aktif" }
      ],
      murid: [
        { id: "MRD-002", nama: "Ahmad Fauzan", kelasSekolah: "Kelas 3A • SDIT Melati", kelompokId: "KLP-01", guruId: "GRU01", pelajaran: ["Mengaji"], waliId: "WLI02", namaWali: "Ibu Siti Aminah", hpWali: "6285711223344", status: "aktif" },
        { id: "MRD-003", nama: "Nadia Putri", kelasSekolah: "TK B • TK Pertiwi", kelompokId: "KLP-02", guruId: "GRU01", pelajaran: ["Les Membaca"], waliId: "WLI03", namaWali: "Bapak Budi Santoso", hpWali: "6285755667788", status: "aktif" },
        { id: "MRD-004", nama: "Fatimah Az-Zahra", kelasSekolah: "Kelas 2B • SDN 01", kelompokId: "KLP-01", guruId: "GRU01", pelajaran: ["Mengaji", "Les Membaca"], waliId: "WLI02", namaWali: "Ibu Siti Aminah", hpWali: "6285711223344", status: "aktif" }
      ],
      pendaftaranPending: [
        {
          id: "REG-001",
          namaWali: "Ibu Rina Marlina",
          statusWali: "Ibu",
          namaMurid: "Arka Pratama Putra",
          idMurid: "MRD-005",
          kelasSekolah: "Kelas 1A • SD Muhammadiyah",
          pelajaran: ["Mengaji"],
          hp: "6281344556677",
          waktuDaftar: "Baru saja"
        }
      ],
      kelompok: [
        { id: "KLP-01", nama: "Kelompok Al-Fatih (Mengaji)", waktu: "Senin - Kamis • 16.00 - 17.15 WITA", guruId: "GRU01" },
        { id: "KLP-02", nama: "Kelompok Ceria Baca (Les Membaca)", waktu: "Selasa & Jumat • 15.30 - 16.45 WITA", guruId: "GRU01" }
      ]
    };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initial));
    return initial;
  },

  saveUsers(data) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(data));
    RealtimeSync.broadcast();
  },

  nextMuridId() {
    const db = this.loadUsers();
    const maxNum = [...db.murid, ...db.pendaftaranPending].reduce((max, item) => {
      const rawId = item.id || item.idMurid || "";
      const n = parseInt(rawId.replace(/\D/g, ""), 10);
      return !isNaN(n) && n > max ? n : max;
    }, 4);
    return `MRD-${String(maxNum + 1).padStart(3, "0")}`;
  },

  loadFitur() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FITUR);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = {
      guru_input_progress: true,
      guru_kirim_wa: true,
      guru_edit_absensi: true,
      wali_lihat_absensi: true,
      wali_lihat_progress: true
    };
    localStorage.setItem(STORAGE_KEYS.FITUR, JSON.stringify(initial));
    return initial;
  },

  saveFitur(data) {
    localStorage.setItem(STORAGE_KEYS.FITUR, JSON.stringify(data));
    RealtimeSync.broadcast();
  },

  loadPref() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PREF);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = {
      notifJadwal: true,
      notifLaporan: true,
      textLarge: false
    };
    localStorage.setItem(STORAGE_KEYS.PREF, JSON.stringify(initial));
    return initial;
  },

  savePref(data) {
    localStorage.setItem(STORAGE_KEYS.PREF, JSON.stringify(data));
  },

  loadAkademik() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AKADEMIK);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const today = this.todayISO();
    const initial = {
      absensi: [
        { tanggal: today, muridId: "MRD-002", pelajaran: "Mengaji", status: "Hadir", jam: "16:05" },
        { tanggal: today, muridId: "MRD-003", pelajaran: "Les Membaca", status: "Hadir", jam: "15:35" }
      ],
      progress: [
        {
          id: "PRG-01",
          tanggal: today,
          waktu: "Kemarin, 16:40",
          muridId: "MRD-002",
          namaMurid: "Ahmad Fauzan",
          pelajaran: "Mengaji",
          subJenis: "Iqro",
          detail1: "Iqro Jilid 3",
          detail2: "Halaman 14",
          kelancaran: "Lancar",
          skor: 85,
          catatan: "Makhraj huruf sudah jelas, siap lanjut halaman 15."
        },
        {
          id: "PRG-02",
          tanggal: today,
          waktu: "Hari ini, 16:10",
          muridId: "MRD-003",
          namaMurid: "Nadia Putri",
          pelajaran: "Les Membaca",
          subJenis: "Les Membaca",
          detail1: "Tahap 2 (Suku Kata)",
          detail2: "Halaman 8",
          kelancaran: "Sangat Lancar",
          skor: 95,
          catatan: "Sudah lancar membaca dua suku kata tanpa mengeja."
        },
        {
          id: "PRG-03",
          tanggal: today,
          waktu: "22 Nov",
          muridId: "MRD-004",
          namaMurid: "Fatimah Az-Zahra",
          pelajaran: "Mengaji",
          subJenis: "Al-Qur'an",
          detail1: "Surah Al-Mulk",
          detail2: "Ayat 1 - 12",
          kelancaran: "Lancar",
          skor: 80,
          catatan: "Tartil dan hukum mad thabi'i terjaga baik."
        }
      ],
      pengumuman: {
        tanggal: "5 Des 2026",
        kategori: "Evaluasi & Kenaikan Jilid",
        target: "Semua Murid & Wali",
        judul: "Evaluasi Kenaikan Jilid Iqro & Tes Kelancaran Baca",
        isi: "Evaluasi bulanan kenaikan jilid Iqro serta tes kelancaran membaca dilaksanakan pekan depan. Mohon muraja'ah di rumah."
      },
      notifikasi: [
        {
          id: "NTF-01",
          kategori: "Pendaftaran",
          judul: "Pendaftaran Baru Menunggu Persetujuan",
          pesan: "Ibu Rina Marlina mendaftarkan ananda Arka Pratama Putra (MRD-005). Segera verifikasi di menu Persetujuan.",
          waktu: "Baru saja",
          dibaca: false
        },
        {
          id: "NTF-02",
          kategori: "Laporan",
          judul: "Progress Mengaji Diperbarui",
          pesan: "Ahmad Fauzan menyelesaikan Iqro Jilid 3 Halaman 14 dengan status Lancar.",
          waktu: "1 jam lalu",
          dibaca: false
        },
        {
          id: "NTF-03",
          kategori: "Jadwal",
          judul: "Pengingat Muraja'ah & Evaluasi",
          pesan: "Persiapkan muraja'ah jilid Iqro dan bacaan tahap les membaca menjelang evaluasi pekan depan.",
          waktu: "Kemarin",
          dibaca: true
        }
      ],
      aktivitasLog: [
        { id: "LOG-01", waktu: "Hari ini, 16:10", aktor: "Ustadzah Aisyah", aksi: "Menyimpan penilaian Les Membaca untuk Nadia Putri (Sangat Lancar)" },
        { id: "LOG-02", waktu: "Hari ini, 16:05", aktor: "Ustadzah Aisyah", aksi: "Mencatat kehadiran Mengaji untuk Ahmad Fauzan (Hadir)" },
        { id: "LOG-03", waktu: "Baru saja", aktor: "Ibu Rina Marlina", aksi: "Mengajukan pendaftaran murid baru Arka Pratama Putra (MRD-005)" }
      ]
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
      id: `LOG-${Date.now()}`,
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
