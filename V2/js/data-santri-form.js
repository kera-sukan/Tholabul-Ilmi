
/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   FORM + SAVE + GROUP HISTORY

   CORE:
   js/data-santri.js

   PROFILE:
   js/data-santri-profile.js
========================================= */

Object.assign(window.DataSantri, {

  /* =====================================
     FORM TAMBAH / EDIT
  ===================================== */

  showForm(id = null) {
    const student = id ? this.getStudent(id) : null;

    if (id && !student) {
      return window.App.showNotice("Data santri tidak ditemukan.");
    }

    this.editingId = id;
    this.returnView = id ? "detail" : "list";

    const container = document.getElementById("app-content");

    if (!container) return;

    this.ensureStyles();

    const groupSelects = this.streams.map(stream => {
      const current = student
        ? this.getGroupForStream(student.id, stream.id)
        : null;

      const currentGroupId = current?.group_id || "";

      const available = this.groups.filter(group =>
        Number(group.stream_id) === Number(stream.id) &&
        (group.is_active || group.id === currentGroupId)
      );

      return `
        <div class="ds-group-select">

          <label for="ds-group-${this.escape(stream.id)}">
            ${this.escape(stream.name)}
          </label>

          <select
            id="ds-group-${this.escape(stream.id)}"
            name="group_${this.escape(stream.id)}"
          >
            <option value="">Belum memilih kelompok</option>

            ${available.map(group => `
              <option
                value="${this.escape(group.id)}"
                ${group.id === currentGroupId ? "selected" : ""}
              >
                ${this.escape(group.group_name)}${group.is_active ? "" : " (Nonaktif)"}
              </option>
            `).join("")}

          </select>

        </div>
      `;
    }).join("");

    container.innerHTML = `
      <section class="ds-page">

        <button class="ds-back" id="ds-form-back">
          <i data-lucide="arrow-left"></i>
          ${student ? "Kembali ke Profil" : "Kembali ke Data Santri"}
        </button>

        <header class="ds-editor-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN SANTRI</span>
            <h1>${student ? "Edit Profil" : "Tambah Santri"}</h1>
            <p>Lengkapi informasi santri dan kelompok belajarnya.</p>
          </div>
        </header>

        <form id="ds-form">

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="user-round"></i>
              </div>

              <div>
                <h3>Informasi Pribadi</h3>
                <p>Identitas dasar santri</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field full">
                <label>Nama Lengkap *</label>

                <input
                  name="full_name"
                  required
                  maxlength="150"
                  placeholder="Nama lengkap santri"
                  value="${this.escape(student?.full_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Tanggal Lahir</label>

                <input
                  name="birth_date"
                  type="date"
                  value="${this.escape(student?.birth_date || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Jenis Kelamin</label>

                <select name="gender">
                  <option value="">Pilih jenis kelamin</option>

                  <option
                    value="laki_laki"
                    ${student?.gender === "laki_laki" ? "selected" : ""}
                  >
                    Laki-laki
                  </option>

                  <option
                    value="perempuan"
                    ${student?.gender === "perempuan" ? "selected" : ""}
                  >
                    Perempuan
                  </option>
                </select>
              </div>

            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="school"></i>
              </div>

              <div>
                <h3>Pendidikan</h3>
                <p>Informasi sekolah saat ini</p>
              </div>
            </div>

            <div class="ds-form-grid">

              <div class="ds-field">
                <label>Nama Sekolah</label>

                <input
                  name="school_name"
                  maxlength="150"
                  placeholder="Contoh: SD Negeri 1"
                  value="${this.escape(student?.school_name || "")}"
                >
              </div>

              <div class="ds-field">
                <label>Kelas Sekolah</label>

                <input
                  name="school_class"
                  maxlength="50"
                  placeholder="Contoh: Kelas 3"
                  value="${this.escape(student?.school_class || "")}"
                >
              </div>

            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="users-round"></i>
              </div>

              <div>
                <h3>Kelompok Belajar</h3>
                <p>Pilih maksimal satu kelompok untuk setiap program.</p>
              </div>
            </div>

            <div class="ds-group-selects">
              ${groupSelects || `
                <div class="ds-history-empty">
                  Belum ada program belajar.
                </div>
              `}
            </div>

            <small class="ds-hint">
              Program Belajar akan mengikuti kelompok yang dipilih.
              Jika santri pindah kelompok dalam program yang sama,
              riwayat kelompok diperbarui tanpa memutus program.
            </small>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="clipboard-list"></i>
              </div>

              <div>
                <h3>Status Santri</h3>
                <p>Pengaturan keaktifan</p>
              </div>
            </div>

            <div class="ds-field">
              <label>Status</label>

              <select name="status">
                <option
                  value="aktif"
                  ${!student || student.status === "aktif" ? "selected" : ""}
                >
                  Aktif
                </option>

                <option
                  value="nonaktif"
                  ${student?.status === "nonaktif" ? "selected" : ""}
                >
                  Nonaktif
                </option>

                <option
                  value="lulus"
                  ${student?.status === "lulus" ? "selected" : ""}
                >
                  Lulus
                </option>
              </select>
            </div>

          </section>

          <section class="ds-editor-card">

            <div class="ds-editor-section-title">
              <div class="ds-section-icon">
                <i data-lucide="notebook-pen"></i>
              </div>

              <div>
                <h3>Catatan</h3>
                <p>Informasi tambahan (opsional)</p>
              </div>
            </div>

            <div class="ds-field">
              <textarea
                name="notes"
                placeholder="Tambahkan catatan..."
              >${this.escape(student?.notes || "")}</textarea>
            </div>

          </section>

          <div class="ds-editor-actions">

            <button
              type="button"
              class="ds-cancel"
              id="ds-cancel"
            >
              Batal
            </button>

            <button
              type="submit"
              class="ds-save"
              id="ds-save"
            >
              ${student ? "Simpan Perubahan" : "Simpan Santri"}
            </button>

          </div>

        </form>

      </section>
    `;

    const goBack = () => {
      if (this.returnView === "detail" && this.editingId) {
        this.showDetail(this.editingId);
      } else {
        this.render();
      }
    };

    document.getElementById("ds-form-back")
      ?.addEventListener("click", goBack);

    document.getElementById("ds-cancel")
      ?.addEventListener("click", goBack);

    document.getElementById("ds-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.save(event.currentTarget);
      });

    this.refreshIcons();
  },

  /* =====================================
     SIMPAN PROFIL + RIWAYAT KELOMPOK
  ===================================== */

  async save(form) {
    if (this.saving) return;

    const formData = new FormData(form);

    const fullName = String(
      formData.get("full_name") || ""
    ).trim();

    if (!fullName) {
      return window.App.showNotice("Nama lengkap wajib diisi.");
    }

    const payload = {
      full_name: fullName,
      birth_date: formData.get("birth_date") || null,
      gender: formData.get("gender") || null,
      status: formData.get("status") || "aktif",
      school_name: String(
        formData.get("school_name") || ""
      ).trim() || null,
      school_class: String(
        formData.get("school_class") || ""
      ).trim() || null,
      notes: String(
        formData.get("notes") || ""
      ).trim() || null
    };

    const selectedByStream = new Map();

    for (const stream of this.streams) {
      const selected = String(
        formData.get(`group_${stream.id}`) || ""
      );

      if (selected) {
        const group = this.getGroup(selected);

        if (
          !group ||
          Number(group.stream_id) !== Number(stream.id)
        ) {
          return window.App.showNotice(
            `Kelompok yang dipilih untuk ${stream.name} tidak valid.`
          );
        }

        selectedByStream.set(Number(stream.id), selected);
      }
    }

    const editedId = this.editingId;
    const isEditing = Boolean(editedId);
    const button = document.getElementById("ds-save");

    this.saving = true;

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {
      if (!window.db) {
        throw new Error("Koneksi database tidak tersedia.");
      }

      let studentId = editedId;

      // 1. Simpan identitas santri.
      if (isEditing) {
        const result = await window.db
          .from("students")
          .update(payload)
          .eq("id", editedId);

        if (result.error) throw result.error;

      } else {
        const result = await window.db
          .from("students")
          .insert(payload)
          .select("id")
          .single();

        if (result.error) throw result.error;

        studentId = result.data.id;
      }

      // 2. Ambil data kelompok dan program aktif terbaru.
      const [groupResult, programResult] = await Promise.all([
        window.db
          .from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at")
          .eq("student_id", studentId)
          .is("ended_at", null),

        window.db
          .from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at")
          .eq("student_id", studentId)
          .is("ended_at", null)
      ]);

      if (groupResult.error) throw groupResult.error;
      if (programResult.error) throw programResult.error;

      const currentGroups = groupResult.data || [];
      const currentPrograms = programResult.data || [];

      const now = new Date().toISOString();

      // 3. Tutup keanggotaan lama sebelum memasukkan kelompok baru.
      for (const stream of this.streams) {
        const streamId = Number(stream.id);

        const oldRow = currentGroups.find(
          row => Number(row.stream_id) === streamId
        );

        const newGroupId =
          selectedByStream.get(streamId) || null;

        if (
          oldRow &&
          oldRow.group_id !== newGroupId
        ) {
          const result = await window.db
            .from("student_group_history")
            .update({ ended_at: now })
            .eq("id", oldRow.id);

          if (result.error) throw result.error;
        }

        if (
          newGroupId &&
          (!oldRow || oldRow.group_id !== newGroupId)
        ) {
          const result = await window.db
            .from("student_group_history")
            .insert({
              student_id: studentId,
              group_id: newGroupId,
              stream_id: streamId,
              started_at: now
            });

          if (result.error) throw result.error;
        }
      }

      // 4. Program aktif mengikuti kelompok pada stream tersebut.
      const activeProgramIds = new Set(
        currentPrograms.map(row => Number(row.stream_id))
      );

      const selectedStreamIds = new Set(
        [...selectedByStream.keys()]
      );

      for (const assignment of currentPrograms) {
        const streamId = Number(assignment.stream_id);

        if (!selectedStreamIds.has(streamId)) {
          const result = await window.db
            .from("student_curriculum_streams")
            .update({ ended_at: now })
            .eq("id", assignment.id);

          if (result.error) throw result.error;
        }
      }

      const newProgramRows = [...selectedStreamIds]
        .filter(streamId => !activeProgramIds.has(streamId))
        .map(streamId => ({
          student_id: studentId,
          stream_id: streamId
        }));

      if (newProgramRows.length) {
        const result = await window.db
          .from("student_curriculum_streams")
          .insert(newProgramRows);

        if (result.error) throw result.error;
      }

      // 5. Muat ulang data dan tampilkan profil.
      const loaded = await this.load();

      if (!loaded) {
        throw new Error(
          "Data tersimpan, tetapi gagal memuat ulang. Silakan buka kembali Data Santri."
        );
      }

      this.editingId = null;

      if (isEditing) {
        this.showDetail(studentId);
        window.App.showNotice("Profil santri berhasil diperbarui.");
      } else {
        this.render();
        window.App.showNotice("Santri baru berhasil ditambahkan.");
      }

    } catch (error) {
      console.error("Gagal menyimpan Data Santri:", error);

      window.App.showNotice(
        "Ada bagian data yang gagal disimpan:\n\n" +
        (error.message || "Kesalahan database.") +
        "\n\nPeriksa kembali data santri. Jika profil utama sudah tersimpan, muat ulang sebelum mencoba lagi."
      );

    } finally {
      this.saving = false;

      if (button) {
        button.disabled = false;
      }
    }
  }

});
