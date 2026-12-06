window.LoginView = {
  showDemoBox: false,
  showPin: false,
  showHelp: false,

  toggleDemo() {
    this.showDemoBox = !this.showDemoBox;
    if (window.AppController && typeof window.AppController.render === "function") {
      window.AppController.render(false);
    } else if (typeof App !== "undefined" && typeof App.render === "function") {
      App.render();
    }
  },

  togglePin() {
    this.showPin = !this.showPin;
    if (window.AppController && typeof window.AppController.render === "function") {
      window.AppController.render(false);
    } else if (typeof App !== "undefined" && typeof App.render === "function") {
      App.render();
    }
  },

  toggleHelp() {
    this.showHelp = !this.showHelp;
    if (window.AppController && typeof window.AppController.render === "function") {
      window.AppController.render(false);
    } else if (typeof App !== "undefined" && typeof App.render === "function") {
      App.render();
    }
  },

  render(state) {
    const currentState = state || (window.AppController ? window.AppController : {});
    const mode = currentState.authTab || "login";

    return `
      <div class="min-h-screen bg-gradient-to-b from-[#EEF4FF] to-[#F8FAFC] p-4 pb-10 flex items-center">
        <div class="w-full max-w-[420px] mx-auto space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                <i data-lucide="graduation-cap" class="w-5 h-5"></i>
              </div>
              <div>
                <h1 class="text-base font-extrabold text-slate-900 leading-tight">Tholabul Ilmi</h1>
                <p class="text-xs text-slate-500">Mengaji &amp; Les Membaca</p>
              </div>
            </div>
            <span id="online-status-pill" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span> Online Otomatis
            </span>
          </div>

          <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white border border-slate-200/80">
            <button type="button" onclick="window.AppController ? AppController.setAuthTab('login') : (App && App.setAuthTab && App.setAuthTab('login'))" class="py-2.5 rounded-xl text-xs font-extrabold transition ${mode === "login" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}">Masuk Akun</button>
            <button type="button" onclick="window.AppController ? AppController.setAuthTab('register') : (App && App.setAuthTab && App.setAuthTab('register'))" class="py-2.5 rounded-xl text-xs font-extrabold transition ${mode === "register" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}">Daftar Wali Baru</button>
          </div>

          ${mode === "login" ? `
            <form onsubmit="window.AppController ? AppController.handleLogin(event) : (App && App.handleLogin && App.handleLogin(event))" class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <div>
                <h2 class="text-lg font-extrabold text-slate-900">Selamat Datang Kembali</h2>
                <p class="text-xs text-slate-500 mt-0.5">Masukkan ID / Username dan PIN (4–6 karakter)</p>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5">ID / Username</label>
                <input name="loginId" type="text" required placeholder="Masukkan ID atau Username" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white" />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5">PIN (4–6 Karakter)</label>
                <div class="relative">
                  <input name="loginPin" type="${this.showPin ? "text" : "password"}" minlength="4" maxlength="6" required placeholder="••••" class="w-full px-3.5 py-2.5 pr-14 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white" />
                  <button type="button" onclick="LoginView.togglePin()" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600 px-2 py-1">${this.showPin ? "Sembunyi" : "Lihat"}</button>
                </div>
              </div>

              <button type="submit" class="w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold shadow-sm transition">
                Masuk Sekarang →
              </button>

              <div class="flex items-center justify-between text-xs pt-1">
                <span class="text-slate-500">Lupa ID atau PIN?</span>
                <button type="button" onclick="LoginView.toggleHelp()" class="font-extrabold text-blue-600 hover:underline">Bantuan Lupa ID / PIN</button>
              </div>

              ${this.showHelp ? `
                <div class="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-xs text-slate-700 leading-relaxed">
                  Hubungi Pengajar atau Admin lembaga untuk memeriksa ID/Username atau melakukan reset PIN (4–6 karakter).
                </div>
              ` : ""}
            </form>

            <div class="bg-white/90 rounded-2xl p-3.5 border border-slate-200/80">
              <button type="button" onclick="LoginView.toggleDemo()" class="w-full flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Mode Uji Coba</span>
                <span class="text-blue-600 font-extrabold">${this.showDemoBox ? "Tutup" : "Tampilkan"}</span>
              </button>
              ${this.showDemoBox ? `
                <div class="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-left">
                  <button type="button" onclick="window.AppController ? AppController.quickLogin('ADM01','1234') : (App && App.quickLogin && App.quickLogin('ADM01','1234'))" class="p-2.5 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold">Admin (ADM01)<span class="block text-[10px] font-normal text-blue-600">PIN: 1234</span></button>
                  <button type="button" onclick="window.AppController ? AppController.quickLogin('GRU01','1234') : (App && App.quickLogin && App.quickLogin('GRU01','1234'))" class="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">Guru (GRU01)<span class="block text-[10px] font-normal text-emerald-600">PIN: 1234</span></button>
                  <button type="button" onclick="window.AppController ? AppController.quickLogin('WLI02','1234') : (App && App.quickLogin && App.quickLogin('WLI02','1234'))" class="p-2.5 rounded-xl bg-purple-50 text-purple-800 text-xs font-bold">Wali (WLI02)<span class="block text-[10px] font-normal text-purple-600">PIN: 1234</span></button>
                  <button type="button" onclick="window.AppController ? AppController.quickLogin('WLI03','1234') : (App && App.quickLogin && App.quickLogin('WLI03','1234'))" class="p-2.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold">Wali (WLI03)<span class="block text-[10px] font-normal text-amber-600">PIN: 1234</span></button>
                </div>
              ` : ""}
            </div>
          ` : `
            <form onsubmit="window.AppController ? AppController.handleRegister(event) : (App && App.handleRegister && App.handleRegister(event))" class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <h2 class="text-base font-extrabold text-slate-900">Pendaftaran Calon Wali Murid</h2>
              <input name="waliName" type="text" required placeholder="Nama Wali (Ibu / Bapak)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input name="muridName" type="text" required placeholder="Nama Murid" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input name="kelasSekolah" type="text" required placeholder="Kelas - Sekolah" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input name="noHp" type="tel" required placeholder="No. Handphone / WhatsApp" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <select name="pelajaran" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                <option value="Mengaji">Mengaji (Iqro / Al-Qur'an)</option>
                <option value="Les Membaca">Les Membaca</option>
                <option value="Keduanya">Mengaji &amp; Les Membaca</option>
              </select>
              <input name="pin" type="password" minlength="4" maxlength="6" required placeholder="Buat PIN (4–6 karakter)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" class="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold">Kirim Pendaftaran</button>
            </form>
          `}
        </div>
      </div>
    `;
  }
};
