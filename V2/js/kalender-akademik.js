
/* =========================================
   THOLABUL ILMI V2
   MODUL KALENDER AKADEMIK & AGENDA

   ADMIN : TAMBAH / EDIT / HAPUS
   GURU  : LIHAT AGENDA
   WALI  : LIHAT AGENDA

   STORAGE : app_settings
   KEY     : academic_calendar

   HALAMAN : app-content
========================================= */

window.KalenderAkademik = {

  settingKey: "academic_calendar",
  items: [],
  role: "",
  editingId: null,
  rootId: "kalender-akademik-root",
  root: null,

  /* =====================================
     BANTUAN
  ===================================== */

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      }[char];
    });
  },

  formatDate(value) {
    if (!value) return "-";

    const date = new Date(value + "T00:00:00");

    if (isNaN(date.getTime())) return value;

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  },

  getCategoryLabel(category) {
    const labels = {
      kegiatan: "Kegiatan",
      libur: "Libur",
      ujian: "Ujian",
      pertemuan: "Pertemuan",
      pengumuman: "Pengumuman"
    };

    return labels[category] || "Kegiatan";
  },

  getTargetLabel(target) {
    const labels = {
      all: "Semua Pengguna",
      guru: "Guru Saja",
      wali: "Wali Saja"
    };

    return labels[target] || "Semua Pengguna";
  },

  makeId() {
    if (window.crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }

    return "agenda-" + Date.now() + "-" +
      Math.random().toString(36).substring(2, 9);
  },

  /* =====================================
     PROFIL PENGGUNA
  ===================================== */

  async getProfile() {

    if (!window.db) {
      throw new Error("Koneksi Supabase belum tersedia.");
    }

    const {
      data: authData,
      error: authError
    } = await window.db.auth.getUser();

    if (authError) throw authError;

    if (!authData.user) {
      throw new Error("Silakan login terlebih dahulu.");
    }

    const {
      data,
      error
    } = await window.db
      .from("profiles")
      .select("id, role, account_status")
      .eq("id", authData.user.id)
      .single();

    if (error) throw error;

    if (!data || data.account_status !== "active") {
      throw new Error("Akun belum aktif atau tidak memiliki akses.");
    }

    this.role = data.role;

    if (!["admin", "guru", "wali"].includes(this.role)) {
      throw new Error("Peran akun tidak memiliki akses kalender.");
    }

    return data;
  },

  /* =====================================
     BACA DATA
  ===================================== */

  async load() {

    const {
      data,
      error
    } = await window.db
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", this.settingKey)
      .maybeSingle();

    if (error) throw error;

    const setting = data?.setting_value || {};

    this.items = Array.isArray(setting.items)
      ? setting.items
      : [];

    this.items.sort((a, b) => {
      return String(a.start_date || "")
        .localeCompare(String(b.start_date || ""));
    });

    return this.items;
  },

  /* =====================================
     SIMPAN DATA
  ===================================== */

  async saveData() {

    const payload = {
      setting_key: this.settingKey,
      setting_value: {
        items: this.items,
        enabled: true
      },
      updated_at: new Date().toISOString()
    };

    const {
      error
    } = await window.db
      .from("app_settings")
      .upsert(payload, {
        onConflict: "setting_key"
      });

    if (error) throw error;

    return true;
  },

  /* =====================================
     BUKA MODUL
  ===================================== */

  async open() {

    try {

      await this.getProfile();
      await this.load();

      this.render();

    } catch (error) {

      console.error("Kalender Akademik:", error);

      this.showError(
        error.message || "Gagal membuka Kalender Akademik."
      );

    }
  },

  /* =====================================
     TAMPILKAN ERROR
  ===================================== */

  showError(message) {

    const container = document.getElementById("app-content");

    if (!container) return;

    container.innerHTML = `
      <section style="
        padding:24px;
        font-family:inherit;
      ">
        <h2>Kalender Akademik</h2>

        <div style="
          margin-top:20px;
          padding:16px;
          background:#fee2e2;
          color:#991b1b;
          border-radius:14px;
        ">
          ${this.escapeHTML(message)}
        </div>

        <button
          type="button"
          onclick="App.navigate('menu')"
          style="
            margin-top:20px;
            padding:13px 22px;
            border:0;
            border-radius:12px;
            background:#e5e7eb;
            font-weight:700;
          "
        >
          Kembali
        </button>
      </section>
    `;
  },

  /* =====================================
     RENDER HALAMAN
  ===================================== */

  render() {

    const container = document.getElementById("app-content");

    if (!container) {
      console.error("Elemen app-content tidak ditemukan.");
      return;
    }

    this.editingId = null;

    this.root = document.createElement("section");
    this.root.id = this.rootId;

    this.root.style.cssText = `
      width:100%;
      min-height:100%;
      box-sizing:border-box;
      padding:24px 18px 110px;
      font-family:inherit;
      color:#1e293b;
    `;

    this.root.innerHTML = `
      <style>
        #kalender-akademik-root * {
          box-sizing:border-box;
        }

        #kalender-akademik-root .ka-heading {
          margin-bottom:24px;
        }

        #kalender-akademik-root .ka-heading h2 {
          margin:0;
          font-size:30px;
          font-weight:800;
          color:#17233c;
        }

        #kalender-akademik-root .ka-heading p {
          margin:8px 0 0;
          color:#8993a4;
          font-size:16px;
        }

        #kalender-akademik-root .ka-actions {
          display:flex;
          flex-wrap:wrap;
          gap:12px;
          margin-bottom:28px;
        }

        #kalender-akademik-root button {
          cursor:pointer;
          font-family:inherit;
        }

        #kalender-akademik-root .ka-btn {
          border:0;
          border-radius:14px;
          padding:14px 20px;
          font-size:16px;
          font-weight:700;
        }

        #kalender-akademik-root .ka-btn-back {
          background:#e5e7eb;
          color:#1f2937;
        }

        #kalender-akademik-root .ka-btn-primary {
          background:#2563eb;
          color:white;
        }

        #kalender-akademik-root .ka-list {
          display:flex;
          flex-direction:column;
          gap:14px;
        }

        #kalender-akademik-root .ka-card {
          padding:20px;
          background:white;
          border:1px solid #e7ebf2;
          border-radius:20px;
          box-shadow:0 5px 18px rgba(15,23,42,.04);
        }

        #kalender-akademik-root .ka-card h3 {
          margin:12px 0 8px;
          font-size:19px;
          color:#1e293b;
        }

        #kalender-akademik-root .ka-meta {
          color:#64748b;
          font-size:14px;
          line-height:1.7;
        }

        #kalender-akademik-root .ka-description {
          margin-top:12px;
          color:#475569;
          font-size:14px;
          line-height:1.7;
          white-space:pre-wrap;
        }

        #kalender-akademik-root .ka-badge {
          display:inline-block;
          padding:6px 11px;
          border-radius:30px;
          background:#eff6ff;
          color:#2563eb;
          font-size:12px;
          font-weight:700;
        }

        #kalender-akademik-root .ka-card-actions {
          display:flex;
          gap:9px;
          margin-top:17px;
        }

        #kalender-akademik-root .ka-small-btn {
          border:0;
          border-radius:10px;
          padding:10px 15px;
          font-weight:700;
        }

        #kalender-akademik-root .ka-edit {
          background:#dbeafe;
          color:#1d4ed8;
        }

        #kalender-akademik-root .ka-delete {
          background:#fee2e2;
          color:#b91c1c;
        }

        #kalender-akademik-root .ka-empty {
          padding:35px 20px;
          text-align:center;
          color:#94a3b8;
          background:white;
          border:1px dashed #cbd5e1;
          border-radius:20px;
        }

        #kalender-akademik-root .ka-form {
          margin-top:24px;
          padding:20px;
          background:white;
          border:1px solid #e2e8f0;
          border-radius:20px;
          box-shadow:0 5px 20px rgba(15,23,42,.05);
        }

        #kalender-akademik-root .ka-form h3 {
          margin:0 0 20px;
          font-size:21px;
        }

        #kalender-akademik-root .ka-field {
          margin-bottom:16px;
        }

        #kalender-akademik-root .ka-field label {
          display:block;
          margin-bottom:7px;
          font-size:14px;
          font-weight:700;
        }

        #kalender-akademik-root .ka-field input,
        #kalender-akademik-root .ka-field select,
        #kalender-akademik-root .ka-field textarea {
          width:100%;
          min-height:46px;
          padding:12px;
          border:1px solid #cbd5e1;
          border-radius:11px;
          background:white;
          color:#1e293b;
          font-family:inherit;
          font-size:15px;
        }

        #kalender-akademik-root .ka-field textarea {
          min-height:100px;
          resize:vertical;
        }

        #kalender-akademik-root .ka-date-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:12px;
        }

        #kalender-akademik-root .ka-form-actions {
          display:flex;
          flex-wrap:wrap;
          gap:10px;
          margin-top:20px;
        }

        #kalender-akademik-root .ka-hidden {
          display:none !important;
        }

        @media(max-width:420px) {
          #kalender-akademik-root .ka-date-grid {
            grid-template-columns:1fr;
          }
        }
      </style>

      <header class="ka-heading">
        <h2>Kalender Akademik</h2>
        <p>Agenda dan kegiatan Kaji &amp; Les</p>
      </header>

      <div class="ka-actions">
        <button
          type="button"
          class="ka-btn ka-btn-back"
          data-action="close"
        >
          Kembali
        </button>

        ${
          this.role === "admin"
            ? `
              <button
                type="button"
                class="ka-btn ka-btn-primary"
                data-action="new"
              >
                + Tambah Agenda
              </button>
            `
            : ""
        }
      </div>

      <div id="ka-form-container"></div>

      <div id="ka-list-container">
        ${this.renderList()}
      </div>
    `;

    this.root.addEventListener("click", (event) => {
      this.handleClick(event);
    });

    this.root.addEventListener("submit", (event) => {
      if (event.target.matches("#ka-agenda-form")) {
        event.preventDefault();
        this.handleSave(event.target);
      }
    });

    /* GANTI HALAMAN MENU, BUKAN MENAMBAHKAN DI BAWAH */
    container.innerHTML = "";
    container.appendChild(this.root);
  },

  /* =====================================
     FILTER AGENDA
  ===================================== */

  getVisibleItems() {

    return this.items.filter(item => {

      if (item.active === false) return false;

      if (this.role === "admin") return true;

      if (item.target === "all" || !item.target) {
        return true;
      }

      if (this.role === "guru" && item.target === "guru") {
        return true;
      }

      if (this.role === "wali" && item.target === "wali") {
        return true;
      }

      return false;
    });
  },

  /* =====================================
     TAMPILKAN DAFTAR AGENDA
  ===================================== */

  renderList() {

    const visibleItems = this.getVisibleItems();

    if (!visibleItems.length) {
      return `
        <div class="ka-empty">
          <div style="font-size:38px;margin-bottom:10px;">
            📅
          </div>

          <strong>Belum ada agenda</strong>

          <p style="margin:8px 0 0;">
            Agenda akademik yang tersedia akan tampil di sini.
          </p>
        </div>
      `;
    }

    return `
      <div class="ka-list">
        ${
          visibleItems.map(item => `
            <article class="ka-card">

              <span class="ka-badge">
                ${this.escapeHTML(
                  this.getCategoryLabel(item.category)
                )}
              </span>

              <h3>
                ${this.escapeHTML(item.title)}
              </h3>

              <div class="ka-meta">
                <div>
                  📅
                  ${this.formatDate(item.start_date)}
                  ${
                    item.end_date &&
                    item.end_date !== item.start_date
                      ? " – " + this.formatDate(item.end_date)
                      : ""
                  }
                </div>

                ${
                  item.location
                    ? `<div>📍 ${this.escapeHTML(item.location)}</div>`
                    : ""
                }

                <div>
                  Sasaran:
                  ${this.escapeHTML(
                    this.getTargetLabel(item.target)
                  )}
                </div>
              </div>

              ${
                item.description
                  ? `
                    <div class="ka-description">
                      ${this.escapeHTML(item.description)}
                    </div>
                  `
                  : ""
              }

              ${
                this.role === "admin"
                  ? `
                    <div class="ka-card-actions">

                      <button
                        type="button"
                        class="ka-small-btn ka-edit"
                        data-action="edit"
                        data-id="${this.escapeHTML(item.id)}"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        class="ka-small-btn ka-delete"
                        data-action="delete"
                        data-id="${this.escapeHTML(item.id)}"
                      >
                        Hapus
                      </button>

                    </div>
                  `
                  : ""
              }

            </article>
          `).join("")
        }
      </div>
    `;
  },

  /* =====================================
     FORM TAMBAH / EDIT
  ===================================== */

  showForm(item = null) {

    if (this.role !== "admin") return;

    this.editingId = item ? item.id : null;

    const container = this.root.querySelector(
      "#ka-form-container"
    );

    if (!container) return;

    const data = item || {};

    container.innerHTML = `
      <form id="ka-agenda-form" class="ka-form">

        <h3>
          ${item ? "Edit Agenda" : "Tambah Agenda"}
        </h3>

        <div class="ka-field">
          <label>Nama Agenda *</label>

          <input
            type="text"
            name="title"
            required
            maxlength="150"
            placeholder="Contoh: Libur Tahun Baru"
            value="${this.escapeHTML(data.title || "")}"
          >
        </div>

        <div class="ka-field">
          <label>Kategori *</label>

          <select name="category" required>
            <option value="kegiatan"
              ${data.category === "kegiatan" ? "selected" : ""}>
              Kegiatan
            </option>

            <option value="libur"
              ${data.category === "libur" ? "selected" : ""}>
              Libur
            </option>

            <option value="ujian"
              ${data.category === "ujian" ? "selected" : ""}>
              Ujian
            </option>

            <option value="pertemuan"
              ${data.category === "pertemuan" ? "selected" : ""}>
              Pertemuan
            </option>

            <option value="pengumuman"
              ${data.category === "pengumuman" ? "selected" : ""}>
              Pengumuman
            </option>
          </select>
        </div>

        <div class="ka-date-grid">

          <div class="ka-field">
            <label>Tanggal Mulai *</label>

            <input
              type="date"
              name="start_date"
              required
              value="${this.escapeHTML(data.start_date || "")}"
            >
          </div>

          <div class="ka-field">
            <label>Tanggal Selesai</label>

            <input
              type="date"
              name="end_date"
              value="${this.escapeHTML(data.end_date || "")}"
            >
          </div>

        </div>

        <div class="ka-field">
          <label>Lokasi</label>

          <input
            type="text"
            name="location"
            maxlength="150"
            placeholder="Lokasi kegiatan"
            value="${this.escapeHTML(data.location || "")}"
          >
        </div>

        <div class="ka-field">
          <label>Keterangan</label>

          <textarea
            name="description"
            maxlength="3000"
            placeholder="Tuliskan keterangan agenda..."
          >${this.escapeHTML(data.description || "")}</textarea>
        </div>

        <div class="ka-field">
          <label>Sasaran Pengguna</label>

          <select name="target">

            <option value="all"
              ${!data.target || data.target === "all" ? "selected" : ""}>
              Semua Pengguna
            </option>

            <option value="guru"
              ${data.target === "guru" ? "selected" : ""}>
              Guru Saja
            </option>

            <option value="wali"
              ${data.target === "wali" ? "selected" : ""}>
              Wali Saja
            </option>

          </select>
        </div>

        <div class="ka-form-actions">

          <button
            type="submit"
            class="ka-btn ka-btn-primary"
          >
            Simpan Agenda
          </button>

          <button
            type="button"
            class="ka-btn ka-btn-back"
            data-action="cancel"
          >
            Batal
          </button>

        </div>

      </form>
    `;

    container.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  },

  /* =====================================
     TUTUP FORM
  ===================================== */

  hideForm() {

    this.editingId = null;

    const container = this.root?.querySelector(
      "#ka-form-container"
    );

    if (container) {
      container.innerHTML = "";
    }
  },

  /* =====================================
     EVENT TOMBOL
  ===================================== */

  handleClick(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "close") {

      if (window.App) {
        window.App.navigate("menu");
      }

      return;
    }

    if (action === "new") {
      this.showForm();
      return;
    }

    if (action === "cancel") {
      this.hideForm();
      return;
    }

    if (action === "edit") {

      if (this.role !== "admin") return;

      const item = this.items.find(
        data => String(data.id) === String(id)
      );

      if (item) {
        this.showForm(item);
      }

      return;
    }

    if (action === "delete") {
      this.deleteItem(id);
      return;
    }
  },

  /* =====================================
     SIMPAN AGENDA
  ===================================== */

  async handleSave(form) {

    if (this.role !== "admin") return;

    const submitButton = form.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Menyimpan...";
    }

    try {

      const formData = new FormData(form);

      const title = String(
        formData.get("title") || ""
      ).trim();

      const startDate = String(
        formData.get("start_date") || ""
      );

      const endDate = String(
        formData.get("end_date") || ""
      );

      if (!title || !startDate) {
        throw new Error(
          "Nama agenda dan tanggal mulai wajib diisi."
        );
      }

      if (endDate && endDate < startDate) {
        throw new Error(
          "Tanggal selesai tidak boleh sebelum tanggal mulai."
        );
      }

      const existing = this.items.find(
        item => String(item.id) === String(this.editingId)
      );

      const agenda = {
        id: existing ? existing.id : this.makeId(),
        title: title,
        category: String(formData.get("category") || "kegiatan"),
        start_date: startDate,
        end_date: endDate || startDate,
        location: String(formData.get("location") || "").trim(),
        description: String(formData.get("description") || "").trim(),
        target: String(formData.get("target") || "all"),
        active: true,
        updated_at: new Date().toISOString()
      };

      if (existing) {

        this.items = this.items.map(item =>
          String(item.id) === String(existing.id)
            ? agenda
            : item
        );

      } else {

        this.items.push(agenda);

      }

      await this.saveData();

      this.items.sort((a, b) => {
        return String(a.start_date || "")
          .localeCompare(String(b.start_date || ""));
      });

      this.editingId = null;

      this.root.querySelector(
        "#ka-list-container"
      ).innerHTML = this.renderList();

      this.hideForm();

      alert("Agenda berhasil disimpan.");

    } catch (error) {

      console.error("Simpan agenda:", error);

      alert(
        "Gagal menyimpan agenda:\n" +
        (error.message || "Terjadi kesalahan.")
      );

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Simpan Agenda";
      }
    }
  },

  /* =====================================
     HAPUS AGENDA
  ===================================== */

  async deleteItem(id) {

    if (this.role !== "admin") return;

    const item = this.items.find(
      data => String(data.id) === String(id)
    );

    if (!item) return;

    const confirmed = confirm(
      'Hapus agenda "' + item.title + '"?'
    );

    if (!confirmed) return;

    try {

      const previousItems = [...this.items];

      this.items = this.items.filter(
        data => String(data.id) !== String(id)
      );

      await this.saveData();

      this.root.querySelector(
        "#ka-list-container"
      ).innerHTML = this.renderList();

      alert("Agenda berhasil dihapus.");

    } catch (error) {

      console.error("Hapus agenda:", error);

      await this.load().catch(() => {});

      this.root.querySelector(
        "#ka-list-container"
      ).innerHTML = this.renderList();

      alert(
        "Gagal menghapus agenda:\n" +
        (error.message || "Terjadi kesalahan.")
      );
    }
  }

};
