window.BerandaModule = {
  detailFilter: null,
  periodeFilter: "Minggu Ini",

  render(user) {
    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();

    let muridList = userData.murid;
    if (user.role === "guru") {
      muridList = userData.murid.filter(m => !m.guruId || m.guruId === user.id);
    } else if (user.role === "wali") {
      muridList = userData.murid.filter(m => m.waliId === user.id || m.id === user.muridId);
    }

    const totalMengaji = muridList.filter(m => m.pelajaran.includes("Mengaji")).length;
    const totalBaca = muridList.filter(m => m.pelajaran.includes("Les Membaca")).length;
    const pendingCount = user.role === "admin" ? userData.pendaftaranPending.length : 0;

    const recentProgress = user.role === "wali"
      ? akademik.progress.filter(p => muridList.some(m => m.id === p.muridId))
      : akademik.progress;

    const rekap = window.SaveAkademik.rekapPenilaian(recentProgress);
    const pct = recentProgress.length > 0 ? Math.max(pctDefaultOrReal(rekap.persen), 0) : 85;
    const labelCapaian = pct >= 85 ? "Sangat Baik!" : pct >= 70 ? "Perkembangan Baik" : "Perlu Pendampingan";

    const heroNama = user.role === "wali" && muridList[0] ? muridList[0].nama : user.nama;
    const heroSub = user.role === "wali" && muridList[0]
      ? `${muridList[0].kelasSekolah} • Wali: ${user.nama}`
      : `${user.jabatan || (user.role === "admin" ? "Administrator" : "Guru / Pengajar")} • ${userData.lembaga.namaLembaga}`;

    const pengumumanTeks = pendingCount > 0
      ? `${pendingCount} pendaftaran murid baru menunggu persetujuan Admin. Silakan tinjau pada menu.`
      : `Jadwal belajar (${userData.lembaga.hariJam}) aktif untuk Tahun Ajaran ${userData.lembaga.tahunAjaran}.`;

    let rincianCards = "";
    if (this.detailFilter === "murid") {
      rincianCards = muridList.map(m => `<div class="p-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs flex justify-between items-center"><span class="font-extrabold text-slate-800">${m.nama}</span><span class="text-blue-700 font-bold">${m.pelajaran.join(", ")}</span></div>`).join("") || `<p class="text-xs text-slate-400">Belum ada data murid.</p>`;
    } else if (this.detailFilter === "mengaji") {
      rincianCards = muridList.filter(m => m.pelajaran.includes("Mengaji")).map(m => `<div class="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs flex justify-between items-center"><span class="font-extrabold text-slate-800">${m.nama}</span><span class="text-emerald-700 font-bold">${m.kelasSekolah}</span></div>`).join("") || `<p class="text-xs text-slate-400">Belum ada murid Mengaji.</p>`;
    } else if (this.detailFilter === "baca") {
      rincianCards = muridList.filter(m => m.pelajaran.includes("Les Membaca")).map(m => `<div class="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-100 text-xs flex justify-between items-center"><span class="font-extrabold text-slate-800">${m.nama}</span><span class="text-amber-700 font-bold">${m.kelasSekolah}</span></div>`).join("") || `<p class="text-xs text-slate-400">Belum ada murid Les Membaca.</p>`;
    } else if (this.detailFilter === "capaian") {
      rincianCards = `<div class="p-2.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-xs flex justify-between items-center"><span class="font-extrabold text-slate-800">Total Penilaian Tercatat</span><span class="text-purple-700 font-bold">${rekap.total} Catatan (${pct}%)</span></div>`;
    }

    const circumference = 2 * Math.PI * 34;
    const strokeDashoffset = circumference - (pct / 100) * circumference;

    return `
      <div class="px-4 pt-2 pb-4 space-y-4">
        <!-- Hero Card Biru -->
        <div class="hero-card-ref rounded-[24px] p-4 text-white shadow-lg shadow-blue-500/20 flex items-center gap-3.5">
          <div class="w-16 h-16 rounded-full bg-[#DCEAFF] border-2 border-white/70 flex items-center justify-center shrink-0 text-[#1D63FF] shadow-inner">
            <i data-lucide="user-round" class="w-8 h-8"></i>
          </div>
          <div class="min-w-0 flex-1 z-10">
            <h2 class="text-[17px] font-extrabold leading-snug truncate">${heroNama}</h2>
            <p class="text-xs text-blue-100 font-medium truncate mt-0.5">${heroSub}</p>
            <button onclick="AppController.switchTab('data')" class="mt-2.5 inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-white/20 hover:bg-white/30 text-[11px] font-bold text-white transition">
              <span>Lihat Detail</span>
              <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
          <i data-lucide="graduation-cap" class="w-16 h-16 text-white/15 shrink-0 hidden sm:block"></i>
        </div>

        <!-- 4 Kartu Statistik Ringkas -->
        <div class="grid grid-cols-4 gap-2">
          <button onclick="BerandaModule.toggleDetail('murid')" class="stat-card-ref p-2.5 text-center flex flex-col items-center gap-1 hover:border-blue-300 transition ${this.detailFilter === 'murid' ? 'ring-2 ring-blue-500' : ''}">
            <div class="w-7 h-7 rounded-xl bg-[#E8F1FF] text-[#2474FF] flex items-center justify-center">
              <i data-lucide="users" class="w-4 h-4"></i>
            </div>
            <div class="text-[15px] font-extrabold text-slate-900 leading-tight">${muridList.length}</div>
            <div class="text-[10px] font-semibold text-slate-500 leading-tight">Murid</div>
          </button>

          <button onclick="BerandaModule.toggleDetail('mengaji')" class="stat-card-ref p-2.5 text-center flex flex-col items-center gap-1 hover:border-emerald-300 transition ${this.detailFilter === 'mengaji' ? 'ring-2 ring-emerald-500' : ''}">
            <div class="w-7 h-7 rounded-xl bg-[#E3F8EE] text-[#10B981] flex items-center justify-center">
              <i data-lucide="book-open" class="w-4 h-4"></i>
            </div>
            <div class="text-[15px] font-extrabold text-slate-900 leading-tight">${totalMengaji}</div>
            <div class="text-[10px] font-semibold text-slate-500 leading-tight">Mengaji</div>
          </button>

          <button onclick="BerandaModule.toggleDetail('baca')" class="stat-card-ref p-2.5 text-center flex flex-col items-center gap-1 hover:border-amber-300 transition ${this.detailFilter === 'baca' ? 'ring-2 ring-amber-500' : ''}">
            <div class="w-7 h-7 rounded-xl bg-[#FFF6E0] text-[#F59E0B] flex items-center justify-center">
              <i data-lucide="book-text" class="w-4 h-4"></i>
            </div>
            <div class="text-[15px] font-extrabold text-slate-900 leading-tight">${totalBaca}</div>
            <div class="text-[10px] font-semibold text-slate-500 leading-tight">Les Baca</div>
          </button>

          <button onclick="BerandaModule.toggleDetail('capaian')" class="stat-card-ref p-2.5 text-center flex flex-col items-center gap-1 hover:border-purple-300 transition ${this.detailFilter === 'capaian' ? 'ring-2 ring-purple-500' : ''}">
            <div class="w-7 h-7 rounded-xl bg-[#F3E8FF] text-[#8B5CF6] flex items-center justify-center">
              <i data-lucide="award" class="w-4 h-4"></i>
            </div>
            <div class="text-[15px] font-extrabold text-slate-900 leading-tight">${pct}%</div>
            <div class="text-[10px] font-semibold text-slate-500 leading-tight">Capaian</div>
          </button>
        </div>

        ${this.detailFilter ? `
          <div class="card-ref p-3.5 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">Rincian ${this.detailFilter}</span>
              <button onclick="BerandaModule.toggleDetail(null)" class="text-[11px] font-bold text-[#1D63FF]">Tutup</button>
            </div>
            <div class="space-y-1.5">${rincianCards}</div>
          </div>
        ` : ""}

        <!-- Aksi Cepat (4 Kotak Pastel) -->
        <div class="card-ref p-3.5 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <i data-lucide="zap" class="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]"></i>
              <h3 class="text-[13px] font-extrabold text-slate-900">Aksi Cepat</h3>
            </div>
            <button onclick="AppController.switchTab('menu')" class="text-[11px] font-bold text-[#1D63FF] inline-flex items-center gap-0.5">
              <span>Lihat Semua</span>
              <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="grid grid-cols-4 gap-2">
            <button onclick="AppController.switchTab('data')" class="p-2.5 rounded-2xl bg-[#EEF4FF] hover:bg-[#E2EEFF] flex flex-col items-center gap-1.5 transition">
              <i data-lucide="book-open-check" class="w-5 h-5 text-[#2563EB]"></i>
              <span class="text-[10.5px] font-bold text-slate-700 leading-tight text-center">Lihat Nilai</span>
            </button>
            <button onclick="AppController.switchTab('absensi')" class="p-2.5 rounded-2xl bg-[#E8FAF1] hover:bg-[#D8F6E8] flex flex-col items-center gap-1.5 transition">
              <i data-lucide="check-circle-2" class="w-5 h-5 text-[#10B981]"></i>
              <span class="text-[10.5px] font-bold text-slate-700 leading-tight text-center">Absensi</span>
            </button>
            <button onclick="PanelModule.openShortcut('progress')" class="p-2.5 rounded-2xl bg-[#F4EEFF] hover:bg-[#EAE0FF] flex flex-col items-center gap-1.5 transition">
              <i data-lucide="message-square-text" class="w-5 h-5 text-[#8B5CF6]"></i>
              <span class="text-[10.5px] font-bold text-slate-700 leading-tight text-center">Catatan</span>
            </button>
            <button onclick="PanelModule.openShortcut('laporan')" class="p-2.5 rounded-2xl bg-[#EBF6FF] hover:bg-[#DCEEFF] flex flex-col items-center gap-1.5 transition">
              <i data-lucide="file-text" class="w-5 h-5 text-[#0284C7]"></i>
              <span class="text-[10.5px] font-bold text-slate-700 leading-tight text-center">Laporan</span>
            </button>
          </div>
        </div>

        <!-- Pengumuman -->
        <div class="card-ref p-3.5 space-y-2.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <i data-lucide="megaphone" class="w-4 h-4 text-[#F97316]"></i>
              <h3 class="text-[13px] font-extrabold text-slate-900">Pengumuman</h3>
            </div>
            <span class="text-[10.5px] font-bold text-[#10B981]">• ${new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })} •</span>
          </div>
          <button onclick="AppController.switchTab('menu')" class="w-full p-3 rounded-2xl bg-[#F4F8FF] hover:bg-[#EBF2FF] flex items-center justify-between gap-2.5 text-left transition">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center shrink-0">i</span>
              <p class="text-[11.5px] font-semibold text-slate-700 leading-snug">${pengumumanTeks}</p>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400 shrink-0"></i>
          </button>
        </div>

        <!-- Progress Belajar (Donut Ring & Piala) -->
        <div class="card-ref p-3.5 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <i data-lucide="bar-chart-3" class="w-4 h-4 text-[#2563EB]"></i>
              <h3 class="text-[13px] font-extrabold text-slate-900">Progress Belajar</h3>
            </div>
            <button onclick="BerandaModule.cyclePeriode()" class="px-2.5 py-1 rounded-full bg-slate-100 text-[10.5px] font-bold text-slate-700 inline-flex items-center gap-1">
              <span>${this.periodeFilter}</span>
              <i data-lucide="chevron-down" class="w-3 h-3"></i>
            </button>
          </div>

          <div class="flex items-center justify-between gap-3 pt-0.5">
            <div class="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
              <svg class="w-[84px] h-[84px] -rotate-90" viewBox="0 0 84 84">
                <circle cx="42" cy="42" r="34" fill="none" stroke="#E5F5EE" stroke-width="8" />
                <circle cx="42" cy="42" r="34" fill="none" stroke="#10B981" stroke-width="8" stroke-linecap="round"
                  stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${strokeDashoffset.toFixed(1)}" />
              </svg>
              <span class="absolute text-[15px] font-extrabold text-[#059669]">${pct}%</span>
            </div>

            <div class="flex-1 min-w-0">
              <div class="text-[13.5px] font-extrabold text-slate-900">${labelCapaian}</div>
              <p class="text-[11px] text-slate-500 leading-relaxed mt-0.5">Perkembangan mengaji & membaca tercatat rapi pada sistem.</p>
            </div>

            <div class="w-12 h-12 rounded-2xl bg-[#FFF7E0] text-[#F59E0B] flex items-center justify-center shrink-0">
              <i data-lucide="trophy" class="w-6 h-6"></i>
            </div>
          </div>
        </div>

        <!-- Aktivitas Terbaru (Timeline Vertikal) -->
        <div class="card-ref p-3.5 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <i data-lucide="clock" class="w-4 h-4 text-[#2563EB]"></i>
              <h3 class="text-[13px] font-extrabold text-slate-900">Aktivitas Terbaru</h3>
            </div>
            <button onclick="AppController.switchTab('data')" class="text-[11px] font-bold text-[#1D63FF] inline-flex items-center gap-0.5">
              <span>Lihat Semua</span>
              <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="space-y-3 relative pl-1">
            ${recentProgress.length === 0 ? `<p class="text-xs text-slate-400 py-2">Belum ada aktivitas terbaru.</p>` : recentProgress.slice(0, 3).map((p, idx) => {
              const m = userData.murid.find(x => x.id === p.muridId);
              const badgeColor = idx === 0 ? "bg-[#EEF4FF] text-[#2563EB]" : idx === 1 ? "bg-[#E8FAF1] text-[#10B981]" : "bg-[#FFF4E8] text-[#F97316]";
              const iconName = idx === 0 ? "book-open" : idx === 1 ? "check-circle-2" : "message-square";
              return `
                <div class="flex items-center justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-8 h-8 rounded-full ${badgeColor} flex items-center justify-center shrink-0">
                      <i data-lucide="${iconName}" class="w-4 h-4"></i>
                    </div>
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-slate-900 truncate">${m ? m.nama : p.muridId} • ${p.detail1}</div>
                      <div class="text-[10.5px] text-slate-500 truncate">${p.pelajaran} • ${p.tanggal}</div>
                    </div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E8FAF1] text-[#059669] shrink-0">${p.kelancaran}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Dokumentasi Kegiatan (Galeri Horizontal) -->
        <div class="card-ref p-3.5 space-y-2.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <i data-lucide="image" class="w-4 h-4 text-[#2563EB]"></i>
              <h3 class="text-[13px] font-extrabold text-slate-900">Dokumentasi Kegiatan</h3>
            </div>
            <button onclick="AppController.switchTab('menu')" class="text-[11px] font-bold text-[#1D63FF] inline-flex items-center gap-0.5">
              <span>Lihat Semua</span>
              <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <div class="w-36 shrink-0 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden">
              <div class="h-20 bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
                <i data-lucide="book-open" class="w-7 h-7"></i>
              </div>
              <div class="p-2">
                <div class="text-[11px] font-extrabold text-slate-800 truncate">Halaqah Mengaji</div>
                <div class="text-[10px] text-slate-400">Iqro & Al-Qur'an</div>
              </div>
            </div>
            <div class="w-36 shrink-0 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden">
              <div class="h-20 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white">
                <i data-lucide="book-text" class="w-7 h-7"></i>
              </div>
              <div class="p-2">
                <div class="text-[11px] font-extrabold text-slate-800 truncate">Kelas Les Membaca</div>
                <div class="text-[10px] text-slate-400">Latihan Suku Kata</div>
              </div>
            </div>
            <div class="w-36 shrink-0 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden">
              <div class="h-20 bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white">
                <i data-lucide="award" class="w-7 h-7"></i>
              </div>
              <div class="p-2">
                <div class="text-[11px] font-extrabold text-slate-800 truncate">Evaluasi Capaian</div>
                <div class="text-[10px] text-slate-400">Laporan Berkala</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  toggleDetail(key) {
    this.detailFilter = this.detailFilter === key ? null : key;
    window.AppController.render(false);
  },

  cyclePeriode() {
    const list = ["Minggu Ini", "Bulan Ini", "Semester Ini"];
    const idx = list.indexOf(this.periodeFilter);
    this.periodeFilter = list[(idx + 1) % list.length];
    window.AppController.render(false);
  }
};

function pctDefaultOrReal(val) {
  return typeof val === "number" && !Number.isNaN(val) ? val : 85;
}
