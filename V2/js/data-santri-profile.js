/* =========================================
   THOLABUL ILMI V2
   MODUL PROFIL SANTRI
   PREMIUM PROFILE V2
   COMPACT + GROUP TIMELINE
   + HUBUNGKAN AKUN WALI
   + STUDY MENGAJI
   + RIWAYAT BELAJAR
========================================= */

Object.assign(window.DataSantri, {

  async showDetail(id) {
    const student = this.getStudent(id);
    const container = document.getElementById("app-content");
    if (!student || !container) return;

    this.ensureStyles();
    const isAdmin = window.App?.currentUser?.role === "admin";

    let guardianData = { linked: [], available: [], error: null };
    if (isAdmin) guardianData = await this.loadGuardianData(id);

    const activeStreams = this.getActiveStreams(id);
    const activeGroups = this.getActiveGroupRows(id);
    const activeStudy = this.getActiveStudy(id);
    const studyName = this.getStudyName(id);

    const history = this.groupHistory
      .filter(row => row.student_id === id)
      .sort((a, b) => new Date(b.started_at) - new Date(a.started_at));

    const learningHistory = await this.loadLearningHistory(id);

    const activeGroupRows = activeGroups.length
      ? activeGroups.map(row => {
          const group = this.getGroup(row.group_id);
          return `
            <div class="ds-profile-group">
              <div class="ds-profile-group-icon"><i data-lucide="users-round"></i></div>
              <div class="ds-profile-group-main">
                <strong>${this.escape(group?.group_name || "Kelompok tidak ditemukan")}</strong>
                <small>${this.escape(this.getStreamName(row.stream_id))} · Bergabung ${this.escape(this.formatDate(row.started_at))}</small>
              </div>
              <span class="ds-status aktif">Aktif</span>
            </div>`;
        }).join("")
      : `<div class="ds-profile-empty">Santri belum terdaftar dalam kelompok belajar.</div>`;

    const historyRows = history.length
      ? history.map(row => {
          const group = this.getGroup(row.group_id);
          const isActive = !row.ended_at;
          return `
            <div class="ds-profile-history-item ${isActive ? "current" : ""}">
              <strong>${this.escape(group?.group_name || "Kelompok tidak ditemukan")}</strong>
              <small>${this.escape(this.getStreamName(row.stream_id))} · ${this.escape(this.formatDate(row.started_at))}
                ${row.ended_at ? " – " + this.escape(this.formatDate(row.ended_at)) : " – Masih aktif"}</small>
            </div>`;
        }).join("")
      : `<div class="ds-profile-empty">Belum ada riwayat perpindahan kelompok.</div>`;

    const programRows = activeStreams.length
      ? activeStreams.map(stream => `
          <div class="ds-profile-program ${Number(stream.id) === 1 ? "mengaji" : ""}">
            <i data-lucide="${Number(stream.id) === 1 ? "book-open" : "book"}"></i>
            ${this.escape(stream.name)}
          </div>`).join("")
      : `<div class="ds-profile-empty" style="width:100%">Belum ada program belajar aktif.</div>`;

    const isMengajiActive = activeStreams.some(stream => Number(stream.id) === 1);
    const studySection = isMengajiActive
      ? `<div class="ds-profile-info" style="margin-top:12px">
           <span>Study Mengaji</span>
           <strong>${this.escape(studyName || "Belum ditentukan")}</strong>
         </div>`
      : "";

    const birthDate = student.birth_date ? this.formatDate(student.birth_date) : "Belum diisi";
    const gender = this.genderLabel(student.gender);
    const registrationYear = student.registration_year || "—";
    const schoolName = student.school_name || "Belum diisi";
    const schoolClass = student.school_class || "Belum diisi";
    const studentStatus = student.status || "aktif";
    const guardianSection = isAdmin ? this.renderGuardianSection(id, guardianData) : "";

    container.innerHTML = `
      <section class="ds-page">
        <div class="ds-profile-head">
          <button class="ds-back" id="ds-back"><i data-lucide="arrow-left"></i> Kembali</button>
        </div>

        <div class="ds-profile-hero">
          <div class="ds-profile-avatar">${this.escape(this.getInitials(student.full_name))}</div>
          <div class="ds-profile-identity">
            <h1>${this.escape(student.full_name)}</h1>
            <div class="ds-profile-number">${this.escape(student.student_number || "Nomor induk belum tersedia")}</div>
            <div class="ds-profile-meta">
              <span class="ds-status ${this.escape(studentStatus)}">${this.escape(this.statusLabel(studentStatus))}</span>
            </div>
          </div>
${isAdmin ? `
  <button class="ds-profile-edit" id="ds-edit" title="Edit profil">
    <i data-lucide="pencil"></i>
  </button>
` : ""}
        </div>

        <div class="ds-profile-overview">
          <div class="ds-overview-item"><span>PROGRAM AKTIF</span><strong>${activeStreams.length} Program</strong></div>
          <div class="ds-overview-item"><span>KELOMPOK AKTIF</span><strong>${activeGroups.length} Kelompok</strong></div>
          <div class="ds-overview-item"><span>TAHUN DAFTAR</span><strong>${this.escape(registrationYear)}</strong></div>
        </div>

        <section class="ds-profile-card">
          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon"><i data-lucide="user-round"></i></div>
            <div class="ds-profile-card-title"><strong>Informasi Pribadi</strong><small>Identitas dasar santri</small></div>
          </div>
          <div class="ds-profile-info-grid">
            <div class="ds-profile-info"><span>Nama Lengkap</span><strong>${this.escape(student.full_name)}</strong></div>
            <div class="ds-profile-info"><span>Jenis Kelamin</span><strong>${this.escape(gender)}</strong></div>
            <div class="ds-profile-info"><span>Tanggal Lahir</span><strong>${this.escape(birthDate)}</strong></div>
            <div class="ds-profile-info"><span>Nomor Induk</span><strong>${this.escape(student.student_number || "—")}</strong></div>
          </div>
        </section>

        ${guardianSection}

        <section class="ds-profile-card">
          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon"><i data-lucide="graduation-cap"></i></div>
            <div class="ds-profile-card-title"><strong>Pendidikan & Program</strong><small>Informasi sekolah dan program belajar</small></div>
          </div>
          <div class="ds-profile-info-grid" style="margin-bottom:14px">
            <div class="ds-profile-info"><span>Nama Sekolah</span><strong>${this.escape(schoolName)}</strong></div>
            <div class="ds-profile-info"><span>Kelas Sekolah</span><strong>${this.escape(schoolClass)}</strong></div>
          </div>
          <div class="ds-profile-programs">${programRows}</div>
          ${studySection}
        </section>

        <section class="ds-profile-card">
          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon"><i data-lucide="users-round"></i></div>
            <div class="ds-profile-card-title"><strong>Kelompok Belajar</strong><small>Kelompok yang sedang diikuti</small></div>
          </div>
          ${activeGroupRows}
        </section>

        <section class="ds-profile-card">
          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon"><i data-lucide="history"></i></div>
            <div class="ds-profile-card-title"><strong>Riwayat Kelompok</strong><small>Catatan perpindahan kelompok belajar</small></div>
          </div>
          <div class="ds-profile-history">${historyRows}</div>
        </section>

        ${this.renderLearningHistory(learningHistory)}

        <section class="ds-profile-card">
          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon"><i data-lucide="notebook-pen"></i></div>
            <div class="ds-profile-card-title"><strong>Catatan Santri</strong><small>Informasi tambahan</small></div>
          </div>
          <div class="ds-profile-notes">${student.notes ? this.escape(student.notes) : "Belum ada catatan tambahan."}</div>
        </section>
      </section>`;

    document.getElementById("ds-back")
      ?.addEventListener("click", () => this.render());

    if (isAdmin) {
      document.getElementById("ds-edit")
        ?.addEventListener("click", () => this.showForm(id));
    }

    if (isAdmin && !guardianData.error) {
      document.getElementById("ds-guardian-link")?.addEventListener("click", () => this.linkGuardian(id));
      container.querySelectorAll("[data-guardian-unlink]").forEach(button => {
        button.addEventListener("click", () => this.unlinkGuardian(
          id, button.dataset.guardianUnlink, button.dataset.guardianName
        ));
      });
    }

    this.refreshIcons();
  },

  async loadLearningHistory(studentId) {
    const result = {
      activity: [],
      progress: [],
      quran: [],
      segments: [],
      materials: {},
      levels: {},
      surahs: {},
      errors: {}
    };

    if (!window.db) {
      result.errors.general = "Koneksi Supabase tidak tersedia.";
      return result;
    }

    const db = window.db;

    const requests = await Promise.all([
      db.from("reading_activity_sessions")
        .select("id, material_id, stars, general_notes, session_date, created_at")
        .eq("student_id", studentId)
        .order("session_date", { ascending: false }),

      db.from("reading_progress_sessions")
        .select("id, material_id, level_id, page_number, stars, fluency_stars, tajwid_stars, makhraj_stars, tajwid_notes, makhraj_notes, general_notes, session_date, created_at")
        .eq("student_id", studentId)
        .order("session_date", { ascending: false }),

      db.from("quran_reading_sessions")
        .select("id, surah_number, start_ayah, end_ayah, reading_stars, tajwid_stars, makhraj_stars, reading_notes, tajwid_notes, makhraj_notes, session_date, created_at, reading_source")
        .eq("student_id", studentId)
        .order("session_date", { ascending: false })
    ]);

    const keys = ["activity", "progress", "quran"];

    requests.forEach((response, index) => {
      const key = keys[index];

      if (response.error) {
        result.errors[key] = response.error.message || "Gagal memuat riwayat.";
      } else {
        result[key] = response.data || [];
      }
    });

    const materialIds = [...new Set([
      ...result.activity.map(row => row.material_id),
      ...result.progress.map(row => row.material_id)
    ].filter(Boolean))];

    const levelIds = [...new Set(
      result.progress.map(row => row.level_id).filter(Boolean)
    )];

    const referenceRequests = [];

    if (materialIds.length) {
      referenceRequests.push(
        db.from("curriculum_materials")
          .select("id, name")
          .in("id", materialIds)
          .then(response => ({ key: "materials", response }))
      );
    }

    if (levelIds.length) {
      referenceRequests.push(
        db.from("curriculum_levels")
          .select("id, level_number, level_name")
          .in("id", levelIds)
          .then(response => ({ key: "levels", response }))
      );
    }

    const sessionIds = result.quran.map(row => row.id).filter(Boolean);

    if (sessionIds.length) {
      referenceRequests.push(
        db.from("quran_reading_segments")
          .select("id, session_id, segment_order, surah_number, start_ayah, end_ayah")
          .in("session_id", sessionIds)
          .order("segment_order", { ascending: true })
          .then(response => ({ key: "segments", response }))
      );
    }

    const referenceResults = await Promise.all(referenceRequests);

    referenceResults.forEach(({ key, response }) => {
      if (response.error) {
        result.errors[key] = response.error.message || "Gagal memuat data referensi.";
      } else if (key === "segments") {
        result.segments = response.data || [];
      } else {
        (response.data || []).forEach(row => {
          result[key][row.id] = row;
        });
      }
    });

    const surahNumbers = [...new Set([
      ...result.quran.map(row => row.surah_number),
      ...result.segments.map(row => row.surah_number)
    ].filter(Boolean))];

    if (surahNumbers.length) {
      const { data, error } = await db.from("quran_surahs")
        .select("surah_number, name_latin")
        .in("surah_number", surahNumbers);

      if (error) {
        result.errors.surahs = error.message || "Gagal memuat nama surah.";
      } else {
        (data || []).forEach(row => {
          result.surahs[row.surah_number] = row;
        });
      }
    }

    return result;
  },

  renderLearningHistory(data) {
    const escape = value => this.escape(value == null ? "" : String(value));

    const dateLabel = value => value
      ? this.escape(this.formatDate(value))
      : "Tanggal tidak tersedia";

    const stars = value => {
      const count = Math.max(0, Math.min(5, Number(value) || 0));
      return count
        ? "★".repeat(count) + "☆".repeat(5 - count)
        : "Belum dinilai";
    };

    const note = value => value
      ? `<div style="margin-top:5px;color:var(--text-secondary,#64748b);font-size:13px">${escape(value)}</div>`
      : "";

    const renderError = key => data.errors[key]
      ? `<div class="ds-profile-empty">Tidak dapat memuat riwayat: ${escape(data.errors[key])}</div>`
      : "";

    const activityRows = data.activity.length
      ? data.activity.map(row => {
          const material = data.materials[row.material_id]?.name || "Materi tidak ditemukan";

          return `
            <div class="ds-profile-history-item">
              <strong>${escape(material)}</strong>
              <small>${dateLabel(row.session_date)} · Nilai: ${stars(row.stars)}</small>
              ${note(row.general_notes)}
            </div>`;
        }).join("")
      : (data.errors.activity ? "" : `<div class="ds-profile-empty">Belum ada riwayat aktivitas Membaca.</div>`);

    const progressRows = data.progress.length
      ? data.progress.map(row => {
          const material = data.materials[row.material_id]?.name || "Materi tidak ditemukan";
          const level = data.levels[row.level_id];

          const levelLabel = level
            ? `${level.level_name || "Tingkat"}${level.level_number != null ? " · Level " + level.level_number : ""}`
            : "Tingkatan tidak tersedia";

          return `
            <div class="ds-profile-history-item">
              <strong>${escape(material)} · ${escape(levelLabel)}</strong>
              <small>${dateLabel(row.session_date)} · Halaman ${row.page_number ?? "—"}</small>
              <small>Kelancaran: ${stars(row.fluency_stars ?? row.stars)} · Tajwid: ${stars(row.tajwid_stars)} · Makhraj: ${stars(row.makhraj_stars)}</small>
              ${note(row.general_notes)}
              ${note(row.tajwid_notes)}
              ${note(row.makhraj_notes)}
            </div>`;
        }).join("")
      : (data.errors.progress ? "" : `<div class="ds-profile-empty">Belum ada riwayat penilaian Iqro/Tilawati.</div>`);

    const segmentsBySession = {};

    data.segments.forEach(segment => {
      (segmentsBySession[segment.session_id] ||= []).push(segment);
    });

    const quranRows = data.quran.length
      ? data.quran.map(row => {
          const segments = segmentsBySession[row.id] || [];

          const segmentLabel = segments.length
            ? segments.map(segment => {
                const surah = data.surahs[segment.surah_number]?.name_latin || `Surah ${segment.surah_number}`;
                return `${surah}, ayat ${segment.start_ayah}–${segment.end_ayah}`;
              }).join("; ")
            : `${data.surahs[row.surah_number]?.name_latin || `Surah ${row.surah_number || "—"}`}, ayat ${row.start_ayah ?? "—"}–${row.end_ayah ?? "—"}`;

          return `
            <div class="ds-profile-history-item">
              <strong>${escape(segmentLabel)}</strong>
              <small>${dateLabel(row.session_date)}${row.reading_source ? " · " + escape(row.reading_source) : ""}</small>
              <small>Kelancaran: ${stars(row.reading_stars)} · Tajwid: ${stars(row.tajwid_stars)} · Makhraj: ${stars(row.makhraj_stars)}</small>
              ${note(row.reading_notes)}
              ${note(row.tajwid_notes)}
              ${note(row.makhraj_notes)}
            </div>`;
        }).join("")
      : (data.errors.quran ? "" : `<div class="ds-profile-empty">Belum ada riwayat penilaian Al-Qur'an.</div>`);

    return `
      <section class="ds-profile-card">
        <div class="ds-profile-card-head">
          <div class="ds-profile-card-icon"><i data-lucide="book-open-check"></i></div>
          <div class="ds-profile-card-title">
            <strong>Riwayat Belajar</strong>
            <small>Catatan aktivitas dan perkembangan belajar santri</small>
          </div>
        </div>

        <div style="margin-top:14px">
          <strong>Aktivitas Membaca</strong>
          ${renderError("activity")}
          ${activityRows}
        </div>

        <div style="margin-top:18px">
          <strong>Penilaian Iqro / Tilawati</strong>
          ${renderError("progress")}
          ${progressRows}
        </div>

        <div style="margin-top:18px">
          <strong>Penilaian Al-Qur'an</strong>
          ${renderError("quran")}
          ${renderError("segments")}
          ${renderError("surahs")}
          ${quranRows}
        </div>
      </section>`;
  },

  async loadGuardianData(studentId) {
    const result = { linked: [], available: [], error: null };

    if (!window.db) {
      result.error = "Koneksi Supabase tidak tersedia.";
      return result;
    }

    try {
      const { data: relations, error: relationError } = await window.db
        .from("student_guardians")
        .select("guardian_profile_id")
        .eq("student_id", studentId);

      if (relationError) throw relationError;

      const linkedIds = (relations || [])
        .map(row => row.guardian_profile_id)
        .filter(Boolean);

      if (linkedIds.length) {
        const { data: linkedProfiles, error: linkedError } = await window.db
          .from("profiles")
          .select("id, full_name, username, role, account_status")
          .in("id", linkedIds)
          .eq("role", "wali");

        if (linkedError) throw linkedError;
        result.linked = linkedProfiles || [];
      }

      const { data: availableProfiles, error: availableError } = await window.db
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

  renderGuardianSection(studentId, data) {
    if (data.error) {
      return `
        <section class="ds-profile-card">
          <div class="ds-profile-card-head">
            <div class="ds-profile-card-icon"><i data-lucide="users"></i></div>
            <div class="ds-profile-card-title">
              <strong>Akun Wali</strong>
              <small>Hubungan akun Wali dengan santri</small>
            </div>
          </div>
          <div class="ds-profile-empty">Gagal memuat data Wali: ${this.escape(data.error)}</div>
        </section>`;
    }

    const linkedRows = data.linked.length
      ? data.linked.map(guardian => `
          <div class="ds-profile-group">
            <div class="ds-profile-group-icon"><i data-lucide="user-round"></i></div>
            <div class="ds-profile-group-main">
              <strong>${this.escape(guardian.full_name || "Tanpa nama")}</strong>
              <small>${this.escape(guardian.username || "Username tidak tersedia")} · ${guardian.account_status === "active" ? "Aktif" : "Nonaktif"}</small>
            </div>
            <button type="button" data-guardian-unlink="${this.escape(guardian.id)}"
              data-guardian-name="${this.escape(guardian.full_name || "Wali")}"
              title="Lepas hubungan"
              style="border:0;background:transparent;color:#dc2626;padding:8px;cursor:pointer">
              <i data-lucide="unlink"></i>
            </button>
          </div>`).join("")
      : `<div class="ds-profile-empty">Belum ada akun Wali yang terhubung dengan santri ini.</div>`;

    const availableOptions = data.available.length
      ? data.available.map(guardian => `
          <option value="${this.escape(guardian.id)}">${this.escape(guardian.full_name || "Tanpa nama")}${
            guardian.username ? " · " + this.escape(guardian.username) : ""
          }</option>`).join("")
      : "";

    return `
      <section class="ds-profile-card">
        <div class="ds-profile-card-head">
          <div class="ds-profile-card-icon"><i data-lucide="users"></i></div>
          <div class="ds-profile-card-title">
            <strong>Akun Wali</strong>
            <small>Hubungan akun Wali dengan santri</small>
          </div>
        </div>

        <div>${linkedRows}</div>

        <div style="margin-top:16px">
          <label for="ds-guardian-select" style="display:block;margin-bottom:8px;font-weight:600">Hubungkan dengan akun Wali</label>
          <select id="ds-guardian-select"
            style="width:100%;padding:11px;border:1px solid #d1d5db;border-radius:10px;background:transparent"
            ${data.available.length ? "" : "disabled"}>
            <option value="">${data.available.length ? "Pilih akun Wali" : "Tidak ada akun Wali aktif yang tersedia"}</option>
            ${availableOptions}
          </select>

          <button type="button" id="ds-guardian-link" ${data.available.length ? "" : "disabled"}
            style="margin-top:10px;padding:10px 16px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:600;cursor:pointer;opacity:${data.available.length ? "1" : "0.5"}">
            <i data-lucide="link" style="width:16px;height:16px;vertical-align:middle"></i> Hubungkan Wali
          </button>
        </div>
      </section>`;
  },

  async linkGuardian(studentId) {
    if (window.App?.currentUser?.role !== "admin") return;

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
      const { data: guardian, error: guardianError } = await window.db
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

      const { data: existing, error: existingError } = await window.db
        .from("student_guardians")
        .select("guardian_profile_id")
        .eq("student_id", studentId)
        .eq("guardian_profile_id", guardianId)
        .maybeSingle();

      if (existingError) throw existingError;
      if (existing) throw new Error("Akun Wali tersebut sudah terhubung.");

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

      window.App.showNotice("Gagal menghubungkan akun Wali.\n\n" + (error.message || "Terjadi kesalahan."), {
        title: "Gagal",
        type: "error"
      });

      if (button) {
        button.disabled = false;
        button.innerHTML = `<i data-lucide="link"></i> Hubungkan Wali`;
        this.refreshIcons();
      }
    }
  },

  async unlinkGuardian(studentId, guardianId, guardianName) {
    if (window.App?.currentUser?.role !== "admin") return;

    const confirmed = window.confirm(
      `Lepaskan hubungan akun Wali "${guardianName}" dari santri ini?\n\nAkun Wali dan data santri tidak akan dihapus.`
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
      console.error("Gagal melepas Wali:", error);

      window.App.showNotice("Gagal melepas hubungan akun Wali.\n\n" + (error.message || "Terjadi kesalahan."), {
        title: "Gagal",
        type: "error"
      });
    }
  }

});
