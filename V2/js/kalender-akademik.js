
/* =========================================
   THOLABUL ILMI V2
   MODUL KALENDER AKADEMIK & AGENDA
   ADMIN: TAMBAH / EDIT / HAPUS
   GURU & WALI: LIHAT AGENDA
   STORAGE: app_settings
========================================= */

window.KalenderAkademik = {

  settingKey: "academic_calendar",
  items: [],
  role: "",
  editingId: null,
  rootId: "kalender-akademik-root",

  escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  },

  async getProfile() {
    const { data: authData, error: authError } =
      await window.db.auth.getUser();

    if (authError || !authData?.user) {
      throw new Error("Silakan login kembali.");
    }

    const { data, error } = await window.db
      .from("profiles")
      .select("id, role, account_status")
      .eq("id", authData.user.id)
      .single();

    if (error) throw error;

    if (data.account_status !== "active") {
      throw new Error("Akun tidak aktif.");
    }

    this.role = data.role;
    return data;
  },

  async load() {
    const { data, error } = await window.db
      .from("app_settings")
      .select("setting_value")
      .eq("setting_key", this.settingKey)
      .maybeSingle();

    if (error) throw error;

    this.items = Array.isArray(data?.setting_value?.items)
      ? data.setting_value.items
      : [];
  },

  async saveData() {
    const { error } = await window.db
      .from("app_settings")
      .upsert({
        setting_key: this.settingKey,
        setting_value: {
          items: this.items,
          enabled: true
        },
        updated_at: new Date().toISOString()
      }, {
        onConflict: "setting_key"
      });

    if (error) throw error;
  },

  formatDate(value) {
    if (!value) return "-";

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  },

  categoryLabel(category) {
    const labels = {
      kegiatan: "Kegiatan",
      libur: "Libur",
      ujian: "Ujian",
      pertemuan: "Pertemuan",
      pengumuman: "Pengumuman"
    };

    return labels[category] || "Kegiatan";
  },

  visibleItems() {
    return this.items
      .filter(item => item.active !== false)
      .filter(item =>
        item.target === "all" ||
        item.target === this.role
      )
      .sort((a, b) =>
        String(a.start_date).localeCompare(String(b.start_date))
      );
  },

  styles() {
    return `
      #${this.rootId} {
        color: var(--text-primary, inherit);
        padding: 16px;
        max-width: 100%;
      }

      #${this.rootId} * {
        box-sizing: border-box;
      }

      #${this.rootId} .ka-header {
        display:flex;
        justify-content:space-between;
        align-items:center;
        flex-wrap:wrap;
        gap:12px;
        margin-bottom:20px;
      }

      #${this.rootId} .ka-title {
        font-size:22px;
        font-weight:800;
        margin:0 0 5px;
      }

      #${this.rootId} .ka-muted {
        color:var(--text-secondary, #888);
        font-size:13px;
      }

      #${this.rootId} .ka-button {
        border:0;
        border-radius:12px;
        padding:11px 15px;
        font-weight:700;
        cursor:pointer;
        background:var(--primary, #315efb);
        color:white;
      }

      #${this.rootId} .ka-button.secondary {
        background:var(--surface-container, #e9e9e9);
        color:var(--text-primary, #222);
      }

      #${this.rootId} .ka-list {
        display:grid;
        gap:12px;
      }

      #${this.rootId} .ka-card {
        border:1px solid var(--border-color, #ddd);
        background:var(--surface, transparent);
        border-radius:16px;
        padding:16px;
      }

      #${this.rootId} .ka-card h3 {
        margin:8px 0;
        font-size:17px;
      }

      #${this.rootId} .ka-tag {
        display:inline-block;
        border-radius:20px;
        padding:5px 10px;
        font-size:11px;
        font-weight:700;
        background:var(--surface-container, #e9e9e9);
      }

      #${this.rootId} .ka-description {
        white-space:pre-wrap;
        line-height:1.6;
        font-size:14px;
        margin-top:10px;
      }

      #${this.rootId} .ka-actions {
        display:flex;
        gap:8px;
        flex-wrap:wrap;
        margin-top:14px;
      }

      #${this.rootId} .ka-form {
        display:grid;
        gap:12px;
        margin-bottom:20px;
        padding:16px;
        border:1px solid var(--border-color, #ddd);
        border-radius:16px;
      }

      #${this.rootId} .ka-form label {
        display:grid;
        gap:6px;
        font-size:13px;
        font-weight:700;
      }

      #${this.rootId} .ka-form input,
      #${this.rootId} .ka-form select,
      #${this.rootId} .ka-form textarea {
        width:100%;
        padding:12px;
        border:1px solid var(--border-color, #ccc);
        border-radius:10px;
        background:var(--surface, transparent);
        color:var(--text-primary, inherit);
        font:inherit;
      }

      #${this.rootId} .ka-form textarea {
        min-height:100px;
        resize:vertical;
      }

      #${this.rootId} .ka-empty {
        text-align:center;
        padding:35px 15px;
        border:1px dashed var(--border-color, #ccc);
        border-radius:16px;
        color:var(--text-secondary, #888);
      }

      #${this.rootId} .ka-danger {
        background:#b42318;
        color:white;
      }

      #${this.rootId} .ka-hidden {
        display:none !important;
      }
    `;
  },

  async open() {
    try {
      if (!window.db) {
        throw new Error("Koneksi database belum tersedia.");
      }

      await this.getProfile();

      if (!["admin", "guru", "wali"].includes(this.role)) {
        throw new Error("Akses tidak diizinkan.");
      }

      await this.load();

      this.render();

    } catch (error) {
      console.error("Kalender Akademik:", error);

      if (window.TIUI?.alert) {
        window.TIUI.alert(error.message || "Gagal membuka kalender.");
      } else {
        alert(error.message || "Gagal membuka kalender.");
      }
    }
  },

  render() {
    const old = document.getElementById(this.rootId);
    if (old) old.remove();

    const root = document.createElement("div");
    root.id = this.rootId;

    const isAdmin = this.role === "admin";

    root.innerHTML = `
      <style>${this.styles()}</style>

      <div class="ka-header">
        <div>
          <div class="ka-title">Kalender Akademik</div>
          <div class="ka-muted">
            Agenda dan kegiatan Kaji & Les
          </div>
        </div>

        <div class="ka-actions">
          <button class="ka-button secondary"
            data-action="close">
            Kembali
          </button>

          ${isAdmin ? `
            <button class="ka-button"
              data-action="new">
              + Tambah Agenda
            </button>
          ` : ""}
        </div>
      </div>

      <div id="ka-form-area"></div>
      <div id="ka-list-area"></div>
    `;

    document.body.appendChild(root);

    root.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const action = button.dataset.action;
      const id = button.dataset.id;

      if (action === "close") {
        root.remove();
      }

      if (action === "new") {
        this.showForm();
      }

      if (action === "cancel") {
        this.hideForm();
      }

      if (action === "edit") {
        this.showForm(id);
      }

      if (action === "delete") {
        this.deleteItem(id);
      }
    });

    root.addEventListener("submit", event => {
      if (event.target.id === "ka-form") {
        event.preventDefault();
        this.handleSave(event.target);
      }
    });

    this.renderList();
  },

  renderList() {
    const area = document.getElementById("ka-list-area");
    if (!area) return;

    const items = this.visibleItems();

    if (!items.length) {
      area.innerHTML = `
        <div class="ka-empty">
          <div style="font-size:35px">📅</div>
          <strong>Belum ada agenda</strong>
          <p class="ka-muted">
            Agenda kegiatan yang diterbitkan akan tampil di sini.
          </p>
        </div>
      `;
      return;
    }

    area.innerHTML = `
      <div class="ka-list">
        ${items.map(item => `
          <article class="ka-card">
            <span class="ka-tag">
              ${this.escape(this.categoryLabel(item.category))}
            </span>

            <h3>${this.escape(item.title)}</h3>

            <div class="ka-muted">
              📅 ${this.escape(this.formatDate(item.start_date))}
              ${item.end_date && item.end_date !== item.start_date
                ? " – " + this.escape(this.formatDate(item.end_date))
                : ""}
            </div>

            ${item.location ? `
              <div class="ka-muted" style="margin-top:6px">
                📍 ${this.escape(item.location)}
              </div>
            ` : ""}

            <div class="ka-description">
              ${this.escape(item.description || "Tidak ada keterangan.")}
            </div>

            ${this.role === "admin" ? `
              <div class="ka-actions">
                <button class="ka-button secondary"
                  data-action="edit"
                  data-id="${this.escape(item.id)}">
                  Edit
                </button>

                <button class="ka-button ka-danger"
                  data-action="delete"
                  data-id="${this.escape(item.id)}">
                  Hapus
                </button>
              </div>
            ` : ""}
          </article>
        `).join("")}
      </div>
    `;
  },

  showForm(id = null) {
    if (this.role !== "admin") return;

    this.editingId = id;

    const item = id
      ? this.items.find(row => row.id === id)
      : null;

    const area = document.getElementById("ka-form-area");
    if (!area) return;

    area.innerHTML = `
      <form class="ka-form" id="ka-form">

        <strong>
          ${item ? "Edit Agenda" : "Tambah Agenda Baru"}
        </strong>

        <label>
          Nama Agenda *
          <input name="title"
            required
            maxlength="150"
            value="${this.escape(item?.title || "")}"
            placeholder="Contoh: Libur Akhir Tahun">
        </label>

        <label>
          Kategori
          <select name="category">
            ${[
              ["kegiatan", "Kegiatan"],
              ["libur", "Libur"],
              ["ujian", "Ujian"],
              ["pertemuan", "Pertemuan"],
              ["pengumuman", "Pengumuman"]
            ].map(([value, label]) => `
              <option value="${value}"
                ${item?.category === value ? "selected" : ""}>
                ${label}
              </option>
            `).join("")}
          </select>
        </label>

        <label>
          Tanggal Mulai *
          <input type="date"
            name="start_date"
            required
            value="${this.escape(item?.start_date || "")}">
        </label>

        <label>
          Tanggal Selesai
          <input type="date"
            name="end_date"
            value="${this.escape(item?.end_date || "")}">
        </label>

        <label>
          Lokasi
          <input name="location"
            maxlength="150"
            value="${this.escape(item?.location || "")}"
            placeholder="Contoh: Tempat belajar">
        </label>

        <label>
          Keterangan
          <textarea name="description"
            placeholder="Tuliskan keterangan agenda...">${this.escape(item?.description || "")}</textarea>
        </label>

        <label>
          Ditampilkan Kepada
          <select name="target">
            <option value="all"
              ${!item || item.target === "all" ? "selected" : ""}>
              Semua Pengguna
            </option>
            <option value="guru"
              ${item?.target === "guru" ? "selected" : ""}>
              Guru Saja
            </option>
            <option value="wali"
              ${item?.target === "wali" ? "selected" : ""}>
              Wali Saja
            </option>
          </select>
        </label>

        <div class="ka-actions">
          <button class="ka-button" type="submit">
            Simpan Agenda
          </button>

          <button class="ka-button secondary"
            type="button"
            data-action="cancel">
            Batal
          </button>
        </div>

      </form>
    `;

    area.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  },

  hideForm() {
    const area = document.getElementById("ka-form-area");
    if (area) area.innerHTML = "";

    this.editingId = null;
  },

  async handleSave(form) {
    if (this.role !== "admin") return;

    const data = new FormData(form);

    const title = String(data.get("title") || "").trim();
    const startDate = String(data.get("start_date") || "");
    const endDate = String(data.get("end_date") || "");

    if (!title || !startDate) {
      alert("Nama agenda dan tanggal mulai wajib diisi.");
      return;
    }

    if (endDate && endDate < startDate) {
      alert("Tanggal selesai tidak boleh sebelum tanggal mulai.");
      return;
    }

    const item = {
      id: this.editingId || (
        window.crypto?.randomUUID
          ? crypto.randomUUID()
          : String(Date.now())
      ),
      title,
      category: String(data.get("category")),
      start_date: startDate,
      end_date: endDate || startDate,
      location: String(data.get("location") || "").trim(),
      description: String(data.get("description") || "").trim(),
      target: String(data.get("target") || "all"),
      active: true,
      updated_at: new Date().toISOString()
    };

    try {
      const index = this.items.findIndex(row => row.id === item.id);

      if (index >= 0) {
        this.items[index] = item;
      } else {
        this.items.push(item);
      }

      await this.saveData();

      this.hideForm();
      this.renderList();

      alert("Agenda berhasil disimpan.");

    } catch (error) {
      console.error(error);

      alert(
        "Gagal menyimpan agenda: " +
        (error.message || "Periksa koneksi database.")
      );

      await this.load();
    }
  },

  async deleteItem(id) {
    if (this.role !== "admin") return;

    const item = this.items.find(row => row.id === id);
    if (!item) return;

    if (!confirm(`Hapus agenda "${item.title}"?`)) return;

    const oldItems = [...this.items];

    try {
      this.items = this.items.filter(row => row.id !== id);

      await this.saveData();

      this.renderList();
      alert("Agenda berhasil dihapus.");

    } catch (error) {
      this.items = oldItems;

      alert(
        "Gagal menghapus agenda: " +
        (error.message || "Terjadi kesalahan.")
      );
    }
  }

};

console.log("Kalender Akademik berhasil dimuat.");
