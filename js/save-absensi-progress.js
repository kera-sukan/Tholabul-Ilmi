window.SaveAkademik = {
  STORAGE_KEY: "tholabul_ilmi_akademik_v1",
  defaultData() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      absensi: [
        { tanggal: today, muridId: "MRD-002", pelajaran: "Mengaji", status: "Hadir", keterangan: "" },
        { tanggal: today, muridId: "MRD-003", pelajaran: "Les Membaca", status: "Hadir", keterangan: "" }
      ],
      progress: [
        { id: "PRG-01", tanggal: today, muridId: "MRD-002", pelajaran: "Mengaji", subJenis: "Iqro", detail1: "Iqro Jilid 3", detail2: "Halaman 14", kelancaran: "Lancar", catatan: "Makhraj huruf sudah jelas." },
        { id: "PRG-02", tanggal: today, muridId: "MRD-003", pelajaran: "Les Membaca", subJenis: "Les Membaca", detail1: "Tahap 2 (Suku Kata Terbuka)", detail2: "Halaman 8", kelancaran: "Sangat Lancar", catatan: "Sudah lancar membaca dua suku kata." }
      ],
      notifikasi: [
        { id: "NTF-01", kategori: "Sistem", judul: "Sistem Online Aktif", pesan: "Tholabul Ilmi siap digunakan secara realtime.", waktu: "Baru saja", dibaca: false }
      ],
      riwayatAktivitas: [
        { id: "ACT-01", waktu: today, aktor: "ADM01", aksi: "Inisialisasi sistem Tholabul Ilmi" }
      ]
    };
  },
  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const base = this.defaultData();
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return { ...base, ...parsed };
    } catch (e) {
      return this.defaultData();
    }
  },
  save(data, skipCloud = false) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    if (!skipCloud && window.RealtimeSync) window.RealtimeSync.pushState({ akademik: data });
  },
  catatLog(aktor, aksi) {
    const db = this.load();
    db.riwayatAktivitas.unshift({ id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, waktu: new Date().toLocaleString("id-ID"), aktor, aksi });
    this.save(db);
  },
  rekapPenilaian(progressList = []) {
    const counts = {
      "Sangat Lancar": 0,
      "Lancar": 0,
      "Perlu Latihan Ulang": 0
    };
    progressList.forEach(p => {
      if (counts[p.kelancaran] !== undefined) counts[p.kelancaran] += 1;
    });
    const total = progressList.length;
    const skorLancar = counts["Sangat Lancar"] + counts["Lancar"];
    const persen = total > 0 ? Math.round((skorLancar / total) * 100) : 0;
    return { counts, total, persen };
  },
  rekapAbsensiMurid(muridIds = []) {
    const db = this.load();
    const rekap = { Hadir: 0, Izin: 0, Sakit: 0, Alfa: 0 };
    db.absensi.forEach(a => {
      if (muridIds.includes(a.muridId) && rekap[a.status] !== undefined) {
        rekap[a.status] += 1;
      }
    });
    return rekap;
  },
  simpanBatchAbsen(tanggal, pelajaran, recordsMap, keteranganMap = {}, aktor = "ADMIN") {
    const db = this.load();
    Object.entries(recordsMap).forEach(([muridId, status]) => {
      if (!status || status === "Belum Diabsen") return;
      const ket = (keteranganMap[muridId] || "").trim();
      const idx = db.absensi.findIndex(a => a.tanggal === tanggal && a.muridId === muridId && a.pelajaran === pelajaran);
      if (idx >= 0) {
        db.absensi[idx].status = status;
        db.absensi[idx].keterangan = ket;
      } else {
        db.absensi.push({ tanggal, muridId, pelajaran, status, keterangan: ket });
      }
    });
    db.riwayatAktivitas.unshift({
      id: `ACT-${Date.now()}`,
      waktu: new Date().toLocaleString("id-ID"),
      aktor,
      aksi: `Simpan absensi ${pelajaran} tanggal ${tanggal}`
    });
    this.save(db);
  },
  tambahProgress(entry, aktor = "GURU") {
    const db = this.load();
    db.progress.unshift({ id: `PRG-${Date.now()}`, tanggal: new Date().toISOString().slice(0, 10), ...entry });
    db.notifikasi.unshift({
      id: `NTF-${Date.now()}`,
      kategori: "Laporan",
      judul: `Laporan ${entry.pelajaran} Baru`,
      pesan: `${entry.namaMurid}: ${entry.detail1} (${entry.detail2}) - ${entry.kelancaran}`,
      waktu: "Baru saja",
      dibaca: false
    });
    db.riwayatAktivitas.unshift({
      id: `ACT-${Date.now() + 1}`,
      waktu: new Date().toLocaleString("id-ID"),
      aktor,
      aksi: `Input progress ${entry.namaMurid} (${entry.detail1})`
    });
    this.save(db);
  }
};
