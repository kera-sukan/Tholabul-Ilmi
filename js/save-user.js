window.SaveUser = {
  STORAGE_KEY: "tholabul_ilmi_users_v1",
  defaultData() {
    return {
      users: [
        { id: "ADM01", pin: "1234", role: "admin", nama: "Ustadz Ridwan (Admin)", hp: "081234567890", status: "aktif" },
        { id: "GRU01", pin: "1234", role: "guru", nama: "Ustadzah Aisyah", hp: "081298765432", status: "aktif" },
        { id: "WLI02", pin: "1234", role: "wali", nama: "Ibu Siti Aminah", statusWali: "Ibu", hp: "085711223344", muridId: "MRD-002", status: "aktif" },
        { id: "WLI03", pin: "1234", role: "wali", nama: "Bapak Budi Santoso", statusWali: "Bapak", hp: "085755667788", muridId: "MRD-003", status: "aktif" }
      ],
      murid: [
        { id: "MRD-002", nama: "Zaidan Al-Fatih", kelasSekolah: "Kelas 2 - SDIT Al-Hikmah", kelompokId: "KLP-01", pelajaran: ["Mengaji"], waliId: "WLI02", namaWali: "Ibu Siti Aminah", hpWali: "085711223344", status: "aktif" },
        { id: "MRD-003", nama: "Nadia Putri", kelasSekolah: "TK B - TK Pertiwi", kelompokId: "KLP-02", pelajaran: ["Les Membaca"], waliId: "WLI03", namaWali: "Bapak Budi Santoso", hpWali: "085755667788", status: "aktif" },
        { id: "MRD-004", nama: "Fatimah Az-Zahra", kelasSekolah: "Kelas 3 - SDN 01", kelompokId: "KLP-01", pelajaran: ["Mengaji", "Les Membaca"], waliId: "WLI02", namaWali: "Ibu Siti Aminah", hpWali: "085711223344", status: "aktif" }
      ],
      pendaftaranPending: [],
      kelompok: [
        { id: "KLP-01", nama: "Kelompok Al-Fatih (Sore)", waktu: "Senin - Kamis, 16.00 - 17.15" },
        { id: "KLP-02", nama: "Kelompok Ceria Baca", waktu: "Selasa & Jumat, 15.30 - 16.45" }
      ]
    };
  },
  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : this.defaultData();
    } catch (e) {
      return this.defaultData();
    }
  },
  save(data, skipCloud = false) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    if (!skipCloud && window.RealtimeSync) window.RealtimeSync.pushState({ userData: data });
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
    return idMurid;
  },
  terimaPendaftar(regId) {
    const db = this.load();
    const item = db.pendaftaranPending.find(r => r.id === regId);
    if (!item) return;
    const waliId = `WLI-${String(db.users.length + 1).padStart(2, "0")}`;
    db.users.push({ id: waliId, pin: "1234", role: "wali", nama: item.namaWali, statusWali: item.statusWali, hp: item.hp, muridId: item.idMurid, status: "aktif" });
    db.murid.push({ id: item.idMurid, nama: item.namaMurid, kelasSekolah: item.kelasSekolah, kelompokId: db.kelompok[0]?.id || "", pelajaran: item.pelajaran, waliId, namaWali: item.namaWali, hpWali: item.hp, status: "aktif" });
    db.pendaftaranPending = db.pendaftaranPending.filter(r => r.id !== regId);
    this.save(db);
  },
  daftarLangsungAdmin(payload) {
    const db = this.load();
    const idMurid = this.generateNextMuridId();
    let waliId = payload.existingWaliId;
    let namaWali = payload.namaWali;
    let hpWali = payload.hpWali;
    if (!waliId) {
      waliId = `WLI-${String(db.users.length + 1).padStart(2, "0")}`;
      db.users.push({ id: waliId, pin: "1234", role: "wali", nama: namaWali, statusWali: "Wali", hp: hpWali, muridId: idMurid, status: "aktif" });
    } else {
      const w = db.users.find(u => u.id === waliId);
      if (w) { namaWali = w.nama; hpWali = w.hp; }
    }
    db.murid.push({ id: idMurid, nama: payload.namaMurid, kelasSekolah: payload.kelasSekolah, kelompokId: payload.kelompokId, pelajaran: payload.pelajaran, waliId, namaWali, hpWali, status: "aktif" });
    this.save(db);
    return idMurid;
  },
  updateUser(userId, updatedFields) {
    const db = this.load();
    db.users = db.users.map(u => u.id === userId ? { ...u, ...updatedFields } : u);
    this.save(db);
  },
  tambahKelompok(nama, waktu) {
    const db = this.load();
    db.kelompok.push({ id: `KLP-${String(db.kelompok.length + 1).padStart(2, "0")}`, nama, waktu });
    this.save(db);
  }
};
