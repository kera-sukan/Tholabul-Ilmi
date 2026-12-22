
/* =========================================================
   THOLABUL ILMI V2
   MODUL PENILAIAN AL-QUR'AN
   Mushaf + Juz Amma
========================================================= */
(function () {
  "use strict";

  const MODULE = "PenilaianQuran";
  const MATERIAL_QURAN = 3;
  const STREAM_MENGAJI = 1;

  const state = {
    students: [],
    surahs: [],
    positions: {
      mushaf: {},
      juz_amma: {}
    },
    selectedStudentId: "",
    readingSource: "mushaf",
    busy: false
  };

  function db() {
    return window.db || window.supabaseClient || null;
  }

  function currentUser() {
    return (window.App && window.App.currentUser) ||
      (window.Auth && window.Auth.currentUser) || null;
  }

  function container() {
    return document.getElementById("app-content");
  }

  function notify(message, type) {
    if (window.App && typeof window.App.showNotice === "function") {
      window.App.showNotice(message, {
        title: type === "error"
          ? "Terjadi Kesalahan"
          : "Penilaian Al-Qur'an",
        type: type || "info"
      });
    } else {
      alert(message);
    }
  }

  function refreshIcons() {
    if (window.lucide &&
        typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/[&<>"']/g, function (c) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[c];
      });
  }

  function today() {
    const d = new Date();
    const offset = d.getTimezoneOffset();

    return new Date(
      d.getTime() - offset * 60000
    ).toISOString().slice(0, 10);
  }

  function surahByNumber(number) {
    return state.surahs.find(
      s => Number(s.surah_number) === Number(number)
    );
  }

  function surahLabel(number) {
    const s = surahByNumber(number);

    return s
      ? `${s.name_latin || "Surah"} (${number})`
      : `Surah ${number}`;
  }

  function getPosition() {
    const map = state.positions[state.readingSource] || {};

    return map[state.selectedStudentId] || null;
  }

  function roleAllowed() {
    const user = currentUser();

    return !!user &&
      ["admin", "guru"].includes(
        String(user.role || "").toLowerCase()
      );
  }

  /* =====================================================
     LOAD DATA SANTRI
  ===================================================== */

  async function loadStudents() {
    const client = db();

    if (!client) {
      throw new Error("Koneksi database belum tersedia.");
    }

    const assignment = await client
      .from("student_study_assignments")
      .select("student_id")
      .eq("material_id", MATERIAL_QURAN)
      .is("ended_at", null);

    if (assignment.error) throw assignment.error;

    const ids = [
      ...new Set(
        (assignment.data || [])
          .map(x => x.student_id)
          .filter(Boolean)
      )
    ];

    if (!ids.length) {
      state.students = [];
      return;
    }

    const [studentsResult, streamsResult] = await Promise.all([
      client.from("students")
        .select("id, student_number, full_name")
        .in("id", ids)
        .eq("status", "aktif")
        .order("full_name", { ascending: true }),

      client.from("student_curriculum_streams")
        .select("student_id")
        .in("student_id", ids)
        .eq("stream_id", STREAM_MENGAJI)
        .is("ended_at", null)
    ]);

    if (studentsResult.error) throw studentsResult.error;
    if (streamsResult.error) throw streamsResult.error;

    const activeStreamIds = new Set(
      (streamsResult.data || []).map(x => x.student_id)
    );

    state.students = (studentsResult.data || [])
      .filter(s => activeStreamIds.has(s.id));
  }

  /* =====================================================
     LOAD SURAH
  ===================================================== */

  async function loadSurahs() {
    const result = await db()
      .from("quran_surahs")
      .select(
        "surah_number, name_arabic, name_latin, ayah_count"
      )
      .order("surah_number", { ascending: true });

    if (result.error) throw result.error;

    state.surahs = result.data || [];
  }

  /* =====================================================
     LOAD POSISI MUSHAF DAN JUZ AMMA
  ===================================================== */

  async function loadPositions() {
    const client = db();
    const ids = state.students.map(s => s.id);

    state.positions = {
      mushaf: {},
      juz_amma: {}
    };

    if (!ids.length) return;

    const [mushaf, juz] = await Promise.all([
      client.from("student_quran_positions")
        .select(
          "student_id, surah_number, ayah_number, position_status"
        )
        .in("student_id", ids)
        .eq("position_status", "aktif"),

      client.from("student_juz_amma_positions")
        .select(
          "student_id, surah_number, ayah_number, position_status"
        )
        .in("student_id", ids)
        .eq("position_status", "aktif")
    ]);

    if (mushaf.error) throw mushaf.error;
    if (juz.error) throw juz.error;

    (mushaf.data || []).forEach(p => {
      state.positions.mushaf[p.student_id] = p;
    });

    (juz.data || []).forEach(p => {
      state.positions.juz_amma[p.student_id] = p;
    });
  }

  /* =====================================================
     CSS MATERIAL DESIGN 3
  ===================================================== */

  function injectStyles() {
    if (document.getElementById("ti-quran-assessment-style")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "ti-quran-assessment-style";

    style.textContent = `
      #app-content .ti-quran-page {
        max-width:760px;
        margin:0 auto;
        padding:16px 16px 110px;
        color:var(--ti-text,#17243a);
      }

      #app-content .ti-quran-back {
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:9px;
        min-height:42px;
        padding:0 16px;
        margin:0 0 18px;
        border:1px solid var(--ti-border,#dce4f0);
        border-radius:14px;
        background:var(--ti-surface,#fff);
        color:var(--ti-text,#26364d);
        font:700 13px/1 inherit;
        box-shadow:0 2px 7px rgba(24,48,85,.06);
        cursor:pointer;
        transition:background .18s,transform .18s,border-color .18s;
      }

      #app-content .ti-quran-back:hover {
        background:var(--ti-primary-soft,#eef4ff);
        border-color:var(--ti-primary,#1d63ed);
      }

      #app-content .ti-quran-back:active {
        transform:scale(.97);
      }

      #app-content .ti-quran-back svg {
        width:17px;
        height:17px;
      }

      #app-content .ti-quran-heading {
        margin:0 0 5px;
        font-size:23px;
        line-height:1.25;
        font-weight:800;
        letter-spacing:-.5px;
      }

      #app-content .ti-quran-subtitle {
        margin:0 0 20px;
        color:var(--ti-muted,#718096);
        font-size:13px;
        line-height:1.5;
      }

      #app-content .ti-quran-card {
        background:var(--ti-card,#fff);
        border:1px solid var(--ti-border,#e4eaf2);
        border-radius:20px;
        padding:17px;
        margin:0 0 14px;
        box-shadow:0 5px 18px rgba(28,54,92,.045);
      }

      #app-content .ti-quran-label {
        display:block;
        margin:0 0 8px;
        font-size:12px;
        font-weight:750;
        color:var(--ti-text,#26364d);
      }

      #app-content .ti-quran-field {
        width:100%;
        min-height:45px;
        padding:10px 12px;
        border:1px solid var(--ti-border,#dce4ef);
        border-radius:12px;
        background:var(--ti-field,#fff);
        color:inherit;
        font:500 14px inherit;
        outline:none;
      }

      #app-content .ti-quran-field:focus {
        border-color:var(--ti-primary,#1d63ed);
        box-shadow:0 0 0 3px rgba(29,99,237,.10);
      }

      #app-content .ti-quran-grid {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:12px;
      }

      #app-content .ti-quran-position {
        padding:13px 14px;
        border-radius:14px;
        background:var(--ti-primary-soft,#eef4ff);
        color:var(--ti-text,#243653);
        font-size:13px;
        line-height:1.6;
      }

      #app-content .ti-quran-position strong {
        display:block;
        margin-bottom:3px;
        font-size:11px;
        color:var(--ti-primary,#1d63ed);
        text-transform:uppercase;
        letter-spacing:.4px;
      }

      #app-content .ti-quran-rating {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        padding:11px 0;
        border-bottom:1px solid var(--ti-border,#edf0f5);
      }

      #app-content .ti-quran-rating:last-child {
        border-bottom:0;
      }

      #app-content .ti-quran-rating-name {
        font-size:13px;
        font-weight:700;
      }

      #app-content .ti-quran-stars {
        display:flex;
        gap:5px;
      }

      #app-content .ti-quran-star {
        width:35px;
        height:35px;
        border:1px solid var(--ti-border,#dce4ef);
        border-radius:10px;
        background:var(--ti-surface,#fff);
        color:#aab4c3;
        font-size:19px;
        cursor:pointer;
      }

      #app-content .ti-quran-star.active {
        background:#fff6df;
        border-color:#f2c45c;
        color:#e6a400;
      }

      #app-content .ti-quran-help {
        font-size:12px;
        color:var(--ti-muted,#718096);
        line-height:1.5;
        margin-top:8px;
      }

      #app-content .ti-quran-segment {
        padding:12px;
        border:1px solid var(--ti-border,#e5eaf1);
        border-radius:14px;
        margin-top:10px;
      }

      #app-content .ti-quran-segment-title {
        font-size:12px;
        font-weight:800;
        margin-bottom:10px;
      }

      #app-content .ti-quran-primary {
        width:100%;
        min-height:48px;
        border:0;
        border-radius:14px;
        background:var(--ti-primary,#1d63ed);
        color:#fff;
        font-size:14px;
        font-weight:800;
        cursor:pointer;
        box-shadow:0 5px 13px rgba(29,99,237,.2);
      }

      #app-content .ti-quran-primary:disabled {
        opacity:.55;
        cursor:not-allowed;
        box-shadow:none;
      }

      #app-content .ti-quran-history-item {
        padding:12px 0;
        border-bottom:1px solid var(--ti-border,#edf0f5);
      }

      #app-content .ti-quran-history-item:last-child {
        border-bottom:0;
      }

      #app-content .ti-quran-history-top {
        display:flex;
        justify-content:space-between;
        gap:10px;
        font-size:13px;
        font-weight:750;
      }

      #app-content .ti-quran-muted {
        font-size:12px;
        color:var(--ti-muted,#718096);
        line-height:1.5;
        margin-top:5px;
      }

      #app-content .ti-quran-empty {
        padding:16px;
        text-align:center;
        color:var(--ti-muted,#718096);
        font-size:13px;
        background:var(--ti-surface,#f8faff);
        border-radius:14px;
      }

      @media(max-width:480px) {
        #app-content .ti-quran-page {
          padding:12px 12px 100px;
        }

        #app-content .ti-quran-card {
          padding:14px;
          border-radius:17px;
        }

        #app-content .ti-quran-grid {
          gap:9px;
        }

        #app-content .ti-quran-star {
          width:32px;
          height:34px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* =====================================================
     TAMPILAN
  ===================================================== */

  function studentOptions() {
    return state.students.map(s => `
      <option value="${escapeHTML(s.id)}"
        ${s.id === state.selectedStudentId ? "selected" : ""}>
        ${escapeHTML(s.full_name)}
        ${s.student_number
          ? " · " + escapeHTML(s.student_number)
          : ""}
      </option>
    `).join("");
  }

  function positionMarkup() {
    const p = getPosition();

    if (!p) {
      return `
        <div class="ti-quran-position">
          <strong>Posisi awal</strong>
          Posisi ${state.readingSource === "mushaf"
            ? "Mushaf"
            : "Juz Amma"} belum ditentukan.
          Penilaian belum dapat disimpan.
        </div>
      `;
    }

    return `
      <div class="ti-quran-position">
        <strong>
          Posisi awal
          ${state.readingSource === "mushaf"
            ? "Mushaf"
            : "Juz Amma"}
        </strong>
        ${escapeHTML(surahLabel(p.surah_number))}
        · Ayat ${Number(p.ayah_number)}
      </div>
    `;
  }

  function ratingMarkup(id, label) {
    return `
      <div class="ti-quran-rating">
        <span class="ti-quran-rating-name">${label}</span>
        <div class="ti-quran-stars" data-rating="${id}">
          ${[1,2,3,4].map(n => `
            <button
              type="button"
              class="ti-quran-star"
              data-value="${n}"
              aria-label="${label} ${n} bintang">
              ★
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  function surahOptions(juzOnly, selected) {
    return state.surahs
      .filter(s => !juzOnly || Number(s.surah_number) >= 78)
      .map(s => `
        <option value="${s.surah_number}"
          ${Number(selected) === Number(s.surah_number)
            ? "selected"
            : ""}>
          ${escapeHTML(s.name_latin || "Surah")}
          (${s.surah_number})
        </option>
      `).join("");
  }

  /* =====================================================
     BAGIAN BACAAN
     Bagian 1 wajib.
     Bagian 2 dan 3 opsional untuk Juz Amma.
  ===================================================== */

  function segmentMarkup(index, firstPosition) {
    const p = firstPosition && index === 1
      ? firstPosition
      : null;

    const optional = !p && index > 1;

    const selectedSurah = p
      ? p.surah_number
      : (state.readingSource === "juz_amma" ? 114 : 1);

    const selectedStart = p ? p.ayah_number : 1;

    const options = optional
      ? `
        <option value="" selected>— Tidak digunakan —</option>
        ${surahOptions(state.readingSource === "juz_amma", 0)}
      `
      : surahOptions(
          state.readingSource === "juz_amma",
          selectedSurah
        );

    return `
      <div class="ti-quran-segment" data-segment="${index}">
        <div class="ti-quran-segment-title">
          Bagian ${index}${optional ? " (opsional)" : ""}
        </div>

        <div class="ti-quran-grid">
          <div>
            <label class="ti-quran-label">Surah</label>
            <select
              class="ti-quran-field quran-segment-surah"
              data-index="${index}">
              ${options}
            </select>
          </div>

          <div>
            <label class="ti-quran-label">Ayat mulai</label>
            <input
              class="ti-quran-field quran-segment-start"
              data-index="${index}"
              type="number"
              min="1"
              value="${optional ? "" : selectedStart}"
              placeholder="${optional ? "Opsional" : ""}">
          </div>

          <div>
            <label class="ti-quran-label">Ayat akhir</label>
            <input
              class="ti-quran-field quran-segment-end"
              data-index="${index}"
              type="number"
              min="1"
              value="${optional ? "" : selectedStart}"
              placeholder="${optional ? "Opsional" : ""}">
          </div>
        </div>
      </div>
    `;
  }

  function formMarkup() {
    const p = getPosition();
    const isJuz = state.readingSource === "juz_amma";

    return `
      <div class="ti-quran-card">
        <label class="ti-quran-label" for="ti-quran-date">
          Tanggal penilaian
        </label>

        <input
          id="ti-quran-date"
          class="ti-quran-field"
          type="date"
          value="${today()}"
          max="${today()}">

        <div style="height:14px"></div>

        <div class="ti-quran-grid">
          <div>
            <label class="ti-quran-label" for="ti-quran-mode">
              Mode membaca
            </label>

            <select id="ti-quran-mode" class="ti-quran-field">
              <option value="mushaf" ${!isJuz ? "selected" : ""}>
                Mushaf
              </option>
              <option value="juz_amma" ${isJuz ? "selected" : ""}>
                Juz Amma
              </option>
            </select>
          </div>

          <div>
            <label class="ti-quran-label">Posisi sekarang</label>
            <div style="
              padding:12px 10px;
              border:1px solid var(--ti-border,#dce4ef);
              border-radius:12px;
              font-size:13px">
              ${p
                ? `${escapeHTML(surahLabel(p.surah_number))}, ayat ${p.ayah_number}`
                : "Belum ditentukan"}
            </div>
          </div>
        </div>

        <div class="ti-quran-help">
          Mode Mushaf dan Juz Amma memiliki posisi terpisah.
          Mengganti mode tidak mengubah posisi mode lainnya.
        </div>
      </div>

      <div class="ti-quran-card">
        <div style="font-size:14px;font-weight:800;margin-bottom:3px">
          Bagian yang dibaca
        </div>

        <div class="ti-quran-help">
          Isi rentang ayat yang dinilai.
          ${isJuz
            ? "Juz Amma dapat dicatat hingga 3 bagian berurutan."
            : "Penilaian Mushaf menggunakan satu rentang ayat."}
        </div>

        ${segmentMarkup(1, p)}

        ${isJuz
          ? segmentMarkup(2, null) + segmentMarkup(3, null)
          : ""}
      </div>

      <div class="ti-quran-card">
        <div style="font-size:14px;font-weight:800;margin-bottom:5px">
          Hasil penilaian
        </div>

        ${ratingMarkup("reading", "Kelancaran")}
        ${ratingMarkup("tajwid", "Tajwid")}
        ${ratingMarkup("makhraj", "Makhraj")}

        <div class="ti-quran-help">
          Pilih bintang 1–4 untuk setiap aspek.
          Posisi maju jika ketiga aspek mendapat minimal 2 bintang.
        </div>

        <div style="height:15px"></div>

        <label class="ti-quran-label" for="ti-quran-note">
          Catatan umum (opsional)
        </label>

        <textarea
          id="ti-quran-note"
          class="ti-quran-field"
          rows="3"
          placeholder="Tuliskan catatan umum penilaian..."></textarea>
      </div>

      <button
        id="ti-quran-save"
        class="ti-quran-primary"
        type="button"
        ${p ? "" : "disabled"}>
        Simpan Penilaian
      </button>
    `;
  }

  function pageMarkup() {
    return `
      <section class="ti-quran-page">

        <button
          type="button"
          class="ti-quran-back"
          id="ti-quran-back">
          <i data-lucide="arrow-left"></i>
          <span>Kembali ke Menu</span>
        </button>

        <h1 class="ti-quran-heading">
          Penilaian Al-Qur'an
        </h1>

        <p class="ti-quran-subtitle">
          Catat perkembangan bacaan Al-Qur'an santri.
        </p>

        <div class="ti-quran-card">
          <label class="ti-quran-label" for="ti-quran-student">
            Pilih santri
          </label>

          <select
            id="ti-quran-student"
            class="ti-quran-field">

            <option value="">-- Pilih santri --</option>
            ${studentOptions()}
          </select>

          ${state.students.length
            ? ""
            : `
              <div class="ti-quran-help">
                Belum ada santri aktif dengan Study Al-Qur'an
                pada Program Mengaji.
              </div>
            `}
        </div>

        <div id="ti-quran-workspace">
          ${state.selectedStudentId
            ? positionMarkup() + formMarkup()
            : `
              <div class="ti-quran-empty">
                Pilih santri untuk memulai penilaian.
              </div>
            `}
        </div>

        <div class="ti-quran-card" style="margin-top:18px">
          <div style="font-size:15px;font-weight:800;margin-bottom:8px">
            Riwayat Penilaian
          </div>

          <div id="ti-quran-history">
            <div class="ti-quran-empty">
              Pilih santri untuk melihat riwayat.
            </div>
          </div>
        </div>

      </section>
    `;
  }

  /* =====================================================
     RATING
  ===================================================== */

  function selectedRatings() {
    const values = {};

    document.querySelectorAll(
      "#app-content .ti-quran-stars"
    ).forEach(el => {
      values[el.dataset.rating] =
        Number(el.dataset.selected || 0);
    });

    return values;
  }

  function setRating(group, value) {
    const wrap = document.querySelector(
      `#app-content .ti-quran-stars[data-rating="${group}"]`
    );

    if (!wrap) return;

    wrap.dataset.selected = String(value);

    wrap.querySelectorAll(".ti-quran-star").forEach(btn => {
      btn.classList.toggle(
        "active",
        Number(btn.dataset.value) <= value
      );
    });
  }

  /* =====================================================
     VALIDASI RENTANG AYAT
  ===================================================== */

  function collectSegments() {
    const nodes = [
      ...document.querySelectorAll(
        "#app-content .ti-quran-segment"
      )
    ];

    const result = [];

    for (const node of nodes) {
      const surah = Number(
        node.querySelector(".quran-segment-surah").value
      );

      const start = Number(
        node.querySelector(".quran-segment-start").value
      );

      const end = Number(
        node.querySelector(".quran-segment-end").value
      );

      // Bagian opsional boleh kosong seluruhnya.
      if (!surah && !start && !end) {
        continue;
      }

      // Jika sebagian terisi, semua kolom wajib lengkap.
      if (!surah || !start || !end) {
        throw new Error(
          "Lengkapi surah, ayat mulai, dan ayat akhir pada setiap bagian yang digunakan."
        );
      }

      // Bagian tidak boleh melompati bagian sebelumnya.
      if (nodes.indexOf(node) !== result.length) {
        throw new Error(
          "Bagian bacaan harus diisi berurutan. Jangan mengisi Bagian 3 jika Bagian 2 kosong."
        );
      }

      const meta = surahByNumber(surah);

      if (
        !meta ||
        start < 1 ||
        end < start ||
        end > Number(meta.ayah_count)
      ) {
        throw new Error(
          `Rentang ayat ${surahLabel(surah)} tidak valid.`
        );
      }

      if (
        state.readingSource === "juz_amma" &&
        surah < 78
      ) {
        throw new Error(
          "Juz Amma hanya mencakup surah 78 sampai 114."
        );
      }

      result.push({
        segment_order: result.length + 1,
        surah_number: surah,
        start_ayah: start,
        end_ayah: end
      });
    }

    if (!result.length) {
      throw new Error("Isi minimal satu bagian bacaan.");
    }

    if (
      state.readingSource === "mushaf" &&
      result.length !== 1
    ) {
      throw new Error(
        "Mode Mushaf hanya menggunakan satu bagian bacaan."
      );
    }

    return result;
  }

  function validateSequence(segments, position) {
    if (!position) {
      throw new Error(
        "Posisi awal belum ditentukan untuk mode membaca ini."
      );
    }

    const first = segments[0];

    if (
      Number(first.surah_number) !== Number(position.surah_number) ||
      Number(first.start_ayah) !== Number(position.ayah_number)
    ) {
      throw new Error(
        `Bagian pertama harus dimulai dari posisi saat ini: ${surahLabel(position.surah_number)}, ayat ${position.ayah_number}.`
      );
    }

    if (state.readingSource !== "juz_amma") {
      return;
    }

    for (let i = 1; i < segments.length; i++) {
      const prev = segments[i - 1];
      const next = segments[i];

      const prevMeta = surahByNumber(prev.surah_number);

      let expectedSurah = Number(prev.surah_number);
      let expectedAyah = Number(prev.end_ayah) + 1;

      if (expectedAyah > Number(prevMeta.ayah_count)) {
        expectedSurah -= 1;
        expectedAyah = 1;
      }

      if (expectedSurah < 78) {
        throw new Error(
          "Urutan bacaan sudah melewati batas akhir Juz Amma."
        );
      }

      if (
        Number(next.surah_number) !== expectedSurah ||
        Number(next.start_ayah) !== expectedAyah
      ) {
        throw new Error(
          "Bagian Juz Amma harus berurutan tanpa melompati ayat atau surah."
        );
      }
    }
  }

  /* =====================================================
     RIWAYAT
  ===================================================== */

  async function loadHistory() {
    const target = document.getElementById(
      "ti-quran-history"
    );

    if (!target || !state.selectedStudentId) return;

    target.innerHTML = `
      <div class="ti-quran-empty">
        Memuat riwayat...
      </div>
    `;

    const result = await db()
      .from("quran_reading_sessions")
      .select(`
        id,
        surah_number,
        start_ayah,
        end_ayah,
        reading_stars,
        tajwid_stars,
        makhraj_stars,
        reading_notes,
        session_date,
        reading_source,
        position_advanced_at,
        created_at
      `)
      .eq("student_id", state.selectedStudentId)
      .order("session_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);

    if (result.error) throw result.error;

    const rows = result.data || [];

    if (!rows.length) {
      target.innerHTML = `
        <div class="ti-quran-empty">
          Belum ada riwayat penilaian.
        </div>
      `;
      return;
    }

    target.innerHTML = rows.map(r => {
      const mode = r.reading_source === "juz_amma"
        ? "Juz Amma"
        : "Mushaf";

      return `
        <div class="ti-quran-history-item">

          <div class="ti-quran-history-top">
            <span>
              ${escapeHTML(surahLabel(r.surah_number))}
              · ${r.start_ayah}-${r.end_ayah}
            </span>

            <span>
              ${escapeHTML(r.session_date || "")}
            </span>
          </div>

          <div class="ti-quran-muted">
            ${mode}
            · Kelancaran ${r.reading_stars}/4
            · Tajwid ${r.tajwid_stars}/4
            · Makhraj ${r.makhraj_stars}/4
          </div>

          ${r.reading_notes
            ? `
              <div class="ti-quran-muted">
                ${escapeHTML(r.reading_notes)}
              </div>
            `
            : ""}

          <div class="ti-quran-muted">
            ${r.position_advanced_at
              ? "Posisi berhasil dimajukan"
              : "Posisi tidak dimajukan"}
          </div>

        </div>
      `;
    }).join("");
  }

  async function refreshStudentArea() {
    const workspace = document.getElementById(
      "ti-quran-workspace"
    );

    if (!workspace) return;

    workspace.innerHTML = state.selectedStudentId
      ? positionMarkup() + formMarkup()
      : `
        <div class="ti-quran-empty">
          Pilih santri untuk memulai penilaian.
        </div>
      `;

    if (state.selectedStudentId) {
      await loadHistory();
    }

    refreshIcons();
  }

  /* =====================================================
     SIMPAN PENILAIAN
  ===================================================== */

  async function save() {
    if (state.busy) return;

    const user = currentUser();

    if (!user || !user.id) {
      return notify(
        "Sesi pengguna tidak ditemukan. Silakan login ulang.",
        "error"
      );
    }

    const position = getPosition();

    if (!position) {
      return notify(
        "Posisi awal belum ditentukan.",
        "error"
      );
    }

    let segments;
    let ratings;

    try {
      segments = collectSegments();

      validateSequence(segments, position);

      ratings = selectedRatings();

      if (
        !ratings.reading ||
        !ratings.tajwid ||
        !ratings.makhraj
      ) {
        throw new Error(
          "Pilih bintang untuk Kelancaran, Tajwid, dan Makhraj."
        );
      }
    } catch (e) {
      return notify(e.message, "error");
    }

    const date = document.getElementById(
      "ti-quran-date"
    ).value;

    if (!date || date > today()) {
      return notify(
        "Tanggal penilaian tidak valid.",
        "error"
      );
    }

    state.busy = true;

    const button = document.getElementById(
      "ti-quran-save"
    );

    if (button) {
      button.disabled = true;
      button.textContent = "Menyimpan...";
    }

    let sessionId = null;

    try {
      const first = segments[0];

      const note = (
        document.getElementById("ti-quran-note").value || ""
      ).trim();

      const payload = {
        student_id: state.selectedStudentId,
        teacher_id: user.id,

        surah_number: first.surah_number,
        start_ayah: first.start_ayah,
        end_ayah: first.end_ayah,

        reading_stars: ratings.reading,
        tajwid_stars: ratings.tajwid,
        makhraj_stars: ratings.makhraj,

        reading_notes: note || null,
        tajwid_notes: null,
        makhraj_notes: null,

        session_date: date,
        reading_source: state.readingSource
      };

      const inserted = await db()
        .from("quran_reading_sessions")
        .insert(payload)
        .select("id")
        .single();

      if (inserted.error) throw inserted.error;

      sessionId = inserted.data.id;

      // Rincian bagian Juz Amma disimpan terpisah.
      if (state.readingSource === "juz_amma") {
        const segmentRows = segments.map(s => ({
          ...s,
          session_id: sessionId
        }));

        const segmentInsert = await db()
          .from("quran_reading_segments")
          .insert(segmentRows);

        if (segmentInsert.error) {
          notify(
            "Penilaian utama tersimpan, tetapi rincian bagian Juz Amma gagal disimpan: " +
            segmentInsert.error.message,
            "error"
          );

          await loadHistory();
          return;
        }
      }

      // Posisi hanya maju jika semua aspek minimal 2 bintang.
const rpcName =
  state.readingSource === "juz_amma"
    ? "advance_juz_amma_position"
    : "advance_quran_position";

const advanced = await db().rpc(
  rpcName,
  { p_session_id: sessionId }
);

if (advanced.error) {
  notify(
    "Penilaian berhasil disimpan, tetapi posisi belum berhasil dimajukan: " +
    advanced.error.message,
    "error"
  );
} else {
  notify(
    "Penilaian berhasil disimpan dan posisi bacaan dimajukan.",
    "success"
  );
}
       
        const rpcName =
          state.readingSource === "juz_amma"
            ? "advance_juz_amma_position"
            : "advance_quran_position";

        const advanced = await db().rpc(
          rpcName,
          { p_session_id: sessionId }
        );

        if (advanced.error) {
          notify(
            "Penilaian berhasil disimpan, tetapi posisi belum berhasil dimajukan: " +
            advanced.error.message,
            "error"
          );
        } else {
          notify(
            "Penilaian berhasil disimpan dan posisi bacaan dimajukan.",
            "success"
          );
        }
      } else {
        notify(
          "Penilaian berhasil disimpan. Posisi tetap karena ada aspek yang mendapat 1 bintang.",
          "success"
        );
      }

      await loadPositions();
      await refreshStudentArea();

    } catch (error) {
      console.error("[PenilaianQuran]", error);

      if (sessionId) {
        notify(
          "Penilaian utama sudah tersimpan, tetapi proses lanjutan mengalami kendala: " +
          (error.message || "Kesalahan tidak diketahui."),
          "error"
        );
      } else {
        notify(
          "Gagal menyimpan penilaian: " +
          (error.message || "Kesalahan tidak diketahui."),
          "error"
        );
      }

    } finally {
      state.busy = false;

      const btn = document.getElementById(
        "ti-quran-save"
      );

      if (btn) {
        btn.disabled = !getPosition();
        btn.textContent = "Simpan Penilaian";
      }
    }
  }

  /* =====================================================
     RENDER MODUL
  ===================================================== */

  async function render() {
    const target = container();

    if (!target) return;

    if (!roleAllowed()) {
      target.innerHTML = `
        <div class="ti-quran-page">
          <div class="ti-quran-empty">
            Halaman ini hanya dapat diakses Admin dan Guru.
          </div>
        </div>
      `;
      return;
    }

    injectStyles();

    target.innerHTML = `
      <section class="ti-quran-page">
        <div class="ti-quran-empty">
          Memuat data penilaian Al-Qur'an...
        </div>
      </section>
    `;

    try {
      await Promise.all([
        loadStudents(),
        loadSurahs()
      ]);

      await loadPositions();

      if (
        state.selectedStudentId &&
        !state.students.some(
          s => s.id === state.selectedStudentId
        )
      ) {
        state.selectedStudentId = "";
      }

      target.innerHTML = pageMarkup();

      refreshIcons();

      await refreshStudentArea();

    } catch (error) {
      console.error("[PenilaianQuran]", error);

      target.innerHTML = `
        <section class="ti-quran-page">

          <button
            type="button"
            class="ti-quran-back"
            id="ti-quran-back">
            <i data-lucide="arrow-left"></i>
            <span>Kembali ke Menu</span>
          </button>

          <div class="ti-quran-empty">
            Gagal memuat data:
            ${escapeHTML(error.message || error)}
          </div>

        </section>
      `;

      refreshIcons();
    }
  }

  /* =====================================================
     EVENT CLICK
  ===================================================== */

  document.addEventListener("click", function (event) {

    const back = event.target.closest("#ti-quran-back");

    if (back) {
      if (
        window.App &&
        typeof window.App.openMenu === "function"
      ) {
        window.App.openMenu("menu");
      }
      return;
    }

    const star = event.target.closest(
      "#app-content .ti-quran-star"
    );

    if (star) {
      setRating(
        star.closest(".ti-quran-stars").dataset.rating,
        Number(star.dataset.value)
      );
      return;
    }

    if (event.target.closest("#ti-quran-save")) {
      save();
    }
  });

  /* =====================================================
     EVENT CHANGE
  ===================================================== */

  document.addEventListener("change", async function (event) {

    if (event.target.id === "ti-quran-student") {
      state.selectedStudentId = event.target.value;
      await refreshStudentArea();
    }

    if (event.target.id === "ti-quran-mode") {
      state.readingSource = event.target.value;
      await refreshStudentArea();
    }

    if (
      event.target.matches(
        "#app-content .quran-segment-surah"
      )
    ) {
      const index = event.target.dataset.index;
      const meta = surahByNumber(event.target.value);

      const start = document.querySelector(
        `#app-content .quran-segment-start[data-index="${index}"]`
      );

      const end = document.querySelector(
        `#app-content .quran-segment-end[data-index="${index}"]`
      );

      if (start) {
        start.max = meta ? meta.ayah_count : "";
        start.value = 1;
      }

      if (end) {
        end.max = meta ? meta.ayah_count : "";
        end.value = 1;
      }
    }
  });

  /* =====================================================
     PUBLIC MODULE
  ===================================================== */

  window[MODULE] = {
    render
  };

})();
