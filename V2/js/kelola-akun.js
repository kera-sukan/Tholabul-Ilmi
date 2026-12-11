
/* =========================================
   THOLABUL ILMI V2
   MODUL KELOLA AKUN
   Admin: Guru dan Wali
========================================= */

window.KelolaAkun = {

  container: null,
  loading: false,

  // =====================================
  // UTILITAS
  // =====================================

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  },

  generateUsername(name) {
    return String(name || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9._-]+/g, ".")
      .replace(/^[._-]+|[._-]+$/g, "")
      .slice(0, 24);
  },

  showMessage(message, type = "info") {
    const box = this.container?.querySelector("#ka-message");

    if (!box) {
      if (window.App?.showNotice) {
        window.App.showNotice(message);
      } else {
        alert(message);
      }
      return;
    }

    box.textContent = message;
    box.style.display = "block";
    box.style.color = type === "error" ? "#b91c1c" : "#1d4ed8";
    box.style.background = type === "error" ? "#fee2e2" : "#dbeafe";
  },

  // =====================================
  // MEMANGGIL EDGE FUNCTION
  // =====================================

  async callManager(body) {
    const db = window.db;

    if (!db) {
      throw new Error("Koneksi Supabase belum tersedia.");
    }

    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    const session = sessionData?.session;

    if (!session?.access_token) {
      throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
    }

    const { data, error } = await db.functions.invoke(
      "account-manager",
      {
        body,
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      }
    );

    if (error) {
      let message = error.message || "Gagal menghubungi server.";

      if (error.context?.json) {
        try {
          const detail = await error.context.json();
          message = detail.error || detail.message || message;
        } catch (_) {}
      }

      throw new Error(message);
    }

    if (data?.error) {
      throw new Error(data.error);
    }

    return data;
  },

  // =====================================
  // TAMPILAN UTAMA
  // =====================================

  async render(container) {
    this.container = typeof container === "string"
      ? document.querySelector(container)
      : container;

    if (!this.container) {
      console.error("KelolaAkun: elemen halaman tidak ditemukan.");
      return;
    }

    this.container.innerHTML = `
      <section class="ka-page">

        <div style="margin-bottom:20px;">
          <button id="ka-back"
            style="border:0;background:none;color:#2563eb;
            padding:8px 0;font-size:14px;font-weight:700;
            cursor:pointer;">
            ← Kembali
          </button>

          <h2 style="margin:10px 0 5px;font-size:22px;">
            Kelola Akun
          </h2>

          <p style="margin:0;color:#64748b;font-size:13px;">
            Kelola akun Guru dan Wali santri.
          </p>
        </div>

        <div id="ka-message"
          style="display:none;padding:12px 14px;
          border-radius:10px;margin-bottom:15px;
          font-size:13px;">
        </div>

        <!-- FORM TAMBAH AKUN -->

        <div style="background:white;border:1px solid #e5eaf2;
          border-radius:16px;padding:18px;margin-bottom:20px;">

          <h3 style="font-size:16px;margin:0 0 15px;">
            Tambah Akun Baru
          </h3>

          <form id="ka-form">

            <label style="display:block;font-size:13px;
              font-weight:700;margin-bottom:7px;">
              Jenis Akun
            </label>

            <select id="ka-role" required
              style="width:100%;padding:12px;border:1px solid #dbe2ea;
              border-radius:10px;margin-bottom:14px;background:white;">
              <option value="guru">Guru</option>
              <option value="wali">Wali Santri</option>
            </select>

            <label style="display:block;font-size:13px;
              font-weight:700;margin-bottom:7px;">
              Nama Lengkap
            </label>

            <input id="ka-name" type="text" required
              maxlength="100" placeholder="Masukkan nama lengkap"
              style="width:100%;box-sizing:border-box;padding:12px;
              border:1px solid #dbe2ea;border-radius:10px;
              margin-bottom:14px;">

            <label style="display:block;font-size:13px;
              font-weight:700;margin-bottom:7px;">
              Username
            </label>

            <input id="ka-username" type="text" required
              minlength="3" maxlength="24"
              pattern="[a-zA-Z0-9._-]+"
              placeholder="username"
              autocomplete="off"
              style="width:100%;box-sizing:border-box;padding:12px;
              border:1px solid #dbe2ea;border-radius:10px;
              margin-bottom:6px;">

            <p style="font-size:11px;color:#94a3b8;margin:0 0 14px;">
              Bisa diedit. Gunakan huruf, angka, titik, garis bawah,
              atau tanda hubung.
            </p>

            <label style="display:block;font-size:13px;
              font-weight:700;margin-bottom:7px;">
              PIN Login
            </label>

            <input id="ka-pin" type="password" required
              inputmode="numeric" maxlength="6" minlength="6"
              pattern="[0-9]{6}" placeholder="6 digit PIN"
              autocomplete="new-password"
              style="width:100%;box-sizing:border-box;padding:12px;
              border:1px solid #dbe2ea;border-radius:10px;
              margin-bottom:8px;">

            <p style="font-size:11px;color:#94a3b8;margin:0 0 17px;">
              PIN digunakan untuk login dan tidak dapat dilihat kembali.
            </p>

            <button id="ka-submit" type="submit"
              style="width:100%;padding:13px;border:0;
              border-radius:11px;background:#2563eb;color:white;
              font-weight:700;font-size:14px;cursor:pointer;">
              Buat Akun
            </button>

          </form>
        </div>

        <!-- DAFTAR AKUN -->

        <div style="background:white;border:1px solid #e5eaf2;
          border-radius:16px;padding:18px;">

          <div style="display:flex;justify-content:space-between;
            align-items:center;gap:10px;margin-bottom:15px;">

            <h3 style="font-size:16px;margin:0;">
              Daftar Akun
            </h3>

            <button id="ka-refresh"
              style="border:0;background:#eff6ff;color:#2563eb;
              padding:8px 12px;border-radius:9px;
              font-size:12px;font-weight:700;cursor:pointer;">
              Muat Ulang
            </button>

          </div>

          <input id="ka-search" type="search"
            placeholder="Cari nama atau username..."
            style="width:100%;box-sizing:border-box;padding:11px;
            border:1px solid #dbe2ea;border-radius:10px;
            margin-bottom:14px;">

          <div id="ka-list">
            <p style="text-align:center;color:#94a3b8;font-size:13px;">
              Memuat daftar akun...
            </p>
          </div>

        </div>

      </section>
    `;

    this.bindEvents();
    await this.loadAccounts();
  },

  // =====================================
  // EVENT
  // =====================================

  bindEvents() {
    const root = this.container;

    root.querySelector("#ka-back").addEventListener("click", () => {
      if (window.App?.openMenu) {
        window.App.openMenu("pengaturan");
      } else {
        window.App?.navigate("menu");
      }
    });

    const nameInput = root.querySelector("#ka-name");
    const usernameInput = root.querySelector("#ka-username");

    nameInput.addEventListener("input", () => {
      usernameInput.value = this.generateUsername(nameInput.value);
    });

    root.querySelector("#ka-form").addEventListener("submit", event => {
      event.preventDefault();
      this.createAccount();
    });

    root.querySelector("#ka-refresh").addEventListener("click", () => {
      this.loadAccounts();
    });

    root.querySelector("#ka-search").addEventListener("input", () => {
      this.filterAccounts();
    });

    root.querySelector("#ka-list").addEventListener("click", event => {
      const button = event.target.closest("[data-reset-id]");
      if (button) {
        this.resetPin(button.dataset.resetId, button.dataset.name);
      }
    });
  },

  // =====================================
  // BUAT AKUN
  // =====================================

  async createAccount() {
    if (this.loading) return;

    const root = this.container;

    const role = root.querySelector("#ka-role").value;
    const fullName = root.querySelector("#ka-name").value.trim();
    const username = root.querySelector("#ka-username").value.trim().toLowerCase();
    const pin = root.querySelector("#ka-pin").value.trim();

    if (!fullName) {
      this.showMessage("Nama lengkap wajib diisi.", "error");
      return;
    }

    if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
      this.showMessage("Format username tidak valid.", "error");
      return;
    }

    if (!/^[0-9]{6}$/.test(pin)) {
      this.showMessage("PIN harus tepat 6 digit angka.", "error");
      return;
    }

    const confirmed = confirm(
      `Buat akun ${role === "guru" ? "Guru" : "Wali"} untuk ${fullName}?`
    );

    if (!confirmed) return;

    const button = root.querySelector("#ka-submit");

    this.loading = true;
    button.disabled = true;
    button.textContent = "Membuat akun...";

    try {
      const action = role === "guru"
        ? "create_teacher"
        : "create_parent";

      await this.callManager({
        action,
        full_name: fullName,
        username,
        pin
      });

      root.querySelector("#ka-form").reset();

      this.showMessage(
        `Akun ${fullName} berhasil dibuat. Username: ${username}`,
        "success"
      );

      await this.loadAccounts();

    } catch (error) {
      console.error("Gagal membuat akun:", error);
      this.showMessage(error.message || "Gagal membuat akun.", "error");

    } finally {
      this.loading = false;
      button.disabled = false;
      button.textContent = "Buat Akun";
    }
  },

  // =====================================
  // AMBIL DAFTAR AKUN
  // =====================================

  async loadAccounts() {
    const list = this.container?.querySelector("#ka-list");
    if (!list) return;

    list.innerHTML = `
      <p style="text-align:center;color:#94a3b8;font-size:13px;">
        Memuat data...
      </p>
    `;

    try {
      const { data, error } = await window.db
        .from("profiles")
        .select("id, full_name, username, role, account_status, created_at")
        .in("role", ["guru", "wali"])
        .order("created_at", { ascending: false });

      if (error) throw error;

      this.accounts = data || [];
      this.renderAccounts(this.accounts);

    } catch (error) {
      console.error("Gagal memuat akun:", error);

      list.innerHTML = `
        <p style="color:#b91c1c;font-size:13px;">
          Gagal memuat daftar akun: ${this.escapeHTML(error.message)}
        </p>
      `;
    }
  },

  // =====================================
  // TAMPILKAN DAFTAR
  // =====================================

  renderAccounts(accounts) {
    const list = this.container?.querySelector("#ka-list");
    if (!list) return;

    if (!accounts.length) {
      list.innerHTML = `
        <p style="text-align:center;color:#94a3b8;
          font-size:13px;padding:20px 0;">
          Belum ada akun Guru atau Wali.
        </p>
      `;
      return;
    }

    list.innerHTML = accounts.map(account => {
      const name = this.escapeHTML(account.full_name);
      const username = this.escapeHTML(account.username || "-");
      const role = account.role === "guru" ? "Guru" : "Wali Santri";

      const status = account.account_status || "pending";
      const statusLabel = {
        active: "Aktif",
        pending: "Menunggu",
        suspended: "Nonaktif"
      }[status] || status;

      const statusColor = status === "active"
        ? "#15803d"
        : status === "suspended"
          ? "#b91c1c"
          : "#a16207";

      return `
        <div style="padding:14px 0;border-bottom:1px solid #edf0f5;">

          <div style="display:flex;justify-content:space-between;
            align-items:flex-start;gap:10px;">

            <div style="min-width:0;">
              <div style="font-size:14px;font-weight:700;
                color:#1e293b;overflow-wrap:anywhere;">
                ${name}
              </div>

              <div style="font-size:12px;color:#64748b;margin-top:4px;">
                ${role} · @${username}
              </div>
            </div>

            <span style="font-size:11px;font-weight:700;
              color:${statusColor};white-space:nowrap;">
              ${this.escapeHTML(statusLabel)}
            </span>

          </div>

          <button
            data-reset-id="${this.escapeHTML(account.id)}"
            data-name="${name}"
            style="margin-top:10px;padding:8px 11px;
            border:1px solid #dbe2ea;border-radius:8px;
            background:white;color:#475569;font-size:11px;
            font-weight:700;cursor:pointer;">
            Atur Ulang PIN
          </button>

        </div>
      `;
    }).join("");
  },

  // =====================================
  // PENCARIAN
  // =====================================

  filterAccounts() {
    const keyword = this.container
      .querySelector("#ka-search")
      .value.trim()
      .toLowerCase();

    const filtered = (this.accounts || []).filter(account => {
      return (
        String(account.full_name || "").toLowerCase().includes(keyword) ||
        String(account.username || "").toLowerCase().includes(keyword)
      );
    });

    this.renderAccounts(filtered);
  },

  // =====================================
  // RESET PIN
  // =====================================

  async resetPin(userId, fullName) {
    const newPin = prompt(
      `Masukkan PIN BARU untuk ${fullName}.\n\nPIN harus tepat 6 digit angka.`
    );

    if (newPin === null) return;

    if (!/^[0-9]{6}$/.test(newPin)) {
      this.showMessage("PIN baru harus tepat 6 digit angka.", "error");
      return;
    }

    if (!confirm(`Yakin mengatur ulang PIN untuk ${fullName}?`)) {
      return;
    }

    try {
      await this.callManager({
        action: "reset_pin",
        user_id: userId,
        new_pin: newPin
      });

      this.showMessage(
        `PIN akun ${fullName} berhasil diperbarui.`,
        "success"
      );

    } catch (error) {
      console.error("Gagal reset PIN:", error);
      this.showMessage(error.message || "Gagal mengatur ulang PIN.", "error");
    }
  }

};
