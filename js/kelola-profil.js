window.PanelModule = {
  absenFilter: "Mengaji",
  absenTanggal: new Date().toISOString().slice(0, 10),
  draftAbsensi: {},
  draftKeterangan: {},
  hasUnsavedAbsen: false,

  menuActiveModul: null,
  dataKelompokTab: "master",
  laporanProgramFilter: "Semua",
  selectedMuridId: "",

  getScopedMurid(user) {
    const userData = window.SaveUser.load();
    if (user.role === "admin") return userData.murid;
    if (user.role === "guru") return userData.murid.filter(m => !m.guruId || m.guruId === user.id);
    return userData.murid.filter(m => m.waliId === user.id || m.id === user.muridId);
  },

  syncDraftAbsensi(user) {
    const akademik = window.SaveAkademik.load();
    const muridList = this.getScopedMurid(user).filter(m => m.pelajaran.includes(this.absenFilter));
    const nextDraft = {};
    const nextKet = {};
    muridList.forEach(m => {
      const rec = akademik.absensi.find(a => a.tanggal === this.absenTanggal && a.muridId === m.id && a.pelajaran === this.absenFilter);
      nextDraft[m.id] = rec ? rec.status : "Belum Diabsen";
      nextKet[m.id] = rec ? (rec.keterangan || "") : "";
    });
    this.draftAbsensi = nextDraft;
    this.draftKeterangan = nextKet;
    this.hasUnsavedAbsen = false;
  },

  renderAbsensi(user) {
    const muridList = this.getScopedMurid(user).filter(m => m.pelajaran.includes(this.absenFilter));
    muridList.forEach(m => {
      if (!this.draftAbsensi[m.id]) {
        const rec = window.SaveAkademik.load().absensi.find(a => a.tanggal === this.absenTanggal && a.muridId === m.id && a.pelajaran === this.absenFilter);
        this.draftAbsensi[m.id] = rec ? rec.status : "Belum Diabsen";
        this.draftKeterangan[m.id] = rec ? (rec.keterangan || "") : "";
      }
    });

    const counts = { Hadir: 0, Izin: 0, Sakit: 0, Alfa: 0, "Belum Diabsen": 0 };
    muridList.forEach(m => {
      const st = this.draftAbsensi[m.id] || "Belum Diabsen";
      counts[st] = (counts[st] || 0) + 1;
    });

    const riwayatTanggal = Array.from(new Set(
      window.SaveAkademik.load().absensi
        .filter(a => a.pelajaran === this.absenFilter && muridList.some(m => m.id === a.muridId))
        .map(a => a.tanggal)
    )).sort().reverse();

    return `
      <div class="p-4 space-y-4">
        <div class="bg-white p-1.5 rounded-full border border-slate-200 grid grid-cols-2 gap-1.5 shadow-sm">
          <button onclick="PanelModule.changeAbsenProgram('Mengaji')" class="py-2.5 rounded-full text-xs font-extrabold transition ${this.absenFilter === 'Mengaji' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Mengaji</button>
          <button onclick="PanelModule.changeAbsenProgram('Les Membaca')" class="py-2.5 rounded-full text-xs font-extrabold transition ${this.absenFilter === 'Les Membaca' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Les Membaca</button>
        </div>

        <div class="card-soft p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <label class="text-xs font-extrabold text-slate-800">Tanggal Absensi</label>
            <input type="date" value="${this.absenTanggal}" onchange="PanelModule.changeAbsenTanggal(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white" />
          </div>

          <div class="grid grid-cols-5 gap-1.5 text-center pt-1">
            <div class="p-2 rounded-xl bg-emerald-50 text-emerald-700"><div class="text-sm font-extrabold">${counts.Hadir}</div><div class="text-[10px] font-bold">Hadir</div></div>
            <div class="p-2 rounded-xl bg-blue-50 text-blue-700"><div class="text-sm font-extrabold">${counts.Izin}</div><div class="text-[10px] font-bold">Izin</div></div>
            <div class="p-2 rounded-xl bg-amber-50 text-amber-700"><div class="text-sm font-extrabold">${counts.Sakit}</div><div class="text-[10px] font-bold">Sakit</div></div>
            <div class="p-2 rounded-xl bg-red-50 text-red-700"><div class="text-sm font-extrabold">${counts.Alfa}</div><div class="text-[10px] font-bold">Alfa</div></div>
            <div class="p-2 rounded-xl bg-slate-100 text-slate-700"><div class="text-sm font-extrabold">${counts["Belum Diabsen"]}</div><div class="text-[10px] font-bold">Belum</div></div>
          </div>
        </div>

        <div class="card-soft p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold text-slate-800">Daftar Murid • ${this.absenFilter}</h3>
            ${this.hasUnsavedAbsen ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-700">Belum Disimpan</span>` : `<span class="text-[11px] font-bold text-slate-400">${muridList.length} Murid</span>`}
          </div>

          ${muridList.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Tidak ada murid terdaftar pada program ${this.absenFilter}.</p>` : muridList.map(m => {
            const st = this.draftAbsensi[m.id] || "Belum Diabsen";
            const ket = this.draftKeterangan[m.id] || "";
            const badgeClass = st === "Hadir" ? "bg-emerald-100 text-emerald-700" : st === "Belum Diabsen" ? "bg-slate-200 text-slate-700" : "bg-amber-100 text-amber-700";
            return `
              <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-xs font-extrabold text-slate-900">${m.nama} <span class="text-[10px] text-blue-600">(${m.id})</span></div>
                    <div class="text-[11px] text-slate-500">${m.kelasSekolah}</div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${badgeClass}">${st}</span>
                </div>
                ${user.role !== "wali" ? `
                  <div class="grid grid-cols-4 gap-1.5">
                    ${["Hadir", "Izin", "Sakit", "Alfa"].map(opt => `
                      <button onclick="PanelModule.pickDraftAbsen('${m.id}', '${opt}')" class="py-1.5 rounded-xl text-[11px] font-bold border transition ${st === opt ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}">${opt}</button>
                    `).join("")}
                  </div>
                  <input type="text" value="${ket}" onchange="PanelModule.pickDraftKeterangan('${m.id}', this.value)" placeholder="Keterangan izin / sakit / catatan..." class="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] font-medium" />
                ` : (ket ? `<div class="text-[11px] text-slate-600">Keterangan: ${ket}</div>` : "")}
              </div>
            `;
          }).join("")}

          ${user.role !== "wali" && muridList.length > 0 ? `
            <button onclick="PanelModule.saveAbsensiBatch()" class="w-full py-3 rounded-xl hero-gradient text-white text-xs font-extrabold shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
              <i data-lucide="check-circle-2" class="w-4 h-4"></i> Simpan Absensi
            </button>
          ` : ""}
        </div>

        <div class="card-soft p-4 space-y-2">
          <h3 class="text-xs font-extrabold text-slate-800">Riwayat Absensi Berdasarkan Tanggal</h3>
          ${riwayatTanggal.length === 0 ? `<p class="text-xs text-slate-400">Belum ada riwayat tersimpan.</p>` : riwayatTanggal.map(tgl => {
            const rows = window.SaveAkademik.load().absensi.filter(a => a.tanggal === tgl && a.pelajaran === this.absenFilter && muridList.some(m => m.id === a.muridId));
            return `<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"><span class="font-bold text-slate-700">${tgl}</span><span class="font-extrabold text-blue-600">${rows.length} Tercatat</span></div>`;
          }).join("")}
        </div>
      </div>
    `;
  },

  renderMenu(user) {
    if (this.menuActiveModul) {
      return `
        <div class="p-4 space-y-3">
          <button onclick="PanelModule.closeMenuModul()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-sm">
            <i data-lucide="arrow-left" class="w-4 h-4"></i> Kembali ke Menu Grid
          </button>
          ${this.renderModulDetail(user, this.menuActiveModul)}
        </div>
      `;
    }

    const categories = [];
    if (user.role === "admin") {
      categories.push({
        judul: "Data dan Pengguna",
        items: [
          { id: "murid", icon: "user-plus", nama: "Data Murid", ket: "Tambah & kelola murid" },
          { id: "guru", icon: "graduation-cap", nama: "Data Guru", ket: "Daftar pengajar aktif" },
          { id: "kelompok", icon: "layers", nama: "Kelompok Belajar", ket: "Kelompok & waktu ajar" },
          { id: "user", icon: "shield-check", nama: "Akun Pengguna", ket: "Kelola akun & reset PIN" },
          { id: "terima", icon: "user-check", nama: "Persetujuan Pendaftaran", ket: "Terima atau tolak pendaftar" }
        ]
      });
      categories.push({
        judul: "Pembelajaran",
        items: [
          { id: "mengaji", icon: "book-open", nama: "Program Mengaji", ket: "Iqro & Al-Qur'an" },
          { id: "lesbaca", icon: "book-text", nama: "Program Les Membaca", ket: "Tahapan membaca" },
          { id: "pelajaran", icon: "library", nama: "Materi dan Kurikulum", ket: "Daftar materi pelajaran" },
          { id: "penilaian", icon: "clipboard-check", nama: "Penilaian", ket: "Skala & rekap penilaian" },
          { id: "progress", icon: "file-chart-column", nama: "Catatan Progress", ket: "Input & pantau capaian" }
        ]
      });
      categories.push({
        judul: "Operasional",
        items: [
          { id: "absensi_link", icon: "calendar-check", nama: "Absensi", ket: "Buka halaman absensi" },
          { id: "jadwal", icon: "calendar-days", nama: "Jadwal", ket: "Jadwal belajar lembaga" },
          { id: "pengumuman", icon: "megaphone", nama: "Pengumuman", ket: "Informasi & notifikasi" },
          { id: "laporan", icon: "file-chart-column", nama: "Laporan", ket: "Rekap laporan belajar" },
          { id: "riwayat", icon: "history", nama: "Riwayat Aktivitas", ket: "Log aktivitas sistem" }
        ]
      });
    } else if (user.role === "guru") {
      categories.push({
        judul: "Pembelajaran",
        items: [
          { id: "input_progress", icon: "clipboard-check", nama: "Catatan Progress", ket: "Catat capaian murid" },
          { id: "mengaji", icon: "book-open", nama: "Program Mengaji", ket: "Iqro & Al-Qur'an" },
          { id: "lesbaca", icon: "book-text", nama: "Program Les Membaca", ket: "Tahapan membaca" },
          { id: "pelajaran", icon: "library", nama: "Materi dan Kurikulum", ket: "Materi aktif kelas" }
        ]
      });
      categories.push({
        judul: "Operasional",
        items: [
          { id: "absensi_link", icon: "calendar-check", nama: "Absensi", ket: "Input kehadiran murid" },
          { id: "jadwal", icon: "calendar-days", nama: "Jadwal", ket: "Jadwal mengajar" },
          { id: "laporan", icon: "file-chart-column", nama: "Laporan", ket: "Rekap progress binaan" },
          { id: "riwayat", icon: "history", nama: "Riwayat Aktivitas", ket: "Catatan aktivitas" }
        ]
      });
    } else {
      categories.push({
        judul: "Pembelajaran Anak",
        items: [
          { id: "progress_anak", icon: "file-chart-column", nama: "Catatan Progress", ket: "Capaian belajar anak" },
          { id: "jadwal", icon: "calendar-days", nama: "Jadwal", ket: "Jadwal belajar anak" },
          { id: "pengumuman", icon: "megaphone", nama: "Pengumuman", ket: "Pemberitahuan lembaga" }
        ]
      });
    }

    return `
      <div class="p-4 space-y-5">
        ${categories.map(cat => `
          <div class="space-y-2.5">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">${cat.judul}</h3>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-2.5">
              ${cat.items.map(it => `
                <button onclick="PanelModule.openMenuModul('${it.id}')" class="card-soft p-3.5 text-left flex flex-col gap-2 hover:border-blue-300 transition">
                  <div class="w-9 h-9 rounded-xl bg-[#EBF3FF] text-blue-600 flex items-center justify-center">
                    <i data-lucide="${it.icon}" class="w-4 h-4"></i>
                  </div>
                  <div>
                    <div class="text-xs font-extrabold text-slate-900">${it.nama}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5">${it.ket}</div>
                  </div>
                </button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  },

  renderModulDetail(user, modulId) {
    if (modulId === "absensi_link") {
      this.menuActiveModul = null;
      window.AppController.switchTab("absensi");
      return "";
    }

    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();
    const pelajaran = window.SavePelajaran.load();
    const scopedMurid = this.getScopedMurid(user);
    const scopedProgress = akademik.progress.filter(p => scopedMurid.some(m => m.id === p.muridId));

    if (modulId === "terima" && user.role === "admin") {
      return `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Persetujuan Pendaftaran (${userData.pendaftaranPending.length})</h3>
          ${userData.pendaftaranPending.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Tidak ada antrean pendaftaran.</p>` : userData.pendaftaranPending.map(p => `
            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="text-xs font-extrabold text-slate-900">${p.namaMurid} (${p.idMurid})</div>
              <div class="text-[11px] text-slate-600">Wali: ${p.namaWali} • ${p.hp}</div>
              <div class="text-[11px] text-slate-500">${p.kelasSekolah} • ${p.pelajaran.join(", ")}</div>
              <div class="grid grid-cols-2 gap-2 pt-1">
                <button onclick="PanelModule.approveMurid('${p.id}')" class="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Setujui</button>
                <button onclick="PanelModule.rejectMurid('${p.id}')" class="py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-bold">Tolak</button>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }

    if (modulId === "guru" && user.role === "admin") {
      const gurus = userData.users.filter(u => u.role === "guru");
      return `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Data Guru / Pengajar (${gurus.length})</h3>
          ${gurus.map(g => `
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-xs font-extrabold text-slate-900">${g.nama} <span class="text-[10px] text-blue-600">(${g.id})</span></div>
              <div class="text-[11px] text-slate-600">${g.jabatan || 'Pengajar'} • HP: ${g.hp || '-'}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    if (modulId === "murid" && user.role === "admin") {
      const nextId = window.SaveUser.generateNextMuridId();
      return `
        <form onsubmit="PanelModule.handleAdminDaftar(event)" class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Tambah Murid Langsung</h3>
          <select id="adm-existing-wali" onchange="PanelModule.toggleWaliManual(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
            <option value="">+ Input Nama Orang Tua / Wali Baru</option>
            ${userData.users.filter(u => u.role === "wali").map(w => `<option value="${w.id}">${w.nama} (${w.hp})</option>`).join("")}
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
    }

    if (modulId === "kelompok" || modulId === "jadwal") {
      return `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Kelompok & Jadwal Belajar</h3>
          <p class="text-[11px] text-slate-500">Operasional umum: ${userData.lembaga.hariJam}</p>
          ${user.role === "admin" ? `
            <form onsubmit="PanelModule.handleAddKelompok(event)" class="space-y-2">
              <input id="klp-nama" type="text" required placeholder="Nama Kelompok" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <input id="klp-waktu" type="text" required placeholder="Hari & Jam Belajar" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <button type="submit" class="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Tambah Kelompok</button>
            </form>
          ` : ""}
          <div class="space-y-2 pt-2 border-t border-slate-100">
            ${userData.kelompok.map(k => `<div class="p-3 rounded-xl bg-slate-50 border border-slate-100"><div class="text-xs font-extrabold text-slate-800">${k.nama}</div><div class="text-[11px] text-slate-500">${k.waktu}</div></div>`).join("")}
          </div>
        </div>
      `;
    }

    if (modulId === "user" && user.role === "admin") {
      return `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Akun Pengguna & Reset PIN (4–6 Karakter)</h3>
          ${userData.users.map(u => `
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <div>
                <div class="text-xs font-extrabold text-slate-900">${u.nama}</div>
                <div class="text-[11px] text-slate-500">ID: ${u.id} • Peran: ${u.role.toUpperCase()} • PIN: ${u.pin}</div>
              </div>
              <button onclick="PanelModule.promptEditUser('${u.id}')" class="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-[11px] font-bold">Edit / PIN</button>
            </div>
          `).join("")}
        </div>
      `;
    }

    if (modulId === "pelajaran" || modulId === "mengaji" || modulId === "lesbaca") {
      const filteredPlj = modulId === "mengaji"
        ? pelajaran.filter(p => p.kategori === "Mengaji")
        : modulId === "lesbaca"
        ? pelajaran.filter(p => p.kategori === "Les Membaca")
        : pelajaran;

      return `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Materi & Kurikulum</h3>
          ${user.role === "admin" ? `
            <form onsubmit="PanelModule.handleAddPelajaran(event)" class="space-y-2">
              <div class="grid grid-cols-2 gap-2">
                <select id="plj-kat" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"><option value="Mengaji">Mengaji</option><option value="Les Membaca">Les Membaca</option></select>
                <input id="plj-sub" type="text" required placeholder="Sub (Iqro / Al-Qur'an)" class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              </div>
              <input id="plj-nama" type="text" required placeholder="Nama Materi Pelajaran" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <button type="submit" class="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Tambah Materi</button>
            </form>
          ` : ""}
          <div class="space-y-2 pt-2 border-t border-slate-100">
            ${filteredPlj.map(p => `
              <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div><div class="text-xs font-extrabold text-slate-800">${p.nama}</div><div class="text-[10px] text-slate-500">${p.kategori} • ${p.subJenis}</div></div>
                ${user.role === "admin" ? `
                  <button onclick="PanelModule.togglePelajaran('${p.id}')" class="px-2.5 py-1 rounded-full text-[10px] font-bold ${p.aktif ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${p.aktif ? 'Aktif' : 'Nonaktif'}</button>
                ` : `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${p.aktif ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${p.aktif ? 'Aktif' : 'Nonaktif'}</span>`}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    if ((modulId === "input_progress" || modulId === "progress") && user.role !== "wali") {
      const activeMurid = scopedMurid.find(m => m.id === this.selectedMuridId) || scopedMurid[0];
      return `
        <form onsubmit="PanelModule.handleSaveProgress(event)" class="card-soft p-4 space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900">Input Laporan Progress Belajar</h3>
          <select id="prg-murid" onchange="PanelModule.selectMurid(this.value)" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            ${scopedMurid.map(m => `<option value="${m.id}" ${activeMurid && m.id === activeMurid.id ? 'selected' : ''}>${m.nama} (${m.pelajaran.join(" & ")})</option>`).join("")}
          </select>
          <select id="prg-pelajaran" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white">
            ${(activeMurid ? activeMurid.pelajaran : ["Mengaji", "Les Membaca"]).map(p => `<option value="${p}">${p}</option>`).join("")}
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
          <textarea id="prg-catatan" rows="2" placeholder="Catatan evaluasi..." class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"></textarea>
          <button type="submit" class="w-full py-3 rounded-xl hero-gradient text-white text-xs font-bold shadow-lg shadow-blue-500/20">Simpan Laporan Progress</button>
        </form>
      `;
    }

    if (modulId === "penilaian") {
      const rekap = window.SaveAkademik.rekapPenilaian(scopedProgress);
      return `
        <div class="card-soft p-4 space-y-3">
          <h3 class="text-xs font-extrabold text-slate-900">Rekap Penilaian & Capaian (${rekap.persen}%)</h3>
          <p class="text-[11px] text-slate-500">Kriteria: ${userData.lembaga.aturanPenilaian}</p>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="p-2.5 rounded-xl bg-emerald-50 text-emerald-700"><div class="text-sm font-extrabold">${rekap.counts["Sangat Lancar"]}</div><div class="text-[10px] font-bold">Sangat Lancar</div></div>
            <div class="p-2.5 rounded-xl bg-blue-50 text-blue-700"><div class="text-sm font-extrabold">${rekap.counts["Lancar"]}</div><div class="text-[10px] font-bold">Lancar</div></div>
            <div class="p-2.5 rounded-xl bg-amber-50 text-amber-700"><div class="text-sm font-extrabold">${rekap.counts["Perlu Latihan Ulang"]}</div><div class="text-[10px] font-bold">Latihan Ulang</div></div>
          </div>
        </div>
      `;
    }

    if (modulId === "riwayat") {
      return `
        <div class="card-soft p-4 space-y-2.5">
          <h3 class="text-xs font-extrabold text-slate-900">Riwayat Aktivitas</h3>
          ${akademik.riwayatAktivitas.slice(0, 12).map(r => `
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div class="font-bold text-slate-800">${r.aksi}</div>
              <div class="text-[10px] text-slate-500">${r.aktor} • ${r.waktu}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    const filteredLogs = this.laporanProgramFilter === "Semua"
      ? scopedProgress
      : scopedProgress.filter(p => p.pelajaran === this.laporanProgramFilter);
    const rekapNilai = window.SaveAkademik.rekapPenilaian(filteredLogs);
    const rekapAbsen = window.SaveAkademik.rekapAbsensiMurid(scopedMurid.map(m => m.id));

    return `
      <div class="card-soft p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xs font-extrabold text-slate-900">Laporan Pembelajaran (${userData.lembaga.formatLaporan})</h3>
          <select onchange="PanelModule.setLaporanFilter(this.value)" class="px-2.5 py-1 rounded-xl border border-slate-200 text-[11px] font-bold bg-white">
            <option value="Semua" ${this.laporanProgramFilter === 'Semua' ? 'selected' : ''}>Semua Program</option>
            <option value="Mengaji" ${this.laporanProgramFilter === 'Mengaji' ? 'selected' : ''}>Mengaji</option>
            <option value="Les Membaca" ${this.laporanProgramFilter === 'Les Membaca' ? 'selected' : ''}>Les Membaca</option>
          </select>
        </div>
        <div class="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] font-bold text-blue-900 flex flex-wrap justify-between gap-2">
          <span>Capaian Lancar: ${rekapNilai.persen}% (${rekapNilai.total} penilaian)</span>
          <span>Hadir: ${rekapAbsen.Hadir} • Izin: ${rekapAbsen.Izin} • Sakit: ${rekapAbsen.Sakit}</span>
        </div>
        ${filteredLogs.length === 0 ? `<p class="text-xs text-slate-400">Belum ada data tercatat.</p>` : filteredLogs.map(l => {
          const anak = scopedMurid.find(a => a.id === l.muridId);
          return `<div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"><div class="flex justify-between"><span class="text-xs font-extrabold text-slate-900">${anak ? anak.nama : l.muridId} • ${l.pelajaran}</span><span class="text-[10px] font-bold text-slate-400">${l.tanggal}</span></div><div class="text-xs font-bold text-blue-700">${l.detail1} — ${l.detail2} • ${l.kelancaran}</div><div class="text-[11px] text-slate-600">${l.catatan || '-'}</div></div>`;
        }).join("")}
      </div>
    `;
  },

  renderData(user) {
    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();
    const pelajaran = window.SavePelajaran.load();
    const scopedMurid = this.getScopedMurid(user);
    const scopedProgress = akademik.progress.filter(p => scopedMurid.some(m => m.id === p.muridId));
    const rekapNilai = window.SaveAkademik.rekapPenilaian(scopedProgress);
    const gurus = userData.users.filter(u => u.role === "guru");

    return `
      <div class="p-4 space-y-4">
        <div class="bg-white p-1.5 rounded-full border border-slate-200 grid grid-cols-2 gap-1.5 shadow-sm">
          <button onclick="PanelModule.setDataTab('master')" class="py-2.5 rounded-full text-xs font-extrabold transition ${this.dataKelompokTab === 'master' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Data Master</button>
          <button onclick="PanelModule.setDataTab('aktivitas')" class="py-2.5 rounded-full text-xs font-extrabold transition ${this.dataKelompokTab === 'aktivitas' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Aktivitas Pembelajaran</button>
        </div>

        ${this.dataKelompokTab === "master" ? `
          <div class="card-soft p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold text-slate-900">Data Murid (${scopedMurid.length})</h3>
              <span class="text-[10px] font-bold text-blue-600 uppercase">${user.role}</span>
            </div>
            ${scopedMurid.length === 0 ? `<p class="text-xs text-slate-400 text-center py-4">Tidak ada data murid.</p>` : scopedMurid.map(m => {
              const klp = userData.kelompok.find(k => k.id === m.kelompokId);
              return `
                <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-slate-900">${m.nama}</span>
                    <span class="text-[10px] font-bold text-blue-600">${m.id}</span>
                  </div>
                  <div class="text-[11px] text-slate-600">${m.kelasSekolah} • ${klp ? klp.nama : 'Kelompok Umum'}</div>
                  <div class="text-[11px] font-semibold text-emerald-700">Program: ${m.pelajaran.join(", ")}</div>
                </div>
              `;
            }).join("")}
          </div>

          ${user.role !== "wali" ? `
            <div class="card-soft p-4 space-y-2.5">
              <h3 class="text-xs font-extrabold text-slate-900">Data Guru & Kelompok Belajar</h3>
              ${gurus.map(g => `<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"><span class="font-extrabold text-slate-800">${g.nama}</span> <span class="text-slate-500">(${g.id})</span></div>`).join("")}
              ${userData.kelompok.map(k => `<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"><span class="font-extrabold text-slate-800">${k.nama}</span> <span class="text-slate-500">• ${k.waktu}</span></div>`).join("")}
            </div>

            <div class="card-soft p-4 space-y-2">
              <h3 class="text-xs font-extrabold text-slate-900">Program & Materi Pembelajaran</h3>
              ${pelajaran.map(pl => `<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-xs"><span class="font-bold text-slate-800">${pl.nama}</span><span class="text-[11px] font-semibold text-blue-600">${pl.kategori}</span></div>`).join("")}
            </div>
          ` : ""}
        ` : `
          <div class="card-soft p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold text-slate-900">Catatan Progress & Riwayat Penilaian (${scopedProgress.length})</h3>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700">Lancar ${rekapNilai.persen}%</span>
            </div>
            ${scopedProgress.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Belum ada aktivitas pembelajaran.</p>` : scopedProgress.map(p => {
              const m = scopedMurid.find(x => x.id === p.muridId);
              return `
                <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-extrabold text-slate-900">${m ? m.nama : p.muridId} • ${p.pelajaran}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-slate-200">${p.kelancaran}</span>
                  </div>
                  <div class="text-xs font-bold text-blue-700">${p.detail1} — ${p.detail2} (${p.tanggal})</div>
                  <div class="text-[11px] text-slate-600">${p.catatan || '-'}</div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>
    `;
  },

  renderProfil(user) {
    const fitur = window.SaveFitur.load();
    const labelPeran = user.role === "admin" ? "Admin" : user.role === "guru" ? "Guru" : "Orang Tua";
    return `
      <div class="p-4 space-y-3.5">
        <div class="card-soft p-4 flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl hero-gradient text-white flex items-center justify-center font-extrabold text-base">${user.nama.charAt(0)}</div>
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">${user.nama}</h3>
            <p class="text-xs text-slate-500">ID: ${user.id} • Peran: ${labelPeran}</p>
          </div>
        </div>

        <div class="card-soft p-4 space-y-1.5 text-xs">
          <h4 class="text-xs font-extrabold text-slate-800 mb-1">Informasi Pribadi & Kontak</h4>
          <div class="flex justify-between"><span class="text-slate-500">Jabatan / Peran</span><span class="font-bold text-slate-800">${user.jabatan || labelPeran}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Nomor HP</span><span class="font-bold text-slate-800">${user.hp || '-'}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Email</span><span class="font-bold text-slate-800">${user.email || '-'}</span></div>
        </div>

        <div class="card-soft p-4 space-y-2.5">
          <h4 class="text-xs font-extrabold text-slate-800">Keamanan & Preferensi</h4>
          <button onclick="PanelModule.ubahPinSendiri('${user.id}')" class="w-full py-2.5 px-3.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 text-xs font-bold flex items-center justify-between">
            <span>Ubah PIN (4–6 Karakter)</span>
            <i data-lucide="key-round" class="w-4 h-4"></i>
          </button>
          <button onclick="PanelModule.ubahSandiSendiri('${user.id}')" class="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold flex items-center justify-between">
            <span>Ubah Kata Sandi</span>
            <i data-lucide="shield-check" class="w-4 h-4"></i>
          </button>
          <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span class="text-xs font-bold text-slate-700">Preferensi Notifikasi</span>
            <button onclick="PanelModule.toggleFitur('pref_notifikasi_suara')" class="px-3 py-1 rounded-full text-[11px] font-extrabold ${fitur.pref_notifikasi_suara ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}">${fitur.pref_notifikasi_suara ? 'AKTIF' : 'NONAKTIF'}</button>
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span class="text-xs font-bold text-slate-700">Tampilan Ringkas Beranda</span>
            <button onclick="PanelModule.toggleFitur('pref_ringkas_beranda')" class="px-3 py-1 rounded-full text-[11px] font-extrabold ${fitur.pref_ringkas_beranda ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'}">${fitur.pref_ringkas_beranda ? 'AKTIF' : 'OFF'}</button>
          </div>
          <button onclick="LoginModule.lupaPinInfo()" class="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold flex items-center justify-between">
            <span>Bantuan Lupa ID / PIN</span>
            <i data-lucide="circle-help" class="w-4 h-4"></i>
          </button>
        </div>

        <button onclick="AppController.logout()" class="w-full py-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-extrabold">Keluar Akun</button>
      </div>
    `;
  },

  renderSetting(user) {
    if (user.role !== "admin") {
      return `
        <div class="p-4">
          <div class="card-soft p-5 space-y-2 text-center">
            <h3 class="text-sm font-extrabold text-slate-900">Preferensi Aplikasi</h3>
            <p class="text-xs text-slate-500">Pengaturan lembaga dan sistem hanya dapat diubah oleh Admin berwenang.</p>
          </div>
        </div>
      `;
    }

    const lembaga = window.SaveUser.load().lembaga;
    const fitur = window.SaveFitur.load();
    return `
      <div class="p-4 space-y-4">
        <form onsubmit="PanelModule.handleSaveSetting(event)" class="card-soft p-4 space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900">Setting Lembaga & Operasional</h3>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Identitas / Nama Lembaga</label>
            <input id="set-nama-lembaga" type="text" required value="${lembaga.namaLembaga}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Tahun Ajaran</label>
            <input id="set-tahun-ajaran" type="text" required value="${lembaga.tahunAjaran}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Hari & Jam Pembelajaran</label>
            <input id="set-hari-jam" type="text" required value="${lembaga.hariJam}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Kriteria Penilaian</label>
            <input id="set-penilaian" type="text" required value="${lembaga.aturanPenilaian}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Konfigurasi Format Laporan</label>
            <input id="set-laporan" type="text" required value="${lembaga.formatLaporan}" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <button type="submit" class="w-full py-3 rounded-xl hero-gradient text-white text-xs font-bold shadow-lg shadow-blue-500/20">Simpan Pengaturan Lembaga</button>
        </form>

        <div class="card-soft p-4 space-y-2.5">
          <h3 class="text-xs font-extrabold text-slate-900">Hak Akses Pengguna</h3>
          ${[
            { key: "guru_input_progress", label: "Guru: Input & Simpan Laporan Progress" },
            { key: "guru_edit_absensi", label: "Guru: Isi & Ubah Absensi Harian" },
            { key: "wali_lihat_absensi", label: "Orang Tua: Lihat Riwayat Absensi Anak" },
            { key: "wali_lihat_progress", label: "Orang Tua: Lihat Riwayat Progress Belajar" }
          ].map(it => `
            <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span class="text-xs font-bold text-slate-700 pr-2">${it.label}</span>
              <button onclick="PanelModule.toggleFitur('${it.key}')" class="px-3 py-1 rounded-full text-[10px] font-extrabold ${fitur[it.key] ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}">${fitur[it.key] ? 'AKTIF' : 'NONAKTIF'}</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  },

  changeAbsenProgram(prog) {
    if (this.hasUnsavedAbsen && !confirm("Perubahan absensi belum disimpan. Lanjut ganti program?")) return;
    this.absenFilter = prog;
    this.syncDraftAbsensi(window.AppController.currentUser);
    window.AppController.render();
  },
  changeAbsenTanggal(tgl) {
    if (this.hasUnsavedAbsen && !confirm("Perubahan absensi belum disimpan. Lanjut ganti tanggal?")) return;
    this.absenTanggal = tgl;
    this.syncDraftAbsensi(window.AppController.currentUser);
    window.AppController.render();
  },
  pickDraftAbsen(muridId, status) {
    this.draftAbsensi[muridId] = status;
    this.hasUnsavedAbsen = true;
    window.AppController.render();
  },
  pickDraftKeterangan(muridId, val) {
    this.draftKeterangan[muridId] = val;
    this.hasUnsavedAbsen = true;
  },
  saveAbsensiBatch() {
    const user = window.AppController.currentUser;
    window.SaveAkademik.simpanBatchAbsen(this.absenTanggal, this.absenFilter, this.draftAbsensi, this.draftKeterangan, user ? user.id : "ADMIN");
    this.hasUnsavedAbsen = false;
    window.AppController.toast("Absensi berhasil dicatat.", "emerald");
    window.AppController.render();
  },

  openMenuModul(id) { this.menuActiveModul = id; window.AppController.render(); window.AppController.resetScrollTop(); },
  closeMenuModul() { this.menuActiveModul = null; window.AppController.render(); },
  setDataTab(tab) { this.dataKelompokTab = tab; window.AppController.render(); },
  setLaporanFilter(val) { this.laporanProgramFilter = val; window.AppController.render(false); },

  approveMurid(regId) {
    if (!window.SaveUser.terimaPendaftar(regId)) { window.AppController.toast("Akses ditolak.", "red"); return; }
    window.AppController.toast("Pendaftaran disetujui.", "emerald");
    window.AppController.render();
  },
  rejectMurid(regId) {
    if (!confirm("Yakin menolak pendaftaran ini?")) return;
    if (!window.SaveUser.tolakPendaftar(regId)) { window.AppController.toast("Akses ditolak.", "red"); return; }
    window.AppController.toast("Pendaftaran ditolak.", "amber");
    window.AppController.render();
  },
  toggleWaliManual(val) { const w = document.getElementById("adm-wali-manual-wrap"); if (w) w.style.display = val ? "none" : "grid"; },
  handleAdminDaftar(e) {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll("input[name='adm-plj']:checked")).map(el => el.value);
    if (!checked.length) { window.AppController.toast("Pilih minimal 1 pelajaran.", "amber"); return; }
    const id = window.SaveUser.daftarLangsungAdmin({
      existingWaliId: document.getElementById("adm-existing-wali").value,
      namaWali: document.getElementById("adm-nama-wali").value.trim() || "Orang Tua / Wali",
      hpWali: document.getElementById("adm-hp-wali").value.trim() || "-",
      namaMurid: document.getElementById("adm-nama-murid").value.trim(),
      kelasSekolah: document.getElementById("adm-kelas").value.trim(),
      kelompokId: document.getElementById("adm-kelompok").value,
      pelajaran: checked
    });
    if (!id) { window.AppController.toast("Akses ditolak.", "red"); return; }
    window.AppController.toast(`Murid ${id} tersimpan.`, "emerald");
    this.closeMenuModul();
  },
  handleAddKelompok(e) {
    e.preventDefault();
    if (!window.SaveUser.tambahKelompok(document.getElementById("klp-nama").value.trim(), document.getElementById("klp-waktu").value.trim())) {
      window.AppController.toast("Akses ditolak.", "red");
      return;
    }
    window.AppController.toast("Kelompok ditambahkan.", "emerald");
    window.AppController.render();
  },
  toggleFitur(key) { window.SaveFitur.toggle(key); window.AppController.toast("Preferensi / akses diperbarui.", "blue"); window.AppController.render(); },
  promptEditUser(userId) {
    const u = window.SaveUser.load().users.find(x => x.id === userId);
    if (!u) return;
    const nama = prompt("Edit Nama Pengguna:", u.nama);
    if (nama === null) return;
    const pin = prompt("Edit / Reset PIN (4–6 karakter):", u.pin);
    if (pin && pin.length >= 4 && pin.length <= 6) {
      if (!window.SaveUser.updateUser(userId, { nama: nama.trim() || u.nama, pin: pin.trim() })) {
        window.AppController.toast("Akses ditolak.", "red");
        return;
      }
      window.AppController.toast("Data pengguna & PIN diperbarui.", "emerald");
      window.AppController.render();
    } else {
      window.AppController.toast("PIN harus 4 sampai 6 karakter.", "red");
    }
  },
  ubahPinSendiri(userId) {
    const pin = prompt("Masukkan PIN baru (4–6 karakter):");
    if (!pin) return;
    if (pin.length >= 4 && pin.length <= 6) {
      window.SaveUser.updateUser(userId, { pin: pin.trim() });
      window.AppController.toast("PIN berhasil diperbarui.", "emerald");
    } else {
      window.AppController.toast("PIN harus 4 sampai 6 karakter.", "red");
    }
  },
  ubahSandiSendiri(userId) {
    const pwd = prompt("Masukkan kata sandi baru (minimal 6 karakter):");
    if (!pwd) return;
    if (pwd.length >= 6) {
      window.SaveUser.updateUser(userId, { password: pwd.trim() });
      window.AppController.toast("Kata sandi berhasil diperbarui.", "emerald");
    } else {
      window.AppController.toast("Kata sandi minimal 6 karakter.", "red");
    }
  },
  handleSaveSetting(e) {
    e.preventDefault();
    const ok = window.SaveUser.updateLembaga({
      namaLembaga: document.getElementById("set-nama-lembaga").value.trim(),
      tahunAjaran: document.getElementById("set-tahun-ajaran").value.trim(),
      hariJam: document.getElementById("set-hari-jam").value.trim(),
      aturanPenilaian: document.getElementById("set-penilaian").value.trim(),
      formatLaporan: document.getElementById("set-laporan").value.trim()
    });
    if (!ok) { window.AppController.toast("Akses ditolak.", "red"); return; }
    if (window.SaveAkademik && window.AppController.currentUser) {
      window.SaveAkademik.catatLog(window.AppController.currentUser.id, "Memperbarui pengaturan lembaga");
    }
    window.AppController.toast("Pengaturan lembaga tersimpan.", "emerald");
  },
  handleAddPelajaran(e) {
    e.preventDefault();
    window.SavePelajaran.tambah(document.getElementById("plj-kat").value, document.getElementById("plj-sub").value.trim(), document.getElementById("plj-nama").value.trim());
    window.AppController.toast("Materi ditambahkan.", "emerald");
    window.AppController.render();
  },
  togglePelajaran(id) { window.SavePelajaran.toggleAktif(id); window.AppController.render(); },
  selectMurid(id) { this.selectedMuridId = id; window.AppController.render(); },
  handleSaveProgress(e) {
    e.preventDefault();
    const muridId = document.getElementById("prg-murid").value;
    const m = window.SaveUser.load().murid.find(x => x.id === muridId);
    const aktor = window.AppController.currentUser ? window.AppController.currentUser.id : "GURU";
    window.SaveAkademik.tambahProgress({
      muridId,
      namaMurid: m ? m.nama : muridId,
      pelajaran: document.getElementById("prg-pelajaran").value,
      detail1: document.getElementById("prg-detail1").value.trim(),
      detail2: document.getElementById("prg-detail2").value.trim(),
      kelancaran: document.getElementById("prg-lancar").value,
      catatan: document.getElementById("prg-catatan").value.trim()
    }, aktor);
    window.AppController.toast("Laporan progress tersimpan.", "emerald");
    this.closeMenuModul();
    window.AppController.switchTab("beranda");
  }
};
