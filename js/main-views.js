const MainViews = {
  renderBeranda() {
    const ak = DB.loadAkademik();
    const visibleMurid = App.getScopedMurid();
    const visibleProgress = App.getScopedProgress();

    const firstAnak = visibleMurid[0];
    const heroName = App.user.role === "wali" && firstAnak ? firstAnak.nama : App.user.nama;
    const heroSub = App.user.role === "wali"
      ? `${firstAnak ? firstAnak.kelasSekolah : 'Orang Tua'} • ${App.user.nama}`
      : App.user.jabatan;

    const totalMurid = visibleMurid.length;
    const totalMengaji = visibleMurid.filter(m => m.pelajaran.includes("Mengaji")).length;
    const totalBaca = visibleMurid.filter(m => m.pelajaran.includes("Les Membaca")).length;
    const capaianPct = DB.computeCapaianPct(visibleProgress);

    const statCards = [
      { label: "Murid", val: String(totalMurid), icon: "users", bg: "bg-[#EBF3FF] text-[#1E6BFF]", action: "App.switchTab('data')" },
      { label: "Mengaji", val: String(totalMengaji), icon: "book-open", bg: "bg-[#E6F9F1] text-emerald-600", action: "App.absenFilter='Mengaji'; App.switchTab('absensi')" },
      { label: "Les Baca", val: String(totalBaca), icon: "book-text", bg: "bg-[#FFF7E6] text-amber-600", action: "App.absenFilter='Les Membaca'; App.switchTab('absensi')" },
      { label: "Capaian", val: `${capaianPct}%`, icon: "award", bg: "bg-[#F3EEFF] text-purple-600", action: "App.switchTab('data')" }
    ];

    const quickActions = App.user.role === "admin" ? [
      { label: "Tambah Murid", icon: "user-plus", bg: "bg-[#EBF3FF]", iconBg: "bg-[#1E6BFF] text-white", action: "AdminModals.openModulDaftarMurid()" },
      { label: "Absensi", icon: "calendar-check", bg: "bg-[#E6F9F1]", iconBg: "bg-emerald-500 text-white", action: "App.switchTab('absensi')" },
      { label: "Persetujuan", icon: "user-check", bg: "bg-[#F3EEFF]", iconBg: "bg-purple-600 text-white", action: "AdminModals.openModulPersetujuan()" },
      { label: "Akun Pengguna", icon: "shield-check", bg: "bg-[#FFF7E6]", iconBg: "bg-amber-500 text-white", action: "AdminModals.openModulAkunUser()" }
    ] : App.user.role === "guru" ? [
      { label: "Penilaian", icon: "clipboard-check", bg: "bg-[#EBF3FF]", iconBg: "bg-[#1E6BFF] text-white", action: "AdminModals.openModulInputProgress()" },
      { label: "Absensi", icon: "calendar-check", bg: "bg-[#E6F9F1]", iconBg: "bg-emerald-500 text-white", action: "App.switchTab('absensi')" },
      { label: "Murid Saya", icon: "users", bg: "bg-[#F3EEFF]", iconBg: "bg-purple-600 text-white", action: "App.switchTab('data')" },
      { label: "Jadwal", icon: "calendar-days", bg: "bg-[#FFF7E6]", iconBg: "bg-amber-500 text-white", action: "AdminModals.openModulJadwal()" }
    ] : [
      { label: "Perkembangan", icon: "chart-no-axes-combined", bg: "bg-[#EBF3FF]", iconBg: "bg-[#1E6BFF] text-white", action: "App.switchTab('data')" },
      { label: "Kehadiran", icon: "calendar-check", bg: "bg-[#E6F9F1]", iconBg: "bg-emerald-500 text-white", action: "App.switchTab('absensi')" },
      { label: "Pengumuman", icon: "megaphone", bg: "bg-[#F3EEFF]", iconBg: "bg-purple-600 text-white", action: "AdminModals.openModulPengumuman()" },
      { label: "Pesan Guru", icon: "message-circle", bg: "bg-[#FFF7E6]", iconBg: "bg-amber-500 text-white", action: "App.showLupaPinModal()" }
    ];

    const radius = 40;
    const circumference = 251.33;
    const dashOffset = +(circumference * (1 - capaianPct / 100)).toFixed(2);
    const statusLabel = capaianPct >= 80 ? "Sangat Baik!" : capaianPct >= 70 ? "Baik & Berkembang" : "Perlu Muraja'ah";

    return `
      <div class="px-4 pt-1 pb-4 space-y-4">
        <div class="hero-blue-card p-5 text-white">
          <svg viewBox="0 0 120 120" width="124" height="124" class="w-[124px] h-[124px] absolute -right-3 -bottom-3 text-white/15 pointer-events-none">
            <path fill="currentColor" d="M60 15L10 38l50 23 41-18.8V72h9V38L60 15zm-32 45v18c0 11 14.3 20 32 20s32-9 32-20V60L60 74.5 28 60z"/>
          </svg>
          <div class="flex items-center gap-4 relative z-10">
            <div class="w-[70px] h-[70px] rounded-full bg-[#D8E8FF] p-0.5 border-2 border-white/60 shadow-md shrink-0 overflow-hidden">
              ${Illustrations.avatar()}
            </div>
            <div class="min-w-0 flex-1">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                ${App.user.role === 'admin' ? 'Admin' : App.user.role === 'guru' ? 'Guru / Pengajar' : 'Orang Tua'}
              </span>
              <h2 class="text-[18px] font-extrabold text-white leading-snug truncate">${heroName}</h2>
              <p class="text-xs font-medium text-blue-100 mt-0.5 truncate">${heroSub}</p>
              <button onclick="App.switchTab('profil')" class="mt-2.5 inline-flex items-center gap-1 rounded-full bg-white/22 hover:bg-white/30 backdrop-blur-xs text-white text-[11px] font-bold px-3.5 py-1.5 transition">
                <span>Lihat Detail</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2.5">
          ${statCards.map(sc => `
            <button onclick="${sc.action}" class="soft-card p-3 text-center active:scale-95 transition cursor-pointer">
              <div class="w-8 h-8 mx-auto rounded-xl ${sc.bg} flex items-center justify-center mb-1.5">
                <i data-lucide="${sc.icon}" class="w-4 h-4"></i>
              </div>
              <div class="text-base font-extrabold text-slate-900 leading-tight">${sc.val}</div>
              <div class="text-[10px] font-semibold text-slate-500 mt-0.5">${sc.label}</div>
            </button>
          `).join("")}
        </div>

        <div class="soft-card p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i data-lucide="zap" class="w-4 h-4 text-amber-500"></i>
              <h3 class="text-[14px] font-extrabold text-slate-900">Aksi Cepat</h3>
            </div>
            <button onclick="App.switchTab('menu')" class="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1E6BFF]">
              Lihat Semua <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
          <div class="grid grid-cols-4 gap-2">
            ${quickActions.map(qa => `
              <button onclick="${qa.action}" class="${qa.bg} rounded-2xl p-3 flex flex-col items-center justify-center gap-2 active:scale-95 transition">
                <div class="w-8 h-8 rounded-xl ${qa.iconBg} flex items-center justify-center shadow-xs">
                  <i data-lucide="${qa.icon}" class="w-4 h-4"></i>
                </div>
                <span class="text-[10.5px] font-extrabold text-slate-700 text-center leading-tight">${qa.label}</span>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="soft-card p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i data-lucide="megaphone" class="w-4 h-4 text-rose-500"></i>
              <h3 class="text-[14px] font-extrabold text-slate-900">Pengumuman</h3>
            </div>
            <span class="text-[11px] font-bold text-[#1E6BFF]">• ${ak.pengumuman.tanggal} •</span>
          </div>
          <div onclick="AdminModals.openModulPengumuman()" class="bg-[#F4F7FC] hover:bg-[#EBF3FF]/70 rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer transition">
            <div class="w-8 h-8 rounded-full bg-[#1E6BFF] text-white flex items-center justify-center shrink-0 font-extrabold text-xs">i</div>
            <p class="text-[11.5px] font-semibold text-slate-700 leading-snug flex-1">${ak.pengumuman.isi}</p>
            <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400 shrink-0"></i>
          </div>
        </div>

        <div class="soft-card p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-6 h-6 rounded-lg bg-[#EBF3FF] text-[#1E6BFF] flex items-center justify-center">
                <i data-lucide="chart-no-axes-combined" class="w-3.5 h-3.5"></i>
              </div>
              <h3 class="text-[14px] font-extrabold text-slate-900">Progress Belajar</h3>
            </div>
            <button onclick="App.progressPeriod = App.progressPeriod === 'Bulan Ini' ? 'Minggu Ini' : 'Bulan Ini'; App.render(false);" class="px-3 py-1 rounded-full bg-[#F4F7FC] border border-slate-100 text-[11px] font-bold text-slate-600">
              ${App.progressPeriod}
            </button>
          </div>

          <div class="flex items-center justify-between gap-3.5 pt-1">
            <div class="relative w-[88px] h-[88px] shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" width="88" height="88" class="w-[88px] h-[88px] block">
                <circle cx="50" cy="50" r="${radius}" fill="none" stroke="#E2E8F0" stroke-width="10" />
                <circle
                  cx="50"
                  cy="50"
                  r="${radius}"
                  fill="none"
                  stroke="#10B981"
                  stroke-width="10"
                  stroke-linecap="round"
                  stroke-dasharray="${circumference}"
                  stroke-dashoffset="${dashOffset}"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <span class="absolute inset-0 flex items-center justify-center text-[17px] font-extrabold text-slate-900 pointer-events-none">
                ${capaianPct}%
              </span>
            </div>

            <div class="flex-1 min-w-0">
              <div class="text-[14px] font-extrabold text-emerald-600 leading-tight">${statusLabel}</div>
              <p class="text-[11px] font-medium text-slate-500 mt-1 leading-relaxed">
                Dihitung nyata dari ${visibleProgress.length} penilaian mengaji &amp; membaca tercatat.
              </p>
            </div>

            ${Illustrations.trophy()}
          </div>
        </div>

        <div class="soft-card p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i data-lucide="clock" class="w-4 h-4 text-[#1E6BFF]"></i>
              <h3 class="text-[14px] font-extrabold text-slate-900">Aktivitas Terbaru</h3>
            </div>
            <button onclick="App.switchTab('data')" class="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1E6BFF]">
              Lihat Semua <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="space-y-3 relative pl-4 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-slate-200">
            ${visibleProgress.slice(0, 3).map((item, idx) => {
              const dots = ["bg-[#1E6BFF]", "bg-emerald-500", "bg-amber-500"];
              const badges = ["bg-[#F3EEFF] text-purple-600", "bg-[#E6F9F1] text-emerald-600", "bg-[#FFF7E6] text-amber-600"];
              const icon = item.pelajaran === "Mengaji" ? "book-open" : "book-text";
              return `
                <div class="relative flex items-center justify-between gap-2.5">
                  <span class="w-3 h-3 rounded-full ${dots[idx % 3]} ring-4 ring-white absolute -left-[16px]"></span>
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-9 h-9 rounded-2xl ${badges[idx % 3]} flex items-center justify-center shrink-0">
                      <i data-lucide="${icon}" class="w-4 h-4"></i>
                    </div>
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-slate-900 truncate">${item.namaMurid}: ${item.detail1}</div>
                      <div class="text-[10.5px] font-medium text-slate-400 truncate">${item.detail2} • ${item.waktu || item.tanggal}</div>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#E6F9F1] text-emerald-700 shrink-0">
                    ${item.kelancaran}
                  </span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  },

  renderAbsensi() {
    const ak = DB.loadAkademik();
    const fitur = DB.loadFitur();

    if (App.user.role === "wali" && !fitur.wali_lihat_absensi) {
      return `<div class="p-4"><div class="soft-card p-6 text-center text-xs font-bold text-amber-700">Akses riwayat absensi sedang dinonaktifkan oleh Admin.</div></div>`;
    }

    const filteredMurid = App.getScopedMurid().filter(m => m.pelajaran.includes(App.absenFilter));
    const canEdit = App.user.role === "admin" || (App.user.role === "guru" && fitur.guru_edit_absensi);

    const getEffectiveStatus = (muridId) => {
      if (App.absenDraft && Object.prototype.hasOwnProperty.call(App.absenDraft, muridId)) {
        return App.absenDraft[muridId];
      }
      const rec = ak.absensi.find(a => a.tanggal === App.absenDate && a.muridId === muridId && a.pelajaran === App.absenFilter);
      return rec ? rec.status : "Belum Diabsen";
    };

    let countHadir = 0, countIzin = 0, countSakit = 0, countAlfa = 0, countBelum = 0;
    filteredMurid.forEach(m => {
      const st = getEffectiveStatus(m.id);
      if (st === "Hadir") countHadir++;
      else if (st === "Izin") countIzin++;
      else if (st === "Sakit") countSakit++;
      else if (st === "Alfa" || st === "Alpha") countAlfa++;
      else countBelum++;
    });

    return `
      <div class="px-4 pt-2 pb-4 space-y-4">
        <div class="bg-white p-1.5 rounded-full shadow-xs border border-slate-100 grid grid-cols-2 gap-1.5">
          <button onclick="App.changeAbsenFilter('Mengaji')" class="py-2.5 rounded-full text-xs font-extrabold transition ${App.absenFilter === 'Mengaji' ? 'bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white shadow' : 'text-slate-600'}">
            Mengaji
          </button>
          <button onclick="App.changeAbsenFilter('Les Membaca')" class="py-2.5 rounded-full text-xs font-extrabold transition ${App.absenFilter === 'Les Membaca' ? 'bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white shadow' : 'text-slate-600'}">
            Les Membaca
          </button>
        </div>

        <div class="soft-card p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-slate-900">Absensi • ${App.absenFilter}</h3>
              <p class="text-[11px] text-slate-500">Pilih tanggal &amp; status kehadiran murid</p>
            </div>
            <input type="date" value="${App.absenDate}" onchange="App.changeAbsenDate(this.value)" class="px-3 py-1.5 rounded-xl bg-[#EBF3FF] border border-blue-200 text-xs font-extrabold text-[#1E6BFF]" />
          </div>

          <div class="grid grid-cols-5 gap-1.5 text-center">
            <div class="p-2 rounded-xl bg-[#E6F9F1] text-emerald-700">
              <div class="text-sm font-extrabold">${countHadir}</div>
              <div class="text-[9.5px] font-bold">Hadir</div>
            </div>
            <div class="p-2 rounded-xl bg-[#EBF3FF] text-[#1E6BFF]">
              <div class="text-sm font-extrabold">${countIzin}</div>
              <div class="text-[9.5px] font-bold">Izin</div>
            </div>
            <div class="p-2 rounded-xl bg-[#FFF7E6] text-amber-700">
              <div class="text-sm font-extrabold">${countSakit}</div>
              <div class="text-[9.5px] font-bold">Sakit</div>
            </div>
            <div class="p-2 rounded-xl bg-rose-50 text-rose-600">
              <div class="text-sm font-extrabold">${countAlfa}</div>
              <div class="text-[9.5px] font-bold">Alfa</div>
            </div>
            <div class="p-2 rounded-xl bg-slate-100 text-slate-600">
              <div class="text-sm font-extrabold">${countBelum}</div>
              <div class="text-[9.5px] font-bold">Belum</div>
            </div>
          </div>

          ${App.absenSavedBanner ? `
            <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs font-extrabold text-emerald-800">
              <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600 shrink-0"></i>
              <span>Absensi berhasil dicatat untuk ${DB.formatDateShort(App.absenDate)}!</span>
            </div>
          ` : ""}

          ${App.absenDirty ? `
            <div class="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-[11px] font-bold text-amber-800">
              <span>Ada perubahan belum disimpan</span>
              <button onclick="App.saveAbsensiBatch()" class="px-3 py-1 rounded-full bg-amber-600 text-white text-[10.5px] font-extrabold">Simpan Sekarang</button>
            </div>
          ` : ""}

          ${filteredMurid.length === 0 ? `
            <div class="py-8 text-center text-xs font-semibold text-slate-400">
              Tidak ada murid terdaftar pada program ${App.absenFilter}.
            </div>
          ` : filteredMurid.map(m => {
            const status = getEffectiveStatus(m.id);
            const isBelum = status === "Belum Diabsen";
            const badgeCls = status === "Hadir" ? "bg-[#E6F9F1] text-emerald-700"
              : status === "Izin" ? "bg-[#EBF3FF] text-[#1E6BFF]"
              : status === "Sakit" ? "bg-[#FFF7E6] text-amber-700"
              : (status === "Alfa" || status === "Alpha") ? "bg-rose-50 text-rose-600"
              : "bg-amber-100 text-amber-800 border border-amber-300";

            return `
              <div class="p-3.5 rounded-2xl ${isBelum ? 'bg-amber-50/45 border border-amber-200' : 'bg-[#F5F8FF] border border-slate-100'} space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <div class="text-xs font-extrabold text-slate-900">${m.nama} <span class="text-[10px] font-bold text-[#1E6BFF]">(${m.id})</span></div>
                    <div class="text-[11px] text-slate-500">${m.kelasSekolah}</div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold ${badgeCls}">${status}</span>
                </div>

                ${canEdit ? `
                  <div class="grid grid-cols-4 gap-1.5">
                    ${["Hadir", "Izin", "Sakit", "Alfa"].map(opt => `
                      <button onclick="App.selectDraftAbsen('${m.id}', '${opt}')" class="py-2 rounded-xl text-[11px] font-extrabold border transition ${status === opt ? 'bg-[#1E6BFF] text-white border-[#1E6BFF] shadow-xs' : 'bg-white text-slate-600 border-slate-200'}">
                        ${opt}
                      </button>
                    `).join("")}
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}

          ${canEdit && filteredMurid.length > 0 ? `
            <button onclick="App.saveAbsensiBatch()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white text-xs font-extrabold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 active:scale-[0.99] transition">
              <i data-lucide="save" class="w-4 h-4"></i>
              <span>Simpan Absensi</span>
            </button>
          ` : ""}
        </div>
      </div>
    `;
  },

  renderMenuGrid() {
    const db = DB.loadUsers();
    const pendingCount = db.pendaftaranPending.length;
    const role = App.user.role;

    const catA = [
      { id: "data-murid", title: role === "wali" ? "Identitas Anak" : "Data Murid", desc: role === "wali" ? "Profil & program belajar anak" : "Daftar murid aktif & rincian", icon: "users", color: "bg-[#EBF3FF] text-[#1E6BFF]", roles: ["admin", "guru", "wali"], action: "App.switchTab('data')" },
      { id: "data-guru", title: "Data Guru", desc: "Pengajar & penugasan kelompok", icon: "graduation-cap", color: "bg-[#E6F9F1] text-emerald-600", roles: ["admin"], action: "AdminModals.openModulDataGuru()" },
      { id: "kelompok", title: "Kelompok Belajar", desc: "Jadwal & pembagian kelompok", icon: "layers", color: "bg-[#F3EEFF] text-purple-600", roles: ["admin", "guru"], action: "AdminModals.openModulKelompok()" },
      { id: "akun-user", title: "Akun Pengguna", desc: "Kelola username, peran & PIN", icon: "shield-check", color: "bg-[#FFF7E6] text-amber-600", roles: ["admin"], action: "AdminModals.openModulAkunUser()" },
      { id: "persetujuan", title: "Persetujuan Pendaftaran", desc: `${pendingCount} antrean menunggu verifikasi`, icon: "user-check", color: "bg-rose-50 text-rose-600", badge: pendingCount > 0 ? String(pendingCount) : "", roles: ["admin"], action: "AdminModals.openModulPersetujuan()" }
    ].filter(c => c.roles.includes(role));

    const catB = [
      { id: "plj-mengaji", title: "Program Mengaji", desc: "Iqro Jilid 1–6 & Al-Qur'an", icon: "book-open", color: "bg-[#E6F9F1] text-emerald-600", roles: ["admin", "guru", "wali"], action: "App.absenFilter='Mengaji'; App.switchTab('absensi')" },
      { id: "plj-baca", title: "Program Les Membaca", desc: "Tahapan membaca & kelancaran", icon: "book-text", color: "bg-[#EBF3FF] text-[#1E6BFF]", roles: ["admin", "guru", "wali"], action: "App.absenFilter='Les Membaca'; App.switchTab('absensi')" },
      { id: "materi", title: "Materi & Kurikulum", desc: "Daftar pelajaran & target capaian", icon: "library", color: "bg-[#F3EEFF] text-purple-600", roles: ["admin", "guru", "wali"], action: "AdminModals.openModulPelajaran()" },
      { id: "penilaian", title: "Penilaian", desc: "Input evaluasi sesi belajar", icon: "clipboard-check", color: "bg-[#FFF7E6] text-amber-600", roles: ["admin", "guru"], action: "AdminModals.openModulInputProgress()" },
      { id: "progress", title: "Catatan Progress", desc: "Riwayat capaian & evaluasi", icon: "history", color: "bg-cyan-50 text-cyan-700", roles: ["admin", "guru", "wali"], action: "App.switchTab('data')" }
    ].filter(c => c.roles.includes(role));

    const catC = [
      { id: "absensi", title: "Absensi", desc: "Kehadiran harian & rekap tanggal", icon: "calendar-check", color: "bg-[#E6F9F1] text-emerald-600", roles: ["admin", "guru", "wali"], action: "App.switchTab('absensi')" },
      { id: "jadwal", title: "Jadwal", desc: "Hari & jam belajar kelompok", icon: "calendar-days", color: "bg-[#EBF3FF] text-[#1E6BFF]", roles: ["admin", "guru", "wali"], action: "AdminModals.openModulJadwal()" },
      { id: "pengumuman", title: "Pengumuman", desc: "Informasi & evaluasi lembaga", icon: "megaphone", color: "bg-rose-50 text-rose-600", roles: ["admin", "guru", "wali"], action: "AdminModals.openModulPengumuman()" },
      { id: "laporan", title: "Laporan", desc: "Rekap belajar & kirim WhatsApp", icon: "file-chart-column", color: "bg-[#F3EEFF] text-purple-600", roles: ["admin", "guru", "wali"], action: "App.switchTab('data')" },
      { id: "riwayat-aktivitas", title: "Riwayat Aktivitas", desc: "Log perubahan & operasional", icon: "history", color: "bg-slate-100 text-slate-700", roles: ["admin", "guru"], action: "AdminModals.openModulRiwayatAktivitas()" }
    ].filter(c => c.roles.includes(role));

    const renderSection = (title, items) => `
      <div class="space-y-2.5">
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">${title}</h3>
        <div class="grid grid-cols-2 gap-2.5">
          ${items.map(it => `
            <button onclick="${it.action}" class="soft-card p-3.5 text-left flex flex-col justify-between gap-2.5 active:scale-[0.98] transition relative">
              <div class="flex items-center justify-between w-full">
                <div class="w-9 h-9 rounded-2xl ${it.color} flex items-center justify-center shrink-0">
                  <i data-lucide="${it.icon}" class="w-4 h-4"></i>
                </div>
                ${it.badge ? `<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">${it.badge}</span>` : ""}
              </div>
              <div>
                <div class="text-xs font-extrabold text-slate-900 leading-snug">${it.title}</div>
                <div class="text-[10.5px] font-medium text-slate-500 mt-0.5 line-clamp-1">${it.desc}</div>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
    `;

    return `
      <div class="px-4 pt-2 pb-4 space-y-5">
        <div class="soft-card p-4 flex items-center justify-between">
          <div>
            <h2 class="text-sm font-extrabold text-slate-900">Pusat Menu Aplikasi</h2>
            <p class="text-[11px] text-slate-500">Akses modul sesuai hak akses ${role.toUpperCase()}</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#EBF3FF] text-[#1E6BFF] text-[10.5px] font-extrabold">${catA.length + catB.length + catC.length} Modul</span>
        </div>

        ${renderSection("A. Data dan Pengguna", catA)}
        ${renderSection("B. Pembelajaran", catB)}
        ${renderSection("C. Operasional", catC)}
      </div>
    `;
  },

  renderData() {
    const db = DB.loadUsers();
    const pelajaranList = DB.loadPelajaran();
    const fitur = DB.loadFitur();
    const visibleMurid = App.getScopedMurid();
    const visibleProgress = App.getScopedProgress();
    const role = App.user.role;

    const roleBanner = role === "admin"
      ? "Akses Administrator: Seluruh Data Master & Aktivitas Pembelajaran"
      : role === "guru"
        ? "Akses Pengajar: Murid & Kelompok yang Ditugaskan"
        : "Akses Orang Tua: Data & Pembelajaran Anak Terhubung";

    return `
      <div class="px-4 pt-2 pb-4 space-y-4">
        <div class="soft-card p-3.5 bg-[#EBF3FF]/70 border border-blue-100 flex items-center gap-2.5">
          <i data-lucide="shield-check" class="w-4 h-4 text-[#1E6BFF] shrink-0"></i>
          <span class="text-[11px] font-bold text-slate-700">${roleBanner}</span>
        </div>

        <div class="soft-card p-4 space-y-3.5">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#1E6BFF]">Kelompok A</span>
              <h3 class="text-sm font-extrabold text-slate-900">Data Master</h3>
            </div>
            ${role === "admin" ? `
              <button onclick="AdminModals.openModulDaftarMurid()" class="px-3 py-1.5 rounded-full bg-[#1E6BFF] text-white text-[11px] font-extrabold">
                + Murid
              </button>
            ` : ""}
          </div>

          <div class="space-y-2">
            <div class="text-[11px] font-extrabold text-slate-600">1. ${role === "wali" ? "Identitas Anak" : `Data Murid (${visibleMurid.length})`}</div>
            ${visibleMurid.map(m => {
              const klp = db.kelompok.find(k => k.id === m.kelompokId);
              return `
                <div class="p-3.5 rounded-2xl bg-[#F5F8FF] border border-slate-100 space-y-1">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-slate-900">${m.nama}</span>
                    <span class="px-2 py-0.5 rounded-full bg-white text-[#1E6BFF] text-[10px] font-extrabold border border-blue-100">${m.id}</span>
                  </div>
                  <div class="text-[11px] text-slate-500">${m.kelasSekolah} • Wali: ${m.namaWali}</div>
                  <div class="flex items-center justify-between pt-1">
                    <span class="text-[10.5px] font-bold text-slate-600">${klp ? klp.nama : 'Kelompok Reguler'}</span>
                    <span class="text-[10.5px] font-extrabold text-emerald-700">${m.pelajaran.join(" & ")}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          ${role !== "wali" ? `
            <div class="grid grid-cols-2 gap-2 pt-1">
              <div class="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-100">
                <div class="text-[10.5px] font-bold text-slate-400">Data Guru</div>
                <div class="text-xs font-extrabold text-slate-900 mt-0.5">${db.users.filter(u => u.role === 'guru').map(g => g.nama).join(", ")}</div>
              </div>
              <div class="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-100">
                <div class="text-[10.5px] font-bold text-slate-400">Kelompok Belajar</div>
                <div class="text-xs font-extrabold text-slate-900 mt-0.5">${db.kelompok.length} Kelompok Aktif</div>
              </div>
            </div>
          ` : ""}

          <div class="space-y-1.5 pt-1">
            <div class="text-[11px] font-extrabold text-slate-600">Program &amp; Materi Pembelajaran</div>
            <div class="space-y-1.5">
              ${pelajaranList.filter(p => p.aktif).map(pl => `
                <div class="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-100 flex items-center justify-between text-[11px]">
                  <span class="font-bold text-slate-800">${pl.nama}</span>
                  <span class="px-2 py-0.5 rounded-full bg-[#EBF3FF] text-[#1E6BFF] text-[10px] font-extrabold">${pl.kategori}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="soft-card p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">Kelompok B</span>
              <h3 class="text-sm font-extrabold text-slate-900">Aktivitas Pembelajaran</h3>
            </div>
            ${(role === "admin" || role === "guru") ? `
              <button onclick="AdminModals.openModulInputProgress()" class="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold">
                + Penilaian
              </button>
            ` : ""}
          </div>

          ${(role === "wali" && !fitur.wali_lihat_progress) ? `
            <div class="p-4 text-center text-xs font-bold text-amber-700">Akses laporan pembelajaran sedang dinonaktifkan Admin.</div>
          ` : visibleProgress.length === 0 ? `
            <div class="p-4 text-center text-xs text-slate-400">Belum ada catatan progress &amp; penilaian.</div>
          ` : visibleProgress.map(p => {
            const m = db.murid.find(x => x.id === p.muridId);
            return `
              <div class="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-100 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-extrabold text-slate-900">${p.namaMurid}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-[#E6F9F1] text-emerald-700 text-[10px] font-extrabold">${p.kelancaran}</span>
                </div>
                <div class="text-[11px] font-bold text-[#1E6BFF]">${p.pelajaran} • ${p.detail1} (${p.detail2})</div>
                <p class="text-[11px] text-slate-600 leading-relaxed">${p.catatan}</p>
                <div class="flex items-center justify-between pt-1">
                  <span class="text-[10px] font-semibold text-slate-400">${p.waktu || p.tanggal}</span>
                  ${(role !== "wali" && fitur.guru_kirim_wa) ? `
                    <button onclick="AdminModals.shareProgressEntryToWA('${m?.namaWali || ''}', '${p.namaMurid}', '${m?.hpWali || ''}', '${p.detail1}', '${p.detail2}', '${p.kelancaran}', '${(p.catatan || '').replace(/'/g, '')}')" class="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-emerald-700 hover:underline">
                      <i data-lucide="send" class="w-3 h-3"></i> Kirim WA
                    </button>
                  ` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  renderProfil() {
    const pref = DB.loadPref();
    const roleLabel = App.user.role === "admin" ? "Administrator" : App.user.role === "guru" ? "Guru / Pengajar" : "Orang Tua / Wali Murid";

    return `
      <div class="px-4 pt-2 pb-4 space-y-3.5">
        <div class="soft-card p-5 flex items-center gap-3.5">
          <div class="w-16 h-16 rounded-full bg-[#D8E8FF] p-0.5 border-2 border-blue-200 overflow-hidden shrink-0">
            ${Illustrations.avatar()}
          </div>
          <div class="min-w-0 flex-1">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#EBF3FF] text-[#1E6BFF] text-[10px] font-extrabold uppercase">
              ${roleLabel}
            </span>
            <h2 class="text-base font-extrabold text-slate-900 mt-1 truncate">${App.user.nama}</h2>
            <p class="text-xs font-bold text-slate-500">ID Pengguna: ${App.user.id}</p>
          </div>
        </div>

        <div class="soft-card p-4 space-y-2.5 text-xs">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Informasi Pribadi &amp; Kontak</div>
          <div class="grid grid-cols-2 gap-2">
            <div class="p-3 rounded-2xl bg-[#F5F8FF]">
              <div class="text-[10px] font-bold text-slate-400">Jabatan / Peran</div>
              <div class="font-extrabold text-slate-800 mt-0.5">${App.user.jabatan}</div>
            </div>
            <div class="p-3 rounded-2xl bg-[#F5F8FF]">
              <div class="text-[10px] font-bold text-slate-400">Nomor Handphone</div>
              <div class="font-extrabold text-slate-800 mt-0.5">${App.user.hp || '-'}</div>
            </div>
          </div>
          <div class="p-3 rounded-2xl bg-[#F5F8FF] flex items-center justify-between">
            <span class="text-slate-500 font-semibold">Email Akun</span>
            <span class="font-bold text-slate-800">${App.user.email || '-'}</span>
          </div>
        </div>

        <form onsubmit="App.handleUpdateSecurity(event)" class="soft-card p-4 space-y-3 text-xs">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Keamanan Akun</div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Ubah PIN (4–6 Karakter)</label>
              <input id="prof-pin" type="text" minlength="4" maxlength="6" required value="${App.user.pin}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-extrabold text-[#1E6BFF]" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Kata Sandi</label>
              <input id="prof-pass" type="password" minlength="4" required value="${App.user.password || '123456'}" class="w-full px-3 py-2 rounded-xl bg-[#F5F8FF] border border-slate-200 font-bold" />
            </div>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">
            Simpan Perubahan Keamanan
          </button>
        </form>

        <div class="soft-card p-4 space-y-2.5 text-xs">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Preferensi Notifikasi &amp; Tampilan</div>
          <div class="flex items-center justify-between p-3 rounded-2xl bg-[#F5F8FF]">
            <span class="font-bold text-slate-800">Notifikasi Jadwal &amp; Laporan</span>
            <button onclick="App.togglePref('notifLaporan')" class="px-3 py-1 rounded-full text-[10.5px] font-extrabold ${pref.notifLaporan ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}">
              ${pref.notifLaporan ? 'AKTIF' : 'NONAKTIF'}
            </button>
          </div>
          <div class="flex items-center justify-between p-3 rounded-2xl bg-[#F5F8FF]">
            <span class="font-bold text-slate-800">Tampilan Teks Besar</span>
            <button onclick="App.togglePref('textLarge')" class="px-3 py-1 rounded-full text-[10.5px] font-extrabold ${pref.textLarge ? 'bg-[#1E6BFF] text-white' : 'bg-slate-300 text-slate-700'}">
              ${pref.textLarge ? 'BESAR' : 'NORMAL'}
            </button>
          </div>
        </div>

        <div class="soft-card p-4 space-y-2.5 text-xs">
          <button onclick="App.showLupaPinModal()" class="w-full py-3 rounded-2xl bg-[#F5F8FF] border border-slate-200 font-extrabold text-slate-700 flex items-center justify-center gap-2">
            <i data-lucide="circle-help" class="w-4 h-4 text-[#1E6BFF]"></i>
            <span>Bantuan Akun &amp; Lupa ID/PIN</span>
          </button>

          <button onclick="App.setUser(null)" class="w-full py-3.5 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 font-extrabold flex items-center justify-center gap-2">
            <i data-lucide="log-out" class="w-4 h-4"></i>
            <span>Keluar Akun (Log Out)</span>
          </button>
        </div>
      </div>
    `;
  }
};
