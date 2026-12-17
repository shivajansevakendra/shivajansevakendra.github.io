document.addEventListener("DOMContentLoaded", function () {
    const isAdmin = !!document.getElementById("adminDashboard") || !!document.getElementById("pinScreen");
    const ADMIN_PAGE = "admin_shiva_29072001.html";

    const manifestLink = document.createElement("link");
    manifestLink.rel = "manifest";
    manifestLink.href = isAdmin ? "admin_manifest.json" : "manifest.json";
    document.head.appendChild(manifestLink);

    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    let deferredPrompt = null;

    const heroBtns = document.querySelector(".hero-btns");
    let pubBtn = null;
    if (!isAdmin && heroBtns) {
        pubBtn = document.createElement("button");
        pubBtn.type = "button";
        pubBtn.className = "btn-outline";
        pubBtn.style.cssText = "background: linear-gradient(135deg, #059669, #047857); border-color: #34d399; color: #ffffff; cursor: pointer;";
        pubBtn.innerHTML = "📲 ऐप डाउनलोड करें";
        heroBtns.appendChild(pubBtn);
        pubBtn.addEventListener("click", triggerInstall);
    }

    const headerNav = document.querySelector("header nav") || document.querySelector("header");
    let adminBtn = null;
    if (isAdmin && headerNav) {
        adminBtn = document.createElement("button");
        adminBtn.type = "button";
        adminBtn.className = "btn-sm";
        adminBtn.style.cssText = "background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; padding: 6px 12px; font-size: 0.82rem; margin-left: 6px; cursor: pointer; white-space: nowrap;";
        adminBtn.innerHTML = "📲 एडमिन ऐप";
        headerNav.appendChild(adminBtn);
        adminBtn.addEventListener("click", triggerInstall);
    }

    // फुटर में एडमिन बटन को हमेशा सुरक्षित रखना
    setTimeout(function () {
        const footerEl = document.querySelector("footer");
        if (!isAdmin && footerEl && !footerEl.querySelector('a[href*="admin"]')) {
            footerEl.style.paddingBottom = "85px";
            const div = document.createElement("div");
            div.style.marginTop = "12px";
            div.innerHTML = `<a href="${ADMIN_PAGE}" style="display:inline-block; background:#1e293b; color:#fde68a; padding:6px 14px; border-radius:6px; text-decoration:none; font-size:0.82rem; border:1px solid #f59e0b;">🔒 एडमिन पैनल (Shop Login)</a>`;
            footerEl.appendChild(div);
        }
    }, 400);

    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
    });

    async function triggerInstall() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === "accepted") {
                if (pubBtn) pubBtn.style.display = "none";
                if (adminBtn) adminBtn.style.display = "none";
            }
            deferredPrompt = null;
        } else {
            alert("📲 ऐप इंस्टॉल करने के लिए ब्राउज़र के ऊपर (⋮) मेनू पर क्लिक करें और 'Install app' या 'Add to Home screen' चुनें।");
        }
    }
});

