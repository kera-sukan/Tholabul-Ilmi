window.LoginModule = {
  mode: "login",
  render() {
    const nextId = window.SaveUser.generateNextMuridId();
    return `
      <div class="login-container p-4 sm:p-6 pt-6 sm:pt-8 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-2xl hero-gradient text-white flex items-center justify-center shadow-md shrink-0">
              <i data-lucide="book-open-check" class="w-5 h-5"></i>
            </div>
            <div>
              <h1 class="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">Tholabul Ilmi</h1>
              <p class="text-[11px] text-slate-500 font-medium">Mengaji & Les Membaca</p>
            </div>
          </div>
          <span id="online-status-badge" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span class="w-2 h-2 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis
          </span>
        </div>

        <div class="bg-white p-1.5 rounded-full border border-slate-200 grid grid-cols-2 gap-1 shadow-sm max-w-md">
          <button onclick="LoginModule.setMode('login')" class="py-2 rounded-full text-xs font-bold transition ${this.mode === 'login' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Masuk Akun</button>
          <button onclick="LoginModule.setMode('daftar')" class="py-2 rounded-full text-xs font-bold transition ${this.mode === 'daftar' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}">Daftar Wali Baru</button>
        </div>

        ${this.mode === "login" ? this.renderLoginForm() : this.renderDaftarForm(nextId)}
      </div>
    `;
  },
  renderLoginForm() {
    return `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div class="card-soft p-5 space-y-4">
          <div>
            <h2 class="text-base font-extrabold text-slate-900">Selamat Datang Kembali</h2>
            <p class="text-xs text-slate-500 mt-0.5">Masukkan ID / Username dan PIN (4–6 karakter)</p>
          </div>
          <form onsubmit="LoginModule.handleLogin(event)" class="space-y-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">ID / Username</label>
              <input id="login-id" type="text" required placeholder="Contoh: ADM01 / GRU01 / WLI02" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">PIN (4–6 Karakter)</label>
              <input id="login-pin" type="password" minlength="4" maxlength="6" required placeholder="••••" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tracking-widest focus:outline-none focus:border-blue-500" />
            </div>
            <button type="submit" class="w-full py-3 rounded-xl hero-gradient text-white font-bold text-sm shadow-lg shadow-blue-500/25">Masuk Sekarang</button>
          </form>
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span class="text-slate-500">Lupa ID atau PIN?</span>
            <button onclick="LoginModule.lupaPinInfo()" class="font-bold text-blue-600 hover:underline">Bantuan Lupa ID / PIN</button>
          </div>
        </div>

        <div class="card-soft p-4 sm:p-5 space-y-2.5">
          <p class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Akses Cepat Uji Coba (PIN: 1234)</p>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="LoginModule.quickLogin('ADM01','1234')" class="p-2.5 rounded-xl bg-blue-50 text-blue-700 text-left border border-blue-100"><div class="text-xs font-extrabold">Admin (ADM01)</div><div class="text-[10px] opacity-80">Kelola Lembaga</div></button>
            <button onclick="LoginModule.quickLogin('GRU01','1234')" class="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-left border border-emerald-100"><div class="text-xs font-extrabold">Guru (GRU01)</div><div class="text-[10px] opacity-80">Absen & Progress</div></button>
            <button onclick="LoginModule.quickLogin('WLI02','1234')" class="p-2.5 rounded-xl bg-purple-50 text-purple-700 text-left border border-purple-100"><div class="text-xs font-extrabold">Orang Tua (WLI02)</div><div class="text-[10px] opacity-80">Program Mengaji</div></button>
            <button onclick="LoginModule.quickLogin('WLI03','1234')" class="p-2.5 rounded-xl bg-amber-50 text-amber-700 text-left border border-amber-100"><div class="text-xs font-extrabold">Orang Tua (WLI03)</div><div class="text-[10px] opacity-80">Les Membaca</div></button>
          </div>
        </div>
      </div>
    `;
  },
  renderDaftarForm(nextId) {
    return `
      <form onsubmit="LoginModule.handleDaftar(event)" class="card-soft p-5 space-y-3.5 max-w-xl">
        <div>
          <h2 class="text-base font-extrabold text-slate-900">Pendaftaran Akun Orang Tua / Wali</h2>
          <p class="text-xs text-slate-500">Data akan masuk antrean verifikasi Admin.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div class="sm:col-span-2"><label class="block text-xs font-bold text-slate-700 mb-1">Nama Orang Tua / Wali</label><input id="reg-wali" type="text" required placeholder="Nama Orang Tua" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" /></div>
          <div><label class="block text-xs font-bold text-slate-700 mb-1">Status</label><select id="reg-status-wali" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"><option value="Ibu">Ibu</option><option value="Bapak">Bapak</option></select></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div class="sm:col-span-2"><label class="block text-xs font-bold text-slate-700 mb-1">Nama Murid</label><input id="reg-murid" type="text" required placeholder="Nama Lengkap Anak" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" /></div>
          <div><label class="block text-xs font-bold text-slate-700 mb-1">ID Otomatis</label><input type="text" value="${nextId}" readonly class="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs font-extrabold text-blue-700" /></div>
        </div>
        <div><label class="block text-xs font-bold text-slate-700 mb-1">Kelas - Sekolah</label><input id="reg-kelas" type="text" required placeholder="Contoh: Kelas 1 - SDN 02" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" /></div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Pilihan Pelajaran</label>
          <div class="grid grid-cols-2 gap-2">
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"><input type="checkbox" name="reg-plj" value="Mengaji" checked class="accent-blue-600" /> Mengaji</label>
            <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"><input type="checkbox" name="reg-plj" value="Les Membaca" class="accent-blue-600" /> Les Membaca</label>
          </div>
        </div>
        <div><label class="block text-xs font-bold text-slate-700 mb-1">No. Handphone (WhatsApp)</label><input id="reg-hp" type="tel" required placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" /></div>
        <button type="submit" class="w-full py-3 rounded-xl hero-gradient text-white font-bold text-sm shadow-lg shadow-blue-500/25">Daftar & Tunggu Penerimaan Admin</button>
      </form>
    `;
  },
  setMode(m) { this.mode = m; window.AppController.render(true); },
  quickLogin(id, pin) {
    const user = window.SaveUser.load().users.find(u => u.id.toLowerCase() === id.toLowerCase() && u.pin === pin);
    if (user) window.AppController.loginSuccess(user);
  },
  handleLogin(e) {
    e.preventDefault();
    const id = document.getElementById("login-id").value.trim();
    const pin = document.getElementById("login-pin").value.trim();
    const db = window.SaveUser.load();
    if (db.pendaftaranPending.some(p => p.idMurid.toLowerCase() === id.toLowerCase())) {
      window.AppController.toast("Pendaftaran masih menunggu penerimaan Admin.", "amber");
      return;
    }
    const user = db.users.find(u => u.id.toLowerCase() === id.toLowerCase() && u.pin === pin);
    if (!user) {
      window.AppController.toast("ID/Username atau PIN (4-6 karakter) tidak cocok.", "red");
      return;
    }
    window.AppController.loginSuccess(user);
  },
  handleDaftar(e) {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll("input[name='reg-plj']:checked")).map(el => el.value);
    if (checked.length === 0) {
      window.AppController.toast("Pilih minimal 1 pelajaran.", "amber");
      return;
    }
    const newId = window.SaveUser.daftarMandiri({
      namaWali: document.getElementById("reg-wali").value.trim(),
      statusWali: document.getElementById("reg-status-wali").value,
      namaMurid: document.getElementById("reg-murid").value.trim(),
      kelasSekolah: document.getElementById("reg-kelas").value.trim(),
      pelajaran: checked,
      hp: document.getElementById("reg-hp").value.trim()
    });
    window.AppController.toast(`Berhasil daftar! ID Murid: ${newId}`, "emerald");
    this.mode = "login";
    window.AppController.render(true);
  },
  lupaPinInfo() {
    window.AppController.toast("Hubungi Pengajar / Admin untuk bantuan lupa ID atau reset PIN (4–6 karakter).", "blue");
  }
};
