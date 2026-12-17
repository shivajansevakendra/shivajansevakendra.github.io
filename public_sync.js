// Public Live Sync Module (GitHub Pages + Firebase Cloud Auto-Sync)
const FIREBASE_URL = "https://" + "shiva-csc-default-rtdb.asia-southeast1.firebasedatabase.app";

function pushToFirebase(showAlert) {
    const publicPayload = {
        appTokens: JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]"),
        whiteLabelCfg: JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}"),
        shopUpiId: localStorage.getItem("shiva_shop_upi_id") || "",
        updatedAt: new Date().toLocaleString("hi-IN")
    };
    fetch(FIREBASE_URL + "/public_data.json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(publicPayload)
    })
    .then(r => r.json())
    .then(() => {
        if (showAlert) {
            alert("✅ सभी टोकन और सेटिंग्स ऑनलाइन लाइव हो गए हैं! अब ग्राहक अपने फोन पर देख सकते हैं।");
        }
    })
    .catch(() => {
        if (showAlert) {
            alert("❌ इंटरनेट या Firebase कनेक्शन की जाँच करें।");
        }
    });
}
document.addEventListener("DOMContentLoaded", function () {
    const isAdminPage = Boolean(document.getElementById("adminDashboard") || document.getElementById("secBackupBtn"));

    if (!isAdminPage) {
        fetch(FIREBASE_URL + "/public_data.json?t=" + Date.now())
            .then(r => r.json())
            .then(data => {
                if (!data) return;
                let needReload = false;

                if (data.appTokens) {
                    localStorage.setItem("shiva_app_tokens", JSON.stringify(data.appTokens));
                }
                if (data.shopUpiId && localStorage.getItem("shiva_shop_upi_id") !== data.shopUpiId) {
                    localStorage.setItem("shiva_shop_upi_id", data.shopUpiId);
                    needReload = true;
                }
                if (data.whiteLabelCfg && Object.keys(data.whiteLabelCfg).length > 0) {
                    const oldCfg = localStorage.getItem("csc_white_label_cfg") || "";
                    const newCfg = JSON.stringify(data.whiteLabelCfg);
                    if (oldCfg !== newCfg) {
                        localStorage.setItem("csc_white_label_cfg", newCfg);
                        needReload = true;
                    }
                }
                if (needReload && !sessionStorage.getItem("shiva_synced_once")) {
                    sessionStorage.setItem("shiva_synced_once", "1");
                    location.reload();
                }
            })
            .catch(err => console.log("Sync error:", err));
    }
    if (isAdminPage) {
        let lastTokenSnapshot = localStorage.getItem("shiva_app_tokens") || "[]";
        setInterval(function () {
            const currentSnapshot = localStorage.getItem("shiva_app_tokens") || "[]";
            if (currentSnapshot !== lastTokenSnapshot) {
                lastTokenSnapshot = currentSnapshot;
                pushToFirebase(false);
            }
        }, 2000);

        const secBackupBtn = document.getElementById("secBackupBtn");
        if (secBackupBtn) {
            secBackupBtn.addEventListener("click", function (e) {
                e.stopImmediatePropagation();
                pushToFirebase(true);
            }, true);
        }
    }
});
