const AdminModals = {
  openSettingModal() {
    const lembaga = DB.loadLembaga();
    const pref = DB.loadPref();

    if (App.user.role === "admin") {
      App.openModal("Setting Lembaga & Sistem (Admin)", `
        <div class="space-y-4 text-xs">
          <form onsubmit="AdminModals.handleSaveSettingLembaga(event)" class="space-y-2.5">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#1E6BFF]">1. Identitas &amp; Operasional Lembaga</div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Lembaga</label>
              <input id="set-nama-lembaga" type="text" required value="${lembaga.nama}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Alamat Lembaga</label>
              <input id="set-alamat-lembaga" type="text" required value="${lembaga.alamat}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-semibold" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1">Tahun Ajaran</label>
                <input id="set-ta" type="text" required value="${lembaga.tahunAjaran}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1">No. WA Admin</label>
                <input id="set-wa" type="text" required value="${lembaga.waAdmin}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Hari &amp; Jam Pembelajaran</label>
              <input id="set-jam" type="text" required value="${lembaga.hariJam}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-semibold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Kriteria Penilaian</label>
              <input id="set-kriteria" type="text" required value="${lembaga.kriteriaPenilaian}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-semibold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Konfigurasi Laporan</label>
              <input id="set-laporan" type="text" required value="${lembaga.formatLaporan}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-semibold" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">
              Simpan Pengaturan Lembaga
            </button>
          </form>

          <div class="pt-3 border-t border-slate-100 space-y-2">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#1E6BFF]">2. Program, Kelompok, Kurikulum &amp; Hak Akses</div>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="App.closeModal(); AdminModals.openModulPelajaran();" class="p-2.5 rounded-xl bg-[#EBF3FF] text-[#1E6BFF] font-bold text-left">
                Program &amp; Materi
              </button>
              <button onclick="App.closeModal(); AdminModals.openModulKelompok();" class="p-2.5 rounded-xl bg-[#E6F9F1] text-emerald-700 font-bold text-left">
                Kelompok Belajar
              </button>
              <button onclick="App.closeModal(); AdminModals.openModulHakAkses();" class="p-2.5 rounded-xl bg-[#F3EEFF] text-purple-700 font-bold text-left">
                Hak Akses Fitur
              </button>
              <button onclick="App.closeModal(); AdminModals.openModulPengumuman();" class="p-2.5 rounded-xl bg-[#FFF7E6] text-amber-700 font-bold text-left">
                Notifikasi Lembaga
              </button>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100">
            <div class="p-3 rounded-2xl bg-[#E6F9F1] border border-emerald-200 space-y-1">
              <div class="font-extrabold text-emerald-900">Info Sistem &amp; Database</div>
              <div class="text-[11px] text-emerald-700">Status: <strong>Online Otomatis</strong> (Realtime Multi-Tab &amp; Local Persistence aktif tanpa input manual JSON).</div>
            </div>
          </div>
        </div>
      `);
    } else {
      App.openModal("Preferensi Pribadi", `
        <div class="space-y-3 text-xs">
          <p class="text-slate-500">Pengaturan pribadi yang diizinkan untuk akun ${App.user.role === 'guru' ? 'Guru' : 'Orang Tua'}:</p>
          <div class="flex items-center justify-between p-3 rounded-2xl bg-[#F5F8FF]">
            <span class="font-bold text-slate-800">Pengingat Jadwal Pembelajaran</span>
            <button onclick="App.togglePref('notifJadwal'); AdminModals.openSettingModal();" class="px-3 py-1 rounded-full text-[10.5px] font-extrabold ${pref.notifJadwal ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}">
              ${pref.notifJadwal ? 'AKTIF' : 'NONAKTIF'}
            </button>
          </div>
          <div class="flex items-center justify-between p-3 rounded-2xl bg-[#F5F8FF]">
            <span class="font-bold text-slate-800">Notifikasi Laporan Progress</span>
            <button onclick="App.togglePref('notifLaporan'); AdminModals.openSettingModal();" class="px-3 py-1 rounded-full text-[10.5px] font-extrabold ${pref.notifLaporan ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}">
              ${pref.notifLaporan ? 'AKTIF' : 'NONAKTIF'}
            </button>
          </div>
          <div class="flex items-center justify-between p-3 rounded-2xl bg-[#F5F8FF]">
            <span class="font-bold text-slate-800">Ukuran Teks Lebih Besar</span>
            <button onclick="App.togglePref('textLarge'); AdminModals.openSettingModal();" class="px-3 py-1 rounded-full text-[10.5px] font-extrabold ${pref.textLarge ? 'bg-[#1E6BFF] text-white' : 'bg-slate-300 text-slate-700'}">
              ${pref.textLarge ? 'BESAR' : 'NORMAL'}
            </button>
          </div>
        </div>
      `);
    }
  },

  handleSaveSettingLembaga(e) {
    e.preventDefault();
    const lembaga = DB.loadLembaga();
    lembaga.nama = document.getElementById("set-nama-lembaga").value.trim();
    lembaga.alamat = document.getElementById("set-alamat-lembaga").value.trim();
    lembaga.tahunAjaran = document.getElementById("set-ta").value.trim();
    lembaga.waAdmin = document.getElementById("set-wa").value.trim();
    lembaga.hariJam = document.getElementById("set-jam").value.trim();
    lembaga.kriteriaPenilaian = document.getElementById("set-kriteria").value.trim();
    lembaga.formatLaporan = document.getElementById("set-laporan").value.trim();
    DB.saveLembaga(lembaga);
    DB.logAktivitas(App.user.nama, "Memperbarui pengaturan identitas & operasional lembaga");
    App.closeModal();
    App.render(false);
    App.toast("Pengaturan lembaga berhasil disimpan!", "emerald");
  },

  openModulPersetujuan() {
    const db = DB.loadUsers();
    App.openModal("Persetujuan Pendaftaran Murid", `
      <div class="space-y-3 text-xs">
        ${db.pendaftaranPending.length === 0 ? `
          <p class="text-slate-400 text-center py-6">Tidak ada pendaftaran yang menunggu persetujuan.</p>
        ` : db.pendaftaranPending.map(p => `
          <div class="p-3.5 rounded-2xl bg-[#F5F8FF] border border-blue-100 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="font-extrabold text-slate-900">${p.namaMurid}</span>
              <span class="px-2 py-0.5 rounded-full bg-white text-[#1E6BFF] text-[10px] font-extrabold border border-blue-100">${p.idMurid}</span>
            </div>
            <div class="text-[11px] text-slate-600">Wali: <strong>${p.namaWali}</strong> (${p.statusWali}) • ${p.hp}</div>
            <div class="text-[11px] text-slate-500">${p.kelasSekolah} • Program: <strong>${p.pelajaran.join(", ")}</strong></div>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="AdminModals.approvePending('${p.id}')" class="py-2 rounded-xl bg-emerald-600 text-white font-extrabold">Setujui</button>
              <button onclick="AdminModals.rejectPending('${p.id}')" class="py-2 rounded-xl bg-white text-rose-600 border border-rose-200 font-extrabold">Tolak</button>
            </div>
          </div>
        `).join("")}
      </div>
    `);
  },

  approvePending(regId) {
    const db = DB.loadUsers();
    const item = db.pendaftaranPending.find(r => r.id === regId);
    if (!item) return;

    const waliId = `WLI-${String(db.users.length + 1).padStart(2, "0")}`;
    db.users.push({
      id: waliId,
      pin: "1234",
      password: "wali123",
      role: "wali",
      nama: item.namaWali,
      statusWali: item.statusWali,
      jabatan: `Wali Murid • ${item.namaMurid}`,
      hp: item.hp,
      email: "-",
      muridId: item.idMurid,
      status: "aktif"
    });
    db.murid.push({
      id: item.idMurid,
      nama: item.namaMurid,
      kelasSekolah: item.kelasSekolah,
      kelompokId: db.kelompok[0]?.id || "KLP-01",
      guruId: "GRU01",
      pelajaran: item.pelajaran,
      waliId,
      namaWali: item.namaWali,
      hpWali: item.hp,
      status: "aktif"
    });
    db.pendaftaranPending = db.pendaftaranPending.filter(r => r.id !== regId);
    DB.saveUsers(db);
    DB.logAktivitas(App.user.nama, `Menyetujui pendaftaran ${item.namaMurid} (${item.idMurid})`);
    App.closeModal();
    App.render(false);
    App.toast(`Disetujui! Akun Orang Tua: ${waliId} (PIN: 1234)`, "emerald");
  },

  rejectPending(regId) {
    const db = DB.loadUsers();
    const item = db.pendaftaranPending.find(r => r.id === regId);
    db.pendaftaranPending = db.pendaftaranPending.filter(r => r.id !== regId);
    DB.saveUsers(db);
    if (item) DB.logAktivitas(App.user.nama, `Menolak pendaftaran ${item.namaMurid}`);
    App.closeModal();
    App.render(false);
    App.toast("Antrean pendaftaran dihapus.", "amber");
  },

  openModulDaftarMurid() {
    const db = DB.loadUsers();
    const nextId = DB.nextMuridId();
    App.openModal("Tambah Murid Baru (Admin)", `
      <form onsubmit="AdminModals.handleAdminDaftarMurid(event)" class="space-y-3 text-xs">
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Pilih Wali Terdaftar / Input Baru</label>
          <select id="adm-wali-sel" onchange="document.getElementById('adm-wali-new-box').style.display = this.value ? 'none' : 'grid'" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
            <option value="">+ Tambah Wali Baru</option>
            ${db.users.filter(u => u.role === "wali").map(w => `<option value="${w.id}">${w.nama} (${w.hp})</option>`).join("")}
          </select>
        </div>
        <div id="adm-wali-new-box" class="grid grid-cols-2 gap-2">
          <input id="adm-wali-nama" type="text" placeholder="Nama Wali Baru" class="px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
          <input id="adm-wali-hp" type="tel" placeholder="No. HP Wali" class="px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div class="col-span-2">
            <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Murid</label>
            <input id="adm-murid-nama" type="text" required placeholder="Nama Lengkap" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-700 mb-1">ID Otomatis</label>
            <input type="text" value="${nextId}" readonly class="w-full px-2.5 py-2 rounded-xl bg-blue-50 border border-blue-200 font-extrabold text-[#1E6BFF]" />
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Kelas - Sekolah</label>
          <input id="adm-murid-kelas" type="text" required placeholder="Contoh: Kelas 3A - SDIT Melati" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Kelompok Belajar</label>
          <select id="adm-murid-kelompok" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
            ${db.kelompok.map(k => `<option value="${k.id}">${k.nama}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Pelajaran</label>
          <div class="grid grid-cols-2 gap-2">
            <label class="flex items-center gap-2 p-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
              <input type="checkbox" name="adm-murid-plj" value="Mengaji" checked class="accent-[#1E6BFF]" /> Mengaji
            </label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
              <input type="checkbox" name="adm-murid-plj" value="Les Membaca" class="accent-[#1E6BFF]" /> Les Membaca
            </label>
          </div>
        </div>
        <button type="submit" class="w-full py-3 rounded-2xl bg-[#1E6BFF] text-white font-extrabold">Simpan &amp; Aktifkan Murid</button>
      </form>
    `);
  },

  handleAdminDaftarMurid(e) {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll("input[name='adm-murid-plj']:checked")).map(c => c.value);
    if (checked.length === 0) {
      App.toast("Pilih minimal 1 pelajaran.", "amber");
      return;
    }
    const db = DB.loadUsers();
    const idMurid = DB.nextMuridId();
    let waliId = document.getElementById("adm-wali-sel").value;
    let namaWali = document.getElementById("adm-wali-nama").value.trim();
    let hpWali = document.getElementById("adm-wali-hp").value.trim();

    if (!waliId) {
      waliId = `WLI-${String(db.users.length + 1).padStart(2, "0")}`;
      namaWali = namaWali || `Wali ${document.getElementById("adm-murid-nama").value.trim()}`;
      hpWali = hpWali || "6281200000000";
      db.users.push({
        id: waliId,
        pin: "1234",
        password: "wali123",
        role: "wali",
        nama: namaWali,
        jabatan: `Wali Murid • ${checked.join(" & ")}`,
        hp: hpWali,
        email: "-",
        muridId: idMurid,
        status: "aktif"
      });
    } else {
      const w = db.users.find(u => u.id === waliId);
      if (w) { namaWali = w.nama; hpWali = w.hp; }
    }

    const namaMurid = document.getElementById("adm-murid-nama").value.trim();
    db.murid.push({
      id: idMurid,
      nama: namaMurid,
      kelasSekolah: document.getElementById("adm-murid-kelas").value.trim(),
      kelompokId: document.getElementById("adm-murid-kelompok").value,
      guruId: "GRU01",
      pelajaran: checked,
      waliId,
      namaWali,
      hpWali,
      status: "aktif"
    });
    DB.saveUsers(db);
    DB.logAktivitas(App.user.nama, `Mendaftarkan murid baru ${namaMurid} (${idMurid})`);
    App.closeModal();
    App.render(false);
    App.toast(`Murid ${idMurid} berhasil ditambahkan!`, "emerald");
  },

  openModulDataGuru() {
    const db = DB.loadUsers();
    const gurus = db.users.filter(u => u.role === "guru");
    App.openModal("Data Guru & Pengajar", `
      <div class="space-y-2.5 text-xs">
        ${gurus.map(g => `
          <div class="p-3.5 rounded-2xl bg-[#F5F8FF] border border-blue-100 space-y-1">
            <div class="flex items-center justify-between">
              <span class="font-extrabold text-slate-900">${g.nama}</span>
              <span class="px-2 py-0.5 rounded-full bg-white text-[#1E6BFF] text-[10px] font-extrabold">${g.id}</span>
            </div>
            <div class="text-slate-600">${g.jabatan}</div>
            <div class="text-[11px] text-slate-500">HP: ${g.hp} • Kelompok: ${(g.assignedKelompok || []).join(", ")}</div>
          </div>
        `).join("")}
      </div>
    `);
  },

  openModulKelompok() {
    const db = DB.loadUsers();
    const isAdmin = App.user.role === "admin";
    App.openModal("Kelompok Belajar", `
      <div class="space-y-3 text-xs">
        ${isAdmin ? `
          <form onsubmit="AdminModals.handleTambahKelompok(event)" class="space-y-2 pb-3 border-b border-slate-100">
            <input id="klp-nama-inp" type="text" required placeholder="Nama Kelompok Baru" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            <input id="klp-waktu-inp" type="text" required placeholder="Waktu Belajar (Contoh: Senin - Rabu • 16.00)" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">Tambah Kelompok</button>
          </form>
        ` : ""}
        <div class="space-y-2">
          ${db.kelompok.map(k => `
            <div class="p-3 rounded-2xl bg-[#F5F8FF] border border-slate-100">
              <div class="font-extrabold text-slate-900">${k.nama}</div>
              <div class="text-[11px] text-[#1E6BFF] font-bold mt-0.5">${k.waktu}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `);
  },

  handleTambahKelompok(e) {
    e.preventDefault();
    const db = DB.loadUsers();
    const nama = document.getElementById("klp-nama-inp").value.trim();
    db.kelompok.push({
      id: `KLP-${String(db.kelompok.length + 1).padStart(2, "0")}`,
      nama,
      waktu: document.getElementById("klp-waktu-inp").value.trim(),
      guruId: "GRU01"
    });
    DB.saveUsers(db);
    DB.logAktivitas(App.user.nama, `Menambahkan kelompok belajar ${nama}`);
    this.openModulKelompok();
    App.toast("Kelompok belajar ditambahkan!", "emerald");
  },

  openModulAkunUser() {
    const db = DB.loadUsers();
    App.openModal("Akun Pengguna & Reset PIN", `
      <div class="space-y-2.5 text-xs">
        ${db.users.map(u => `
          <div class="p-3 rounded-2xl bg-[#F5F8FF] border border-slate-100 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-extrabold text-slate-900 truncate">${u.nama}</div>
              <div class="text-[11px] text-slate-500">ID: <strong>${u.id}</strong> • ${u.role.toUpperCase()} • PIN: <strong>${u.pin}</strong></div>
            </div>
            <button onclick="AdminModals.openEditUserModal('${u.id}')" class="px-3 py-1.5 rounded-xl bg-[#1E6BFF] text-white text-[11px] font-extrabold shrink-0">
              Edit / PIN
            </button>
          </div>
        `).join("")}
      </div>
    `);
  },

  openEditUserModal(userId) {
    const db = DB.loadUsers();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    App.openModal(`Edit User & PIN (${u.id})`, `
      <form onsubmit="AdminModals.handleSaveEditUser(event, '${u.id}')" class="space-y-3 text-xs">
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Pengguna</label>
          <input id="edit-u-nama" type="text" required value="${u.nama}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">No. Handphone</label>
          <input id="edit-u-hp" type="text" required value="${u.hp || ''}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">PIN Baru (4–6 Karakter)</label>
          <input id="edit-u-pin" type="text" minlength="4" maxlength="6" required value="${u.pin}" class="w-full px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 font-extrabold text-[#1E6BFF]" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">Simpan Perubahan</button>
      </form>
    `);
  },

  handleSaveEditUser(e, userId) {
    e.preventDefault();
    const db = DB.loadUsers();
    db.users = db.users.map(u => u.id === userId ? {
      ...u,
      nama: document.getElementById("edit-u-nama").value.trim(),
      hp: document.getElementById("edit-u-hp").value.trim(),
      pin: document.getElementById("edit-u-pin").value.trim()
    } : u);
    DB.saveUsers(db);
    DB.logAktivitas(App.user.nama, `Memperbarui akun/PIN pengguna ${userId}`);
    App.closeModal();
    App.render(false);
    App.toast("Data user & PIN diperbarui!", "emerald");
  },

  openModulHakAkses() {
    const fitur = DB.loadFitur();
    const toggles = [
      { key: "guru_input_progress", label: "Guru: Input & Simpan Penilaian Progress" },
      { key: "guru_kirim_wa", label: "Guru: Kirim Laporan ke WhatsApp Wali" },
      { key: "guru_edit_absensi", label: "Guru: Isi & Ubah Kehadiran Harian" },
      { key: "wali_lihat_absensi", label: "Orang Tua: Lihat Riwayat Absensi Anak" },
      { key: "wali_lihat_progress", label: "Orang Tua: Lihat Laporan Progress Anak" }
    ];
    App.openModal("Hak Akses Fitur Guru & Orang Tua", `
      <div class="space-y-2.5 text-xs">
        ${toggles.map(t => `
          <div class="flex items-center justify-between p-3 rounded-2xl bg-[#F5F8FF] border border-slate-100 gap-2">
            <span class="font-bold text-slate-800">${t.label}</span>
            <button onclick="AdminModals.toggleFitur('${t.key}'); AdminModals.openModulHakAkses();" class="px-3 py-1 rounded-full text-[10.5px] font-extrabold ${fitur[t.key] ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}">
              ${fitur[t.key] ? "AKTIF" : "NONAKTIF"}
            </button>
          </div>
        `).join("")}
      </div>
    `);
  },

  toggleFitur(key) {
    const f = DB.loadFitur();
    f[key] = !f[key];
    DB.saveFitur(f);
    DB.logAktivitas(App.user.nama, `Mengubah hak akses fitur (${key} = ${f[key] ? 'AKTIF' : 'NONAKTIF'})`);
    App.render(false);
  },

  openModulPelajaran() {
    const list = DB.loadPelajaran();
    const isAdmin = App.user.role === "admin";
    App.openModal("Materi & Kurikulum Pembelajaran", `
      <div class="space-y-3 text-xs">
        ${isAdmin ? `
          <form onsubmit="AdminModals.handleTambahPelajaran(event)" class="space-y-2 pb-3 border-b border-slate-100">
            <div class="grid grid-cols-2 gap-2">
              <select id="plj-kat-inp" class="px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
                <option value="Mengaji">Mengaji</option>
                <option value="Les Membaca">Les Membaca</option>
              </select>
              <input id="plj-sub-inp" type="text" required placeholder="Sub (Iqro / Al-Qur'an)" class="px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            </div>
            <input id="plj-nama-inp" type="text" required placeholder="Nama Materi / Tingkatan" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">Tambah Materi Pelajaran</button>
          </form>
        ` : ""}
        <div class="space-y-2">
          ${list.map(pl => `
            <div class="p-3 rounded-2xl bg-[#F5F8FF] border border-slate-100 flex items-center justify-between gap-2">
              <div>
                <div class="font-extrabold text-slate-900">${pl.nama}</div>
                <div class="text-[10.5px] text-slate-500">${pl.kategori} • ${pl.subJenis}</div>
                ${pl.target ? `<div class="text-[10.5px] text-slate-600 mt-0.5">${pl.target}</div>` : ""}
              </div>
              ${isAdmin ? `
                <button onclick="AdminModals.togglePelajaran('${pl.id}'); AdminModals.openModulPelajaran();" class="px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 ${pl.aktif ? 'bg-[#E6F9F1] text-emerald-700' : 'bg-slate-200 text-slate-600'}">
                  ${pl.aktif ? "Aktif" : "Nonaktif"}
                </button>
              ` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    `);
  },

  handleTambahPelajaran(e) {
    e.preventDefault();
    const list = DB.loadPelajaran();
    const nama = document.getElementById("plj-nama-inp").value.trim();
    list.push({
      id: `PLJ-${String(list.length + 1).padStart(2, "0")}`,
      kategori: document.getElementById("plj-kat-inp").value,
      subJenis: document.getElementById("plj-sub-inp").value.trim(),
      nama,
      target: "Materi pembelajaran aktif",
      aktif: true
    });
    DB.savePelajaran(list);
    DB.logAktivitas(App.user.nama, `Menambahkan materi pelajaran ${nama}`);
    this.openModulPelajaran();
    App.toast("Materi pelajaran ditambahkan!", "emerald");
  },

  togglePelajaran(id) {
    const list = DB.loadPelajaran().map(p => p.id === id ? { ...p, aktif: !p.aktif } : p);
    DB.savePelajaran(list);
  },

  openModulInputProgress() {
    const fitur = DB.loadFitur();
    if (App.user.role === "guru" && !fitur.guru_input_progress) {
      App.toast("Fitur input penilaian sedang dinonaktifkan oleh Admin.", "amber");
      return;
    }
    const scopedMurid = App.getScopedMurid();
    const activeMurid = scopedMurid.find(m => m.id === App.selectedMuridId) || scopedMurid[0];
    if (!activeMurid) {
      App.toast("Belum ada murid terdaftar.", "amber");
      return;
    }

    App.openModal("Penilaian & Input Progress Belajar", `
      <form onsubmit="AdminModals.handleSaveGuruProgress(event)" class="space-y-3 text-xs">
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Pilih Murid</label>
          <select id="g-murid" onchange="App.selectedMuridId=this.value; AdminModals.openModulInputProgress();" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
            ${scopedMurid.map(m => `<option value="${m.id}" ${m.id === activeMurid.id ? 'selected' : ''}>${m.nama} — [${m.pelajaran.join(" & ")}]</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Program Belajar Terdaftar</label>
          <select id="g-pelajaran" onchange="AdminModals.updateGuruDynamicFields()" class="w-full px-3 py-2 rounded-xl bg-[#EBF3FF] border border-blue-200 font-extrabold text-[#1E6BFF]">
            ${activeMurid.pelajaran.map(p => `<option value="${p}">${p}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Kategori Materi</label>
          <select id="g-subjenis" onchange="AdminModals.updateGuruLabels()" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
            ${activeMurid.pelajaran[0] === "Mengaji"
              ? `<option value="Iqro">Iqro (Jilid 1 - 6)</option><option value="Al-Qur'an">Al-Qur'an (Surah / Juz)</option>`
              : `<option value="Les Membaca">Les Membaca (Tahap &amp; Halaman)</option>`}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label id="lbl-g-d1" class="block text-[11px] font-bold text-slate-700 mb-1">${activeMurid.pelajaran[0] === "Mengaji" ? "Jilid Iqro (1-6)" : "Tahap Bacaan"}</label>
            <input id="g-d1" type="text" required placeholder="${activeMurid.pelajaran[0] === "Mengaji" ? "Iqro Jilid 3" : "Tahap 2"}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
          </div>
          <div>
            <label id="lbl-g-d2" class="block text-[11px] font-bold text-slate-700 mb-1">Halaman</label>
            <input id="g-d2" type="text" required placeholder="Halaman 15" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Tingkat Kelancaran</label>
          <select id="g-lancar" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold">
            <option value="Sangat Lancar">Sangat Lancar (95%)</option>
            <option value="Lancar">Lancar (85%)</option>
            <option value="Perlu Muraja'ah">Perlu Muraja'ah (70%)</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-700 mb-1">Catatan Evaluasi Pengajar</label>
          <textarea id="g-catatan" rows="2" placeholder="Catatan perkembangan bacaan..." class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-semibold"></textarea>
        </div>
        <div class="grid ${fitur.guru_kirim_wa ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
          <button type="submit" class="py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">Simpan Penilaian</button>
          ${fitur.guru_kirim_wa ? `
            <button type="button" onclick="AdminModals.shareFormToWA()" class="py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center gap-1">
              <i data-lucide="send" class="w-3.5 h-3.5"></i> Kirim WA Wali
            </button>
          ` : ""}
        </div>
      </form>
    `);
  },

  updateGuruDynamicFields() {
    const plj = document.getElementById("g-pelajaran")?.value;
    const subSel = document.getElementById("g-subjenis");
    if (!subSel) return;
    subSel.innerHTML = plj === "Mengaji"
      ? `<option value="Iqro">Iqro (Jilid 1 - 6)</option><option value="Al-Qur'an">Al-Qur'an (Surah / Juz)</option>`
      : `<option value="Les Membaca">Les Membaca (Tahap &amp; Halaman)</option>`;
    this.updateGuruLabels();
  },

  updateGuruLabels() {
    const sub = document.getElementById("g-subjenis")?.value;
    const l1 = document.getElementById("lbl-g-d1");
    const l2 = document.getElementById("lbl-g-d2");
    if (!l1 || !l2) return;
    if (sub === "Iqro") { l1.textContent = "Jilid Iqro (1-6)"; l2.textContent = "Halaman"; }
    else if (sub === "Al-Qur'an") { l1.textContent = "Surah / Juz"; l2.textContent = "Ayat"; }
    else { l1.textContent = "Tahap Bacaan"; l2.textContent = "Halaman"; }
  },

  handleSaveGuruProgress(e) {
    e.preventDefault();
    const db = DB.loadUsers();
    const ak = DB.loadAkademik();
    const muridId = document.getElementById("g-murid").value;
    const m = db.murid.find(x => x.id === muridId);
    const lancar = document.getElementById("g-lancar").value;
    const skorMap = { "Sangat Lancar": 95, "Lancar": 85, "Perlu Muraja'ah": 70 };
    const entry = {
      id: `PRG-${Date.now()}`,
      tanggal: DB.todayISO(),
      waktu: "Baru saja",
      muridId,
      namaMurid: m ? m.nama : muridId,
      pelajaran: document.getElementById("g-pelajaran").value,
      subJenis: document.getElementById("g-subjenis").value,
      detail1: document.getElementById("g-d1").value.trim(),
      detail2: document.getElementById("g-d2").value.trim(),
      kelancaran: lancar,
      skor: skorMap[lancar] || 85,
      catatan: document.getElementById("g-catatan").value.trim() || "Alhamdulillah perkembangan baik."
    };
    ak.progress.unshift(entry);
    ak.notifikasi.unshift({
      id: `NTF-${Date.now()}`,
      kategori: "Laporan",
      judul: `Progress ${entry.pelajaran} Diperbarui`,
      pesan: `${entry.namaMurid}: ${entry.detail1} (${entry.detail2}) • ${entry.kelancaran}`,
      waktu: "Baru saja",
      dibaca: false
    });
    DB.saveAkademik(ak);
    DB.logAktivitas(App.user.nama, `Menyimpan penilaian ${entry.pelajaran} untuk ${entry.namaMurid} (${entry.kelancaran})`);
    App.closeModal();
    App.render(false);
    App.toast("Penilaian & progress berhasil disimpan!", "emerald");
  },

  shareFormToWA() {
    const db = DB.loadUsers();
    const muridId = document.getElementById("g-murid")?.value;
    const m = db.murid.find(x => x.id === muridId);
    const d1 = document.getElementById("g-d1")?.value.trim() || "-";
    const d2 = document.getElementById("g-d2")?.value.trim() || "-";
    const lancar = document.getElementById("g-lancar")?.value || "Lancar";
    const cat = document.getElementById("g-catatan")?.value.trim() || "-";
    this.shareProgressEntryToWA(m?.namaWali, m?.nama, m?.hpWali, d1, d2, lancar, cat);
  },

  shareProgressEntryToWA(namaWali, namaMurid, hpWali, d1, d2, lancar, cat) {
    const lembaga = DB.loadLembaga();
    const text = `Assalamu'alaikum ${namaWali || 'Orang Tua'}, berikut laporan belajar *${lembaga.nama}* ananda *${namaMurid || ''}*:%0A• Materi: ${d1} (${d2})%0A• Kelancaran: ${lancar}%0A• Catatan: ${cat}`;
    const phone = (hpWali || lembaga.waAdmin || "6281234567890").replace(/\D/g, "");
    window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
  },

  openModulJadwal() {
    const db = DB.loadUsers();
    const lembaga = DB.loadLembaga();
    App.openModal("Jadwal Pembelajaran", `
      <div class="space-y-2.5 text-xs">
        <div class="p-3 rounded-2xl bg-[#EBF3FF] text-[#1E6BFF] font-bold">Operasional Umum: ${lembaga.hariJam}</div>
        ${db.kelompok.map(k => `
          <div class="p-3 rounded-2xl bg-[#F5F8FF] border border-slate-100">
            <div class="font-extrabold text-slate-900">${k.nama}</div>
            <div class="text-[11px] text-slate-600 mt-0.5">${k.waktu}</div>
          </div>
        `).join("")}
      </div>
    `);
  },

  openModulPengumuman() {
    const ak = DB.loadAkademik();
    const isAdmin = App.user.role === "admin";
    App.openModal("Pengumuman Lembaga", `
      <div class="space-y-3 text-xs">
        <div class="p-3.5 rounded-2xl bg-[#F5F8FF] border border-blue-100 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="px-2 py-0.5 rounded-full bg-white text-[#1E6BFF] font-bold">${ak.pengumuman.kategori}</span>
            <span class="text-slate-400 font-bold">${ak.pengumuman.tanggal}</span>
          </div>
          <div class="font-extrabold text-slate-900">${ak.pengumuman.judul}</div>
          <p class="text-slate-600 leading-relaxed">${ak.pengumuman.isi}</p>
        </div>
        ${isAdmin ? `
          <form onsubmit="AdminModals.handleUpdatePengumuman(event)" class="space-y-2 pt-2 border-t border-slate-100">
            <div class="text-[11px] font-extrabold text-slate-700">Perbarui Pengumuman Lembaga:</div>
            <input id="ann-judul" type="text" required value="${ak.pengumuman.judul}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            <textarea id="ann-isi" rows="2" required class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-semibold">${ak.pengumuman.isi}</textarea>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">Terbitkan Pengumuman</button>
          </form>
        ` : ""}
      </div>
    `);
  },

  handleUpdatePengumuman(e) {
    e.preventDefault();
    const ak = DB.loadAkademik();
    ak.pengumuman.judul = document.getElementById("ann-judul").value.trim();
    ak.pengumuman.isi = document.getElementById("ann-isi").value.trim();
    ak.pengumuman.tanggal = DB.formatDateShort(DB.todayISO());
    ak.notifikasi.unshift({
      id: `NTF-${Date.now()}`,
      kategori: "Jadwal",
      judul: ak.pengumuman.judul,
      pesan: ak.pengumuman.isi,
      waktu: "Baru saja",
      dibaca: false
    });
    DB.saveAkademik(ak);
    DB.logAktivitas(App.user.nama, `Menerbitkan pengumuman baru: ${ak.pengumuman.judul}`);
    App.closeModal();
    App.render(false);
    App.toast("Pengumuman baru diterbitkan!", "emerald");
  },

  openModulRiwayatAktivitas() {
    const ak = DB.loadAkademik();
    const logs = ak.aktivitasLog || [];
    App.openModal("Riwayat Aktivitas Sistem", `
      <div class="space-y-2 text-xs">
        ${logs.length === 0 ? `<p class="text-slate-400 text-center py-4">Belum ada catatan aktivitas.</p>` : logs.map(l => `
          <div class="p-3 rounded-2xl bg-[#F5F8FF] border border-slate-100">
            <div class="flex items-center justify-between text-[10.5px] text-slate-400 font-bold">
              <span>${l.aktor}</span>
              <span>${l.waktu}</span>
            </div>
            <div class="text-slate-800 font-semibold mt-1">${l.aksi}</div>
          </div>
        `).join("")}
      </div>
    `);
  }
};
