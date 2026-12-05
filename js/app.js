if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

const App = {
  user: null,
  activeTab: "beranda",
  authMode: "login",
  showNotifPopup: false,
  notifCategory: "Semua",
  absenFilter: "Mengaji",
  absenDate: DB.todayISO(),
  absenDraft: {},
  absenDirty: false,
  absenSavedBanner: false,
  selectedMuridId: "",
  progressPeriod: "Bulan Ini",

  forceTopScroll() {
    try { window.scrollTo(0, 0); } catch (e) {}
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    const shell = document.getElementById("app-shell");
    if (shell) shell.scrollTop = 0;
  },

  init() {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    RealtimeSync.init();
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.SESSION);
      if (saved) this.user = JSON.parse(saved);
    } catch (e) {}
    this.render(true);
  },

  setUser(u) {
    this.user = u;
    this.showNotifPopup = false;
    this.absenDraft = {};
    this.absenDirty = false;
    this.absenSavedBanner = false;
    if (u) {
      sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(u));
      this.activeTab = "beranda";
      if (u.role === "wali") {
        const db = DB.loadUsers();
        const anak = db.murid.find(m => m.waliId === u.id || m.id === u.muridId);
        if (anak && anak.pelajaran.length > 0) {
          this.absenFilter = anak.pelajaran[0];
        }
      }
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION);
      this.activeTab = "beranda";
    }
    this.render(true);
  },

  guardUnsavedAbsen(proceedFn) {
    if (this.activeTab === "absensi" && this.absenDirty) {
      this.openModal("Perubahan Absensi Belum Disimpan", `
        <div class="space-y-3.5 text-xs text-slate-600">
          <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-amber-800">
            <i data-lucide="alert-circle" class="w-4 h-4 shrink-0 mt-0.5"></i>
            <p class="leading-relaxed">Anda memiliki perubahan status kehadiran yang <strong>belum disimpan</strong>. Simpan sekarang sebelum berpindah?</p>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="App.saveAbsensiBatch(); App.closeModal(); (${proceedFn.toString()})();" class="py-2.5 rounded-xl bg-[#1E6BFF] text-white font-extrabold">
              Simpan &amp; Lanjut
            </button>
            <button onclick="App.absenDraft={}; App.absenDirty=false; App.closeModal(); (${proceedFn.toString()})();" class="py-2.5 rounded-xl bg-slate-100 text-slate-700 font-extrabold">
              Abaikan Perubahan
            </button>
          </div>
        </div>
      `);
      return;
    }
    proceedFn();
  },

  switchTab(tab) {
    if (tab === this.activeTab) {
      this.forceTopScroll();
      return;
    }
    this.guardUnsavedAbsen(() => {
      App.activeTab = tab;
      App.showNotifPopup = false;
      App.render(true);
    });
  },

  toggleNotif() {
    this.showNotifPopup = !this.showNotifPopup;
    this.renderNotifLayer();
    this.renderHeaderOnly();
  },

  closeNotif() {
    this.showNotifPopup = false;
    this.renderNotifLayer();
    this.renderHeaderOnly();
  },

  markAllNotifRead() {
    const ak = DB.loadAkademik();
    ak.notifikasi = ak.notifikasi.map(n => ({ ...n, dibaca: true }));
    DB.saveAkademik(ak);
    this.showNotifPopup = false;
    this.render(false);
    this.toast("Semua notifikasi ditandai dibaca", "blue");
  },

  toast(msg, tone = "blue") {
    const wrap = document.getElementById("toast-layer");
    if (!wrap) return;
    const bg = {
      blue: "bg-[#1E6BFF]",
      emerald: "bg-emerald-600",
      amber: "bg-amber-600",
      red: "bg-rose-600"
    };
    const item = document.createElement("div");
    item.className = `${bg[tone] || bg.blue} text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl text-center transition-opacity`;
    item.textContent = msg;
    wrap.appendChild(item);
    setTimeout(() => {
      item.style.opacity = "0";
      setTimeout(() => item.remove(), 220);
    }, 2600);
  },

  openModal(title, htmlContent) {
    const layer = document.getElementById("modal-layer");
    if (!layer) return;
    layer.innerHTML = `
      <div class="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4" onclick="if(event.target===this) App.closeModal()">
        <div class="bg-white rounded-3xl w-full max-w-[404px] max-h-[86vh] overflow-y-auto p-5 shadow-2xl space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3 sticky top-0 bg-white z-10">
            <h3 class="text-sm font-extrabold text-slate-900 pr-2">${title}</h3>
            <button onclick="App.closeModal()" aria-label="Tutup" class="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
          <div>${htmlContent}</div>
        </div>
      </div>
    `;
    SafeIcons.renderAll();
  },

  closeModal() {
    const layer = document.getElementById("modal-layer");
    if (layer) layer.innerHTML = "";
  },

  getScopedMurid() {
    const db = DB.loadUsers();
    if (!this.user) return [];
    if (this.user.role === "admin") return db.murid;
    if (this.user.role === "guru") {
      const assigned = this.user.assignedKelompok || ["KLP-01", "KLP-02"];
      return db.murid.filter(m => m.guruId === this.user.id || assigned.includes(m.kelompokId));
    }
    return db.murid.filter(m => m.waliId === this.user.id || m.id === this.user.muridId);
  },

  getScopedProgress() {
    const ak = DB.loadAkademik();
    const scopedMuridIds = new Set(this.getScopedMurid().map(m => m.id));
    return ak.progress.filter(p => scopedMuridIds.has(p.muridId));
  },

  renderNotifLayer() {
    const layer = document.getElementById("notif-layer");
    if (!layer) return;
    if (!this.user || !this.showNotifPopup) {
      layer.innerHTML = "";
      return;
    }

    const ak = DB.loadAkademik();
    const unreadCount = ak.notifikasi.filter(n => !n.dibaca).length;
    const cats = ["Semua", "Pendaftaran", "Laporan", "Jadwal"];
    const filtered = this.notifCategory === "Semua"
      ? ak.notifikasi
      : ak.notifikasi.filter(n => (n.kategori || "Jadwal") === this.notifCategory);

    layer.innerHTML = `
      <div onclick="App.closeNotif()" class="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] z-40"></div>
      <div role="dialog" aria-label="Notifikasi" class="fixed top-[74px] left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[408px] z-50 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div class="px-4 py-3.5 bg-[#F8FAFC] border-b border-slate-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-7 h-7 rounded-full bg-[#EBF3FF] text-[#1E6BFF] flex items-center justify-center shrink-0">
              <i data-lucide="bell" class="w-3.5 h-3.5"></i>
            </div>
            <span class="text-sm font-extrabold text-slate-900 truncate">Notifikasi</span>
            ${unreadCount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">${unreadCount}</span>` : ""}
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button onclick="App.markAllNotifRead()" class="text-xs font-extrabold text-[#1E6BFF] hover:underline px-1.5 py-1">
              Tandai dibaca
            </button>
            <button onclick="App.closeNotif()" aria-label="Tutup Notifikasi" class="w-7 h-7 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition">
              <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>

        <div class="px-3.5 pt-2.5 pb-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-slate-100">
          ${cats.map(c => `
            <button onclick="App.notifCategory='${c}'; App.renderNotifLayer();" class="px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap transition ${this.notifCategory === c ? 'bg-[#1E6BFF] text-white' : 'bg-slate-100 text-slate-600'}">
              ${c}
            </button>
          `).join("")}
        </div>

        <div class="p-3.5 max-h-[56vh] overflow-y-auto space-y-2.5">
          ${filtered.length === 0 ? `
            <div class="py-6 text-center text-xs font-semibold text-slate-400">Tidak ada notifikasi pada kategori ini.</div>
          ` : filtered.map(n => `
            <div class="p-3.5 rounded-2xl transition ${n.dibaca ? 'bg-slate-50 border border-slate-100' : 'bg-[#F0F6FF] border border-blue-100'}">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white text-[#1E6BFF] border border-blue-100">${n.kategori || 'Info'}</span>
                <span class="text-[10.5px] font-semibold text-slate-400 shrink-0 whitespace-nowrap">${n.waktu}</span>
              </div>
              <h4 class="text-xs font-extrabold text-slate-900 leading-snug break-words">${n.judul}</h4>
              <p class="text-xs font-medium text-slate-600 mt-1 leading-relaxed break-words">${n.pesan}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    SafeIcons.renderAll();
  },

  showLupaPinModal() {
    const lembaga = DB.loadLembaga();
    const waNum = (lembaga.waAdmin || "6281234567890").replace(/\D/g, "");
    this.openModal("Bantuan Lupa ID / PIN", `
      <div class="space-y-3 text-xs text-slate-600">
        <p class="leading-relaxed">Jika Anda lupa <strong>ID / Username</strong> atau <strong>PIN (4–6 karakter)</strong>, silakan hubungi Pengajar atau Admin ${lembaga.nama} agar PIN dapat diatur ulang.</p>
        <div class="p-3 rounded-2xl bg-[#EBF3FF] text-[#1E6BFF] font-bold">
          Admin ${lembaga.nama}: ${lembaga.waAdmin}
        </div>
        <a href="https://wa.me/${waNum}?text=Assalamu'alaikum%20Admin%20${encodeURIComponent(lembaga.nama)},%20saya%20lupa%20ID/PIN%20akun%20saya." target="_blank" class="block w-full py-3 rounded-2xl bg-emerald-600 text-white font-extrabold text-center shadow">
          Hubungi Pengajar via WhatsApp
        </a>
      </div>
    `);
  },

  openInfoLembagaModal() {
    const lembaga = DB.loadLembaga();
    this.openModal(`Identitas ${lembaga.nama}`, `
      <div class="space-y-2.5 text-xs text-slate-600">
        <div class="p-3 rounded-2xl bg-[#EBF3FF] text-[#1E6BFF] font-extrabold">${lembaga.nama} • TA ${lembaga.tahunAjaran}</div>
        <p><strong>Alamat:</strong> ${lembaga.alamat}</p>
        <p><strong>Jadwal Pembelajaran:</strong> ${lembaga.hariJam}</p>
        <p><strong>Kontak Admin:</strong> ${lembaga.waAdmin}</p>
      </div>
    `);
  },

  togglePref(key) {
    const pref = DB.loadPref();
    pref[key] = !pref[key];
    DB.savePref(pref);
    this.render(false);
  },

  handleUpdateSecurity(e) {
    e.preventDefault();
    const newPin = document.getElementById("prof-pin").value.trim();
    const newPass = document.getElementById("prof-pass").value.trim();
    if (newPin.length < 4 || newPin.length > 6) {
      this.toast("PIN harus terdiri dari 4 sampai 6 karakter.", "red");
      return;
    }
    const db = DB.loadUsers();
    db.users = db.users.map(u => u.id === this.user.id ? { ...u, pin: newPin, password: newPass } : u);
    DB.saveUsers(db);
    this.user = { ...this.user, pin: newPin, password: newPass };
    sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(this.user));
    DB.logAktivitas(this.user.nama, "Memperbarui PIN / kata sandi pribadi");
    this.toast("Keamanan akun (PIN & Kata Sandi) diperbarui!", "emerald");
  },

  selectDraftAbsen(muridId, status) {
    this.absenDraft[muridId] = status;
    this.absenDirty = true;
    this.absenSavedBanner = false;
    this.render(false);
  },

  saveAbsensiBatch() {
    const ak = DB.loadAkademik();
    const jam = new Date().toTimeString().slice(0, 5);
    const entries = Object.entries(this.absenDraft);

    entries.forEach(([muridId, status]) => {
      const idx = ak.absensi.findIndex(a => a.tanggal === this.absenDate && a.muridId === muridId && a.pelajaran === this.absenFilter);
      if (idx >= 0) {
        ak.absensi[idx].status = status;
        ak.absensi[idx].jam = jam;
      } else {
        ak.absensi.push({ tanggal: this.absenDate, muridId, pelajaran: this.absenFilter, status, jam });
      }
    });

    DB.saveAkademik(ak);
    DB.logAktivitas(this.user.nama, `Menyimpan rekap absensi ${this.absenFilter} (${DB.formatDateShort(this.absenDate)})`);
    this.absenDraft = {};
    this.absenDirty = false;
    this.absenSavedBanner = true;
    this.toast("Absensi berhasil dicatat!", "emerald");
    this.render(false);
  },

  changeAbsenFilter(newFilter) {
    if (newFilter === this.absenFilter) return;
    this.guardUnsavedAbsen(() => {
      App.absenFilter = newFilter;
      App.absenDraft = {};
      App.absenDirty = false;
      App.absenSavedBanner = false;
      App.render(false);
    });
  },

  changeAbsenDate(newDate) {
    if (!newDate || newDate === this.absenDate) return;
    this.guardUnsavedAbsen(() => {
      App.absenDate = newDate;
      App.absenDraft = {};
      App.absenDirty = false;
      App.absenSavedBanner = false;
      App.render(false);
    });
  },

  renderHeaderHtml() {
    const ak = DB.loadAkademik();
    const lembaga = DB.loadLembaga();
    const unread = ak.notifikasi.filter(n => !n.dibaca).length;
    const namaSapaan = this.user.nama.split(" ")[0];

    return `
      <header id="top-app-header" class="relative z-30 px-4 pt-5 pb-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-3 min-w-0">
          <button onclick="App.openInfoLembagaModal()" aria-label="Identitas Lembaga" class="w-11 h-11 rounded-2xl bg-[#1E6BFF] text-white flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0 active:scale-95 transition">
            <i data-lucide="graduation-cap" class="w-6 h-6"></i>
          </button>
          <div class="min-w-0">
            <h1 class="text-[16px] font-extrabold text-slate-900 leading-tight truncate">Hai, ${namaSapaan}! 👋</h1>
            <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
              <span class="text-[11px] font-medium text-slate-500 truncate"><strong class="text-[#1E6BFF] font-bold">${lembaga.nama}</strong></span>
              <span id="online-status-pill" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-emerald-700">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button onclick="App.toggleNotif()" aria-label="Notifikasi" class="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center relative active:scale-95 transition">
            <i data-lucide="bell" class="w-[18px] h-[18px] text-slate-700"></i>
            ${unread > 0 ? `
              <span class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
                ${unread}
              </span>
            ` : ""}
          </button>

          <button onclick="AdminModals.openSettingModal()" aria-label="Setting" class="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center active:scale-95 transition">
            <i data-lucide="settings" class="w-[18px] h-[18px] text-slate-700"></i>
          </button>
        </div>
      </header>
    `;
  },

  renderHeaderOnly() {
    const currentHeader = document.getElementById("top-app-header");
    if (!currentHeader) return;
    currentHeader.outerHTML = this.renderHeaderHtml();
    SafeIcons.renderAll();
    RealtimeSync.refreshBadge();
  },

  renderBottomDock() {
    return `
      <nav class="bottom-dock grid grid-cols-5 items-center text-center">
        <button onclick="App.switchTab('beranda')" class="flex flex-col items-center gap-1 ${this.activeTab === 'beranda' ? 'text-[#1E6BFF]' : 'text-slate-400'}">
          <i data-lucide="house" class="w-5 h-5"></i>
          <span class="text-[10.5px] font-bold">Beranda</span>
        </button>

        <button onclick="App.switchTab('absensi')" class="flex flex-col items-center gap-1 ${this.activeTab === 'absensi' ? 'text-[#1E6BFF]' : 'text-slate-400'}">
          <i data-lucide="calendar-check" class="w-5 h-5"></i>
          <span class="text-[10.5px] font-bold">Absensi</span>
        </button>

        <div class="flex justify-center">
          <button onclick="App.switchTab('menu')" aria-label="Menu" class="dock-menu-btn ${this.activeTab === 'menu' ? 'is-active' : ''}">
            <i data-lucide="grid-2x2" class="w-6 h-6"></i>
          </button>
        </div>

        <button onclick="App.switchTab('data')" class="flex flex-col items-center gap-1 ${this.activeTab === 'data' ? 'text-[#1E6BFF]' : 'text-slate-400'}">
          <i data-lucide="clipboard-list" class="w-5 h-5"></i>
          <span class="text-[10.5px] font-bold">Data</span>
        </button>

        <button onclick="App.switchTab('profil')" class="flex flex-col items-center gap-1 ${this.activeTab === 'profil' ? 'text-[#1E6BFF]' : 'text-slate-400'}">
          <i data-lucide="user-round" class="w-5 h-5"></i>
          <span class="text-[10.5px] font-bold">Profil</span>
        </button>
      </nav>
    `;
  },

  render(scrollToTop = false) {
    const shell = document.getElementById("app-shell");
    const root = document.getElementById("app-root");
    if (!shell || !root) return;

    const pref = DB.loadPref();
    shell.classList.toggle("text-large", !!pref.textLarge);

    if (!this.user) {
      root.innerHTML = AuthViews.render();
      this.renderNotifLayer();
      SafeIcons.renderAll();
      RealtimeSync.refreshBadge();
      if (scrollToTop) {
        this.forceTopScroll();
        requestAnimationFrame(() => this.forceTopScroll());
        setTimeout(() => this.forceTopScroll(), 40);
      }
      return;
    }

    let content = "";
    if (this.activeTab === "beranda") content = MainViews.renderBeranda();
    else if (this.activeTab === "absensi") content = MainViews.renderAbsensi();
    else if (this.activeTab === "menu") content = MainViews.renderMenuGrid();
    else if (this.activeTab === "data") content = MainViews.renderData();
    else content = MainViews.renderProfil();

    root.innerHTML = `
      ${this.renderHeaderHtml()}
      <main>${content}</main>
      ${this.renderBottomDock()}
    `;

    this.renderNotifLayer();
    SafeIcons.renderAll();
    RealtimeSync.refreshBadge();

    if (scrollToTop) {
      this.forceTopScroll();
      requestAnimationFrame(() => this.forceTopScroll());
      setTimeout(() => this.forceTopScroll(), 40);
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
