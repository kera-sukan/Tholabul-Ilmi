
/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   SUPABASE CRUD
========================================= */

window.DataSantri = {
  students: [],
  searchKeyword: "",
  loading: false,
  saving: false,
  editingId: null,

  escape(value) {
    return window.App.escapeHTML(value ?? "");
  },

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (window.App?.currentUser?.role !== "admin") {
      container.innerHTML = `
        <section class="page-container">
          <h2>Akses Ditolak</h2>
          <p>Halaman ini hanya dapat diakses Admin.</p>
        </section>
      `;
      return;
    }

    container.innerHTML = `
      <section class="student-page">
        <header class="student-header">
          <div>
            <span class="student-eyebrow">MANAJEMEN DATA</span>
            <h1>Data Santri</h1>
            <p>Kelola data santri Tholabul Ilmi.</p>
          </div>
          <button class="student-add-button" id="student-add">
            <i data-lucide="plus"></i>
            <span>Tambah Santri</span>
          </button>
        </header>

        <div class="student-summary">
          <div class="student-summary-icon">
            <i data-lucide="users-round"></i>
          </div>
          <div>
            <span>Total Santri</span>
            <strong id="student-total">0</strong>
          </div>
        </div>

        <div class="student-toolbar">
          <div class="student-search">
            <i data-lucide="search"></i>
            <input
              id="student-search"
              type="search"
              placeholder="Cari nama atau nomor santri..."
              autocomplete="off"
            >
          </div>
          <button class="student-refresh" id="student-refresh" title="Muat ulang">
            <i data-lucide="refresh-cw"></i>
          </button>
        </div>

        <div id="student-list" class="student-list">
          <div class="student-loading">Memuat data santri...</div>
        </div>
      </section>

      <style>
        .student-page {
          max-width: 1100px;
          margin: 0 auto;
          padding: 28px 24px 110px;
          color: var(--text-primary, #172033);
        }

        .student-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 25px;
        }

        .student-eyebrow {
          color: #64748b;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .student-header h1 {
          margin: 7px 0 5px;
          font-size: 27px;
          font-weight: 800;
        }

        .student-header p {
          margin: 0;
          color: #7b8495;
          font-size: 13px;
        }

        .student-add-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 17px;
          border: 0;
          border-radius: 13px;
          background: #2563eb;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        .student-summary {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 20px;
          margin-bottom: 22px;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 17px;
          box-shadow: 0 5px 20px rgba(15, 23, 42, .035);
        }

        .student-summary-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #eff6ff;
          color: #2563eb;
        }

        .student-summary span {
          display: block;
          color: #7b8495;
          font-size: 12px;
        }

        .student-summary strong {
          display: block;
          margin-top: 3px;
          font-size: 25px;
        }

        .student-toolbar {
          display: flex;
          gap: 10px;
          margin-bottom: 17px;
        }

        .student-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          color: #94a3b8;
        }

        .student-search input {
          width: 100%;
          height: 47px;
          border: 0;
          outline: none;
          background: transparent;
          color: #172033;
          font: inherit;
          font-size: 13px;
        }

        .student-refresh {
          width: 48px;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          background: white;
          color: #475569;
          cursor: pointer;
        }

        .student-list {
          display: grid;
          gap: 11px;
        }

        .student-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 15px;
        }

        .student-avatar {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #eef2ff;
          color: #4056a1;
          font-weight: 800;
        }

        .student-info {
          flex: 1;
          min-width: 0;
        }

        .student-info strong {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 14px;
        }

        .student-info small {
          display: block;
          margin-top: 5px;
          color: #8993a4;
          font-size: 11px;
        }

        .student-status {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          text-transform: capitalize;
        }

        .student-status.aktif {
          background: #dcfce7;
          color: #15803d;
        }

        .student-status.nonaktif {
          background: #f1f5f9;
          color: #64748b;
        }

        .student-status.lulus {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .student-edit-button {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border: 0;
          border-radius: 11px;
          background: #f1f5f9;
          color: #475569;
          cursor: pointer;
        }

        .student-loading,
        .student-empty {
          padding: 35px 15px;
          text-align: center;
          color: #8993a4;
          background: white;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          font-size: 13px;
        }

        .student-modal {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 18px;
          background: rgba(15, 23, 42, .48);
        }

        .student-modal-box {
          width: 100%;
          max-width: 470px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 23px;
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,.18);
        }

        .student-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .student-modal-head h2 {
          margin: 0;
          font-size: 19px;
        }

        .student-close {
          width: 35px;
          height: 35px;
          border: 0;
          border-radius: 10px;
          background: #f1f5f9;
          cursor: pointer;
        }

        .student-field {
          margin-bottom: 15px;
        }

        .student-field label {
          display: block;
          margin-bottom: 7px;
          color: #475569;
          font-size: 12px;
          font-weight: 700;
        }

        .student-field input,
        .student-field select,
        .student-field textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          outline: none;
          background: white;
          color: #172033;
          font: inherit;
          font-size: 13px;
        }

        .student-field textarea {
          min-height: 75px;
          resize: vertical;
        }

        .student-save {
          width: 100%;
          padding: 13px;
          border: 0;
          border-radius: 12px;
          background: #2563eb;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .student-save:disabled {
          opacity: .6;
          cursor: wait;
        }

        @media (max-width: 600px) {
          .student-page {
            padding: 22px 16px 110px;
          }

          .student-header {
            align-items: flex-start;
          }

          .student-header h1 {
            font-size: 23px;
          }

          .student-add-button {
            padding: 11px;
            font-size: 12px;
          }

          .student-card {
            gap: 10px;
            padding: 13px;
          }
        }
      </style>
    `;

    document.getElementById("student-add")
      ?.addEventListener("click", () => this.showForm());

    document.getElementById("student-refresh")
      ?.addEventListener("click", () => this.load());

    document.getElementById("student-search")
      ?.addEventListener("input", event => {
        this.searchKeyword = event.target.value.toLowerCase().trim();
        this.renderList();
      });

    this.refreshIcons();
    await this.load();
  },

  async load() {
    const list = document.getElementById("student-list");
    if (!list || !window.db) {
      if (list) list.innerHTML = `<div class="student-empty">Koneksi database belum tersedia.</div>`;
      return;
    }

    list.innerHTML = `<div class="student-loading">Memuat data santri...</div>`;

    const { data, error } = await window.db
      .from("students")
      .select(`
        id,
        student_number,
        full_name,
        birth_date,
        gender,
        status,
        notes,
        registration_year
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat santri:", error);
      list.innerHTML = `
        <div class="student-empty">
          Gagal mengambil data santri.<br>
          ${this.escape(error.message)}
        </div>
      `;
      return;
    }

    this.students = data || [];

    const total = document.getElementById("student-total");
    if (total) total.textContent = this.students.length;

    this.renderList();
  },

  renderList() {
    const list = document.getElementById("student-list");
    if (!list) return;

    const keyword = this.searchKeyword;

    const filtered = this.students.filter(student => {
      const name = (student.full_name || "").toLowerCase();
      const number = (student.student_number || "").toLowerCase();
      return name.includes(keyword) || number.includes(keyword);
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="student-empty">
          ${keyword
            ? "Santri yang dicari tidak ditemukan."
            : "Belum ada data santri. Silakan tambahkan santri pertama."}
        </div>
      `;
      return;
    }

    list.innerHTML = filtered.map(student => {
      const initials = window.App.getInitials(student.full_name);
      const status = student.status || "aktif";

      return `
        <article class="student-card">
          <div class="student-avatar">${this.escape(initials)}</div>

          <div class="student-info">
            <strong>${this.escape(student.full_name)}</strong>
            <small>${this.escape(student.student_number)}</small>
          </div>

          <span class="student-status ${this.escape(status)}">
            ${this.escape(status)}
          </span>

          <button
            class="student-edit-button"
            data-edit-student="${this.escape(student.id)}"
            title="Edit data"
          >
            <i data-lucide="pencil"></i>
          </button>
        </article>
      `;
    }).join("");

    list.querySelectorAll("[data-edit-student]").forEach(button => {
      button.addEventListener("click", () => {
        this.showForm(button.dataset.editStudent);
      });
    });

    this.refreshIcons();
  },

  showForm(id = null) {
    this.editingId = id;

    const student = id
      ? this.students.find(item => item.id === id)
      : null;

    if (id && !student) return;

    document.getElementById("student-modal")?.remove();

    const modal = document.createElement("div");
    modal.id = "student-modal";
    modal.className = "student-modal";

    modal.innerHTML = `
      <div class="student-modal-box">
        <div class="student-modal-head">
          <h2>${student ? "Edit Data Santri" : "Tambah Santri"}</h2>
          <button class="student-close" id="student-close">
            <i data-lucide="x"></i>
          </button>
        </div>

        <form id="student-form">
          <div class="student-field">
            <label>Nama Lengkap *</label>
            <input
              name="full_name"
              type="text"
              required
              maxlength="150"
              placeholder="Masukkan nama lengkap"
              value="${this.escape(student?.full_name || "")}"
            >
          </div>

          <div class="student-field">
            <label>Tanggal Lahir</label>
            <input
              name="birth_date"
              type="date"
              value="${this.escape(student?.birth_date || "")}"
            >
          </div>

          <div class="student-field">
            <label>Jenis Kelamin</label>
            <select name="gender">
              <option value="">Belum dipilih</option>
              <option value="laki_laki" ${student?.gender === "laki_laki" ? "selected" : ""}>Laki-laki</option>
              <option value="perempuan" ${student?.gender === "perempuan" ? "selected" : ""}>Perempuan</option>
            </select>
          </div>

          <div class="student-field">
            <label>Status</label>
            <select name="status">
              <option value="aktif" ${!student || student.status === "aktif" ? "selected" : ""}>Aktif</option>
              <option value="nonaktif" ${student?.status === "nonaktif" ? "selected" : ""}>Nonaktif</option>
              <option value="lulus" ${student?.status === "lulus" ? "selected" : ""}>Lulus</option>
            </select>
          </div>

          <div class="student-field">
            <label>Catatan</label>
            <textarea name="notes" placeholder="Catatan tambahan (opsional)">${this.escape(student?.notes || "")}</textarea>
          </div>

          <button class="student-save" id="student-save" type="submit">
            ${student ? "Simpan Perubahan" : "Simpan Data Santri"}
          </button>
        </form>
      </div>
    `;

    document.body.appendChild(modal);
    this.refreshIcons();

    document.getElementById("student-close")
      ?.addEventListener("click", () => modal.remove());

    modal.addEventListener("click", event => {
      if (event.target === modal) modal.remove();
    });

    document.getElementById("student-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.save(event.currentTarget);
      });
  },

  async save(form) {
    if (this.saving) return;

    const button = document.getElementById("student-save");
    const formData = new FormData(form);

    const fullName = String(formData.get("full_name") || "").trim();

    if (!fullName) {
      alert("Nama lengkap wajib diisi.");
      return;
    }

    const payload = {
      full_name: fullName,
      birth_date: formData.get("birth_date") || null,
      gender: formData.get("gender") || null,
      status: formData.get("status") || "aktif",
      notes: String(formData.get("notes") || "").trim() || null
    };

    this.saving = true;
    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      let result;

      if (this.editingId) {
        result = await window.db
          .from("students")
          .update(payload)
          .eq("id", this.editingId);
      } else {
        result = await window.db
          .from("students")
          .insert(payload);
      }

      if (result.error) throw result.error;

      document.getElementById("student-modal")?.remove();
      this.editingId = null;

      await this.load();

      alert(
        this.editingId
          ? "Data santri berhasil diperbarui."
          : "Data santri berhasil disimpan."
      );

    } catch (error) {
      console.error("Gagal menyimpan santri:", error);
      alert("Gagal menyimpan data: " + (error.message || "Kesalahan database."));
    } finally {
      this.saving = false;
      if (button) button.disabled = false;
    }
  },

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }
};
