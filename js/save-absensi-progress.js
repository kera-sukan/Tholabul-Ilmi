window.SaveAkademik = {
  STORAGE_KEY: "tholabul_ilmi_akademik_v1",
  defaultData() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      absensi: [
        { tanggal: today, muridId: "MRD-002", pelajaran: "Mengaji", status: "Hadir" },
        { tanggal: today, muridId: "MRD-003", pelajaran: "Les Membaca", status: "Hadir" }
      ],
      progress: [
        { id: "PRG-01", tanggal: today, muridId: "MRD-002", pelajaran: "Mengaji", subJenis: "Iqro", detail1: "Iqro Jilid 3", detail2: "Halaman 14", kelancaran: "Lancar", catatan: "Makhraj huruf sudah jelas." },
        { id: "PRG-02", tanggal: today, muridId: "MRD-003", pelajaran: "Les Membaca", subJenis: "Les Membaca", detail1: "Tahap 2 (Suku Kata Terbuka)", detail2: "Halaman 8", kelancaran: "Sangat Lancar", catatan: "Sudah lancar membaca dua suku kata." }
      ],
      notifikasi: [
        { id: "NTF-01", judul: "Sistem Online Aktif", pesan: "Tholabul Ilmi siap digunakan secara realtime.", waktu: "Baru saja", dibaca: false }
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
    if (!skipCloud && window.RealtimeSync) window.RealtimeSync.pushState({ akademik: data });
  },
  catatAbsen(tanggal, muridId, pelajaran, status) {
    const db = this.load();
    const idx = db.absensi.findIndex(a => a.tanggal === tanggal && a.muridId === muridId && a.pelajaran === pelajaran);
    if (idx >= 0) db.absensi[idx].status = status;
    else db.absensi.push({ tanggal, muridId, pelajaran, status });
    this.save(db);
  },
  tambahProgress(entry) {
    const db = this.load();
    db.progress.unshift({ id: `PRG-${Date.now()}`, tanggal: new Date().toISOString().slice(0, 10), ...entry });
    db.notifikasi.unshift({
      id: `NTF-${Date.now()}`,
      judul: `Laporan ${entry.pelajaran} Baru`,
      pesan: `${entry.namaMurid}: ${entry.detail1} (${entry.detail2}) - ${entry.kelancaran}`,
      waktu: "Baru saja",
      dibaca: false
    });
    this.save(db);
  }
};
