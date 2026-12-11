
/* =========================================
   THOLABUL ILMI V2
   MODUL PROFIL SANTRI
   PREMIUM PROFILE V2
   COMPACT + GROUP TIMELINE

   Menggunakan data dari:
   window.DataSantri
========================================= */

Object.assign(window.DataSantri, {

  /* =====================================
     DETAIL SANTRI
     PREMIUM PROFILE V2
  ===================================== */

  showDetail(id) {
    const student = this.getStudent(id);
    const container = document.getElementById("app-content");

    if (!student || !container) return;

    this.ensureStyles();

    const activeStreams = this.getActiveStreams(id);
    const activeGroups = this.getActiveGroupRows(id);

    const history = this.groupHistory
      .filter(row => row.student_id === id)
      .sort((a, b) =>
        new Date(b.started_at) - new Date(a.started_at)
      );

    /* KELOMPOK AKTIF */

    const activeGroupRows = activeGroups.length
      ? activeGroups.map(row => {
          const group = this.getGroup(row.group_id);

          return `
            <div class="ds-profile-group">
              <div class="ds-profile-group-icon">
                <i data-lucide="users-round"></i>
              </div>

              <div class="ds-profile-group-main">
                <strong>
                  ${this.escape(
                    group?.group_name || "Kelompok tidak ditemukan"
                  )}
                </strong>

                <small>
                  ${this.escape(this.getStreamName(row.stream_id))}
                  · Bergabung ${this.escape(this.formatDate(row.started_at))}
                </small>
              </div>

              <span class="ds-status aktif">Aktif</span>
            </div>
          `;
        }).join("")
      : `
        <div class="ds-profile-empty">
          Santri belum terdaftar dalam kelompok belajar.
        </div>
      `;

    /* RIWAYAT KELOMPOK */

    const historyRows = history.length
      ? history.map(row => {
          const group = this.getGroup(row.group_id);
          const isActive = !row.ended_at;

          return `
            <div class="ds-profile-history-item ${isActive ? "current" : ""}">
              <strong>
                ${this.escape(
                  group?.group_name || "Kelompok tidak ditemukan"
                )}
              </strong>

              <small>
                ${this.escape(this.getStreamName(row.stream_id))}
                · ${this.escape(this.formatDate(row.started_at))}
                ${row.ended_at
                  ? " – " + this.escape(this.formatDate(row.ended_at))
                  : " – Masih aktif"}
              </small>
            </div>
          `;
        }).join("")
      : `
        <div class="ds-profile-empty">
          Belum ada riwayat perpindahan kelompok.
        </div>
      `;

    /* PROGRAM BELAJAR */

    const programRows = activeStreams.length
      ? activeStreams.map(stream => `
          <div class="ds-profile-program ${Number(stream.id) === 1 ? "mengaji" : ""}">
            <i data-lucide="${Number(stream.id) === 1 ? "book-open" : "book"}"></i>
            ${this.escape(stream.name)}
          </div>
        `).join("")
      : `
        <div class="ds-profile-empty" style="width:100%">
          Belum ada program belajar aktif.
        </div>
      `;

    /* INFORMASI */

    const birthDate = student.birth_date
      ? this.formatDate(student.birth_date)
      : "Belum diisi";

    const gender = this.genderLabel(student.gender);

    const registrationYear = student.registration_year || "—";

    const schoolName = student.school_name || "Belum diisi";
    const schoolClass = student.school_class || "Belum diisi";

    const studentStatus = student.status || "aktif";

    container.innerHTML = `
      <section class="ds-page">

        <div class="ds-profile-head">
          <button class="ds-back" id="ds-back">
            <i data-lucide="arrow-left"></i>
            Kembali
          </button>
        </div>

        <div class="ds-profile-hero">

          <div class="ds-profile-avatar">
            ${this.escape(this.getInitials(student.full_name))}
          </div>

          <div class="ds-profile-identity">
            <h1>${this.escape(student.full_name)}</h1>

            <div class="ds-profile-number">
              ${this.escape(
                student.student_number || "Nomor induk belum tersedia"
              )}
            </div>

            <div class="ds-profile-meta">
              <span class="ds-status ${this.escape(studentStatus)}">
                ${this.escape(this.statusLabel(studentStatus))}
              </span>
            </div>
          </div>

          <button
            class="ds-profile-edit"
            id="ds-edit"
            title="Edit profil"
          >
            <i data-lucide="pencil"></i>
          </button>

        </div>

        <div class="ds-profile-overview">

          <div class="ds-overview-item">
            <span>PROGRAM AKTIF</span>
            <strong>${activeStreams.length} Program</strong>
          </div>

          <div class="ds-overview-item">
            <span>KELOMPOK AKTIF</span>
            <strong>${activeGroups.length} Kelompok</strong>
          </div>

          <div class="ds-overview-item">
            <span>TAHUN DAFTAR</span>
            <strong>${this.escape(registrationYear)}</strong>
          </div>

        </div>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="user-round"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Informasi Pribadi</strong>
              <small>Identitas dasar santri</small>
            </div>
          </div>

          <div class="ds-profile-info-grid">

            <div class="ds-profile-info">
              <span>Nama Lengkap</span>
              <strong>${this.escape(student.full_name)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Jenis Kelamin</span>
              <strong>${this.escape(gender)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Tanggal Lahir</span>
              <strong>${this.escape(birthDate)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Nomor Induk</span>
              <strong>${this.escape(student.student_number || "—")}</strong>
            </div>

          </div>

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="graduation-cap"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Pendidikan & Program</strong>
              <small>Informasi sekolah dan program belajar</small>
            </div>
          </div>

          <div class="ds-profile-info-grid" style="margin-bottom:14px">

            <div class="ds-profile-info">
              <span>Nama Sekolah</span>
              <strong>${this.escape(schoolName)}</strong>
            </div>

            <div class="ds-profile-info">
              <span>Kelas Sekolah</span>
              <strong>${this.escape(schoolClass)}</strong>
            </div>

          </div>

          <div class="ds-profile-programs">
            ${programRows}
          </div>

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="users-round"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Kelompok Belajar</strong>
              <small>Kelompok yang sedang diikuti</small>
            </div>
          </div>

          ${activeGroupRows}

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="history"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Riwayat Kelompok</strong>
              <small>Catatan perpindahan kelompok belajar</small>
            </div>
          </div>

          <div class="ds-profile-history">
            ${historyRows}
          </div>

        </section>

        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="notebook-pen"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Catatan Santri</strong>
              <small>Informasi tambahan</small>
            </div>
          </div>

          <div class="ds-profile-notes">
            ${student.notes
              ? this.escape(student.notes)
              : "Belum ada catatan tambahan."}
          </div>

        </section>

        <div class="ds-profile-footer">
          <i data-lucide="book-open-check"></i>

          <span>
            Riwayat perkembangan materi dan penilaian akan tersedia
            setelah modul pembelajaran diaktifkan.
          </span>
        </div>

      </section>
    `;

    document.getElementById("ds-back")
      ?.addEventListener("click", () => this.render());

    document.getElementById("ds-edit")
      ?.addEventListener("click", () => this.showForm(id));

    this.refreshIcons();
  }

});
