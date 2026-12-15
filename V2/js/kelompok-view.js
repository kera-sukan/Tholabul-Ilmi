
/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA KELOMPOK
   VIEW + RENDER
   FILTER PROFIL SANTRI
========================================= */

Object.assign(window.Kelompok, {

  // ===================================
  // TAMPILAN UTAMA
  // ===================================

  renderContent() {
    const container = document.getElementById("app-content");
    if (!container) return;

    const selected = this.groups.find(
      group => group.id === this.selectedGroupId
    );

    // Keanggotaan yang masih tercatat.
    // Riwayat yang sudah berakhir tidak ditampilkan
    // sebagai anggota kelompok saat ini.
    const members = this.memberships.filter(
      membership =>
        membership.group_id === this.selectedGroupId
    );

    // Ambil status profil masing-masing santri.
    const getStudent = studentId =>
      this.students.find(student => student.id === studentId);

    const activeMembers = members.filter(membership => {
      const student = getStudent(membership.student_id);
      return student?.status === "aktif";
    });

    const inactiveMembers = members.filter(membership => {
      const student = getStudent(membership.student_id);
      return student?.status !== "aktif";
    });

    const memberIds = members.map(
      membership => membership.student_id
    );

    // Hanya santri berprofil aktif yang bisa ditambahkan.
    const availableStudents = this.students.filter(
      student =>
        student.status === "aktif" &&
        !memberIds.includes(student.id)
    );

    const options = availableStudents.map(student => `
      <option value="${this.escape(student.id)}">
        ${this.escape(student.full_name)}
        ${student.student_number
          ? " — " + this.escape(student.student_number)
          : ""}
      </option>
    `).join("");

    container.innerHTML = `
      <div class="ti-group-page">

        <div class="ti-group-heading">
          <div>
            <h2>Kelola Kelompok</h2>
            <p>Atur anggota dan keanggotaan santri.</p>
          </div>

          <div class="ti-group-total">
            ${this.groups.length} Kelompok
          </div>
        </div>

        <div class="ti-group-grid">

          ${this.groups.map(group => {

            const groupMembers = this.memberships.filter(
              membership => membership.group_id === group.id
            );

            const count = groupMembers.filter(membership => {
              const student = getStudent(membership.student_id);
              return student?.status === "aktif";
            }).length;

            const active =
              group.id === this.selectedGroupId;

            return `
              <button
                type="button"
                class="ti-group-card ${active ? "active" : ""}"
                onclick="Kelompok.selectGroup('${this.escape(group.id)}')">

                <div class="ti-group-card-icon">
                  <i data-lucide="users-round"></i>
                </div>

                <div class="ti-group-card-name">
                  ${this.escape(group.group_name)}
                </div>

                <div class="ti-group-card-count">
                  ${count} Santri · ${group.is_active ? "Aktif" : "Nonaktif"}
                </div>

              </button>
            `;

          }).join("")}

        </div>

        ${selected ? `

          <section class="ti-group-section">

            <div class="ti-group-section-heading">

              <div>
                <h3>${this.escape(selected.group_name)}</h3>

                <p>
                  ${this.escape(
                    selected.description || "Kelompok belajar"
                  )}
                </p>

                <p>
                  Status: <strong>
                    ${selected.is_active ? "Aktif" : "Nonaktif"}
                  </strong>
                </p>
              </div>

              <span class="ti-group-count">
                ${activeMembers.length} Aktif
              </span>

            </div>

            <div class="ti-group-add">

              <button
                type="button"
                class="ti-group-button"
                onclick="Kelompok.toggleGroupStatus()">

                <i data-lucide="${selected.is_active ? "pause-circle" : "play-circle"}"></i>

                ${selected.is_active
                  ? "Nonaktifkan Kelompok"
                  : "Aktifkan Kembali Kelompok"}

              </button>

            </div>

            ${selected.is_active ? `

              <div class="ti-group-add">

                <label for="ti-group-student">
                  Tambahkan Santri
                </label>

                <select
                  id="ti-group-student"
                  class="ti-group-input">

                  <option value="">Pilih santri...</option>

                  ${options}

                </select>

                <button
                  type="button"
                  class="ti-group-button"
                  id="ti-group-add-button"
                  onclick="Kelompok.addStudent()">

                  <i data-lucide="user-plus"></i>
                  Tambahkan ke Kelompok

                </button>

                <p class="ti-group-help">
                  Hanya santri dengan profil aktif yang dapat
                  ditambahkan. Keanggotaan yang sudah berakhir
                  tidak diaktifkan kembali secara otomatis.
                </p>

              </div>

            ` : `

              <div class="ti-group-empty">
                <strong>Kelompok sedang nonaktif</strong>
                <span>
                  Anggota yang masih terdaftar akan kembali
                  mengikuti kelompok saat kelompok diaktifkan,
                  selama profil santri masih aktif.
                </span>
              </div>

            `}

            <div class="ti-group-member-heading">
              Daftar Anggota
            </div>

            ${members.length ? `

              <div class="ti-group-members">

                ${members.map(membership => {

                  const student = getStudent(membership.student_id);

                  if (!student) return "";

                  const studentActive =
                    student.status === "aktif";

                  return `
                    <div class="ti-group-member">

                      <div class="ti-group-avatar">
                        ${this.escape(
                          this.initials(student.full_name)
                        )}
                      </div>

                      <div class="ti-group-member-info">

                        <strong>
                          ${this.escape(student.full_name)}
                        </strong>

                        <span>
                          ${this.escape(
                            student.student_number || "Santri"
                          )}
                        </span>

                        ${!studentActive ? `
                          <span>Profil nonaktif</span>
                        ` : ""}

                      </div>

                      <button
                        type="button"
                        class="ti-group-remove"
                        title="Keluarkan dari kelompok"
                        aria-label="Keluarkan santri"
                        onclick="Kelompok.removeStudent('${this.escape(membership.id)}')">

                        <i data-lucide="user-minus"></i>

                      </button>

                    </div>
                  `;

                }).join("")}

              </div>

            ` : `

              <div class="ti-group-empty">

                <i data-lucide="users"></i>

                <strong>Belum ada anggota</strong>

                <span>
                  Tambahkan santri ke kelompok ini.
                </span>

              </div>

            `}

          </section>

        ` : `

          <div class="ti-group-empty">
            Belum ada kelompok belajar.
          </div>

        `}

      </div>
    `;

    this.ensureStyles();

    if (window.App) {
      App.refreshIcons();
    }
  },

  // ===================================
  // PILIH KELOMPOK
  // ===================================

  selectGroup(groupId) {
    this.selectedGroupId = groupId;
    this.renderContent();
  }

});
