window.BerandaModule = {
  render(user) {
    const userData = window.SaveUser.load();
    const akademik = window.SaveAkademik.load();
    const muridList = user.role === "wali"
      ? userData.murid.filter(m => m.waliId === user.id || m.id === user.muridId)
      : userData.murid;

    const totalMengaji = muridList.filter(m => m.pelajaran.includes("Mengaji")).length;
    const totalBaca = muridList.filter(m => m.pelajaran.includes("Les Membaca")).length;
    const recentProgress = user.role === "wali"
      ? akademik.progress.filter(p => muridList.some(m => m.id === p.muridId))
      : akademik.progress;

    return `
      <div class="p-4 space-y-4">
        <div class="hero-gradient rounded-3xl p-5 text-white shadow-lg shadow-blue-500/20">
          <div class="flex items-center justify-between">
            <div>
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold uppercase tracking-wider">
                ${user.role === 'admin' ? 'Administrator' : user.role === 'guru' ? 'Pengajar / Guru' : 'Wali Murid'}
              </span>
              <h2 class="text-lg font-extrabold mt-1.5">${user.nama}</h2>
              <p class="text-xs text-blue-100 mt-0.5">ID: ${user.id} • Tholabul Ilmi Realtime</p>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <i data-lucide="graduation-cap" class="w-6 h-6 text-white"></i>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/20 text-center">
            <div><div class="text-lg font-extrabold">${muridList.length}</div><div class="text-[11px] text-blue-100">Murid Aktif</div></div>
            <div><div class="text-lg font-extrabold">${totalMengaji}</div><div class="text-[11px] text-blue-100">Mengaji</div></div>
            <div><div class="text-lg font-extrabold">${totalBaca}</div><div class="text-[11px] text-blue-100">Les Baca</div></div>
          </div>
        </div>

        <div class="card-soft p-4">
          <h3 class="text-xs font-extrabold text-slate-800 mb-3">Aksi Cepat</h3>
          <div class="grid grid-cols-3 gap-2.5">
            <button onclick="AppController.switchTab('absensi')" class="p-3 rounded-2xl bg-[#EBF3FF] text-blue-700 flex flex-col items-center gap-1.5">
              <i data-lucide="calendar-check" class="w-5 h-5"></i><span class="text-[11px] font-bold">Absensi</span>
            </button>
            <button onclick="AppController.switchTab('kelola')" class="p-3 rounded-2xl bg-[#E6F9F1] text-emerald-700 flex flex-col items-center gap-1.5">
              <i data-lucide="layout-grid" class="w-5 h-5"></i><span class="text-[11px] font-bold">${user.role === 'admin' ? 'Kelola' : user.role === 'guru' ? 'Input Nilai' : 'Progress'}</span>
            </button>
            <button onclick="AppController.switchTab('profil')" class="p-3 rounded-2xl bg-[#F3EEFF] text-purple-700 flex flex-col items-center gap-1.5">
              <i data-lucide="user-cog" class="w-5 h-5"></i><span class="text-[11px] font-bold">Profil</span>
            </button>
          </div>
        </div>

        <div class="card-soft p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold text-slate-800">Laporan Progress Terbaru</h3>
            <span class="text-[11px] font-bold text-blue-600">${recentProgress.length} Catatan</span>
          </div>
          ${recentProgress.length === 0 ? `<p class="text-xs text-slate-400 text-center py-4">Belum ada catatan progress.</p>` : recentProgress.slice(0, 5).map(p => {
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
  }
};
