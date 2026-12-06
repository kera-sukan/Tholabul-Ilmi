window.BerandaModule = {
  detailFilter: null,

  render(user) {
    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();
    const fitur = window.SaveFitur.load();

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

    const labelPeran = user.role === "admin" ? "Administrator" : user.role === "guru" ? "Guru / Pengajar" : "Orang Tua";
    const tugasSekarang = user.role === "admin"
      ? (pendingCount > 0 ? `${pendingCount} pendaftaran menunggu persetujuan` : "Pantau rekap absensi & progres harian")
      : user.role === "guru"
      ? "Catat kehadiran & progres belajar murid hari ini"
      : "Cek kehadiran & catatan belajar anak terbaru";

    let rincianCards = "";
    if (this.detailFilter === "murid") {
      rincianCards = muridList.map(m => `<div class="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs flex justify-between"><span class="font-extrabold text-slate-800">${m.nama}</span><span class="text-blue-700 font-bold">${m.pelajaran.join(", ")}</span></div>`).join("") || `<p class="text-xs text-slate-400">Belum ada murid.</p>`;
    } else if (this.detailFilter === "mengaji") {
      rincianCards = muridList.filter(m => m.pelajaran.includes("Mengaji")).map(m => `<div class="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs flex justify-between"><span class="font-extrabold text-slate-800">${m.nama}</span><span class="text-emerald-700 font-bold">${m.kelasSekolah}</span></div>`).join("") || `<p class="text-xs text-slate-400">Belum ada murid Mengaji.</p>`;
    } else if (this.detailFilter === "baca") {
      rincianCards = muridList.filter(m => m.pelajaran.includes("Les Membaca")).map(m => `<div class="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs flex justify-between"><span class="font-extrabold text-slate-800">${m.nama}</span><span class="text-indigo-700 font-bold">${m.kelasSekolah}</span></div>`).join("") || `<p class="text-xs text-slate-400">Belum ada murid Les Membaca.</p>`;
    }

    return `
      <div class="p-4 space-y-4">
        <div class="hero-gradient rounded-3xl p-5 text-white shadow-lg shadow-blue-500/20">
          <div class="flex items-center justify-between gap-3">
            <div>
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold uppercase tracking-wider">${labelPeran}</span>
              <h2 class="text-lg sm:text-xl font-extrabold mt-1.5">${user.nama}</h2>
              <p class="text-xs text-blue-100 mt-0.5">${userData.lembaga.namaLembaga} • TA ${userData.lembaga.tahunAjaran}</p>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <i data-lucide="graduation-cap" class="w-6 h-6 text-white"></i>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/20 text-center">
            <button onclick="BerandaModule.toggleDetail('murid')" class="hover:bg-white/10 rounded-xl py-1.5 transition ${this.detailFilter === 'murid' ? 'bg-white/20' : ''}">
              <div class="text-lg font-extrabold">${muridList.length}</div>
              <div class="text-[11px] text-blue-100">Murid</div>
            </button>
            <button onclick="BerandaModule.toggleDetail('mengaji')" class="hover:bg-white/10 rounded-xl py-1.5 transition ${this.detailFilter === 'mengaji' ? 'bg-white/20' : ''}">
              <div class="text-lg font-extrabold">${totalMengaji}</div>
              <div class="text-[11px] text-blue-100">Mengaji</div>
            </button>
            <button onclick="BerandaModule.toggleDetail('baca')" class="hover:bg-white/10 rounded-xl py-1.5 transition ${this.detailFilter === 'baca' ? 'bg-white/20' : ''}">
              <div class="text-lg font-extrabold">${totalBaca}</div>
              <div class="text-[11px] text-blue-100">Les Baca</div>
            </button>
          </div>
        </div>

        ${this.detailFilter ? `
          <div class="card-soft p-4 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold text-slate-800 uppercase">Rincian Statistik (${this.detailFilter})</h3>
              <button onclick="BerandaModule.toggleDetail(null)" class="text-[11px] font-bold text-blue-600">Tutup</button>
            </div>
            <div class="space-y-1.5">${rincianCards}</div>
          </div>
        ` : ""}

        <div class="card-soft p-4 space-y-2">
          <div class="flex items-center gap-2 text-blue-700">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <h3 class="text-xs font-extrabold">Fokus Hari Ini</h3>
          </div>
          <p class="text-xs font-bold text-slate-800">${tugasSekarang}</p>
          <p class="text-[11px] text-slate-500">Jadwal: ${userData.lembaga.hariJam}</p>
        </div>

        <div class="card-soft p-4">
          <h3 class="text-xs font-extrabold text-slate-800 mb-3">Aksi Cepat</h3>
          <div class="grid grid-cols-3 gap-2.5">
            <button onclick="AppController.switchTab('absensi')" class="p-3 rounded-2xl bg-[#EBF3FF] text-blue-700 flex flex-col items-center gap-1.5">
              <i data-lucide="calendar-check" class="w-5 h-5"></i><span class="text-[11px] font-bold">Absensi</span>
            </button>
            <button onclick="AppController.switchTab('menu')" class="p-3 rounded-2xl bg-[#E6F9F1] text-emerald-700 flex flex-col items-center gap-1.5">
              <i data-lucide="grid-2x2" class="w-5 h-5"></i><span class="text-[11px] font-bold">Menu</span>
            </button>
            <button onclick="AppController.switchTab('data')" class="p-3 rounded-2xl bg-[#F3EEFF] text-purple-700 flex flex-col items-center gap-1.5">
              <i data-lucide="clipboard-list" class="w-5 h-5"></i><span class="text-[11px] font-bold">Data</span>
            </button>
          </div>
        </div>

        <div class="card-soft p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold text-slate-800">Perkembangan Murid & Aktivitas Terbaru</h3>
            <span class="text-[11px] font-bold text-blue-600">${recentProgress.length} Laporan</span>
          </div>
          ${recentProgress.length === 0 ? `<p class="text-xs text-slate-400 text-center py-4">Belum ada catatan progress.</p>` : recentProgress.slice(0, fitur.pref_ringkas_beranda ? 3 : 6).map(p => {
            const m = userData.murid.find(x => x.id === p.muridId);
            return `
              <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-extrabold text-slate-900">${m ? m.nama : p.muridId}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${p.pelajaran === 'Mengaji' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}">${p.pelajaran}</span>
                  </div>
                  <p class="text-xs font-semibold text-slate-700 mt-1">${p.detail1} • ${p.detail2}</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">${p.catatan || '-'}</p>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-white border border-slate-200 text-slate-700 shrink-0">${p.kelancaran}</span>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  toggleDetail(key) {
    this.detailFilter = this.detailFilter === key ? null : key;
    window.AppController.render(false);
  }
};
