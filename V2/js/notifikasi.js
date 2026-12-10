
/* =========================================
   THOLABUL ILMI V2
   CUSTOM UI NOTIFICATION
   ALERT + CONFIRM + TOAST + LOADING
========================================= */

(function(){

  const icons = {
    success: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="m5 12 4 4L19 6"/>
      </svg>`,

    warning: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>
        <path d="M12 9v4"/>
        <path d="M12 17h.01"/>
      </svg>`,

    error: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="m15 9-6 6"/>
        <path d="m9 9 6 6"/>
      </svg>`,

    info: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 16v-4"/>
        <path d="M12 8h.01"/>
      </svg>`
  };

  function createRoot(){
    let root = document.querySelector(".ti-ui-overlay");

    if(root) return root;

    root = document.createElement("div");
    root.className = "ti-ui-overlay";
    root.innerHTML = `
      <div class="ti-ui-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ti-ui-title"
        aria-describedby="ti-ui-message">
        <div class="ti-ui-icon info" id="ti-ui-icon"></div>
        <h2 class="ti-ui-title" id="ti-ui-title"></h2>
        <p class="ti-ui-message" id="ti-ui-message"></p>
        <div class="ti-ui-actions" id="ti-ui-actions"></div>
      </div>
    `;

    document.body.appendChild(root);
    return root;
  }

  function showDialog(options = {}){
    const root = createRoot();

    const icon = root.querySelector("#ti-ui-icon");
    const title = root.querySelector("#ti-ui-title");
    const message = root.querySelector("#ti-ui-message");
    const actions = root.querySelector("#ti-ui-actions");

    const type = options.type || "info";

    icon.className = "ti-ui-icon " + type;
    icon.innerHTML = icons[type] || icons.info;

    title.textContent = options.title || "Informasi";
    message.textContent = options.message || "";

    actions.innerHTML = "";

    return new Promise(resolve => {

      let finished = false;

      function close(result){
        if(finished) return;
        finished = true;

        root.classList.remove("active");
        document.removeEventListener("keydown", onKeydown);

        setTimeout(() => {
          if(root.parentNode) root.remove();
        }, 240);

        resolve(result);
      }

      function onKeydown(event){
        if(event.key === "Escape"){
          close(options.confirm ? false : undefined);
        }
      }

      if(options.confirm){

        const cancel = document.createElement("button");
        cancel.className = "ti-ui-button secondary";
        cancel.textContent = options.cancelText || "Batal";
        cancel.addEventListener("click", () => close(false));
        actions.appendChild(cancel);

      }

      const accept = document.createElement("button");
      accept.className =
        "ti-ui-button " + (options.danger ? "danger" : "primary");

      accept.textContent = options.confirm
        ? (options.confirmText || "Ya, lanjutkan")
        : (options.buttonText || "Mengerti");

      accept.addEventListener("click", () => close(true));
      actions.appendChild(accept);

      root.onclick = event => {
        if(event.target === root){
          close(options.confirm ? false : undefined);
        }
      };

      document.addEventListener("keydown", onKeydown);

      requestAnimationFrame(() => {
        root.classList.add("active");
        accept.focus();
      });

    });
  }

  function alert(message, options = {}){
    if(typeof options === "string"){
      options = { title: options };
    }

    return showDialog({
      title: options.title || "Informasi",
      message: String(message ?? ""),
      type: options.type || "info",
      buttonText: options.buttonText || "Mengerti"
    });
  }

  function confirm(message, options = {}){
    return showDialog({
      title: options.title || "Konfirmasi",
      message: String(message ?? ""),
      type: options.type || "warning",
      confirm: true,
      confirmText: options.confirmText || "Ya, lanjutkan",
      cancelText: options.cancelText || "Batal",
      danger: options.danger === true
    });
  }

  function toast(message, type = "success", duration = 2800){
    let stack = document.querySelector(".ti-ui-toast-stack");

    if(!stack){
      stack = document.createElement("div");
      stack.className = "ti-ui-toast-stack";
      document.body.appendChild(stack);
    }

    const toast = document.createElement("div");
    toast.className = "ti-ui-toast " + type;

    const icon = document.createElement("span");
    icon.className = "ti-ui-toast-icon";
    icon.innerHTML = icons[type] || icons.info;

    const text = document.createElement("span");
    text.className = "ti-ui-toast-text";
    text.textContent = String(message ?? "");

    toast.append(icon, text);
    stack.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("removing");

      setTimeout(() => {
        toast.remove();

        if(stack && !stack.children.length){
          stack.remove();
        }
      }, 200);

    }, Math.max(1000, duration));
  }

  function loading(message = "Sedang memproses..."){
    const root = createRoot();

    const icon = root.querySelector("#ti-ui-icon");
    const title = root.querySelector("#ti-ui-title");
    const text = root.querySelector("#ti-ui-message");
    const actions = root.querySelector("#ti-ui-actions");

    icon.className = "ti-ui-icon info";
    icon.innerHTML = `<span class="ti-ui-spinner"></span>`;

    title.textContent = "Mohon tunggu";
    text.textContent = message;
    actions.innerHTML = "";

    root.onclick = null;
    root.classList.add("active");

    return function closeLoading(){
      root.classList.remove("active");
      setTimeout(() => root.remove(), 240);
    };
  }

  window.TIUI = {
    alert,
    confirm,
    toast,
    loading
  };

  console.log("Tholabul Ilmi UI Notification siap.");

})();
