window.PanelModule = {
  absenFilter: "Mengaji",
  adminSubTab: "terima",
  selectedMuridId: "",

  renderAbsensi(user) {
    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();
    const today = new Date().toISOString().slice(0, 10);

    let muridFiltered = userData.murid.filter(m => m.pelajaran.includes(this.absenFilter));
    if (user.role === "wali") {
      muridFiltered = muridFiltered.filter(m => m.waliId === user.id || m.id === user.muridId);
    }

    return `
      <div class="p-4 space-y-4">
        <div class="bg-white p-1.5 rounded-full border border-slate-200 grid grid-cols-2 gap-1.5 shadow-sm">
          <button onclick="PanelModule.setAbsenFilter('Mengaji')" class="py-2.5 rounded-full text-xs font-extrabold transition ${this.absenFilter === 'Mengaji' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Mengaji (Iqro / Al-Qur'an)</button>
          <button onclick="PanelModule.setAbsenFilter('Les Membaca')" class="py-2.5 rounded-full text-xs font-extrabold transition ${this.absenFilter === 'Les Membaca' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Les Membaca</button>
        </div>

        <div class="card-soft p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold text-slate-800">Daftar Hadir • ${this.absenFilter}</h3>
            <span class="text-[11px] font-bold text-slate-500">${today}</span>
          </div>
          ${muridFiltered.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Tidak ada murid terdaftar pada pelajaran ${this.absenFilter}.</p>` : muridFiltered.map(m => {
            const rec = akademik.absensi.find(a => a.tanggal === today && a.muridId === m.id && a.pelajaran === this.absenFilter);
            const st = rec ? rec.status : "Belum Absen";
            return `
              <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-xs font-extrabold text-slate-900">${m.nama} <span class="text-[10px] text-blue-600">(${m.id})</span></div>
                    <div class="text-[11px] text-slate-500">${m.kelasSekolah}</div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${st === 'Hadir' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${st}</span>
                </div>
                ${user.role !== 'wali' ? `
                  <div class="grid grid-cols-4 gap-1.5">
                    ${['Hadir', 'Izin', 'Sakit', 'Alpha'].map(opt => `
                      <button onclick="PanelModule.setStatusAbsen('${m.id}', '${opt}')" class="py-1.5 rounded-xl text-[11px] font-bold border ${st === opt ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}">${opt}</button>
                    `).join("")}
                  </div>
                ` : ''}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  renderKelola(user) {
    if (user.role === "admin") return this.renderAdminKelola();
    if (user.role === "guru") return this.renderGuruProgress();
    return this.renderWaliProgress(user);
  },

  renderAdminKelola() {
    const userData = window.SaveUser.load();
    const fitur = window.SaveFitur.load();
    const pelajaran = window.SavePelajaran.load();
    let bodyHtml = "";

    if (this.adminSubTab === "terima") {
      bodyHtml = `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Antrean Penerimaan Murid Baru (${userData.pendaftaranPending.length})</h3>
          ${userData.pendaftaranPending.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Tidak ada pendaftaran baru.</p>` : userData.pendaftaranPending.map(p => `
            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="text-xs font-extrabold text-slate-900">${p.namaMurid} (${p.idMurid})</div>
              <div class="text-[11px] text-slate-600">Wali: ${p.namaWali} (${p.statusWali}) • ${p.hp}</div>
              <div class="text-[11px] text-slate-500">${p.kelasSekolah} • Pelajaran: ${p.pelajaran.join(", ")}</div>
              <button onclick="PanelModule.approveMurid('${p.id}')" class="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Terima & Aktifkan Akun</button>
            </div>
          `).join("")}
        </div>
      `;
    } else if (this.adminSubTab === "daftar") {
      const nextId = window.SaveUser.generateNextMuridId();
      bodyHtml = `
        <form onsubmit="PanelModule.handleAdminDaftar(event)" class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Daftarkan Murid Langsung</h3>
          <select id="adm-existing-wali" onchange="PanelModule.toggleWaliManual(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
            <option value="">+ Input Nama Wali Baru</option>
            ${userData.users.filter(u => u.role === 'wali').map(w => `<option value="${w.id}">${w.nama} (${w.hp})</option>`).join("")}
          </select>
          <div id="adm-wali-manual-wrap" class="grid grid-cols-2 gap-2">
            <input id="adm-nama-wali" type="text" placeholder="Nama Wali Baru" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input id="adm-hp-wali" type="tel" placeholder="No. HP Wali" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <div class="grid grid-cols-3 gap-2">
            <input id="adm-nama-murid" type="text" required placeholder="Nama Murid" class="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input type="text" value="${nextId}" readonly class="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs font-extrabold text-blue-700" />
          </div>
          <input id="adm-kelas" type="text" required placeholder="Kelas - Sekolah" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          <select id="adm-kelompok" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
            ${userData.kelompok.map(k => `<option value="${k.id}">${k.nama} (${k.waktu})</option>`).join("")}
          </select>
          <div class="grid grid-cols-2 gap-2">
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" name="adm-plj" value="Mengaji" checked class="accent-blue-600" /> Mengaji</label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" name="adm-plj" value="Les Membaca" class="accent-blue-600" /> Les Membaca</label>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl hero-gradient text-white text-xs font-bold">Simpan Data Murid</button>
        </form>
      `;
    } else if (this.adminSubTab === "kelompok") {
      bodyHtml = `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Buat & Daftar Kelompok Belajar</h3>
          <form onsubmit="PanelModule.handleAddKelompok(event)" class="space-y-2">
            <input id="klp-nama" type="text" required placeholder="Nama Kelompok" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input id="klp-waktu" type="text" required placeholder="Waktu Belajar" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" class="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Tambah Kelompok</button>
          </form>
          <div class="space-y-2 pt-2 border-t border-slate-100">
            ${userData.kelompok.map(k => `<div class="p-3 rounded-xl bg-slate-50 border border-slate-100"><div class="text-xs font-extrabold text-slate-800">${k.nama}</div><div class="text-[11px] text-slate-500">${k.waktu}</div></div>`).join("")}
          </div>
        </div>
      `;
    } else if (this.adminSubTab === "fitur") {
      const items = [
        { key: "guru_input_progress", label: "Guru: Input & Simpan Laporan Progress" },
        { key: "guru_kirim_wa", label: "Guru: Kirim Laporan ke WhatsApp Wali" },
        { key: "guru_edit_absensi", label: "Guru: Isi & Ubah Absensi Harian" },
        { key: "wali_lihat_absensi", label: "Wali: Lihat Riwayat Absensi Anak" },
        { key: "wali_lihat_progress", label: "Wali: Lihat Riwayat Progress Belajar" }
      ];
      bodyHtml = `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Kontrol Fitur Guru & Wali</h3>
          ${items.map(it => `
            <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span class="text-xs font-bold text-slate-700 pr-2">${it.label}</span>
              <button onclick="PanelModule.toggleFitur('${it.key}')" class="px-3 py-1 rounded-full text-[11px] font-extrabold ${fitur[it.key] ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}">${fitur[it.key] ? 'AKTIF' : 'NONAKTIF'}</button>
            </div>
          `).join("")}
        </div>
      `;
    } else if (this.adminSubTab === "user") {
      bodyHtml = `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Edit User & Reset PIN (4–6 Karakter)</h3>
          ${userData.users.map(u => `
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <div>
                <div class="text-xs font-extrabold text-slate-900">${u.nama}</div>
                <div class="text-[11px] text-slate-500">ID: ${u.id} • Role: ${u.role.toUpperCase()} • PIN: ${u.pin}</div>
              </div>
              <button onclick="PanelModule.promptEditUser('${u.id}')" class="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-[11px] font-bold">Edit / PIN</button>
            </div>
          `).join("")}
        </div>
      `;
    } else if (this.adminSubTab === "pelajaran") {
      bodyHtml = `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Pengaturan Daftar Pelajaran</h3>
          <form onsubmit="PanelModule.handleAddPelajaran(event)" class="space-y-2">
            <div class="grid grid-cols-2 gap-2">
              <select id="plj-kat" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"><option value="Mengaji">Mengaji</option><option value="Les Membaca">Les Membaca</option></select>
              <input id="plj-sub" type="text" required placeholder="Sub (Iqro / Al-Qur'an)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <input id="plj-nama" type="text" required placeholder="Nama Materi Pelajaran" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" class="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Tambah Pelajaran</button>
          </form>
          <div class="space-y-2 pt-2 border-t border-slate-100">
            ${pelajaran.map(p => `
              <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div><div class="text-xs font-extrabold text-slate-800">${p.nama}</div><div class="text-[10px] text-slate-500">${p.kategori} • ${p.subJenis}</div></div>
                <button onclick="PanelModule.togglePelajaran('${p.id}')" class="px-2.5 py-1 rounded-full text-[10px] font-bold ${p.aktif ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${p.aktif ? 'Aktif' : 'Nonaktif'}</button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    const subTabs = [
      { id: "terima", label: `Terima (${userData.pendaftaranPending.length})` },
      { id: "daftar", label: "Daftar Murid" },
      { id: "kelompok", label: "Kelompok" },
      { id: "fitur", label: "Fitur Guru/Wali" },
      { id: "user", label: "Edit User" },
      { id: "pelajaran", label: "Pelajaran" }
    ];

    return `
      <div class="p-4 space-y-4">${bodyHtml}</div>
      <div class="floating-subtab-bar">
        ${subTabs.map(t => `<button onclick="PanelModule.setAdminSubTab('${t.id}')" class="pill-btn ${this.adminSubTab === t.id ? 'active' : 'inactive'}">${t.label}</button>`).join("")}
      </div>
    `;
  },

  renderGuruProgress() {
    const userData = window.SaveUser.load();
    const fitur = window.SaveFitur.load();
    if (!fitur.guru_input_progress) {
      return `<div class="p-4"><div class="card-soft p-6 text-center text-xs font-bold text-amber-700">Fitur Input Progress sedang dinonaktifkan Admin.</div></div>`;
    }
    const activeMurid = userData.murid.find(m => m.id === this.selectedMuridId) || userData.murid[0];
    if (!activeMurid) return `<div class="p-4"><div class="card-soft p-6 text-center text-xs">Belum ada murid.</div></div>`;

    return `
      <div class="p-4 space-y-4">
        <form onsubmit="PanelModule.handleSaveProgress(event)" class="card-soft p-4 space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900">Input Laporan Progress Belajar</h3>
          <select id="prg-murid" onchange="PanelModule.selectMurid(this.value)" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            ${userData.murid.map(m => `<option value="${m.id}" ${m.id === activeMurid.id ? 'selected' : ''}>${m.nama} (${m.pelajaran.join(" & ")})</option>`).join("")}
          </select>
          <select id="prg-pelajaran" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            ${activeMurid.pelajaran.map(p => `<option value="${p}">${p}</option>`).join("")}
          </select>
          <div class="grid grid-cols-2 gap-2">
            <input id="prg-detail1" type="text" required placeholder="Iqro 3 / Surah / Tahap" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input id="prg-detail2" type="text" required placeholder="Hal. 15 / Ayat 1-10" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <select id="prg-lancar" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            <option value="Sangat Lancar">Sangat Lancar</option>
            <option value="Lancar">Lancar</option>
            <option value="Perlu Latihan Ulang">Perlu Latihan Ulang</option>
          </select>
          <textarea id="prg-catatan" rows="2" placeholder="Catatan pengajar..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"></textarea>
          <button type="submit" class="w-full py-3 rounded-xl hero-gradient text-white text-xs font-bold shadow-lg shadow-blue-500/20">Simpan Laporan Progress</button>
        </form>
      </div>
    `;
  },

  renderWaliProgress(user) {
    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();
    const anakList = userData.murid.filter(m => m.waliId === user.id || m.id === user.muridId);
    const logs = akademik.progress.filter(p => anakList.some(a => a.id === p.muridId));
    return `
      <div class="p-4 space-y-3">
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900">Riwayat Perkembangan Belajar Anak</h3>
          ${logs.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Belum ada laporan progress.</p>` : logs.map(l => {
            const anak = anakList.find(a => a.id === l.muridId);
            return `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"><div class="flex justify-between"><span class="text-xs font-extrabold text-slate-900">${anak ? anak.nama : l.muridId} • ${l.pelajaran}</span><span class="text-[10px] font-bold text-slate-400">${l.tanggal}</span></div><div class="text-xs font-bold text-blue-700">${l.detail1} — ${l.detail2}</div><div class="text-[11px] text-slate-600">${l.catatan || '-'}</div></div>`;
          }).join("")}
        </div>
      </div>
    `;
  },

  renderProfil(user) {
    return `
      <div class="p-4 space-y-4">
        <div class="card-soft p-5 space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl hero-gradient text-white flex items-center justify-center font-extrabold text-base">${user.nama.charAt(0)}</div>
            <div><h3 class="text-sm font-extrabold text-slate-900">${user.nama}</h3><p class="text-xs text-slate-500">ID: ${user.id} • Role: ${user.role.toUpperCase()}</p></div>
          </div>
          <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div><div class="text-xs font-extrabold text-emerald-900">Status Sinkronisasi Online</div><div class="text-[11px] text-emerald-700">Aktif otomatis tanpa pengaturan manual JSON</div></div>
            <span class="w-3 h-3 rounded-full bg-emerald-500 online-dot"></span>
          </div>
          <button onclick="AppController.logout()" class="w-full py-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-extrabold">Keluar Akun (Log Out)</button>
        </div>
      </div>
    `;
  },

  setAbsenFilter(f) { this.absenFilter = f; window.AppController.render(); },
  setStatusAbsen(muridId, status) {
    window.SaveAkademik.catatAbsen(new Date().toISOString().slice(0, 10), muridId, this.absenFilter, status);
    window.AppController.toast(`Absensi disimpan: ${status}`, "emerald");
    window.AppController.render();
  },
  setAdminSubTab(tab) { this.adminSubTab = tab; window.AppController.render(); },
  approveMurid(regId) { window.SaveUser.terimaPendaftar(regId); window.AppController.toast("Murid diterima!", "emerald"); window.AppController.render(); },
  toggleWaliManual(val) { const w = document.getElementById("adm-wali-manual-wrap"); if (w) w.style.display = val ? "none" : "grid"; },
  handleAdminDaftar(e) {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll("input[name='adm-plj']:checked")).map(el => el.value);
    if (!checked.length) { window.AppController.toast("Pilih minimal 1 pelajaran.", "amber"); return; }
    const id = window.SaveUser.daftarLangsungAdmin({
      existingWaliId: document.getElementById("adm-existing-wali").value,
      namaWali: document.getElementById("adm-nama-wali").value.trim() || "Wali Murid",
      hpWali: document.getElementById("adm-hp-wali").value.trim() || "-",
      namaMurid: document.getElementById("adm-nama-murid").value.trim(),
      kelasSekolah: document.getElementById("adm-kelas").value.trim(),
      kelompokId: document.getElementById("adm-kelompok").value,
      pelajaran: checked
    });
    window.AppController.toast(`Murid ${id} tersimpan!`, "emerald");
    window.AppController.render();
  },
  handleAddKelompok(e) {
    e.preventDefault();
    window.SaveUser.tambahKelompok(document.getElementById("klp-nama").value.trim(), document.getElementById("klp-waktu").value.trim());
    window.AppController.toast("Kelompok ditambahkan.", "emerald");
    window.AppController.render();
  },
  toggleFitur(key) { window.SaveFitur.toggle(key); window.AppController.toast("Fitur diperbarui.", "blue"); window.AppController.render(); },
  promptEditUser(userId) {
    const u = window.SaveUser.load().users.find(x => x.id === userId);
    if (!u) return;
    const nama = prompt("Edit Nama User:", u.nama);
    if (nama === null) return;
    const pin = prompt("Edit / Reset PIN (4–6 karakter):", u.pin);
    if (pin && pin.length >= 4 && pin.length <= 6) {
      window.SaveUser.updateUser(userId, { nama: nama.trim() || u.nama, pin: pin.trim() });
      window.AppController.toast("User & PIN diperbarui.", "emerald");
      window.AppController.render();
    } else {
      window.AppController.toast("PIN harus 4 sampai 6 karakter.", "red");
    }
  },
  handleAddPelajaran(e) {
    e.preventDefault();
    window.SavePelajaran.tambah(document.getElementById("plj-kat").value, document.getElementById("plj-sub").value.trim(), document.getElementById("plj-nama").value.trim());
    window.AppController.toast("Pelajaran ditambahkan.", "emerald");
    window.AppController.render();
  },
  togglePelajaran(id) { window.SavePelajaran.toggleAktif(id); window.AppController.render(); },
  selectMurid(id) { this.selectedMuridId = id; window.AppController.render(); },
  handleSaveProgress(e) {
    e.preventDefault();
    const muridId = document.getElementById("prg-murid").value;
    const m = window.SaveUser.load().murid.find(x => x.id === muridId);
    window.SaveAkademik.tambahProgress({
      muridId,
      namaMurid: m ? m.nama : muridId,
      pelajaran: document.getElementById("prg-pelajaran").value,
      detail1: document.getElementById("prg-detail1").value.trim(),
      detail2: document.getElementById("prg-detail2").value.trim(),
      kelancaran: document.getElementById("prg-lancar").value,
      catatan: document.getElementById("prg-catatan").value.trim()
    });
    window.AppController.toast("Laporan progress tersimpan!", "emerald");
    window.AppController.switchTab("beranda");
  }
};
