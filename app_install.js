document.addEventListener("DOMContentLoaded", function () {
    const isAdmin = !!document.getElementById("adminDashboard") || !!document.getElementById("pinScreen");
    const ADMIN_PAGE = "admin_shiva_29072001.html";

    // 1. सही Manifest फाइल लिंक करना
    const manifestLink = document.createElement("link");
    manifestLink.rel = "manifest";
    manifestLink.href = isAdmin ? "admin_manifest.json" : "manifest.json";
    document.head.appendChild(manifestLink);

    // 2. Service Worker रजिस्टर करना
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    let deferredPrompt = null;

    // 3. मुख्य वेबसाइट (Public) पर 'ऐप डाउनलोड करें' बटन जोड़ना
    const heroBtns = document.querySelector(".hero-btns");
    let pubBtn = null;
    if (!isAdmin && heroBtns) {
        pubBtn = document.createElement("button");
        pubBtn.type = "button";
        pubBtn.className = "btn-outline";
        pubBtn.style.cssText = "background: linear-gradient(135deg, #059669, #047857); border-color: #34d399; cursor: pointer;";
        pubBtn.innerHTML = "📲 ऐप डाउनलोड करें";
        heroBtns.appendChild(pubBtn);
        pubBtn.addEventListener("click", triggerInstall);
    }

    // 4. मुख्य वेबसाइट के ऊपर मेनू और नीचे फुटर में '🔒 एडमिन' बटन जोड़ना
    const navBar = document.querySelector("header nav");
    if (!isAdmin && navBar) {
        const adminNavLink = document.createElement("a");
        adminNavLink.href = ADMIN_PAGE;
        adminNavLink.style.cssText = "background: rgba(245, 158, 11, 0.25); color: #fde68a; border: 1px solid rgba(245, 158, 11, 0.5);";
        adminNavLink.innerHTML = "🔒 एडमिन";
        navBar.appendChild(adminNavLink);
    }

    const footerEl = document.querySelector("footer");
    if (!isAdmin && footerEl) {
        const footerAdminDiv = document.createElement("div");
        footerAdminDiv.style.marginTop = "12px";
        footerAdminDiv.innerHTML = `<a href="${ADMIN_PAGE}" style="display:inline-block; background:#1e293b; color:#fde68a; padding:6px 14px; border-radius:6px; text-decoration:none; font-size:0.82rem; border:1px solid #f59e0b;">🔒 एडमिन पैनल (Shop Login)</a>`;
        footerEl.appendChild(footerAdminDiv);
    }

    // 5. एडमिन पैनल पर '📲 एडमिन ऐप' बटन (एक लाइन में साफ-सुथरा)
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

    // 6. ऐप इंस्टॉल पॉप-अप चलाना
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
