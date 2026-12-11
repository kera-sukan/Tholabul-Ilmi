
/* =====================================
   THOLABUL ILMI
   AUTHENTICATION SYSTEM V2
===================================== */

window.Auth = {

  currentUser: null,
  loginMode: "admin",
  loading: false,

  // ===================================
  // TAMPILKAN HALAMAN LOGIN
  // ===================================

  renderLogin() {
    const content = document.getElementById("app-content");

    if (!content) return;

    content.innerHTML = `
      <div style="
        min-height: 75vh;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 12px 0;
      ">

        <div style="
          text-align: center;
          margin-bottom: 30px;
        ">
          <div style="
            width: 72px;
            height: 72px;
            margin: 0 auto 15px;
            border-radius: 24px;
            background: linear-gradient(145deg,#3985FF,#1558E8);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 10px 25px rgba(36,107,253,.25);
          ">
            <i data-lucide="graduation-cap"
              style="width:38px;height:38px"></i>
          </div>

          <h1 style="
            font-size: 22px;
            font-weight: 800;
            color: #172B50;
          ">THOLABUL ILMI</h1>

          <p style="
            font-size: 11px;
            color: #8995A8;
            margin-top: 7px;
          ">Pusat Pendidikan & Pembelajaran</p>
        </div>

        <div style="
          background: white;
          padding: 23px 19px;
          border-radius: 24px;
          border: 1px solid #E8EDF5;
          box-shadow: 0 10px 30px rgba(30,65,130,.07);
        ">

          <h2 style="
            font-size: 17px;
            font-weight: 800;
            color: #172B50;
            margin-bottom: 6px;
          ">Selamat Datang</h2>

          <p style="
            font-size: 11px;
            color: #8995A8;
            margin-bottom: 22px;
          ">Silakan masuk ke akun Anda.</p>

          <div style="
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            padding: 5px;
            background: #F2F5FA;
            border-radius: 14px;
            margin-bottom: 22px;
          ">

            <button id="auth-admin-tab"
              type="button"
              onclick="Auth.setMode('admin')"
              style="
                padding: 11px 5px;
                border: 0;
                border-radius: 10px;
                background: #246BFD;
                color: white;
                font-size: 11px;
                font-weight: 800;
              ">
              Admin
            </button>

            <button id="auth-staff-tab"
              type="button"
              onclick="Auth.setMode('staff')"
              style="
                padding: 11px 5px;
                border: 0;
                border-radius: 10px;
                background: transparent;
                color: #8995A8;
                font-size: 11px;
                font-weight: 800;
              ">
              Guru / Wali
            </button>

          </div>

          <form id="auth-login-form">

            <label id="auth-identity-label"
              style="
                display: block;
                font-size: 11px;
                font-weight: 700;
                color: #53627A;
                margin-bottom: 8px;
              ">Email Admin</label>

            <input id="auth-identity"
              type="text"
              autocomplete="username"
              required
              placeholder="Masukkan email Admin"
              style="
                width: 100%;
                height: 49px;
                padding: 0 14px;
                border: 1px solid #E3EAF3;
                border-radius: 13px;
                background: #FAFBFD;
                font-size: 12px;
                outline: none;
                margin-bottom: 17px;
              ">

            <label id="auth-password-label"
              style="
                display: block;
                font-size: 11px;
                font-weight: 700;
                color: #53627A;
                margin-bottom: 8px;
              ">Password</label>

            <input id="auth-password"
              type="password"
              autocomplete="current-password"
              required
              placeholder="Masukkan password"
              style="
                width: 100%;
                height: 49px;
                padding: 0 14px;
                border: 1px solid #E3EAF3;
                border-radius: 13px;
                background: #FAFBFD;
                font-size: 12px;
                outline: none;
                margin-bottom: 18px;
              ">

            <div id="auth-error"
              role="alert"
              style="
                display: none;
                padding: 11px;
                margin-bottom: 15px;
                border-radius: 10px;
                background: #FFF0F0;
                color: #D93645;
                font-size: 11px;
                line-height: 1.6;
              "></div>

            <button id="auth-submit"
              type="submit"
              style="
                width: 100%;
                height: 50px;
                border: 0;
                border-radius: 14px;
                background: linear-gradient(120deg,#3985FF,#1558E8);
                color: white;
                font-size: 12px;
                font-weight: 800;
                box-shadow: 0 7px 17px rgba(36,107,253,.23);
              ">
              Masuk ke Aplikasi
            </button>

          </form>

        </div>

        <p style="
          text-align: center;
          font-size: 10px;
          color: #A0AABC;
          margin-top: 22px;
        ">Tholabul Ilmi · Belajar dan Bertumbuh</p>

      </div>
    `;

    this.setMode(this.loginMode);

    document.getElementById("auth-login-form")
      .addEventListener("submit", (event) => {
        event.preventDefault();
        this.login();
      });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  // ===================================
  // PILIH JENIS AKUN
  // ===================================

  setMode(mode) {
    this.loginMode = mode;

    const adminTab = document.getElementById("auth-admin-tab");
    const staffTab = document.getElementById("auth-staff-tab");
    const identityLabel = document.getElementById("auth-identity-label");
    const passwordLabel = document.getElementById("auth-password-label");
    const identity = document.getElementById("auth-identity");
    const password = document.getElementById("auth-password");

    if (!adminTab || !staffTab) return;

    const isAdmin = mode === "admin";

    adminTab.style.background = isAdmin ? "#246BFD" : "transparent";
    adminTab.style.color = isAdmin ? "white" : "#8995A8";

    staffTab.style.background = isAdmin ? "transparent" : "#246BFD";
    staffTab.style.color = isAdmin ? "#8995A8" : "white";

    identityLabel.textContent = isAdmin
      ? "Email Admin"
      : "Username";

    passwordLabel.textContent = isAdmin
      ? "Password"
      : "PIN 6 Digit";

    identity.placeholder = isAdmin
      ? "Masukkan email Admin"
      : "Masukkan username";

    identity.type = "text";
    identity.autocomplete = "username";

    password.placeholder = isAdmin
      ? "Masukkan password"
      : "Masukkan PIN 6 digit";

    password.type = "password";
    password.autocomplete = "current-password";
    password.inputMode = isAdmin ? "text" : "numeric";
    password.maxLength = isAdmin ? 128 : 6;

    password.value = "";

    const error = document.getElementById("auth-error");

    if (error) {
      error.style.display = "none";
    }
  },

  // ===================================
  // PROSES LOGIN
  // ===================================

  async login() {
    if (this.loading) return;

    if (!window.db) {
      this.showError("Koneksi Supabase belum tersedia.");
      return;
    }

    const identity = document.getElementById("auth-identity")
      .value.trim();

    const password = document.getElementById("auth-password")
      .value;

    if (!identity || !password) {
      this.showError("Lengkapi semua kolom terlebih dahulu.");
      return;
    }

    if (this.loginMode === "staff" && !/^\d{6}$/.test(password)) {
      this.showError("PIN harus terdiri dari 6 digit angka.");
      return;
    }

    this.loading = true;
    this.setButtonLoading(true);

    try {

      let profile;

      if (this.loginMode === "admin") {
        profile = await this.loginAdmin(identity, password);
      } else {
        profile = await this.loginStaff(identity, password);
      }

      this.currentUser = profile;

      if (window.App && typeof window.App.onLogin === "function") {
        window.App.onLogin(profile);
      } else {
        this.showError("Pengatur aplikasi belum siap.");
      }

    } catch (error) {

      console.error("Login error:", error);
      this.showError(error.message || "Login gagal.");

    } finally {

      this.loading = false;
      this.setButtonLoading(false);

    }
  },

  // ===================================
  // LOGIN ADMIN
  // ===================================

  async loginAdmin(email, password) {
    const { data, error } = await window.db.auth
      .signInWithPassword({
        email,
        password
      });

    if (error || !data.user) {
      throw new Error("Email atau password Admin salah.");
    }

    const { data: profile, error: profileError } =
      await window.db
        .from("profiles")
        .select("id, full_name, username, role, account_status")
        .eq("id", data.user.id)
        .single();

    if (
      profileError ||
      !profile ||
      profile.role !== "admin" ||
      profile.account_status !== "active"
    ) {
      await window.db.auth.signOut();

      throw new Error("Akun ini bukan Admin aktif.");
    }

    return profile;
  },

  // ===================================
  // LOGIN GURU / WALI
  // ===================================

  async loginStaff(username, pin) {
    const { data, error } = await window.db.functions.invoke(
      "account-manager",
      {
        body: {
          action: "login",
          username,
          pin
        }
      }
    );

    if (error) {
      throw new Error(
        data?.error || error.message || "Login gagal."
      );
    }

    if (!data || !data.session || !data.profile) {
      throw new Error(data?.error || "Data login tidak lengkap.");
    }

    const { error: sessionError } = await window.db.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token
    });

    if (sessionError) {
      throw new Error("Sesi login gagal disimpan.");
    }

    return data.profile;
  },

  // ===================================
  // PULIHKAN SESI LOGIN
  // ===================================

  async restoreSession() {
    if (!window.db) return null;

    const { data, error } = await window.db.auth.getSession();

    if (error || !data.session) {
      this.currentUser = null;
      return null;
    }

    const userId = data.session.user.id;

    const { data: profile, error: profileError } =
      await window.db
        .from("profiles")
        .select("id, full_name, username, role, account_status")
        .eq("id", userId)
        .single();

    if (
      profileError ||
      !profile ||
      profile.account_status !== "active"
    ) {
      await window.db.auth.signOut();
      this.currentUser = null;
      return null;
    }

    this.currentUser = profile;

    return profile;
  },

  // ===================================
  // LOGOUT
  // ===================================

  async logout() {
    if (window.db) {
      await window.db.auth.signOut();
    }

    this.currentUser = null;

    if (window.App) {
      window.App.onLogout();
    }
  },

  // ===================================
  // PESAN ERROR
  // ===================================

  showError(message) {
    const error = document.getElementById("auth-error");

    if (!error) return;

    error.textContent = message;
    error.style.display = "block";
  },

  setButtonLoading(loading) {
    const button = document.getElementById("auth-submit");

    if (!button) return;

    button.disabled = loading;

    button.textContent = loading
      ? "Memeriksa akun..."
      : "Masuk ke Aplikasi";

    button.style.opacity = loading ? "0.7" : "1";
  }

};
