import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const AUTO_CLOUD_CONFIG = window.__THOLABUL_CLOUD_CONFIG__ || {
  apiKey: "AUTO_MANAGED_BY_APP",
  authDomain: "tholabul-ilmi-realtime.firebaseapp.com",
  projectId: "tholabul-ilmi-realtime",
  storageBucket: "tholabul-ilmi-realtime.appspot.com",
  messagingSenderId: "100000000000",
  appId: "1:100000000000:web:tholabulilmi"
};

window.RealtimeSync = {
  isOnline: navigator.onLine,
  db: null,
  docRef: null,

  async init() {
    this.bindNetworkListeners();
    try {
      if (AUTO_CLOUD_CONFIG.apiKey && AUTO_CLOUD_CONFIG.apiKey !== "AUTO_MANAGED_BY_APP") {
        const app = initializeApp(AUTO_CLOUD_CONFIG);
        const auth = getAuth(app);
        await signInAnonymously(auth);
        this.db = getFirestore(app);
        this.docRef = doc(this.db, "tholabul_ilmi_state", "shared_live_db");
        onSnapshot(this.docRef, (snap) => {
          if (snap.exists() && window.AppController) {
            window.AppController.applyRemoteSnapshot(snap.data());
          }
          this.updateStatusBadge();
        });
      } else {
        this.channel = new BroadcastChannel("tholabul_ilmi_realtime_channel");
        this.channel.onmessage = (event) => {
          if (event.data && event.data.type === "SYNC_STATE" && window.AppController) {
            window.AppController.applyRemoteSnapshot(event.data.payload);
          }
        };
        this.updateStatusBadge();
      }
    } catch (err) {
      console.warn("Mode cache lokal otomatis aktif:", err);
      this.updateStatusBadge();
    }
  },

  bindNetworkListeners() {
    window.addEventListener("online", () => {
      this.isOnline = true;
      this.updateStatusBadge();
      if (window.AppController) window.AppController.pushAllToCloud();
    });
    window.addEventListener("offline", () => {
      this.isOnline = false;
      this.updateStatusBadge();
    });
  },

  async pushState(payload) {
    if (this.db && this.docRef && this.isOnline) {
      await setDoc(this.docRef, { ...payload, updatedAt: Date.now() }, { merge: true });
    }
    if (this.channel) {
      this.channel.postMessage({ type: "SYNC_STATE", payload });
    }
    this.updateStatusBadge();
  },

  updateStatusBadge() {
    const badge = document.getElementById("online-status-badge");
    if (!badge) return;
    if (this.isOnline) {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 online-dot"></span> Online Otomatis`;
    } else {
      badge.className = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span> Offline (Cache Lokal)`;
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  window.RealtimeSync.init();
});
