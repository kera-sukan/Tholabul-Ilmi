
/* =====================================
   THOLABUL ILMI
   MODUL NAVIGASI UTAMA
===================================== */

window.Navigasi = {
  activeTab: "beranda",

  menus: [
    {
      id: "beranda",
      label: "Beranda",
      icon: "house"
    },
    {
      id: "absensi",
      label: "Absensi",
      icon: "calendar-check"
    },
    {
      id: "menu",
      label: "Menu",
      icon: "plus",
      center: true
    },
    {
      id: "data",
      label: "Data",
      icon: "chart-no-axes-column"
    },
    {
      id: "profil",
      label: "Profil",
      icon: "user-round"
    }
  ],

  init() {
    this.render();
  },

  render() {
    const dock = document.getElementById("bottom-dock");

    if (!dock) return;

    dock.innerHTML = this.menus.map(item => {
      if (item.center) {
        return `
          <div class="dock-main">
            <button
              type="button"
              onclick="Navigasi.go('${item.id}')"
              aria-label="${item.label}"
            >
              <i data-lucide="${item.icon}"></i>
              <span>Menu</span>
            </button>
          </div>
        `;
      }

      return `
        <button
          type="button"
          class="dock-item ${this.activeTab === item.id ? "active" : ""}"
          onclick="Navigasi.go('${item.id}')"
        >
          <i data-lucide="${item.icon}"></i>
          <span>${item.label}</span>
        </button>
      `;
    }).join("");

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  go(tab) {
    this.activeTab = tab;
    this.render();

    if (window.App) {
      window.App.navigate(tab);
    } else {
      console.log("Navigasi aktif:", tab);
    }
  }
};
