window.SavePelajaran = {
  STORAGE_KEY: "tholabul_ilmi_pelajaran_v1",
  defaultData() {
    return [
      { id: "PLJ-01", kategori: "Mengaji", subJenis: "Iqro", nama: "Iqro Jilid 1 - 6", aktif: true },
      { id: "PLJ-02", kategori: "Mengaji", subJenis: "Al-Qur'an", nama: "Al-Qur'an (Tilawah & Tahfidz)", aktif: true },
      { id: "PLJ-03", kategori: "Les Membaca", subJenis: "Les Membaca", nama: "Les Membaca (Tahap 1 - 5)", aktif: true }
    ];
  },
  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : this.defaultData();
    } catch (e) {
      return this.defaultData();
    }
  },
  save(list, skipCloud = false) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
    if (!skipCloud && window.RealtimeSync) window.RealtimeSync.pushState({ pelajaran: list });
  },
  tambah(kategori, subJenis, nama) {
    const list = this.load();
    list.push({ id: `PLJ-${String(list.length + 1).padStart(2, "0")}`, kategori, subJenis, nama: nama.trim(), aktif: true });
    this.save(list);
    return list;
  },
  toggleAktif(id) {
    const list = this.load().map(item => item.id === id ? { ...item, aktif: !item.aktif } : item);
    this.save(list);
    return list;
  }
};
