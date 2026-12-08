
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#F4F7FC">

  <title>Tholabul Ilmi</title>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <script src="https://unpkg.com/lucide@latest"></script>

  <link rel="stylesheet" href="css/global.css">
  <link rel="stylesheet" href="css/navigasi.css">
  <link rel="stylesheet" href="css/dashboard.css">
</head>

<body>

  <div id="app">
    <main id="app-content"></main>
    <nav id="bottom-dock" style="display:none;"></nav>
  </div>

  <!-- Supabase -->
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

  <!-- Modul aplikasi: urutan jangan diubah -->
  <script src="js/supabase.js"></script>
  <script src="js/auth.js"></script>
  <script src="js/navigasi.js"></script>
  <script src="js/dashboard.js"></script>
  <script src="js/app.js"></script>

</body>
</html>
="log-out"
              style="width:15px;height:15px;vertical-align:middle;"></i>
            Keluar dari Aplikasi
          </button>

        </div>

      </section>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

};

// =====================================
// JALANKAN APLIKASI
// =====================================

document.addEventListener("DOMContentLoaded", function () {
  App.init();
});
