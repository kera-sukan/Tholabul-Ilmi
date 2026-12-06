window.SaveFitur = {
  STORAGE_KEY: "tholabul_ilmi_fitur_v1",
  defaultData() {
    return {
      guru_input_progress: true,
      guru_kirim_wa: true,
      guru_edit_absensi: true,
      wali_lihat_absensi: true,
      wali_lihat_progress: true,
      wali_edit_profil: false,
      pref_ringkas_beranda: false,
      pref_notifikasi_suara: true
    };
  },
  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? { ...this.defaultData(), ...JSON.parse(raw) } : this.defaultData();
    } catch (e) {
      return this.defaultData();
    }
  },
  save(fiturObj, skipCloud = false) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(fiturObj));
    if (!skipCloud && window.RealtimeSync) window.RealtimeSync.pushState({ fitur: fiturObj });
  },
  toggle(key) {
    const current = this.load();
    current[key] = !current[key];
    this.save(current);
    return current;
  }
};
