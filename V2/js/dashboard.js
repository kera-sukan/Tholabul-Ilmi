
/* =====================================
   THOLABUL ILMI
   MODUL DASHBOARD
===================================== */

window.Dashboard = {

  render() {
    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <div class="dashboard">

        <!-- HEADER -->
        <header class="dash-header">
          <div class="dash-brand">
            <div class="brand-icon">
              <i data-lucide="graduation-cap"></i>
            </div>

            <div>
              <div class="brand-name">THOLABUL ILMI</div>
              <div class="brand-subtitle">Pusat Pendidikan & Pembelajaran</div>
            </div>
          </div>

          <button class="notification-btn"
            onclick="Dashboard.showNotification()"
            aria-label="Notifikasi">
            <i data-lucide="bell"></i>
            <span class="notification-dot"></span>
          </button>
        </header>

        <!-- GREETING -->
        <section class="welcome-section">
          <div class="welcome-content">
            <div class="welcome-label">PANEL ADMINISTRATOR</div>
            <h1>Assalamu'alaikum 👋</h1>
            <p>Selamat datang kembali di Tholabul Ilmi.</p>
          </div>

          <div class="welcome-decoration">
            <i data-lucide="book-open"></i>
          </div>
        </section>

        <!-- STATISTIK -->
        <section class="section-block">
          <div class="section-heading">
            <div>
              <h2>Ringkasan Pendidikan</h2>
              <p>Informasi umum lembaga</p>
            </div>

            <span class="live-status">
              <span></span> Aktif
            </span>
          </div>

          <div class="stats-grid">

            <article class="stat-card">
              <div class="stat-icon blue">
                <i data-lucide="users"></i>
              </div>
              <div class="stat-label">Total Santri</div>
              <div class="stat-value">—</div>
              <div class="stat-foot">Seluruh peserta didik</div>
            </article>

            <article class="stat-card">
              <div class="stat-icon purple">
                <i data-lucide="graduation-cap"></i>
              </div>
              <div class="stat-label">Guru Aktif</div>
              <div class="stat-value">—</div>
              <div class="stat-foot">Tenaga pengajar</div>
            </article>

            <article class="stat-card">
              <div class="stat-icon orange">
                <i data-lucide="calendar-days"></i>
              </div>
              <div class="stat-label">Kelas Hari Ini</div>
              <div class="stat-value">—</div>
              <div class="stat-foot">Jadwal pembelajaran</div>
            </article>

            <article class="stat-card">
              <div class="stat-icon green">
                <i data-lucide="clipboard-check"></i>
              </div>
              <div class="stat-label">Laporan</div>
              <div class="stat-value">—</div>
              <div class="stat-foot">Catatan pembelajaran</div>
            </article>

          </div>
        </section>

        <!-- MENU CEPAT -->
        <section class="section-block">
          <div class="section-heading">
            <div>
              <h2>Akses Cepat</h2>
              <p>Menu pengelolaan utama</p>
            </div>
          </div>

          <div class="quick-menu">

            <button onclick="Navigasi.go('data')">
              <div class="quick-icon blue">
                <i data-lucide="users-round"></i>
              </div>
              <span>Data Santri</span>
            </button>

            <button onclick="Navigasi.go('absensi')">
              <div class="quick-icon orange">
                <i data-lucide="calendar-check"></i>
              </div>
              <span>Absensi</span>
            </button>

            <button onclick="Navigasi.go('menu')">
              <div class="quick-icon purple">
                <i data-lucide="book-open"></i>
              </div>
              <span>Pelajaran</span>
            </button>

            <button onclick="Navigasi.go('profil')">
              <div class="quick-icon green">
                <i data-lucide="user-round"></i>
              </div>
              <span>Profil</span>
            </button>

          </div>
        </section>

        <!-- INFORMASI -->
        <section class="section-block">
          <div class="section-heading">
            <div>
              <h2>Aktivitas Terbaru</h2>
              <p>Informasi aktivitas lembaga</p>
            </div>
          </div>

          <div class="activity-card">
            <div class="activity-empty">
              <div class="activity-empty-icon">
                <i data-lucide="clipboard-list"></i>
              </div>

              <h3>Belum ada aktivitas</h3>
              <p>Aktivitas terbaru akan muncul di bagian ini.</p>
            </div>
          </div>
        </section>

        <!-- FOOTER -->
        <footer class="dash-footer">
          <div>THOLABUL ILMI</div>
          <p>Belajar, Bertumbuh, dan Berakhlak Mulia</p>
        </footer>

      </div>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  showNotification() {
    alert("Belum ada notifikasi baru.");
  }

};
