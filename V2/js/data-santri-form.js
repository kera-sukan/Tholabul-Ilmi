/* =========================================
   THOLABUL ILMI V2
   MODUL DATA SANTRI
   FORM + SAVE + GROUP HISTORY
   + STUDY MENGAJI

   CORE: js/data-santri.js
   PROFILE: js/data-santri-profile.js

   Study Mengaji disimpan terpisah dari Program.
   Tabel: student_study_assignments
========================================= */

Object.assign(window.DataSantri, {

  showForm(id = null) {
     
  // Hanya Admin yang boleh membuka formulir
  if (window.App?.currentUser?.role !== "admin") {
    return window.App.showNotice(
      "Akses ditolak. Hanya Admin yang dapat mengubah data santri.",
      { title: "Akses Terbatas", type: "warning" }
    );
  }

    const student = id ? this.getStudent(id) : null;
    if (id && !student) return window.App.showNotice("Data santri tidak ditemukan.");

    this.editingId = id;
    this.returnView = id ? "detail" : "list";

    const container = document.getElementById("app-content");
    if (!container) return;
    this.ensureStyles();

    const activeProgramIds = new Set(
      this.studentStreams.filter(row => row.student_id === student?.id && !row.ended_at)
        .map(row => Number(row.stream_id))
    );

    const currentStudy = student ? this.getActiveStudy(student.id) : null;
    const currentStudyMaterialId = currentStudy?.material_id
      ? String(currentStudy.material_id) : "";
    const studyOptions = this.getStudyOptions();

    const programOptions = this.streams.map(stream => `
      <label class="ds-group-select">
        <input type="checkbox" name="program_streams" value="${this.escape(stream.id)}"
          ${activeProgramIds.has(Number(stream.id)) ? "checked" : ""}>
        <span>${this.escape(stream.name)}</span>
      </label>`).join("");

    const groupSelects = this.streams.map(stream => {
      const current = student ? this.getGroupForStream(student.id, stream.id) : null;
      const currentGroupId = current?.group_id || "";
      const available = this.groups.filter(group =>
        Number(group.stream_id) === Number(stream.id) &&
        (group.is_active || group.id === currentGroupId)
      );
      return `
        <div class="ds-group-select">
          <label for="ds-group-${this.escape(stream.id)}">${this.escape(stream.name)}</label>
          <select id="ds-group-${this.escape(stream.id)}" name="group_${this.escape(stream.id)}">
            <option value="">Belum memilih kelompok</option>
            ${available.map(group => `
              <option value="${this.escape(group.id)}" ${group.id === currentGroupId ? "selected" : ""}>
                ${this.escape(group.group_name)}${group.is_active ? "" : " (Nonaktif)"}
              </option>`).join("")}
          </select>
        </div>`;
    }).join("");

    const studyOptionsHtml = studyOptions.map(material => `
      <option value="${this.escape(material.id)}"
        ${String(material.id) === currentStudyMaterialId ? "selected" : ""}>
        ${this.escape(material.name)}
      </option>`).join("");

    const mengajiSelected = activeProgramIds.has(1);

    container.innerHTML = `
      <section class="ds-page">
        <button class="ds-back" id="ds-form-back">
          <i data-lucide="arrow-left"></i> ${student ? "Kembali ke Profil" : "Kembali ke Data Santri"}
        </button>

        <header class="ds-editor-heading">
          <div>
            <span class="ds-eyebrow">MANAJEMEN SANTRI</span>
            <h1>${student ? "Edit Profil" : "Tambah Santri"}</h1>
            <p>Lengkapi informasi santri, program, Study, dan kelompok belajarnya.</p>
          </div>
        </header>

        <form id="ds-form">
          <section class="ds-editor-card">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="user-round"></i></div>
              <div><h3>Informasi Pribadi</h3><p>Identitas dasar santri</p></div>
            </div>
            <div class="ds-form-grid">
              <div class="ds-field full">
                <label>Nama Lengkap *</label>
                <input name="full_name" required maxlength="150" placeholder="Nama lengkap santri"
                  value="${this.escape(student?.full_name || "")}">
              </div>
              <div class="ds-field">
                <label>Tanggal Lahir</label>
                <input name="birth_date" type="date" value="${this.escape(student?.birth_date || "")}">
              </div>
              <div class="ds-field">
                <label>Jenis Kelamin</label>
                <select name="gender">
                  <option value="">Pilih jenis kelamin</option>
                  <option value="laki_laki" ${student?.gender === "laki_laki" ? "selected" : ""}>Laki-laki</option>
                  <option value="perempuan" ${student?.gender === "perempuan" ? "selected" : ""}>Perempuan</option>
                </select>
              </div>
            </div>
          </section>

          <section class="ds-editor-card">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="school"></i></div>
              <div><h3>Pendidikan</h3><p>Informasi sekolah saat ini</p></div>
            </div>
            <div class="ds-form-grid">
              <div class="ds-field">
                <label>Nama Sekolah</label>
                <input name="school_name" maxlength="150" placeholder="Contoh: SD Negeri 1"
                  value="${this.escape(student?.school_name || "")}">
              </div>
              <div class="ds-field">
                <label>Kelas Sekolah</label>
                <input name="school_class" maxlength="50" placeholder="Contoh: Kelas 3"
                  value="${this.escape(student?.school_class || "")}">
              </div>
            </div>
          </section>

          <section class="ds-editor-card">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="book-open"></i></div>
              <div><h3>Program Belajar</h3><p>Pilih program yang diikuti santri.</p></div>
            </div>
            <div class="ds-group-selects">
              ${programOptions || `<div class="ds-history-empty">Belum ada pilihan program belajar.</div>`}
            </div>
            <small class="ds-hint">Program tetap aktif meskipun santri belum masuk kelompok belajar.</small>
          </section>

          <section class="ds-editor-card" id="ds-study-section" style="${mengajiSelected ? "" : "display:none"}">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="book-open-check"></i></div>
              <div><h3>Study Mengaji</h3><p>Pilih satu metode/materi utama yang dipelajari santri.</p></div>
            </div>
            <div class="ds-field">
              <label for="ds-study-material">Study *</label>
              <select id="ds-study-material" name="study_material_id" ${mengajiSelected ? "required" : ""}>
                <option value="">Pilih Study Mengaji</option>
                ${studyOptionsHtml}
              </select>
            </div>
            <small class="ds-hint">
              Pilih Iqro, Tilawati, atau Al-Qur'an. Posisi awal bacaan dapat ditentukan kemudian.
              Juz Amma adalah mode membaca dalam Study Al-Qur'an, bukan Study tersendiri.
            </small>
            ${studyOptions.length ? "" : `<div class="ds-history-empty">Materi utama Mengaji belum tersedia atau belum aktif di database.</div>`}
          </section>

          <section class="ds-editor-card">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="users-round"></i></div>
              <div><h3>Kelompok Belajar</h3><p>Pilih maksimal satu kelompok untuk setiap program.</p></div>
            </div>
            <div class="ds-group-selects">
              ${groupSelects || `<div class="ds-history-empty">Belum ada program belajar.</div>`}
            </div>
            <small class="ds-hint">Kelompok diatur terpisah dari Program Belajar. Mengosongkan atau mengganti kelompok tidak akan mengubah program santri.</small>
          </section>

          <section class="ds-editor-card">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="clipboard-list"></i></div>
              <div><h3>Status Santri</h3><p>Pengaturan keaktifan</p></div>
            </div>
            <div class="ds-field">
              <label>Status</label>
              <select name="status">
                <option value="aktif" ${!student || student.status === "aktif" ? "selected" : ""}>Aktif</option>
                <option value="nonaktif" ${student?.status === "nonaktif" ? "selected" : ""}>Nonaktif</option>
                <option value="lulus" ${student?.status === "lulus" ? "selected" : ""}>Lulus</option>
              </select>
            </div>
          </section>

          <section class="ds-editor-card">
            <div class="ds-editor-section-title">
              <div class="ds-section-icon"><i data-lucide="notebook-pen"></i></div>
              <div><h3>Catatan</h3><p>Informasi tambahan (opsional)</p></div>
            </div>
            <div class="ds-field">
              <textarea name="notes" placeholder="Tambahkan catatan...">${this.escape(student?.notes || "")}</textarea>
            </div>
          </section>

          <div class="ds-editor-actions">
            <button type="button" class="ds-cancel" id="ds-cancel">Batal</button>
            <button type="submit" class="ds-save" id="ds-save">${student ? "Simpan Perubahan" : "Simpan Santri"}</button>
          </div>
        </form>
      </section>`;

    const programCheckboxes = [...container.querySelectorAll('input[name="program_streams"]')];
    const studySection = document.getElementById("ds-study-section");
    const studySelect = document.getElementById("ds-study-material");

    const updateStudyVisibility = () => {
      const hasMengaji = programCheckboxes.some(input =>
        Number(input.value) === 1 && input.checked
      );
      if (studySection) studySection.style.display = hasMengaji ? "" : "none";
      if (studySelect) {
        studySelect.required = hasMengaji;
        if (!hasMengaji) studySelect.value = "";
      }
    };

    programCheckboxes.forEach(input => input.addEventListener("change", updateStudyVisibility));

    const goBack = () => {
      if (this.returnView === "detail" && this.editingId) this.showDetail(this.editingId);
      else this.render();
    };
    document.getElementById("ds-form-back")?.addEventListener("click", goBack);
    document.getElementById("ds-cancel")?.addEventListener("click", goBack);
    document.getElementById("ds-form")?.addEventListener("submit", event => {
      event.preventDefault();
      this.save(event.currentTarget);
    });
    this.refreshIcons();
  },

  async save(form) {

     if (window.App?.currentUser?.role !== "admin") {
  return window.App.showNotice(
    "Akses ditolak. Hanya Admin yang dapat menyimpan perubahan data santri.",
    { title: "Akses Terbatas", type: "warning" }
  );
}
     
    if (this.saving) return;
    const formData = new FormData(form);
    const fullName = String(formData.get("full_name") || "").trim();
    if (!fullName) return window.App.showNotice("Nama lengkap wajib diisi.");

    const payload = {
      full_name: fullName,
      birth_date: formData.get("birth_date") || null,
      gender: formData.get("gender") || null,
      status: formData.get("status") || "aktif",
      school_name: String(formData.get("school_name") || "").trim() || null,
      school_class: String(formData.get("school_class") || "").trim() || null,
      notes: String(formData.get("notes") || "").trim() || null
    };

    const selectedProgramIds = new Set(
      formData.getAll("program_streams").map(value => Number(value)).filter(Number.isFinite)
    );
    for (const streamId of selectedProgramIds) {
      if (!this.streams.some(stream => Number(stream.id) === streamId)) {
        return window.App.showNotice("Pilihan Program Belajar tidak valid.");
      }
    }

    const mengajiSelected = selectedProgramIds.has(1);
    const selectedMaterialId = String(formData.get("study_material_id") || "");
    let selectedMaterial = null;

    if (mengajiSelected) {
      selectedMaterial = this.getStudyOptions().find(item =>
        String(item.id) === selectedMaterialId
      );
      if (!selectedMaterial) {
        return window.App.showNotice("Pilih satu Study Mengaji: Iqro, Tilawati, atau Al-Qur'an.");
      }
    }

    const selectedByStream = new Map();
    for (const stream of this.streams) {
      const selected = String(formData.get(`group_${stream.id}`) || "");
      if (selected) {
        const group = this.getGroup(selected);
        if (!group || Number(group.stream_id) !== Number(stream.id)) {
          return window.App.showNotice(`Kelompok yang dipilih untuk ${stream.name} tidak valid.`);
        }
        selectedByStream.set(Number(stream.id), selected);
      }
    }

    const editedId = this.editingId;
    const isEditing = Boolean(editedId);
    const button = document.getElementById("ds-save");
    this.saving = true;
    if (button) { button.disabled = true; button.textContent = "Menyimpan..."; }

    try {
      if (!window.db) throw new Error("Koneksi database tidak tersedia.");
      let studentId = editedId;

      if (isEditing) {
        const result = await window.db.from("students").update(payload).eq("id", editedId);
        if (result.error) throw result.error;
      } else {
        const result = await window.db.from("students").insert(payload).select("id").single();
        if (result.error) throw result.error;
        studentId = result.data.id;
      }

      const [groupResult, programResult, studyResult] = await Promise.all([
        window.db.from("student_group_history")
          .select("id,student_id,group_id,stream_id,started_at,ended_at")
          .eq("student_id", studentId).is("ended_at", null),
        window.db.from("student_curriculum_streams")
          .select("id,student_id,stream_id,assigned_at,ended_at")
          .eq("student_id", studentId).is("ended_at", null),
        window.db.from("student_study_assignments")
          .select("id,student_id,material_id,assigned_at,ended_at")
          .eq("student_id", studentId).is("ended_at", null)
      ]);
      if (groupResult.error) throw groupResult.error;
      if (programResult.error) throw programResult.error;
      if (studyResult.error) throw studyResult.error;

      const currentGroups = groupResult.data || [];
      const currentPrograms = programResult.data || [];
      const currentStudies = studyResult.data || [];
      const now = new Date().toISOString();

      // Perbarui keanggotaan kelompok secara independen.
      for (const stream of this.streams) {
        const streamId = Number(stream.id);
        const newGroupId = selectedByStream.get(streamId) || null;
        const oldRows = currentGroups.filter(row => Number(row.stream_id) === streamId);
        const keepRow = newGroupId ? oldRows.find(row => row.group_id === newGroupId) || null : null;

        for (const oldRow of oldRows) {
          if (!keepRow || oldRow.id !== keepRow.id) {
            const result = await window.db.from("student_group_history")
              .update({ ended_at: now }).eq("id", oldRow.id);
            if (result.error) throw result.error;
          }
        }
        if (newGroupId && !keepRow) {
          const result = await window.db.from("student_group_history").insert({
            student_id: studentId, group_id: newGroupId, stream_id: streamId, started_at: now
          });
          if (result.error) throw result.error;
        }
      }

      // Perbarui Program Belajar.
      const activeProgramsByStream = new Map();
      for (const assignment of currentPrograms) {
        const streamId = Number(assignment.stream_id);
        const isSelected = selectedProgramIds.has(streamId);
        const alreadyKept = activeProgramsByStream.has(streamId);
        if (isSelected && !alreadyKept) {
          activeProgramsByStream.set(streamId, assignment);
          continue;
        }
        const result = await window.db.from("student_curriculum_streams")
          .update({ ended_at: now }).eq("id", assignment.id);
        if (result.error) throw result.error;
      }

      const newProgramRows = [...selectedProgramIds]
        .filter(streamId => !activeProgramsByStream.has(streamId))
        .map(streamId => ({ student_id: studentId, stream_id: streamId }));
      if (newProgramRows.length) {
        const result = await window.db.from("student_curriculum_streams").insert(newProgramRows);
        if (result.error) throw result.error;
      }

      // Simpan Study secara terpisah. Riwayat Study lama tidak dihapus.
      if (mengajiSelected) {
        const matchingStudy = currentStudies.find(row =>
          Number(row.material_id) === Number(selectedMaterial.id)
        ) || null;

        for (const oldStudy of currentStudies) {
          if (!matchingStudy || oldStudy.id !== matchingStudy.id) {
            const result = await window.db.from("student_study_assignments")
              .update({ ended_at: now }).eq("id", oldStudy.id);
            if (result.error) throw result.error;
          }
        }

        if (!matchingStudy) {
          const userId = window.App?.currentUser?.id || window.App?.currentUser?.profile_id || null;
          const newStudy = {
            student_id: studentId,
            material_id: selectedMaterial.id,
            assigned_at: now
          };
          if (userId) newStudy.assigned_by = userId;
          const result = await window.db.from("student_study_assignments").insert(newStudy);
          if (result.error) throw result.error;
        }
      } else {
        for (const oldStudy of currentStudies) {
          const result = await window.db.from("student_study_assignments")
            .update({ ended_at: now }).eq("id", oldStudy.id);
          if (result.error) throw result.error;
        }
      }

      const loaded = await this.load();
      if (!loaded) {
        throw new Error("Data tersimpan, tetapi gagal memuat ulang. Silakan buka kembali Data Santri.");
      }

      this.editingId = null;
      if (isEditing) {
        await this.showDetail(studentId);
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
      if (button) button.disabled = false;
    }
  }

});
