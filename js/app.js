window.AppController = {
  SESSION_KEY: "tholabul_ilmi_session_v1",
  currentUser: null,
  activeTab: "beranda",
  showNotifPopup: false,
  _isRendering: false,
  _pendingRenderScroll: false,

  init() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const saved = sessionStorage.getItem(this.SESSION_KEY);
    if (saved) this.currentUser = JSON.parse(saved);
    this.bindZoomScaleListener();
    this.updateTabScale();
    ((this && typeof this.render === "function") ? this.render(false);
  },

  bindZoomScaleListener() {
    const onViewportChange = () => this.updateTabScale();
    window.addEventListener("resize", onViewportChange, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", onViewportChange, { passive: true });
    }
  },

  updateTabScale() {
    const vvScale = window.visualViewport ? window.visualViewport.scale : 1;
    const dpr = window.devicePixelRatio || 1;
    const effective = Math.max(0.75, Math.min(1.35, (1 / Math.max(0.75, vvScale)) * (dpr > 1.5 ? 0.96 : 1)));
    document.documentElement.style.setProperty("--tab-scale", effective.toFixed(3));
  },

  resetScrollTop() {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  },

  loginSuccess(user) {
    this.currentUser = user;
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    this.activeTab = "beranda";
    window.PanelModule.menuActiveModul = null;
    window.PanelModule.syncDraftAbsensi(user);
    ((this && typeof this.render === "function") ? this.render(true);
  },

  logout() {
    this.currentUser = null;
    sessionStorage.removeItem(this.SESSION_KEY);
    ((this && typeof this.render === "function") ? this.render(true);
  },

  switchTab(tab) {
    if (this.activeTab === "absensi" && tab !== "absensi" && window.PanelModule.hasUnsavedAbsen) {
      if (!confirm("Perubahan absensi belum disimpan. Tinggalkan halaman Absensi?")) return;
      window.PanelModule.hasUnsavedAbsen = false;
    }
    this.activeTab = tab;
    this.showNotifPopup = false;
    if (tab !== "menu") window.PanelModule.menuActiveModul = null;
    if (tab === "absensi" && this.currentUser) window.PanelModule.syncDraftAbsensi(this.currentUser);
    ((this && typeof this.render === "function") ? this.render(true);
  },

  toggleNotif() {
    this.showNotifPopup = !this.showNotifPopup;
    ((this && typeof this.render === "function") ? this.render(false);
  },

  applyRemoteSnapshot(remote) {
    if (!remote) return;
    if (remote.pelajaran) window.SavePelajaran.save(remote.pelajaran, true);
    if (remote.userData) window.SaveUser.save(remote.userData, true);
    if (remote.fitur) window.SaveFitur.save(remote.fitur, true);
    if (remote.akademik) window.SaveAkademik.save(remote.akademik, true);
    ((this && typeof this.render === "function") ? this.render(false);
  },

  pushAllToCloud() {
    if (!window.RealtimeSync) return;
    window.RealtimeSync.pushState({
      pelajaran: window.SavePelajaran.load(),
      userData: window.SaveUser.load(),
      fitur: window.SaveFitur.load(),
      akademik: window.SaveAkademik.load()
    });
  },

  toast(msg, color = "blue") {
    const wrap = document.getElementById("toast-container");
    if (!wrap) return;
    const el = document.createElement("div");
    const bg = { emerald: "bg-emerald-600", red: "bg-red-600", amber: "bg-amber-600", blue: "bg-blue-600" };
    el.className = `${bg[color] || bg.blue} text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-lg text-center`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  },

  render(shouldScrollTop = false) {
    if (this._isRendering) {
      if (shouldScrollTop) this._pendingRenderScroll = true;
      return;
    }
    this._isRendering = true;
    try {
      const root = document.getElementById("app-root");
      if (!root) return;

      if (!this.currentUser) {
        root.innerHTML = ((window.LoginModule && typeof window.LoginModule.render === "function") ? window.LoginModule.render();
        if (window.lucide) lucide.createIcons();
        if (window.RealtimeSync) window.RealtimeSync.updateStatusBadge();
        if (shouldScrollTop) this.resetScrollTop();
        return;
      }

      const akademik = window.SaveAkademik.load();
      const unread = akademik.notifikasi.filter(n => !n.dibaca).length;
      const sapaanPeran = this.currentUser.role === "admin"
        ? "Hai, Admin!"
        : this.currentUser.role === "guru"
        ? "Hai, Guru!"
        : "Hai, Orang Tua!";

      let mainContent = "";
      if (this.activeTab === "beranda") mainContent = ((window.BerandaModule && typeof window.BerandaModule.render === "function") ? window.BerandaModule.render(this.currentUser);
      else if (this.activeTab === "absensi") mainContent = window.PanelModule.renderAbsensi(this.currentUser);
      else if (this.activeTab === "menu") mainContent = window.PanelModule.renderMenu(this.currentUser);
      else if (this.activeTab === "data") mainContent = window.PanelModule.renderData(this.currentUser);
      else if (this.activeTab === "setting") mainContent = window.PanelModule.renderSetting(this.currentUser);
      else mainContent = window.PanelModule.renderProfil(this.currentUser);

      root.innerHTML = `
        <header class="sticky top-0 z-30 bg-[#E6F0FF]/85 backdrop-blur-md px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-10 h-10 rounded-2xl bg-[#1E6BFF] text-white flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0">
              <i data-lucide="graduation-cap" class="w-5 h-5"></i>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <h1 class="text-[15px] font-extrabold text-slate-900 leading-tight">${sapaanPeran} 👋</h1>
                <span id="online-status-badge" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-medium truncate">Selamat datang di Tholabul Ilmi</p>
            </div>
          </div>

          <div class="flex items-center gap-2 relative shrink-0">
            <button onclick="AppController.toggleNotif()" aria-label="Notifikasi" class="w-9 h-9 rounded-full bg-white/90 border border-slate-200/80 flex items-center justify-center relative shadow-sm">
              <i data-lucide="bell" class="w-4 h-4 text-slate-700"></i>
              ${unread > 0 ? `<span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">${unread}</span>` : ""}
            </button>
            ${this.currentUser.role === "admin" ? `
              <button onclick="AppController.switchTab('setting')" aria-label="Setting" class="w-9 h-9 rounded-full ${this.activeTab === 'setting' ? 'bg-[#1E6BFF] text-white' : 'bg-white/90 text-slate-700'} border border-slate-200/80 flex items-center justify-center shadow-sm">
                <i data-lucide="settings" class="w-4 h-4"></i>
              </button>
            ` : ""}

            ${this.showNotifPopup ? `
              <div class="fixed top-[72px] right-4 w-[calc(100%-32px)] max-w-[408px] bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 space-y-2">
                <div class="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span class="text-xs font-extrabold text-slate-800">Notifikasi</span>
                  <button onclick="AppController.toggleNotif()" class="text-[11px] font-bold text-[#1E6BFF]">Tutup</button>
                </div>
                ${akademik.notifikasi.slice(0, 4).map(n => `
                  <div class="p-2.5 rounded-xl bg-slate-50 text-[11px] break-words">
                    <div class="font-extrabold text-slate-800">${n.judul}</div>
                    <div class="text-slate-600">${n.pesan}</div>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </div>
        </header>

        <main>${mainContent}</main>

        <nav class="nav-dock" aria-label="Navigasi Utama">
          <button onclick="AppController.switchTab('beranda')" class="nav-tab-btn ${this.activeTab === 'beranda' ? 'is-active' : 'text-slate-500 hover:text-slate-800'}">
            <i data-lucide="home" class="nav-tab-icon"></i>
            <span class="nav-tab-label">Beranda</span>
          </button>
          <button onclick="AppController.switchTab('absensi')" class="nav-tab-btn ${this.activeTab === 'absensi' ? 'is-active' : 'text-slate-500 hover:text-slate-800'}">
            <i data-lucide="calendar-check" class="nav-tab-icon"></i>
            <span class="nav-tab-label">Absensi</span>
          </button>
          <div class="dock-center-wrap">
            <button onclick="AppController.switchTab('menu')" aria-label="Menu" class="dock-center-btn">
              <i data-lucide="plus" class="w-5 h-5 stroke-[2.6]"></i>
            </button>
          </div>
          <button onclick="AppController.switchTab('data')" class="nav-tab-btn ${this.activeTab === 'data' ? 'is-active' : 'text-slate-500 hover:text-slate-800'}">
            <i data-lucide="bar-chart-3" class="nav-tab-icon"></i>
            <span class="nav-tab-label">Data</span>
          </button>
          <button onclick="AppController.switchTab('profil')" class="nav-tab-btn ${this.activeTab === 'profil' ? 'is-active' : 'text-slate-500 hover:text-slate-800'}">
            <i data-lucide="user-round" class="nav-tab-icon"></i>
            <span class="nav-tab-label">Profil</span>
          </button>
        </nav>
      `;

      if (window.lucide) lucide.createIcons();
      if (window.RealtimeSync) window.RealtimeSync.updateStatusBadge();
      if (shouldScrollTop || this._pendingRenderScroll) {
        this._pendingRenderScroll = false;
        this.resetScrollTop();
      }
    } finally {
      this._isRendering = false;
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  window.AppController.init();
});

