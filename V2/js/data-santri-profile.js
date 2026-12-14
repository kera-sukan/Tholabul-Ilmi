
/* =========================================
   THOLABUL ILMI V2
   MODUL PROFIL SANTRI
   PREMIUM PROFILE V2
   COMPACT + GROUP TIMELINE
   + HUBUNGKAN AKUN WALI

   Menggunakan data dari:
   window.DataSantri
========================================= */

Object.assign(window.DataSantri, {

  /* =====================================
     DETAIL SANTRI
  ===================================== */

  async showDetail(id) {
    const student = this.getStudent(id);
    const container = document.getElementById("app-content");

    if (!student || !container) return;

    this.ensureStyles();

    const isAdmin = window.App?.currentUser?.role === "admin";

    // Data hubungan Wali hanya dimuat untuk Admin.
    let guardianData = {
      linked: [],
      available: [],
      error: null
    };

    if (isAdmin) {
      guardianData = await this.loadGuardianData(id);
    }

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

    /* HUBUNGAN WALI */

    const guardianSection = isAdmin
      ? this.renderGuardianSection(id, guardianData)
      : "";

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

        ${guardianSection}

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

    if (isAdmin && !guardianData.error) {
      document.getElementById("ds-guardian-link")
        ?.addEventListener("click", () => this.linkGuardian(id));

      container.querySelectorAll("[data-guardian-unlink]")
        .forEach(button => {
          button.addEventListener("click", () => {
            this.unlinkGuardian(
              id,
              button.dataset.guardianUnlink,
              button.dataset.guardianName
            );
          });
        });
    }

    this.refreshIcons();
  },

  /* =====================================
     AMBIL DATA HUBUNGAN WALI
  ===================================== */

  async loadGuardianData(studentId) {
    const result = {
      linked: [],
      available: [],
      error: null
    };

    if (!window.db) {
      result.error = "Koneksi Supabase tidak tersedia.";
      return result;
    }

    try {
      // Ambil hubungan Wali dengan santri.
      const { data: relations, error: relationError } =
        await window.db
          .from("student_guardians")
          .select("guardian_profile_id")
          .eq("student_id", studentId);

      if (relationError) throw relationError;

      const linkedIds = (relations || [])
        .map(row => row.guardian_profile_id)
        .filter(Boolean);

      // Ambil profil Wali yang sudah terhubung.
      if (linkedIds.length) {
        const { data: linkedProfiles, error: linkedError } =
          await window.db
            .from("profiles")
            .select("id, full_name, username, role, account_status")
            .in("id", linkedIds)
            .eq("role", "wali");

        if (linkedError) throw linkedError;

        result.linked = linkedProfiles || [];
      }

      // Ambil seluruh akun Wali aktif untuk pilihan Admin.
      const { data: availableProfiles, error: availableError } =
        await window.db
          .from("profiles")
          .select("id, full_name, username")
          .eq("role", "wali")
          .eq("account_status", "active")
          .order("full_name", { ascending: true });

      if (availableError) throw availableError;

      result.available = (availableProfiles || [])
        .filter(profile => !linkedIds.includes(profile.id));

    } catch (error) {
      console.error("Gagal memuat hubungan Wali:", error);
      result.error = error.message || "Gagal memuat data Wali.";
    }

    return result;
  },

  /* =====================================
     TAMPILKAN BAGIAN AKUN WALI
  ===================================== */

  renderGuardianSection(studentId, data) {
    if (data.error) {
      return `
        <section class="ds-profile-card">

          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon">
              <i data-lucide="users"></i>
            </div>

            <div class="ds-profile-card-title">
              <strong>Akun Wali</strong>
              <small>Hubungan akun Wali dengan santri</small>
            </div>
          </div>

          <div class="ds-profile-empty">
            Gagal memuat data Wali: ${this.escape(data.error)}
          </div>

        </section>
      `;
    }

    const linkedRows = data.linked.length
      ? data.linked.map(guardian => `
          <div class="ds-profile-group">

            <div class="ds-profile-group-icon">
              <i data-lucide="user-round"></i>
            </div>

            <div class="ds-profile-group-main">
              <strong>${this.escape(guardian.full_name || "Tanpa nama")}</strong>

              <small>
                ${this.escape(guardian.username || "Username tidak tersedia")}
                · ${guardian.account_status === "active" ? "Aktif" : "Nonaktif"}
              </small>
            </div>

            <button
              type="button"
              data-guardian-unlink="${this.escape(guardian.id)}"
              data-guardian-name="${this.escape(guardian.full_name || "Wali")}"
              title="Lepas hubungan"
              style="border:0;background:transparent;color:#dc2626;padding:8px;cursor:pointer"
            >
              <i data-lucide="unlink"></i>
            </button>

          </div>
        `).join("")
      : `
          <div class="ds-profile-empty">
            Belum ada akun Wali yang terhubung dengan santri ini.
          </div>
        `;

    const availableOptions = data.available.length
      ? data.available.map(guardian => `
          <option value="${this.escape(guardian.id)}">
            ${this.escape(guardian.full_name || "Tanpa nama")}
            ${guardian.username
              ? " · " + this.escape(guardian.username)
              : ""}
          </option>
        `).join("")
      : "";

    return `
      <section class="ds-profile-card">

        <div class="ds-profile-card-head">
          <div class="ds-profile-card-icon">
            <i data-lucide="users"></i>
          </div>

          <div class="ds-profile-card-title">
            <strong>Akun Wali</strong>
            <small>Hubungan akun Wali dengan santri</small>
          </div>
        </div>

        <div>
          ${linkedRows}
        </div>

        <div style="margin-top:16px">

          <label
            for="ds-guardian-select"
            style="display:block;margin-bottom:8px;font-weight:600"
          >
            Hubungkan dengan akun Wali
          </label>

          <select
            id="ds-guardian-select"
            style="width:100%;padding:11px;border:1px solid #d1d5db;border-radius:10px;background:transparent"
            ${data.available.length ? "" : "disabled"}
          >
            <option value="">
              ${data.available.length
                ? "Pilih akun Wali"
                : "Tidak ada akun Wali aktif yang tersedia"}
            </option>

            ${availableOptions}
          </select>

          <button
            type="button"
            id="ds-guardian-link"
            ${data.available.length ? "" : "disabled"}
            style="margin-top:10px;padding:10px 16px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:600;cursor:pointer;opacity:${data.available.length ? "1" : "0.5"}"
          >
            <i data-lucide="link" style="width:16px;height:16px;vertical-align:middle"></i>
            Hubungkan Wali
          </button>

        </div>

      </section>
    `;
  },

  /* =====================================
     HUBUNGKAN AKUN WALI
  ===================================== */

  async linkGuardian(studentId) {
    if (window.App?.currentUser?.role !== "admin") {
      return;
    }

    const select = document.getElementById("ds-guardian-select");
    const button = document.getElementById("ds-guardian-link");

    const guardianId = select?.value;

    if (!guardianId) {
      window.App.showNotice("Pilih akun Wali terlebih dahulu.", {
        title: "Akun Wali",
        type: "warning"
      });
      return;
    }

    if (!window.db) {
      window.App.showNotice("Koneksi Supabase tidak tersedia.", {
        title: "Koneksi Bermasalah",
        type: "error"
      });
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = "Menghubungkan...";
    }

    try {
      // Validasi ulang agar hanya akun Wali aktif yang dapat dihubungkan.
      const { data: guardian, error: guardianError } =
        await window.db
          .from("profiles")
          .select("id")
          .eq("id", guardianId)
          .eq("role", "wali")
          .eq("account_status", "active")
          .maybeSingle();

      if (guardianError) throw guardianError;

      if (!guardian) {
        throw new Error("Akun Wali tidak ditemukan atau sudah tidak aktif.");
      }

      // Cegah hubungan ganda.
      const { data: existing, error: existingError } =
        await window.db
          .from("student_guardians")
          .select("guardian_profile_id")
          .eq("student_id", studentId)
          .eq("guardian_profile_id", guardianId)
          .maybeSingle();

      if (existingError) throw existingError;

      if (existing) {
        throw new Error("Akun Wali tersebut sudah terhubung.");
      }

      const { error: insertError } = await window.db
        .from("student_guardians")
        .insert({
          student_id: studentId,
          guardian_profile_id: guardianId
        });

      if (insertError) throw insertError;

      window.App.showNotice("Akun Wali berhasil dihubungkan dengan santri.", {
        title: "Berhasil",
        type: "success"
      });

      await this.showDetail(studentId);

    } catch (error) {
      console.error("Gagal menghubungkan Wali:", error);

      window.App.showNotice(
        "Gagal menghubungkan akun Wali.\n\n" +
        (error.message || "Terjadi kesalahan."),
        {
          title: "Gagal",
          type: "error"
        }
      );

      if (button) {
        button.disabled = false;
        button.innerHTML = `
          <i data-lucide="link"></i>
          Hubungkan Wali
        `;
        this.refreshIcons();
      }
    }
  },

  /* =====================================
     LEPAS HUBUNGAN AKUN WALI
  ===================================== */

  async unlinkGuardian(studentId, guardianId, guardianName) {
    if (window.App?.currentUser?.role !== "admin") {
      return;
    }

    const confirmed = window.confirm(
      `Lepaskan hubungan akun Wali "${guardianName}" dari santri ini?\n\n` +
      "Akun Wali dan data santri tidak akan dihapus."
    );

    if (!confirmed) return;

    if (!window.db) {
      window.App.showNotice("Koneksi Supabase tidak tersedia.", {
        title: "Koneksi Bermasalah",
        type: "error"
      });
      return;
    }

    try {
      const { error } = await window.db
        .from("student_guardians")
        .delete()
        .eq("student_id", studentId)
        .eq("guardian_profile_id", guardianId);

      if (error) throw error;

      window.App.showNotice("Hubungan akun Wali berhasil dilepas.", {
        title: "Berhasil",
        type: "success"
      });

      await this.showDetail(studentId);

    } catch (error) {
      console.error("Gagal melepas hubungan Wali:", error);

      window.App.showNotice(
        "Gagal melepas hubungan akun Wali.\n\n" +
        (error.message || "Terjadi kesalahan."),
        {
          title: "Gagal",
          type: "error"
        }
      );
    }
  }

});
