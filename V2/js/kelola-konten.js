
/* =========================================
   THOLABUL ILMI V2
   KELOLA PENGUMUMAN & DOKUMENTASI
   ADMIN ONLY
   SUPABASE APP_SETTINGS
========================================= */

window.KelolaKonten = {
  announcements: [],
  gallery: [],
  activeTab: "pengumuman",
  loading: false,
  saving: false,

  escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  notify(message, type = "info") {
    if (window.TIUI?.alert) {
      window.TIUI.alert(message, {
        title: type === "success" ? "Berhasil" : "Informasi",
        type
      });
    } else {
      alert(message);
    }
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (window.App?.currentUser?.role !== "admin") {
      App.showPlaceholder(
        "Kelola Konten",
        "shield-alert",
        "Fitur ini hanya dapat diakses oleh Admin."
      );
      return;
    }

    container.innerHTML = `
      <div class="ti-konten">
        <button class="ti-konten-back" onclick="App.openMenu('menu')">
          <i data-lucide="arrow-left"></i> Kembali ke Menu
        </button>

        <header class="ti-konten-heading">
          <h2>Kelola Konten</h2>
          <p>Atur pengumuman dan dokumentasi kegiatan.</p>
        </header>

        <div class="ti-konten-tabs">
          <button id="konten-tab-pengumuman"
            class="ti-konten-tab active"
            onclick="KelolaKonten.switchTab('pengumuman')">
            <i data-lucide="megaphone"></i> Pengumuman
          </button>
          <button id="konten-tab-dokumentasi"
            class="ti-konten-tab"
            onclick="KelolaKonten.switchTab('dokumentasi')">
            <i data-lucide="images"></i> Dokumentasi
          </button>
        </div>

        <div id="konten-content">
          <p class="ti-konten-loading">Memuat data...</p>
        </div>
      </div>
    `;

    this.addStyles();
    this.refreshIcons();
    await this.load();
  },

  addStyles() {
    if (document.getElementById("ti-konten-styles")) return;

    const style = document.createElement("style");
    style.id = "ti-konten-styles";
    style.textContent = `
      .ti-konten{max-width:720px;margin:auto;padding:8px 0 35px;color:#1c2b43}
      .ti-konten-back{display:flex;align-items:center;gap:7px;border:0;background:none;color:#64738a;font:700 12px inherit;padding:5px 0;margin-bottom:20px;cursor:pointer}
      .ti-konten-heading h2{margin:0;font-size:23px;font-weight:800}
      .ti-konten-heading p{margin:6px 0 20px;color:#8793a5;font-size:12px}
      .ti-konten-tabs{display:flex;gap:8px;margin-bottom:18px}
      .ti-konten-tab{flex:1;display:flex;justify-content:center;align-items:center;gap:7px;padding:12px 8px;border:1px solid #e5eaf2;border-radius:12px;background:#fff;color:#718096;font:700 12px inherit;cursor:pointer}
      .ti-konten-tab.active{background:#edf3ff;border-color:#cbdcff;color:#246bfd}
      .ti-konten-panel{padding:16px;margin-bottom:15px;border:1px solid #e8edf4;border-radius:16px;background:#fff}
      .ti-konten-panel h3{margin:0 0 14px;font-size:15px}
      .ti-konten-field{display:flex;flex-direction:column;gap:7px;margin-bottom:13px}
      .ti-konten-field label{font-size:11px;font-weight:750;color:#53627a}
      .ti-konten-field input,.ti-konten-field textarea,.ti-konten-field select{box-sizing:border-box;width:100%;padding:12px;border:1px solid #dfe5ed;border-radius:10px;background:#fff;color:#1c2b43;font:12px inherit;outline:none}
      .ti-konten-field textarea{min-height:90px;resize:vertical}
      .ti-konten-field input:focus,.ti-konten-field textarea:focus{border-color:#246bfd}
      .ti-konten-targets{display:flex;flex-wrap:wrap;gap:12px;margin:5px 0 15px}
      .ti-konten-targets label{display:flex;align-items:center;gap:5px;font-size:11px;color:#53627a}
      .ti-konten-primary,.ti-konten-secondary,.ti-konten-danger{border:0;border-radius:10px;padding:11px 14px;font:700 11px inherit;cursor:pointer}
      .ti-konten-primary{background:#246bfd;color:#fff}
      .ti-konten-secondary{background:#f0f3f8;color:#53627a}
      .ti-konten-danger{background:#fff0f0;color:#d64a50}
      .ti-konten-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
      .ti-konten-item{padding:15px 0;border-bottom:1px solid #edf0f4}
      .ti-konten-item:last-child{border-bottom:0}
      .ti-konten-item h4{margin:0 0 6px;font-size:13px}
      .ti-konten-item p{margin:5px 0;color:#7f8ca0;font-size:11px;line-height:1.6;overflow-wrap:anywhere}
      .ti-konten-meta{font-size:10px;color:#8b97a9}
      .ti-konten-status{display:inline-block;padding:4px 8px;border-radius:20px;background:#edf8f0;color:#27834b;font-size:10px;font-weight:700}
      .ti-konten-status.off{background:#f1f3f6;color:#8793a5}
      .ti-konten-empty,.ti-konten-loading{padding:25px 12px;text-align:center;color:#8793a5;font-size:12px}
      .ti-konten-image{width:100%;max-height:190px;object-fit:cover;border-radius:11px;margin-top:8px}
      .ti-konten-hint{font-size:10px;color:#8793a5;line-height:1.6;margin:8px 0}
    `;
    document.head.appendChild(style);
  },

  async load() {
    if (!window.db) {
      this.showError("Koneksi Supabase tidak tersedia.");
      return;
    }

    this.loading = true;

    try {
      const { data, error } = await window.db
        .from("app_settings")
        .select("setting_key, setting_value")
        .in("setting_key", ["announcements", "dashboard_gallery"]);

      if (error) throw error;

      const announcementRow = data?.find(x => x.setting_key === "announcements");
      const galleryRow = data?.find(x => x.setting_key === "dashboard_gallery");

      this.announcements = Array.isArray(announcementRow?.setting_value?.items)
        ? announcementRow.setting_value.items : [];

      this.gallery = Array.isArray(galleryRow?.setting_value?.items)
        ? galleryRow.setting_value.items : [];

      this.loading = false;
      this.renderTab();
    } catch (error) {
      console.error("Gagal memuat konten:", error);
      this.loading = false;
      this.showError(error.message || "Gagal memuat data dari Supabase.");
    }
  },

  switchTab(tab) {
    this.activeTab = tab;

    document.getElementById("konten-tab-pengumuman")
      ?.classList.toggle("active", tab === "pengumuman");

    document.getElementById("konten-tab-dokumentasi")
      ?.classList.toggle("active", tab === "dokumentasi");

    this.renderTab();
  },

  renderTab() {
    const content = document.getElementById("konten-content");
    if (!content) return;

    if (this.activeTab === "pengumuman") {
      this.renderAnnouncements(content);
    } else {
      this.renderGallery(content);
    }

    this.refreshIcons();
  },

  renderTargets(selected = ["all"]) {
    const all = selected.includes("all");

    return `
      <div class="ti-konten-field">
        <label>Tampilkan kepada</label>
        <div class="ti-konten-targets">
          <label><input type="checkbox" name="konten-target" value="all" ${all ? "checked" : ""}> Semua</label>
          <label><input type="checkbox" name="konten-target" value="guru" ${!all && selected.includes("guru") ? "checked" : ""}> Guru</label>
          <label><input type="checkbox" name="konten-target" value="wali" ${!all && selected.includes("wali") ? "checked" : ""}> Wali</label>
        </div>
      </div>
    `;
  },

  getTargets() {
    const checked = [...document.querySelectorAll(
      'input[name="konten-target"]:checked'
    )].map(input => input.value);

    if (checked.includes("all") || checked.length === 0) return ["all"];
    return checked;
  },

  renderAnnouncements(content) {
    content.innerHTML = `
      <section class="ti-konten-panel">
        <h3 id="announcement-form-title">Tambah Pengumuman</h3>
        <form id="announcement-form">
          <input type="hidden" id="announcement-index" value="">

          <div class="ti-konten-field">
            <label>Judul Pengumuman</label>
            <input id="announcement-title" maxlength="120" required placeholder="Contoh: Libur kegiatan belajar">
          </div>

          <div class="ti-konten-field">
            <label>Isi Pengumuman</label>
            <textarea id="announcement-message" maxlength="2000" required placeholder="Tuliskan isi pengumuman..."></textarea>
          </div>

          ${this.renderTargets()}

          <div class="ti-konten-field">
            <label><input id="announcement-active" type="checkbox" checked> Pengumuman aktif</label>
          </div>

          <div class="ti-konten-actions">
            <button class="ti-konten-primary" type="submit">Simpan Pengumuman</button>
            <button class="ti-konten-secondary" type="button" onclick="KelolaKonten.resetAnnouncementForm()">Bersihkan</button>
          </div>
        </form>
      </section>

      <section class="ti-konten-panel">
        <h3>Daftar Pengumuman (${this.announcements.length})</h3>
        <div id="announcement-list">
          ${this.announcements.length ? this.announcements.map((item, index) => `
            <article class="ti-konten-item">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
                <h4>${this.escape(item.title)}</h4>
                <span class="ti-konten-status ${item.active === false ? "off" : ""}">
                  ${item.active === false ? "Nonaktif" : "Aktif"}
                </span>
              </div>
              <p>${this.escape(item.message)}</p>
              <div class="ti-konten-meta">Penerima: ${this.escape((item.target_roles || ["all"]).join(", "))}</div>
              <div class="ti-konten-actions">
                <button class="ti-konten-secondary" onclick="KelolaKonten.editAnnouncement(${index})">Edit</button>
                <button class="ti-konten-secondary" onclick="KelolaKonten.toggleAnnouncement(${index})">${item.active === false ? "Aktifkan" : "Nonaktifkan"}</button>
                <button class="ti-konten-danger" onclick="KelolaKonten.deleteAnnouncement(${index})">Hapus</button>
              </div>
            </article>
          `).join("") : '<p class="ti-konten-empty">Belum ada pengumuman.</p>'}
        </div>
      </section>
    `;

    document.getElementById("announcement-form")?.addEventListener("submit", event => {
      event.preventDefault();
      this.saveAnnouncement();
    });
  },

  resetAnnouncementForm() {
    document.getElementById("announcement-form")?.reset();
    document.getElementById("announcement-index").value = "";
    document.getElementById("announcement-form-title").textContent = "Tambah Pengumuman";
    document.getElementById("announcement-active").checked = true;
    document.querySelectorAll('input[name="konten-target"]').forEach(input => {
      input.checked = input.value === "all";
    });
  },

  editAnnouncement(index) {
    const item = this.announcements[index];
    if (!item) return;

    document.getElementById("announcement-index").value = index;
    document.getElementById("announcement-title").value = item.title || "";
    document.getElementById("announcement-message").value = item.message || "";
    document.getElementById("announcement-active").checked = item.active !== false;
    document.getElementById("announcement-form-title").textContent = "Edit Pengumuman";

    const targets = item.target_roles || ["all"];
    document.querySelectorAll('input[name="konten-target"]').forEach(input => {
      input.checked = targets.includes(input.value);
    });

    document.getElementById("announcement-form-title").scrollIntoView({
      behavior: "smooth", block: "center"
    });
  },

  async saveAnnouncement() {
    if (this.saving) return;

    const title = document.getElementById("announcement-title").value.trim();
    const message = document.getElementById("announcement-message").value.trim();
    const indexValue = document.getElementById("announcement-index").value;

    if (!title || !message) {
      this.notify("Judul dan isi pengumuman wajib diisi.", "warning");
      return;
    }

    const item = {
      title,
      message,
      active: document.getElementById("announcement-active").checked,
      target_roles: this.getTargets()
    };

    const updated = [...this.announcements];

    if (indexValue === "") updated.unshift(item);
    else updated[Number(indexValue)] = item;

    await this.saveSetting("announcements", {
      enabled: true,
      items: updated
    }, "announcements", updated);
  },

  async toggleAnnouncement(index) {
    const updated = [...this.announcements];
    if (!updated[index]) return;

    updated[index] = {
      ...updated[index],
      active: updated[index].active === false
    };

    await this.saveSetting("announcements", {
      enabled: true,
      items: updated
    }, "announcements", updated);
  },

  async deleteAnnouncement(index) {
    if (!confirm("Hapus pengumuman ini?")) return;

    const updated = this.announcements.filter((_, i) => i !== index);

    await this.saveSetting("announcements", {
      enabled: true,
      items: updated
    }, "announcements", updated);
  },

  renderGallery(content) {
    content.innerHTML = `
      <section class="ti-konten-panel">
        <h3 id="gallery-form-title">Tambah Dokumentasi</h3>
        <form id="gallery-form">
          <input type="hidden" id="gallery-index" value="">

          <div class="ti-konten-field">
            <label>Judul Kegiatan</label>
            <input id="gallery-title" maxlength="120" required placeholder="Contoh: Kegiatan belajar bersama">
          </div>

          <div class="ti-konten-field">
            <label>Tanggal Kegiatan</label>
            <input id="gallery-date" type="date" required>
          </div>

          <div class="ti-konten-field">
            <label>URL Foto</label>
            <input id="gallery-image" type="url" required placeholder="https://...">
          </div>

          <div class="ti-konten-field">
            <label>Deskripsi</label>
            <textarea id="gallery-description" maxlength="1000" placeholder="Keterangan kegiatan..."></textarea>
          </div>

          ${this.renderTargets()}

          <div class="ti-konten-field">
            <label><input id="gallery-active" type="checkbox" checked> Dokumentasi aktif</label>
          </div>

          <p class="ti-konten-hint">Gunakan URL gambar yang diawali https:// atau http://. Pastikan gambar dapat diakses publik.</p>

          <div class="ti-konten-actions">
            <button class="ti-konten-primary" type="submit">Simpan Dokumentasi</button>
            <button class="ti-konten-secondary" type="button" onclick="KelolaKonten.resetGalleryForm()">Bersihkan</button>
          </div>
        </form>
      </section>

      <section class="ti-konten-panel">
        <h3>Dokumentasi Kegiatan (${this.gallery.length})</h3>
        ${this.gallery.length ? this.gallery.map((item, index) => `
          <article class="ti-konten-item">
            <h4>${this.escape(item.title)}</h4>
            <div class="ti-konten-meta">${this.escape(item.activity_date || "-")}</div>
            <img class="ti-konten-image" src="${this.escape(item.image_url)}" alt="${this.escape(item.title)}" loading="lazy" onerror="this.style.display='none'">
            <p>${this.escape(item.description || "")}</p>
            <div class="ti-konten-meta">Penerima: ${this.escape((item.target_roles || ["all"]).join(", "))}</div>
            <span class="ti-konten-status ${item.active === false ? "off" : ""}">${item.active === false ? "Nonaktif" : "Aktif"}</span>
            <div class="ti-konten-actions">
              <button class="ti-konten-secondary" onclick="KelolaKonten.editGallery(${index})">Edit</button>
              <button class="ti-konten-secondary" onclick="KelolaKonten.toggleGallery(${index})">${item.active === false ? "Aktifkan" : "Nonaktifkan"}</button>
              <button class="ti-konten-danger" onclick="KelolaKonten.deleteGallery(${index})">Hapus</button>
            </div>
          </article>
        `).join("") : '<p class="ti-konten-empty">Belum ada dokumentasi kegiatan.</p>'}
      </section>
    `;

    document.getElementById("gallery-form")?.addEventListener("submit", event => {
      event.preventDefault();
      this.saveGallery();
    });
  },

  resetGalleryForm() {
    document.getElementById("gallery-form")?.reset();
    document.getElementById("gallery-index").value = "";
    document.getElementById("gallery-form-title").textContent = "Tambah Dokumentasi";
    document.getElementById("gallery-active").checked = true;
    document.querySelectorAll('input[name="konten-target"]').forEach(input => {
      input.checked = input.value === "all";
    });
  },

  editGallery(index) {
    const item = this.gallery[index];
    if (!item) return;

    document.getElementById("gallery-index").value = index;
    document.getElementById("gallery-title").value = item.title || "";
    document.getElementById("gallery-date").value = item.activity_date || "";
    document.getElementById("gallery-image").value = item.image_url || "";
    document.getElementById("gallery-description").value = item.description || "";
    document.getElementById("gallery-active").checked = item.active !== false;
    document.getElementById("gallery-form-title").textContent = "Edit Dokumentasi";

    const targets = item.target_roles || ["all"];
    document.querySelectorAll('input[name="konten-target"]').forEach(input => {
      input.checked = targets.includes(input.value);
    });

    document.getElementById("gallery-form-title").scrollIntoView({
      behavior: "smooth", block: "center"
    });
  },

  async saveGallery() {
    if (this.saving) return;

    const title = document.getElementById("gallery-title").value.trim();
    const date = document.getElementById("gallery-date").value;
    const imageUrl = document.getElementById("gallery-image").value.trim();
    const description = document.getElementById("gallery-description").value.trim();
    const indexValue = document.getElementById("gallery-index").value;

    if (!title || !date || !imageUrl) {
      this.notify("Judul, tanggal, dan URL foto wajib diisi.", "warning");
      return;
    }

    if (!/^https?:\/\//i.test(imageUrl)) {
      this.notify("URL foto harus diawali http:// atau https://.", "warning");
      return;
    }

    const item = {
      title,
      description,
      activity_date: date,
      image_url: imageUrl,
      active: document.getElementById("gallery-active").checked,
      target_roles: this.getTargets()
    };

    const updated = [...this.gallery];

    if (indexValue === "") updated.unshift(item);
    else updated[Number(indexValue)] = item;

    await this.saveSetting("dashboard_gallery", {
      enabled: true,
      items: updated
    }, "gallery", updated);
  },

  async toggleGallery(index) {
    const updated = [...this.gallery];
    if (!updated[index]) return;

    updated[index] = {
      ...updated[index],
      active: updated[index].active === false
    };

    await this.saveSetting("dashboard_gallery", {
      enabled: true,
      items: updated
    }, "gallery", updated);
  },

  async deleteGallery(index) {
    if (!confirm("Hapus dokumentasi ini?")) return;

    const updated = this.gallery.filter((_, i) => i !== index);

    await this.saveSetting("dashboard_gallery", {
      enabled: true,
      items: updated
    }, "gallery", updated);
  },

  async saveSetting(key, value, type, updatedItems) {
    if (this.saving) return;
    this.saving = true;

    try {
      const { error } = await window.db
        .from("app_settings")
        .upsert({
          setting_key: key,
          setting_value: value,
          updated_at: new Date().toISOString()
        }, {
          onConflict: "setting_key"
        });

      if (error) throw error;

      if (type === "announcements") this.announcements = updatedItems;
      else this.gallery = updatedItems;

      this.notify("Perubahan berhasil disimpan.", "success");
      this.renderTab();
    } catch (error) {
      console.error("Gagal menyimpan konten:", error);
      this.notify(
        "Gagal menyimpan data: " + (error.message || "Periksa koneksi dan izin database."),
        "error"
      );
    } finally {
      this.saving = false;
    }
  },

  showError(message) {
    const content = document.getElementById("konten-content");
    if (content) {
      content.innerHTML = `
        <div class="ti-konten-panel">
          <p style="color:#d64a50;font-size:12px;line-height:1.7">
            ${this.escape(message)}
          </p>
          <button class="ti-konten-secondary" onclick="KelolaKonten.load()">Coba Lagi</button>
        </div>
      `;
    }
  },

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }
};
