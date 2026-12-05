const AuthViews = {
  render() {
    const nextId = DB.nextMuridId();
    const lembaga = DB.loadLembaga();
    return `
      <div class="p-5 pt-6 space-y-5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-[#1E6BFF] text-white flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0">
              <i data-lucide="graduation-cap" class="w-6 h-6"></i>
            </div>
            <div>
              <h1 class="text-lg font-extrabold text-slate-900 leading-tight">${lembaga.nama}</h1>
              <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span class="text-[11px] font-medium text-slate-500">Mengaji &amp; Les Membaca</span>
                <span id="online-status-pill" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-emerald-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="hero-blue-card p-5 text-white">
          <svg viewBox="0 0 120 120" width="112" height="112" class="w-28 h-28 absolute -right-4 -bottom-4 text-white/15 pointer-events-none">
            <path fill="currentColor" d="M60 15L10 38l50 23 41-18.8V72h9V38L60 15zm-32 45v18c0 11 14.3 20 32 20s32-9 32-20V60L60 74.5 28 60z"/>
          </svg>
          <span class="inline-block px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold">TA ${lembaga.tahunAjaran}</span>
          <h2 class="text-lg font-extrabold mt-2 leading-snug">Pantau Capaian Iqro, Al-Qur'an &amp; Les Membaca</h2>
          <p class="text-xs text-blue-100 mt-1 leading-relaxed">Terhubung realtime untuk Admin, Pengajar, dan Orang Tua.</p>
        </div>

        <div class="bg-white p-1.5 rounded-full shadow-xs border border-slate-100 grid grid-cols-2 gap-1">
          <button onclick="App.authMode='login'; App.render(true);" class="py-2.5 rounded-full text-xs font-extrabold transition ${App.authMode === 'login' ? 'bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white shadow' : 'text-slate-600'}">
            Masuk Akun
          </button>
          <button onclick="App.authMode='daftar'; App.render(true);" class="py-2.5 rounded-full text-xs font-extrabold transition ${App.authMode === 'daftar' ? 'bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white shadow' : 'text-slate-600'}">
            Daftar Wali Baru
          </button>
        </div>

        ${App.authMode === "login" ? `
          <div class="soft-card p-5 space-y-4">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Masuk ke ${lembaga.nama}</h3>
              <p class="text-xs text-slate-500">Gunakan ID / Username dan PIN (4–6 karakter)</p>
            </div>

            <form onsubmit="AuthViews.handleLogin(event)" class="space-y-3.5">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ID / Username</label>
                <input id="login-id" type="text" required placeholder="Contoh: ADM01 / GRU01 / WLI02" class="w-full px-3.5 py-3 rounded-2xl bg-[#F5F8FF] border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#1E6BFF]" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">PIN (4–6 Karakter)</label>
                <input id="login-pin" type="password" minlength="4" maxlength="6" required placeholder="••••" class="w-full px-3.5 py-3 rounded-2xl bg-[#F5F8FF] border border-slate-200 text-sm font-bold tracking-widest text-slate-800 focus:outline-none focus:border-[#1E6BFF]" />
              </div>
              <button type="submit" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white font-extrabold text-sm shadow-lg shadow-blue-500/25 active:scale-[0.99] transition">
                Masuk Sekarang
              </button>
            </form>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span class="text-slate-500">Lupa ID atau PIN?</span>
              <button onclick="App.showLupaPinModal()" class="font-extrabold text-[#1E6BFF] hover:underline">
                Hubungi Pengajar / Admin
              </button>
            </div>
          </div>

          <div class="soft-card p-4 space-y-2.5">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Akses Demo 1-Klik (PIN: 1234)</span>
            <div class="grid grid-cols-2 gap-2.5">
              <button onclick="AuthViews.quickLogin('ADM01')" class="p-3 rounded-2xl bg-[#EBF3FF] text-left border border-blue-100 active:scale-95 transition">
                <div class="text-xs font-extrabold text-[#1E6BFF]">Admin (ADM01)</div>
                <div class="text-[10.5px] font-semibold text-slate-600 mt-0.5">Lembaga &amp; Sistem</div>
              </button>
              <button onclick="AuthViews.quickLogin('GRU01')" class="p-3 rounded-2xl bg-[#E6F9F1] text-left border border-emerald-100 active:scale-95 transition">
                <div class="text-xs font-extrabold text-emerald-700">Guru (GRU01)</div>
                <div class="text-[10.5px] font-semibold text-slate-600 mt-0.5">Absen &amp; Penilaian</div>
              </button>
              <button onclick="AuthViews.quickLogin('WLI02')" class="p-3 rounded-2xl bg-[#F3EEFF] text-left border border-purple-100 active:scale-95 transition">
                <div class="text-xs font-extrabold text-purple-700">Orang Tua (WLI02)</div>
                <div class="text-[10.5px] font-semibold text-slate-600 mt-0.5">Ahmad &amp; Fatimah</div>
              </button>
              <button onclick="AuthViews.quickLogin('WLI03')" class="p-3 rounded-2xl bg-[#FFF7E6] text-left border border-amber-100 active:scale-95 transition">
                <div class="text-xs font-extrabold text-amber-700">Orang Tua (WLI03)</div>
                <div class="text-[10.5px] font-semibold text-slate-600 mt-0.5">Nadia (Les Baca)</div>
              </button>
            </div>
          </div>
        ` : `
          <form onsubmit="AuthViews.handleDaftarWali(event)" class="soft-card p-5 space-y-3.5">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Pendaftaran Akun Wali</h3>
              <p class="text-xs text-slate-500">Status otomatis menunggu persetujuan oleh Admin.</p>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div class="col-span-2">
                <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Wali</label>
                <input id="reg-wali" type="text" required placeholder="Nama Orang Tua" class="w-full px-3 py-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1">Ibu / Bapak</label>
                <select id="reg-status-wali" class="w-full px-2.5 py-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold">
                  <option value="Ibu">Ibu</option>
                  <option value="Bapak">Bapak</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div class="col-span-2">
                <label class="block text-[11px] font-bold text-slate-700 mb-1">Nama Murid</label>
                <input id="reg-murid" type="text" required placeholder="Nama Anak" class="w-full px-3 py-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1">ID Murid</label>
                <input type="text" value="${nextId}" readonly class="w-full px-2.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-[#1E6BFF]" />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Kelas - Sekolah</label>
              <input id="reg-kelas" type="text" required placeholder="Contoh: Kelas 2A - SDIT Melati" class="w-full px-3 py-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold" />
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Pelajaran (Mengaji / Les Membaca)</label>
              <div class="grid grid-cols-2 gap-2">
                <label class="flex items-center gap-2 p-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold cursor-pointer">
                  <input type="checkbox" name="reg-plj" value="Mengaji" checked class="accent-[#1E6BFF]" /> Mengaji
                </label>
                <label class="flex items-center gap-2 p-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold cursor-pointer">
                  <input type="checkbox" name="reg-plj" value="Les Membaca" class="accent-[#1E6BFF]" /> Les Membaca
                </label>
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">No. Handphone (WhatsApp)</label>
              <input id="reg-hp" type="tel" required placeholder="08xxxxxxxxxx" class="w-full px-3 py-2.5 rounded-xl bg-[#F5F8FF] border border-slate-200 text-xs font-bold" />
            </div>

            <button type="submit" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#1E6BFF] to-[#3B82F6] text-white font-extrabold text-sm shadow-lg shadow-blue-500/25">
              Daftar Sekarang
            </button>
          </form>
        `}
      </div>
    `;
  },

  handleLogin(e) {
    e.preventDefault();
    const id = document.getElementById("login-id").value.trim();
    const pin = document.getElementById("login-pin").value.trim();
    const db = DB.loadUsers();

    const pending = db.pendaftaranPending.find(p => p.idMurid.toLowerCase() === id.toLowerCase());
    if (pending) {
      App.toast("Pendaftaran masih menunggu persetujuan oleh Admin.", "amber");
      return;
    }

    const user = db.users.find(u => u.id.toLowerCase() === id.toLowerCase() && u.pin === pin);
    if (!user) {
      App.toast("ID/Username atau PIN (4–6 karakter) salah.", "red");
      return;
    }
    App.setUser(user);
    App.toast(`Selamat datang, ${user.nama}!`, "emerald");
  },

  quickLogin(id) {
    const db = DB.loadUsers();
    const user = db.users.find(u => u.id === id);
    if (user) {
      App.setUser(user);
      App.toast(`Masuk sebagai ${user.nama}`, "emerald");
    }
  },

  handleDaftarWali(e) {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll("input[name='reg-plj']:checked")).map(el => el.value);
    if (checked.length === 0) {
      App.toast("Pilih minimal 1 pelajaran (Mengaji / Les Membaca).", "amber");
      return;
    }
    const db = DB.loadUsers();
    const idMurid = DB.nextMuridId();
    const namaWali = document.getElementById("reg-wali").value.trim();
    const namaMurid = document.getElementById("reg-murid").value.trim();

    db.pendaftaranPending.push({
      id: `REG-${Date.now()}`,
      namaWali,
      statusWali: document.getElementById("reg-status-wali").value,
      namaMurid,
      idMurid,
      kelasSekolah: document.getElementById("reg-kelas").value.trim(),
      pelajaran: checked,
      hp: document.getElementById("reg-hp").value.trim(),
      waktuDaftar: "Baru saja"
    });
    DB.saveUsers(db);

    const ak = DB.loadAkademik();
    ak.notifikasi.unshift({
      id: `NTF-${Date.now()}`,
      kategori: "Pendaftaran",
      judul: "Pendaftaran Baru Menunggu Persetujuan",
      pesan: `${namaWali} mendaftarkan ananda ${namaMurid} (${idMurid}). Segera verifikasi di menu Persetujuan.`,
      waktu: "Baru saja",
      dibaca: false
    });
    DB.saveAkademik(ak);
    DB.logAktivitas(namaWali, `Mengajukan pendaftaran murid baru ${namaMurid} (${idMurid})`);

    App.authMode = "login";
    App.render(true);
    App.toast(`Berhasil daftar! ID Murid: ${idMurid} (Menunggu Persetujuan Admin)`, "emerald");
  }
};
