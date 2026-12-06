window.SaveUser = {
  STORAGE_KEY: "tholabul_ilmi_users_v1",
  defaultData() {
    return {
      lembaga: {
        namaLembaga: "Rumah Belajar Tholabul Ilmi",
        tahunAjaran: "2026/2027",
        hariJam: "Senin - Jumat, 15.30 - 17.30 WIB",
        aturanPenilaian: "Sangat Lancar / Lancar / Perlu Latihan Ulang",
        formatLaporan: "Ringkasan Harian + Catatan Pengajar",
        notifikasiLembaga: true
      },
      users: [
        { id: "ADM01", pin: "1234", password: "admin123", role: "admin", nama: "Ustadz Ridwan", jabatan: "Kepala / Admin Lembaga", hp: "081234567890", email: "admin@tholabulilmi.id", status: "aktif" },
        { id: "GRU01", pin: "1234", password: "guru123", role: "guru", nama: "Ustadzah Aisyah", jabatan: "Guru Mengaji & Les Baca", hp: "081298765432", email: "aisyah@tholabulilmi.id", status: "aktif" },
        { id: "WLI02", pin: "1234", password: "wali123", role: "wali", nama: "Ibu Siti Aminah", jabatan: "Orang Tua / Ibu", statusWali: "Ibu", hp: "085711223344", email: "siti@example.com", muridId: "MRD-002", status: "aktif" },
        { id: "WLI03", pin: "1234", password: "wali123", role: "wali", nama: "Bapak Budi Santoso", jabatan: "Orang Tua / Bapak", statusWali: "Bapak", hp: "085755667788", email: "budi@example.com", muridId: "MRD-003", status: "aktif" }
      ],
      murid: [
        { id: "MRD-002", nama: "Zaidan Al-Fatih", kelasSekolah: "Kelas 2 - SDIT Al-Hikmah", kelompokId: "KLP-01", guruId: "GRU01", pelajaran: ["Mengaji"], waliId: "WLI02", namaWali: "Ibu Siti Aminah", hpWali: "085711223344", status: "aktif" },
        { id: "MRD-003", nama: "Nadia Putri", kelasSekolah: "TK B - TK Pertiwi", kelompokId: "KLP-02", guruId: "GRU01", pelajaran: ["Les Membaca"], waliId: "WLI03", namaWali: "Bapak Budi Santoso", hpWali: "085755667788", status: "aktif" },
        { id: "MRD-004", nama: "Fatimah Az-Zahra", kelasSekolah: "Kelas 3 - SDN 01", kelompokId: "KLP-01", guruId: "GRU01", pelajaran: ["Mengaji", "Les Membaca"], waliId: "WLI02", namaWali: "Ibu Siti Aminah", hpWali: "085711223344", status: "aktif" }
      ],
      pendaftaranPending: [],
      kelompok: [
        { id: "KLP-01", nama: "Kelompok Al-Fatih (Sore)", waktu: "Senin - Kamis, 16.00 - 17.15" },
        { id: "KLP-02", nama: "Kelompok Ceria Baca", waktu: "Selasa & Jumat, 15.30 - 16.45" }
      ]
    };
  },
  isAdmin() {
    const u = window.AppController && window.AppController.currentUser;
    return Boolean(u && u.role === "admin");
  },
  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const base = this.defaultData();
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return { ...base, ...parsed, lembaga: { ...base.lembaga, ...(parsed.lembaga || {}) } };
    } catch (e) {
      return this.defaultData();
    }
  },
  save(data, skipCloud = false) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    if (!skipCloud && window.RealtimeSync) window.RealtimeSync.pushState({ userData: data });
  },
  updateLembaga(fields) {
    if (!this.isAdmin()) return false;
    const db = this.load();
    db.lembaga = { ...db.lembaga, ...fields };
    this.save(db);
    return true;
  },
  generateNextMuridId() {
    const db = this.load();
    return `MRD-${String(db.murid.length + db.pendaftaranPending.length + 2).padStart(3, "0")}`;
  },
  daftarMandiri(payload) {
    const db = this.load();
    const idMurid = this.generateNextMuridId();
    db.pendaftaranPending.push({
      id: `REG-${Date.now()}`,
      namaWali: payload.namaWali,
      statusWali: payload.statusWali,
      namaMurid: payload.namaMurid,
      idMurid,
      kelasSekolah: payload.kelasSekolah,
      pelajaran: payload.pelajaran,
      hp: payload.hp,
      status: "Menunggu Penerimaan Admin",
      waktuDaftar: new Date().toLocaleDateString("id-ID")
    });
    this.save(db);
    if (window.SaveAkademik) {
      window.SaveAkademik.catatLog("PENDAFTARAN", `Pengajuan pendaftaran baru: ${payload.namaMurid} (${idMurid})`);
    }
    return idMurid;
  },
  terimaPendaftar(regId) {
    if (!this.isAdmin()) return false;
    const db = this.load();
    const item = db.pendaftaranPending.find(r => r.id === regId);
    if (!item) return false;
    const waliId = `WLI-${String(db.users.length + 1).padStart(2, "0")}`;
    db.users.push({
      id: waliId, pin: "1234", password: "wali123", role: "wali",
      nama: item.namaWali, jabatan: `Orang Tua / ${item.statusWali}`, statusWali: item.statusWali,
      hp: item.hp, email: "", muridId: item.idMurid, status: "aktif"
    });
    db.murid.push({
      id: item.idMurid, nama: item.namaMurid, kelasSekolah: item.kelasSekolah,
      kelompokId: db.kelompok[0]?.id || "", guruId: "GRU01", pelajaran: item.pelajaran,
      waliId, namaWali: item.namaWali, hpWali: item.hp, status: "aktif"
    });
    db.pendaftaranPending = db.pendaftaranPending.filter(r => r.id !== regId);
    this.save(db);
    if (window.SaveAkademik) {
      window.SaveAkademik.catatLog("ADMIN", `Menyetujui pendaftaran murid ${item.namaMurid} (${item.idMurid})`);
    }
    return true;
  },
  tolakPendaftar(regId) {
    if (!this.isAdmin()) return false;
    const db = this.load();
    const item = db.pendaftaranPending.find(r => r.id === regId);
    db.pendaftaranPending = db.pendaftaranPending.filter(r => r.id !== regId);
    this.save(db);
    if (window.SaveAkademik && item) {
      window.SaveAkademik.catatLog("ADMIN", `Menolak pendaftaran murid ${item.namaMurid} (${item.idMurid})`);
    }
    return true;
  },
  daftarLangsungAdmin(payload) {
    if (!this.isAdmin()) return null;
    const db = this.load();
    const idMurid = this.generateNextMuridId();
    let waliId = payload.existingWaliId;
    let namaWali = payload.namaWali;
    let hpWali = payload.hpWali;
    if (!waliId) {
      waliId = `WLI-${String(db.users.length + 1).padStart(2, "0")}`;
      db.users.push({
        id: waliId, pin: "1234", password: "wali123", role: "wali",
        nama: namaWali, jabatan: "Orang Tua / Wali", statusWali: "Wali",
        hp: hpWali, email: "", muridId: idMurid, status: "aktif"
      });
    } else {
      const w = db.users.find(u => u.id === waliId);
      if (w) { namaWali = w.nama; hpWali = w.hp; }
    }
    db.murid.push({
      id: idMurid, nama: payload.namaMurid, kelasSekolah: payload.kelasSekolah,
      kelompokId: payload.kelompokId, guruId: "GRU01", pelajaran: payload.pelajaran,
      waliId, namaWali, hpWali, status: "aktif"
    });
    this.save(db);
    if (window.SaveAkademik) {
      window.SaveAkademik.catatLog("ADMIN", `Mendaftarkan murid langsung: ${payload.namaMurid} (${idMurid})`);
    }
    return idMurid;
  },
  updateUser(userId, updatedFields) {
    const actor = window.AppController && window.AppController.currentUser;
    if (!actor) return false;
    if (actor.role !== "admin" && actor.id !== userId) return false;
    const db = this.load();
    db.users = db.users.map(u => u.id === userId ? { ...u, ...updatedFields } : u);
    this.save(db);
    if (window.SaveAkademik) {
      window.SaveAkademik.catatLog(actor.id, `Memperbarui data akun pengguna ${userId}`);
    }
    return true;
  },
  tambahKelompok(nama, waktu) {
    if (!this.isAdmin()) return false;
    const db = this.load();
    db.kelompok.push({ id: `KLP-${String(db.kelompok.length + 1).padStart(2, "0")}`, nama, waktu });
    this.save(db);
    if (window.SaveAkademik) {
      window.SaveAkademik.catatLog("ADMIN", `Menambahkan kelompok belajar: ${nama}`);
    }
    return true;
  }
};
