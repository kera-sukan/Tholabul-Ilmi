/* =========================================
   THOLABUL ILMI V2
   MODUL JADWAL KEGIATAN
   COMPACT PREMIUM UI + MULTI HARI
   GROUP SERIES + SUPABASE CRUD
   ADMIN + GURU
========================================= */

window.Jadwal = {

  groups: [],
  students: [],
  schedules: [],
  holidays: [],
  participants: [],
  teachers: [],

  selectedGroupId: "",
  editingId: null,
  holidaySeriesId: null,
  saving: false,

  days: [
    "Minggu", "Senin", "Selasa", "Rabu",
    "Kamis", "Jumat", "Sabtu"
  ],

  // ===================================
  // UTILITAS
  // ===================================

  escape(value) {
    return window.App?.escapeHTML
      ? App.escapeHTML(String(value ?? ""))
      : String(value ?? "").replace(/[&<>"']/g, c => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        })[c]);
  },

  today() {
    const d = new Date();
    const offset = d.getTimezoneOffset();

    return new Date(d.getTime() - offset * 60000)
      .toISOString().slice(0, 10);
  },

  formatDate(value) {
    if (!value) return "-";

    return new Date(value + "T00:00:00")
      .toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
  },

  formatTime(value) {
    return String(value || "").slice(0, 5);
  },

  isAdmin() {
    return window.App?.currentUser?.role === "admin";
  },

  canAccess() {
    const role = window.App?.currentUser?.role;
    return role === "admin" || role === "teacher";
  },

  makeUUID() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }

    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    return [...bytes].map((b, i) => {
      const hex = b.toString(16).padStart(2, "0");

      return [4, 6, 8, 10].includes(i)
        ? "-" + hex
        : hex;
    }).join("");
  },

  getSeriesKey(schedule) {
    return schedule.schedule_series_id || schedule.id;
  },

  getSeriesRows(key) {
    return this.schedules.filter(s =>
      this.getSeriesKey(s) === key
    );
  },

  getActiveDays(rows) {
    return [...new Set(
      rows
        .filter(s => s.schedule_type === "recurring" && s.is_active)
        .map(s => Number(s.day_of_week))
    )].sort((a, b) => a - b);
  },

  // ===================================
  // MEMUAT DATA
  // ===================================

  async render() {
    const container = document.getElementById("app-content");
    if (!container) return;

    if (!this.canAccess()) {
      container.innerHTML = `
        <div class="ti-schedule-empty">
          <strong>Akses Ditolak</strong>
          <span>Jadwal hanya dapat dikelola Admin dan Guru.</span>
        </div>
      `;
      return;
    }

    if (!window.db) {
      container.innerHTML = "<p>Koneksi database tidak tersedia.</p>";
      return;
    }

    container.innerHTML = `
      <div class="ti-schedule-loading">
        Memuat jadwal kegiatan...
      </div>
    `;

    try {
      const [groupResult, scheduleResult, holidayResult] =
        await Promise.all([

          window.db
            .from("learning_groups")
            .select("id,group_name,is_active")
            .eq("is_active", true)
            .order("group_name"),

          window.db
            .from("learning_schedules")
            .select("*")
            .order("created_at", { ascending: false }),

          window.db
            .from("schedule_holidays")
            .select("*")
            .order("holiday_date", { ascending: true })

        ]);

      if (groupResult.error) throw groupResult.error;
      if (scheduleResult.error) throw scheduleResult.error;
      if (holidayResult.error) throw holidayResult.error;

      this.groups = groupResult.data || [];
      this.schedules = scheduleResult.data || [];
      this.holidays = holidayResult.data || [];

      this.participants = [];
      this.students = [];

      if (
        !this.selectedGroupId ||
        !this.groups.some(g => g.id === this.selectedGroupId)
      ) {
        this.selectedGroupId = this.groups[0]?.id || "";
      }

      this.teachers = [];

      if (this.isAdmin()) {
        const result = await window.db
          .from("profiles")
          .select("id,full_name")
          .eq("role", "teacher")
          .eq("account_status", "active")
          .order("full_name");

        if (result.error) throw result.error;

        this.teachers = result.data || [];
      }

      this.renderContent();

    } catch (error) {
      console.error("Memuat jadwal:", error);

      container.innerHTML = `
        <div class="ti-schedule-error">
          <strong>Gagal memuat jadwal</strong>
          <p>${this.escape(error.message)}</p>
          <button onclick="Jadwal.render()">Coba Lagi</button>
        </div>
      `;
    }
  },

  // ===================================
  // TAMPILAN UTAMA
  // ===================================

  renderContent() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const filtered = this.schedules.filter(s =>
      !this.selectedGroupId ||
      s.group_id === this.selectedGroupId
    );

    const seriesMap = new Map();

    filtered.forEach(schedule => {
      const key = this.getSeriesKey(schedule);

      if (!seriesMap.has(key)) {
        seriesMap.set(key, []);
      }

      seriesMap.get(key).push(schedule);
    });

    const seriesList = [...seriesMap.entries()]
      .map(([key, rows]) => ({ key, rows }));

    container.innerHTML = `
      <div class="ti-schedule-page">

        <div class="ti-schedule-heading">
          <div>
            <h2>Jadwal Kegiatan</h2>
            <p>Atur kegiatan belajar setiap kelompok.</p>
          </div>

          <span class="ti-schedule-total">
            ${seriesList.length} Jadwal
          </span>
        </div>

        <div class="ti-schedule-filter">
          <label for="schedule-group-filter">
            Pilih Kelompok
          </label>

          <select id="schedule-group-filter"
            onchange="Jadwal.changeGroup(this.value)">

            ${this.groups.map(g => `
              <option value="${this.escape(g.id)}"
                ${g.id === this.selectedGroupId ? "selected" : ""}>
                ${this.escape(g.group_name)}
              </option>
            `).join("")}

          </select>
        </div>

        <button class="ti-schedule-create"
          onclick="Jadwal.openForm()">
          <i data-lucide="plus-circle"></i>
          Buat Jadwal Baru
        </button>

        <div class="ti-schedule-section-title">
          Daftar Jadwal
        </div>

        ${seriesList.length
          ? seriesList.map(item =>
              this.scheduleCard(item.key, item.rows)
            ).join("")
          : `
            <div class="ti-schedule-empty">
              <i data-lucide="calendar-days"></i>
              <strong>Belum ada jadwal</strong>
              <span>Buat jadwal kegiatan untuk kelompok ini.</span>
            </div>
          `
        }

        <div class="ti-schedule-form-area"
          id="ti-schedule-form-area"></div>

      </div>
    `;

    this.ensureStyles();
    this.refreshIcons();
  },

  changeGroup(id) {
    this.selectedGroupId = id;
    this.editingId = null;
    this.renderContent();
  },

  // ===================================
  // KARTU JADWAL - COMPACT
  // ===================================

  scheduleCard(key, rows) {
    const schedule = rows.find(s => s.is_active) || rows[0];

    const group = this.groups.find(
      g => g.id === schedule.group_id
    );

    const groupName = group?.group_name || "Kelompok";

    const activeRows = rows.filter(s => s.is_active);
    const inactiveRows = rows.filter(s => !s.is_active);

    const allActive = activeRows.length === rows.length;
    const allInactive = activeRows.length === 0;

    let statusLabel = "Aktif";

    if (allInactive) {
      statusLabel = "Nonaktif";
    } else if (!allActive) {
      statusLabel = "Sebagian aktif";
    }

    const holidayList = this.holidays.filter(h =>
      rows.some(s => s.id === h.schedule_id)
    );

    const typeLabel = {
      mengaji: "Mengaji",
      les: "Les",
      tambahan: "Kegiatan Tambahan",
      lainnya: "Lainnya"
    };

    const activeDays = this.getActiveDays(rows);

    const dayContent = schedule.schedule_type === "recurring"
      ? activeDays.length
        ? activeDays.map(day => `
            <span class="ti-schedule-day-badge">
              ${this.escape(this.days[day].slice(0, 3))}
            </span>
          `).join("")
        : `<span class="ti-schedule-no-day">Tidak ada hari aktif</span>`
      : `<span class="ti-schedule-date-badge">
           ${this.escape(this.formatDate(schedule.session_date))}
         </span>`;

    return `
      <article class="ti-schedule-card">

        <div class="ti-schedule-card-top">

          <div class="ti-schedule-card-heading">
            <span class="ti-schedule-type">
              ${schedule.schedule_type === "recurring"
                ? "JADWAL RUTIN"
                : "JADWAL TAMBAHAN"}
            </span>

            <h3>${this.escape(groupName)}</h3>

            <span class="ti-schedule-category">
              ${this.escape(typeLabel[schedule.activity_type] || "Lainnya")}
            </span>
          </div>

          <span class="ti-schedule-status ${
            allInactive ? "inactive" : "active"
          }">
            ${statusLabel}
          </span>

        </div>

        <div class="ti-schedule-details">

          <div class="ti-schedule-detail-block">
            <span class="ti-schedule-detail-label">HARI KEGIATAN</span>
            <div class="ti-schedule-day-list">
              ${dayContent}
            </div>
          </div>

          <div class="ti-schedule-detail-item">
            <i data-lucide="clock"></i>
            <strong>
              ${this.escape(this.formatTime(schedule.start_time))}
              – ${this.escape(this.formatTime(schedule.end_time))}
            </strong>
          </div>

          <div class="ti-schedule-detail-item">
            <i data-lucide="users"></i>
            <span>Seluruh anggota kelompok</span>
          </div>

          ${schedule.schedule_type === "recurring" && schedule.start_date ? `
            <div class="ti-schedule-detail-item">
              <i data-lucide="calendar-range"></i>
              <span>
                ${this.escape(this.formatDate(schedule.start_date))}
                ${schedule.end_date
                  ? " – " + this.escape(this.formatDate(schedule.end_date))
                  : ""}
              </span>
            </div>
          ` : ""}

          ${inactiveRows.length && schedule.schedule_type === "recurring" ? `
            <div class="ti-schedule-detail-item ti-schedule-muted">
              <i data-lucide="calendar-minus"></i>
              <span>${inactiveRows.length} hari dinonaktifkan</span>
            </div>
          ` : ""}

        </div>

        ${schedule.notes ? `
          <div class="ti-schedule-notes">
            <strong>Catatan</strong>
            <span>${this.escape(schedule.notes)}</span>
          </div>
        ` : ""}

        <div class="ti-schedule-actions">

          <button onclick="Jadwal.openForm('${key}')">
            <i data-lucide="pencil"></i> Edit
          </button>

          <button onclick="Jadwal.openHoliday('${key}')">
            <i data-lucide="calendar-x"></i> Atur Libur
          </button>

          <button onclick="Jadwal.toggleActive('${key}')">
            <i data-lucide="power"></i>
            ${allInactive ? "Aktifkan" : "Nonaktifkan"}
          </button>

          <button class="danger"
            onclick="Jadwal.deleteSchedule('${key}')">
            <i data-lucide="trash-2"></i> Hapus
          </button>

        </div>

        ${holidayList.length ? `
          <div class="ti-schedule-holidays">
            <strong>Libur / Pembatalan</strong>

            ${holidayList.map(h => `
              <div class="ti-schedule-holiday-row">
                <span>
                  ${this.escape(this.formatDate(h.holiday_date))}
                  · ${h.holiday_type === "libur" ? "Libur" : "Dibatalkan"}
                  ${h.reason ? " — " + this.escape(h.reason) : ""}
                </span>

                <button onclick="Jadwal.deleteHoliday('${h.id}')"
                  title="Hapus catatan libur">
                  <i data-lucide="x"></i>
                </button>
              </div>
            `).join("")}

          </div>
        ` : ""}

      </article>
    `;
  },

  // ===================================
  // FORM TAMBAH / EDIT
  // ===================================

  openForm(key = null) {
    if (!this.groups.length) {
      window.App.showNotice("Belum ada kelompok aktif.");
      return;
    }

    this.editingId = key;

    const rows = key ? this.getSeriesRows(key) : [];
    const schedule = rows.find(s => s.is_active) || rows[0] || null;

    if (key && !schedule) {
      window.App.showNotice("Jadwal tidak ditemukan.");
      return;
    }

    const groupId = schedule?.group_id || this.selectedGroupId;

    const selectedDays = schedule?.schedule_type === "recurring"
      ? this.getActiveDays(rows)
      : [new Date().getDay()];

    const area = document.getElementById("ti-schedule-form-area");
    if (!area) return;

    area.innerHTML = `
      <section class="ti-schedule-form">

        <div class="ti-schedule-form-heading">
          <h3>${schedule ? "Edit Jadwal" : "Buat Jadwal Baru"}</h3>
          <button onclick="Jadwal.closeForm()" aria-label="Tutup">×</button>
        </div>

        <form id="ti-schedule-form">

          <label>Kelompok Kegiatan</label>
          <select name="group_id" required>
            ${this.groups.map(g => `
              <option value="${this.escape(g.id)}"
                ${g.id === groupId ? "selected" : ""}>
                ${this.escape(g.group_name)}
              </option>
            `).join("")}
          </select>

          <div class="ti-schedule-auto-name">
            <i data-lucide="info"></i>
            <span>Nama kegiatan otomatis mengikuti nama kelompok yang dipilih.</span>
          </div>

          <label>Jenis Kegiatan</label>
          <select name="activity_type">
            ${[
              ["mengaji", "Mengaji"],
              ["les", "Les"],
              ["tambahan", "Kegiatan Tambahan"],
              ["lainnya", "Lainnya"]
            ].map(([value, label]) => `
              <option value="${value}"
                ${schedule?.activity_type === value ? "selected" : ""}>
                ${label}
              </option>
            `).join("")}
          </select>

          <label>Jenis Jadwal</label>
          <select name="schedule_type" id="schedule-type"
            onchange="Jadwal.changeScheduleType(this.value)">

            <option value="recurring"
              ${!schedule || schedule.schedule_type === "recurring" ? "selected" : ""}>
              Jadwal Rutin
            </option>

            <option value="one_time"
              ${schedule?.schedule_type === "one_time" ? "selected" : ""}>
              Jadwal Tambahan / Satu Kali
            </option>

          </select>

          <div id="schedule-recurring-fields"
            style="${schedule?.schedule_type === "one_time" ? "display:none" : ""}">

            <label>Pilih Hari Kegiatan</label>

            <div class="ti-schedule-days">
              ${this.days.map((day, index) => `
                <label class="ti-schedule-day-option">
                  <input type="checkbox"
                    name="days"
                    value="${index}"
                    ${selectedDays.includes(index) ? "checked" : ""}>
                  <span>${day}</span>
                </label>
              `).join("")}
            </div>

            <small>
              Centang satu atau beberapa hari untuk jadwal rutin.
            </small>

            <label>Berlaku Mulai (opsional)</label>
            <input type="date" name="start_date"
              value="${this.escape(schedule?.start_date || "")}">

            <label>Berlaku Sampai (opsional)</label>
            <input type="date" name="end_date"
              value="${this.escape(schedule?.end_date || "")}">

          </div>

          <div id="schedule-onetime-fields"
            style="${schedule?.schedule_type === "one_time" ? "" : "display:none"}">

            <label>Tanggal Kegiatan</label>
            <input type="date" name="session_date"
              value="${this.escape(schedule?.session_date || this.today())}">

          </div>

          <div class="ti-schedule-time-grid">
            <div>
              <label>Jam Mulai</label>
              <input type="time" name="start_time"
                value="${this.escape(this.formatTime(schedule?.start_time) || "16:00")}"
                required>
            </div>

            <div>
              <label>Jam Selesai</label>
              <input type="time" name="end_time"
                value="${this.escape(this.formatTime(schedule?.end_time) || "17:00")}"
                required>
            </div>
          </div>

          <div class="ti-schedule-group-info">
            <i data-lucide="users"></i>
            <div>
              <strong>Peserta otomatis dari kelompok</strong>
              <span>Semua santri aktif dalam kelompok ini akan menjadi peserta jadwal.</span>
            </div>
          </div>

          ${this.isAdmin() ? `
            <label>Guru Penanggung Jawab (opsional)</label>
            <select name="teacher_id">
              <option value="">Belum ditentukan</option>

              ${this.teachers.map(t => `
                <option value="${this.escape(t.id)}"
                  ${schedule?.teacher_id === t.id ? "selected" : ""}>
                  ${this.escape(t.full_name)}
                </option>
              `).join("")}

            </select>
          ` : ""}

          <label>Catatan (opsional)</label>
          <textarea name="notes" rows="3"
            placeholder="Keterangan kegiatan...">${this.escape(schedule?.notes || "")}</textarea>

          <button type="submit" id="schedule-save-button">
            <i data-lucide="save"></i>
            ${schedule ? "Simpan Perubahan" : "Simpan Jadwal"}
          </button>

          <button type="button" class="ti-schedule-cancel"
            onclick="Jadwal.closeForm()">
            Batal
          </button>

        </form>
      </section>
    `;

    this.refreshIcons();

    document.getElementById("ti-schedule-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.saveSchedule();
      });

    area.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  changeScheduleType(type) {
    const recurring = document.getElementById("schedule-recurring-fields");
    const oneTime = document.getElementById("schedule-onetime-fields");

    if (recurring) {
      recurring.style.display = type === "recurring" ? "" : "none";
    }

    if (oneTime) {
      oneTime.style.display = type === "one_time" ? "" : "none";
    }
  },

  closeForm() {
    this.editingId = null;
    this.holidaySeriesId = null;

    const area = document.getElementById("ti-schedule-form-area");
    if (area) area.innerHTML = "";
  },

  // ===================================
  // SIMPAN JADWAL
  // ===================================

  async saveSchedule() {
    if (this.saving) return;

    const form = document.getElementById("ti-schedule-form");
    if (!form) return;

    const data = new FormData(form);

    const groupId = data.get("group_id");
    const selectedGroup = this.groups.find(g => g.id === groupId);
    const type = data.get("schedule_type");

    const startTime = data.get("start_time");
    const endTime = data.get("end_time");

    if (!groupId || !selectedGroup) {
      window.App.showNotice("Silakan pilih kelompok kegiatan.");
      return;
    }

    if (!startTime || !endTime || endTime <= startTime) {
      window.App.showNotice("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    const selectedDays = data.getAll("days")
      .map(Number)
      .filter(day => Number.isInteger(day) && day >= 0 && day <= 6);

    const sessionDate = data.get("session_date");

    if (type === "recurring" && !selectedDays.length) {
      window.App.showNotice("Centang minimal satu hari kegiatan.");
      return;
    }

    if (type === "one_time" && !sessionDate) {
      window.App.showNotice("Tanggal kegiatan wajib diisi.");
      return;
    }

    const startDate = data.get("start_date") || null;
    const endDate = data.get("end_date") || null;

    if (startDate && endDate && endDate < startDate) {
      window.App.showNotice("Tanggal akhir tidak boleh sebelum tanggal mulai.");
      return;
    }

    const existingRows = this.editingId
      ? this.getSeriesRows(this.editingId)
      : [];

    const existingSchedule = existingRows.find(s => s.is_active)
      || existingRows[0]
      || null;

    const currentUser = window.App.currentUser;

    const commonPayload = {
      title: selectedGroup.group_name,
      group_id: groupId,
      activity_type: data.get("activity_type"),
      participant_mode: "group",
      start_time: startTime,
      end_time: endTime,

      teacher_id: this.isAdmin()
        ? (data.get("teacher_id") || null)
        : currentUser.id,

      notes: String(data.get("notes") || "").trim() || null
    };

    if (!this.editingId) {
      commonPayload.created_by = currentUser.id;
    }

    this.saving = true;

    const button = document.getElementById("schedule-save-button");

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    try {

      if (type === "recurring") {

        const seriesId =
          existingSchedule?.schedule_series_id ||
          this.makeUUID();

        const selectedSet = new Set(selectedDays);

        const recurringPayload = {
          ...commonPayload,
          schedule_type: "recurring",
          schedule_series_id: seriesId,
          session_date: null,
          start_date: startDate,
          end_date: endDate
        };

        for (const day of selectedDays) {

          const existingDay = existingRows.find(s =>
            s.schedule_type === "recurring" &&
            Number(s.day_of_week) === day
          );

          const payload = {
            ...recurringPayload,
            day_of_week: day,
            is_active: true
          };

          if (existingDay) {

            const result = await window.db
              .from("learning_schedules")
              .update(payload)
              .eq("id", existingDay.id);

            if (result.error) throw result.error;

          } else {

            const result = await window.db
              .from("learning_schedules")
              .insert(payload);

            if (result.error) throw result.error;
          }
        }

        for (const oldRow of existingRows) {

          if (
            oldRow.schedule_type !== "recurring" ||
            selectedSet.has(Number(oldRow.day_of_week))
          ) {
            continue;
          }

          if (oldRow.is_active) {
            const result = await window.db
              .from("learning_schedules")
              .update({
                is_active: false,
                schedule_series_id: seriesId
              })
              .eq("id", oldRow.id);

            if (result.error) throw result.error;
          }
        }

      } else {

        const oneTimePayload = {
          ...commonPayload,
          schedule_type: "one_time",
          schedule_series_id: null,
          day_of_week: null,
          session_date: sessionDate,
          start_date: null,
          end_date: null,
          is_active: true
        };

        if (existingSchedule) {

          const result = await window.db
            .from("learning_schedules")
            .update(oneTimePayload)
            .eq("id", existingSchedule.id);

          if (result.error) throw result.error;

          const otherRows = existingRows.filter(
            s => s.id !== existingSchedule.id
          );

          for (const row of otherRows) {
            if (!row.is_active) continue;

            const result = await window.db
              .from("learning_schedules")
              .update({ is_active: false })
              .eq("id", row.id);

            if (result.error) throw result.error;
          }

        } else {

          const result = await window.db
            .from("learning_schedules")
            .insert({
              ...oneTimePayload,
              created_by: currentUser.id
            });

          if (result.error) throw result.error;
        }
      }

      this.editingId = null;

      window.App.showNotice("Jadwal berhasil disimpan.");

      await this.render();

    } catch (error) {
      console.error("Simpan jadwal:", error);

      window.App.showNotice(
        "Gagal menyimpan jadwal.\n\n" +
        (error.message || "Terjadi kesalahan.")
      );

      if (button) {
        button.disabled = false;
        button.textContent = "Coba Simpan Lagi";
      }

    } finally {
      this.saving = false;
    }
  },

  // ===================================
  // AKTIF / NONAKTIF
  // ===================================

  async toggleActive(key) {
    const rows = this.getSeriesRows(key);
    if (!rows.length) return;

    const activeRows = rows.filter(s => s.is_active);
    const nextStatus = activeRows.length === 0;

    if (!(await window.TIUI.confirm(
      nextStatus
        ? "Aktifkan kembali seluruh hari dalam jadwal ini?"
        : "Nonaktifkan seluruh hari dalam jadwal ini?"
    ))) return;

    try {
      const { error } = await window.db
        .from("learning_schedules")
        .update({ is_active: nextStatus })
        .in("id", rows.map(s => s.id));

      if (error) throw error;

      await this.render();

    } catch (error) {
      window.App.showNotice("Gagal mengubah status jadwal: " + error.message);
    }
  },

  // ===================================
  // HAPUS JADWAL
  // ===================================

  async deleteSchedule(key) {
    const rows = this.getSeriesRows(key);
    if (!rows.length) return;

    const ids = rows.map(s => s.id);

    if (!(await window.TIUI.confirm(
      "Hapus seluruh rangkaian jadwal ini?\n\n" +
      "Jadwal yang memiliki riwayat absensi atau libur " +
      "tidak dapat dihapus agar data historis tetap aman."
    ))) return;

    try {

      const attendanceResult = await window.db
        .from("attendance_records")
        .select("id")
        .in("schedule_id", ids)
        .limit(1);

      if (attendanceResult.error) throw attendanceResult.error;

      if (attendanceResult.data?.length) {
        window.App.showNotice(
          "Jadwal tidak dapat dihapus karena sudah memiliki " +
          "riwayat absensi.\n\nSilakan nonaktifkan jadwal."
        );
        return;
      }

      const holidayResult = await window.db
        .from("schedule_holidays")
        .select("id")
        .in("schedule_id", ids)
        .limit(1);

      if (holidayResult.error) throw holidayResult.error;

      if (holidayResult.data?.length) {
        window.App.showNotice(
          "Jadwal tidak dapat dihapus karena sudah memiliki " +
          "catatan libur atau pembatalan.\n\nSilakan nonaktifkan jadwal."
        );
        return;
      }

      const { error } = await window.db
        .from("learning_schedules")
        .delete()
        .in("id", ids);

      if (error) throw error;

      window.App.showNotice("Rangkaian jadwal berhasil dihapus.");

      await this.render();

    } catch (error) {
      console.error("Hapus jadwal:", error);
      window.App.showNotice("Gagal menghapus jadwal: " + error.message);
    }
  },

  // ===================================
  // LIBUR / PEMBATALAN
  // ===================================

  openHoliday(key) {
    const rows = this.getSeriesRows(key);
    if (!rows.length) return;

    this.holidaySeriesId = key;

    const schedule = rows.find(s => s.is_active) || rows[0];

    const group = this.groups.find(
      g => g.id === schedule.group_id
    );

    const area = document.getElementById("ti-schedule-form-area");
    if (!area) return;

    area.innerHTML = `
      <section class="ti-schedule-form">

        <div class="ti-schedule-form-heading">
          <h3>Atur Libur / Pembatalan</h3>
          <button onclick="Jadwal.closeForm()">×</button>
        </div>

        <p>${this.escape(group?.group_name || "Kelompok")}</p>

        <form id="ti-holiday-form">

          <label>Tanggal</label>
          <input type="date" name="holiday_date"
            value="${this.today()}" required>

          <label>Jenis</label>
          <select name="holiday_type">
            <option value="libur">Libur</option>
            <option value="dibatalkan">Kegiatan Dibatalkan</option>
          </select>

          <label>Alasan / Keterangan</label>
          <textarea name="reason" rows="3"
            placeholder="Contoh: Guru berhalangan hadir"></textarea>

          <button type="submit">
            <i data-lucide="calendar-x"></i>
            Simpan Libur
          </button>

          <button type="button" class="ti-schedule-cancel"
            onclick="Jadwal.closeForm()">
            Batal
          </button>

        </form>

      </section>
    `;

    this.refreshIcons();

    document.getElementById("ti-holiday-form")
      ?.addEventListener("submit", event => {
        event.preventDefault();
        this.saveHoliday(key);
      });

    area.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  async saveHoliday(key) {
    const form = document.getElementById("ti-holiday-form");
    if (!form) return;

    const data = new FormData(form);
    const holidayDate = data.get("holiday_date");

    const rows = this.getSeriesRows(key);

    if (!rows.length) {
      window.App.showNotice("Jadwal tidak ditemukan.");
      return;
    }

    let targetSchedule;

    const schedule = rows.find(s => s.is_active) || rows[0];

    if (schedule.schedule_type === "one_time") {

      if (schedule.session_date !== holidayDate) {
        window.App.showNotice("Tanggal libur harus sama dengan tanggal jadwal tambahan.");
        return;
      }

      targetSchedule = schedule;

    } else {

      const weekday = new Date(
        holidayDate + "T00:00:00"
      ).getDay();

      targetSchedule = rows.find(s =>
        s.schedule_type === "recurring" &&
        Number(s.day_of_week) === weekday &&
        s.is_active
      );

      if (!targetSchedule) {
        window.App.showNotice(
          "Tanggal tersebut bukan hari aktif dalam jadwal ini.\n\n" +
          "Silakan pilih tanggal yang sesuai dengan hari jadwal."
        );
        return;
      }
    }

    try {
      const { error } = await window.db
        .from("schedule_holidays")
        .insert({
          schedule_id: targetSchedule.id,
          holiday_date: holidayDate,
          holiday_type: data.get("holiday_type"),
          reason: String(data.get("reason") || "").trim() || null,
          created_by: window.App.currentUser.id
        });

      if (error) throw error;

      this.holidaySeriesId = null;

      window.App.showNotice("Libur kegiatan berhasil disimpan.");

      await this.render();

    } catch (error) {
      window.App.showNotice("Gagal menyimpan libur: " + error.message);
    }
  },

  async deleteHoliday(id) {
    if (!(await window.TIUI.confirm("Hapus catatan libur ini?", { danger: true, confirmText: "Ya, hapus" }))) return;

    try {
      const { error } = await window.db
        .from("schedule_holidays")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await this.render();

    } catch (error) {
      window.App.showNotice("Gagal menghapus catatan: " + error.message);
    }
  },

  // ===================================
  // ICON
  // ===================================

  refreshIcons() {
    if (window.App?.refreshIcons) {
      App.refreshIcons();
    }
  },

  // ===================================
  // CSS - COMPACT PREMIUM UI
  // ===================================

  ensureStyles() {
    if (document.getElementById("ti-schedule-styles")) return;

    const style = document.createElement("style");
    style.id = "ti-schedule-styles";

    style.textContent = `

      .ti-schedule-page {
        padding:5px 0 25px;
        color:#1c2b43;
      }

      .ti-schedule-heading {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:8px;
        margin-bottom:13px;
      }

      .ti-schedule-heading h2 {
        margin:0;
        font-size:20px;
        font-weight:800;
      }

      .ti-schedule-heading p {
        margin:4px 0 0;
        color:#8995a8;
        font-size:11px;
      }

      .ti-schedule-total {
        padding:6px 9px;
        border-radius:8px;
        background:#edf3ff;
        color:#246bfd;
        font-size:10px;
        font-weight:800;
        white-space:nowrap;
      }

      .ti-schedule-filter {
        display:flex;
        flex-direction:column;
        gap:5px;
        margin-bottom:9px;
      }

      .ti-schedule-filter label,
      .ti-schedule-form label {
        display:block;
        margin:10px 0 5px;
        color:#53627a;
        font-size:11px;
        font-weight:750;
      }

      .ti-schedule-filter select,
      .ti-schedule-form input,
      .ti-schedule-form select,
      .ti-schedule-form textarea {
        width:100%;
        min-height:40px;
        box-sizing:border-box;
        padding:9px 11px;
        border:1px solid #dfe5ed;
        border-radius:9px;
        outline:none;
        background:#fff;
        color:#263650;
        font-family:inherit;
        font-size:12px;
      }

      .ti-schedule-form textarea {
        min-height:75px;
        resize:vertical;
      }

      .ti-schedule-form input:focus,
      .ti-schedule-form select:focus,
      .ti-schedule-form textarea:focus {
        border-color:#246bfd;
      }

      .ti-schedule-create {
        width:100%;
        min-height:42px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        margin:9px 0 17px;
        border:0;
        border-radius:10px;
        background:#246bfd;
        color:white;
        font-family:inherit;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
      }

      .ti-schedule-section-title {
        margin-bottom:9px;
        font-size:13px;
        font-weight:800;
      }

      /* KARTU JADWAL */

      .ti-schedule-card {
        padding:12px;
        margin-bottom:10px;
        border:1px solid #e8edf5;
        border-radius:14px;
        background:#fff;
        box-shadow:0 2px 9px rgba(30,55,90,.035);
      }

      .ti-schedule-card-top {
        display:flex;
        justify-content:space-between;
        align-items:flex-start;
        gap:8px;
      }

      .ti-schedule-card-heading {
        min-width:0;
      }

      .ti-schedule-type {
        color:#246bfd;
        font-size:8px;
        font-weight:800;
        letter-spacing:.6px;
      }

      .ti-schedule-card h3 {
        margin:4px 0 5px;
        color:#1c2b43;
        font-size:15px;
        font-weight:800;
        line-height:1.3;
      }

      .ti-schedule-category {
        display:inline-flex;
        align-items:center;
        padding:4px 7px;
        border-radius:6px;
        background:#eff4ff;
        color:#246bfd;
        font-size:9px;
        font-weight:750;
      }

      .ti-schedule-status {
        padding:5px 7px;
        border-radius:7px;
        font-size:8px;
        font-weight:800;
        white-space:nowrap;
      }

      .ti-schedule-status.active {
        background:#eaf8ef;
        color:#21834b;
      }

      .ti-schedule-status.inactive {
        background:#f1f2f4;
        color:#7c8796;
      }

      /* DETAIL JADWAL */

      .ti-schedule-details {
        display:flex;
        flex-direction:column;
        gap:8px;
        margin-top:10px;
        padding:10px 0;
        border-top:1px solid #edf0f4;
        border-bottom:1px solid #edf0f4;
      }

      .ti-schedule-details .ti-schedule-detail-block {
        display:flex;
        flex-direction:column;
        align-items:flex-start;
        gap:6px;
      }

      .ti-schedule-detail-label {
        color:#98a3b3;
        font-size:8px;
        font-weight:800;
        letter-spacing:.5px;
      }

      .ti-schedule-details .ti-schedule-day-list {
        display:flex;
        flex-direction:row;
        flex-wrap:wrap;
        gap:5px;
      }

      .ti-schedule-day-badge {
        min-width:32px;
        padding:5px 8px;
        border-radius:7px;
        background:#edf3ff;
        color:#246bfd;
        text-align:center;
        font-size:9px;
        font-weight:800;
      }

      .ti-schedule-date-badge {
        padding:5px 8px;
        border-radius:7px;
        background:#edf3ff;
        color:#246bfd;
        font-size:10px;
        font-weight:750;
      }

      .ti-schedule-no-day {
        color:#a0a8b5;
        font-size:10px;
      }

      .ti-schedule-details .ti-schedule-detail-item {
        display:flex;
        flex-direction:row;
        align-items:center;
        gap:8px;
        color:#64738a;
        font-size:10px;
        line-height:1.35;
      }

      .ti-schedule-detail-item strong {
        color:#263650;
        font-size:12px;
        font-weight:800;
      }

      .ti-schedule-detail-item i {
        width:14px;
        height:14px;
        flex-shrink:0;
        color:#8b9ab0;
      }

      .ti-schedule-details .ti-schedule-muted {
        color:#a0a8b5;
      }

      /* CATATAN */

      .ti-schedule-notes {
        display:flex;
        flex-direction:column;
        gap:3px;
        margin-top:9px;
        padding:9px 10px;
        border-radius:9px;
        background:#f7f9fc;
        color:#738198;
        font-size:10px;
        line-height:1.5;
      }

      .ti-schedule-notes strong {
        color:#53627a;
        font-size:10px;
      }

      /* TOMBOL AKSI - SELALU 2 KOLOM */

      .ti-schedule-actions {
        display:grid !important;
        grid-template-columns:repeat(2,minmax(0,1fr)) !important;
        grid-auto-flow:row !important;
        gap:6px !important;
        width:100% !important;
        margin-top:10px !important;
      }

      .ti-schedule-actions button {
        width:100% !important;
        min-width:0 !important;
        min-height:33px !important;
        box-sizing:border-box !important;
        display:flex !important;
        flex-direction:row !important;
        align-items:center !important;
        justify-content:center !important;
        gap:5px !important;
        padding:5px 6px !important;
        border:1px solid #e8edf5 !important;
        border-radius:8px !important;
        background:#f9fafc !important;
        color:#53627a !important;
        font-family:inherit !important;
        font-size:10px !important;
        font-weight:700 !important;
        line-height:1.2 !important;
        white-space:nowrap !important;
        cursor:pointer;
      }

      .ti-schedule-actions button.danger {
        color:#d94b52 !important;
        background:#fff6f6 !important;
        border-color:#f8e3e3 !important;
      }

      .ti-schedule-actions button i {
        width:13px !important;
        height:13px !important;
        flex-shrink:0;
      }

      /* LIBUR */

      .ti-schedule-holidays {
        margin-top:10px;
        padding-top:9px;
        border-top:1px solid #edf0f4;
      }

      .ti-schedule-holidays > strong {
        font-size:10px;
      }

      .ti-schedule-holiday-row {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:7px;
        padding:6px 0;
        color:#7c8798;
        font-size:9px;
      }

      .ti-schedule-holiday-row button {
        width:25px;
        height:25px;
        display:flex;
        align-items:center;
        justify-content:center;
        flex-shrink:0;
        border:0;
        border-radius:6px;
        background:#fff5f5;
        color:#d94b52;
      }

      .ti-schedule-holiday-row button i {
        width:15px;
        height:15px;
      }

      /* FORM */

      .ti-schedule-form {
        margin-top:16px;
        padding:15px;
        border:1px solid #e4eaf3;
        border-radius:14px;
        background:#fff;
      }

      .ti-schedule-form-heading {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        margin-bottom:12px;
      }

      .ti-schedule-form-heading h3 {
        margin:0;
        font-size:15px;
      }

      .ti-schedule-form-heading button {
        border:0;
        background:transparent;
        color:#8995a8;
        font-size:23px;
      }

      .ti-schedule-days {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:7px;
        margin-top:7px;
      }

      .ti-schedule-day-option {
        display:flex !important;
        align-items:center;
        gap:8px;
        min-height:39px;
        box-sizing:border-box;
        margin:0 !important;
        padding:8px 10px;
        border:1px solid #e2e8f0;
        border-radius:9px;
        background:#fff;
        color:#53627a;
        cursor:pointer;
      }

      .ti-schedule-day-option:has(input:checked) {
        border-color:#246bfd;
        background:#f0f5ff;
        color:#246bfd;
      }

      .ti-schedule-day-option input {
        width:16px !important;
        min-height:16px !important;
        height:16px;
        margin:0;
        padding:0;
        accent-color:#246bfd;
      }

      .ti-schedule-day-option span {
        font-size:10px;
        font-weight:750;
      }

      .ti-schedule-group-info {
        display:flex;
        align-items:flex-start;
        gap:9px;
        margin-top:15px;
        padding:11px;
        border:1px solid #dce8ff;
        border-radius:10px;
        background:#f4f7ff;
        color:#246bfd;
      }

      .ti-schedule-group-info > i {
        width:17px;
        height:17px;
        flex-shrink:0;
      }

      .ti-schedule-group-info div {
        display:flex;
        flex-direction:column;
        gap:3px;
      }

      .ti-schedule-group-info strong {
        font-size:10px;
      }

      .ti-schedule-group-info span {
        color:#6f7f99;
        font-size:9px;
        line-height:1.5;
      }

      .ti-schedule-auto-name {
        display:flex;
        align-items:flex-start;
        gap:7px;
        margin-top:8px;
        padding:9px 10px;
        border-radius:8px;
        background:#f3f7ff;
        color:#6c7c96;
        font-size:9px;
        line-height:1.5;
      }

      .ti-schedule-auto-name i {
        width:14px;
        height:14px;
        flex-shrink:0;
        color:#246bfd;
      }

      .ti-schedule-form form > button[type="submit"] {
        width:100%;
        min-height:43px;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:7px;
        margin-top:16px;
        border:0;
        border-radius:9px;
        background:#246bfd;
        color:white;
        font-family:inherit;
        font-size:11px;
        font-weight:800;
      }

      .ti-schedule-form .ti-schedule-cancel {
        width:100%;
        min-height:39px;
        margin-top:7px;
        border:0;
        border-radius:9px;
        background:#f1f4f8;
        color:#64738a;
        font-family:inherit;
        font-size:10px;
        font-weight:700;
      }

      .ti-schedule-form small {
        display:block;
        margin-top:7px;
        color:#8995a8;
        font-size:9px;
        line-height:1.5;
      }

      .ti-schedule-time-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:9px;
      }

      .ti-schedule-time-grid label {
        margin-top:12px;
      }

      /* STATUS KOSONG / LOADING / ERROR */

      .ti-schedule-empty,
      .ti-schedule-loading,
      .ti-schedule-error {
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:9px;
        padding:25px 15px;
        border:1px solid #e8edf5;
        border-radius:14px;
        background:white;
        color:#8995a8;
        text-align:center;
        font-size:10px;
      }

      .ti-schedule-empty strong,
      .ti-schedule-error strong {
        color:#53627a;
        font-size:12px;
      }

      .ti-schedule-empty i {
        width:27px;
        height:27px;
      }

      .ti-schedule-error p {
        overflow-wrap:anywhere;
      }

      /* HP KECIL
         Tombol tetap 2 kolom.
      */

      @media(max-width:380px) {

        .ti-schedule-card {
          padding:10px;
        }

        .ti-schedule-actions {
          grid-template-columns:repeat(2,minmax(0,1fr)) !important;
        }

        .ti-schedule-actions button {
          min-height:32px !important;
          font-size:9px !important;
          gap:4px !important;
        }

        .ti-schedule-actions button i {
          width:12px !important;
          height:12px !important;
        }

        .ti-schedule-days {
          grid-template-columns:repeat(2,minmax(0,1fr));
        }
      }

    `;

    document.head.appendChild(style);
  }

};
