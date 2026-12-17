// Public Live Sync Module (GitHub Pages + Firebase Cloud Auto-Sync & Live Requests)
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

    // 1. मुख्य वेबसाइट (ग्राहक के फोन) के लिए
    if (!isAdminPage) {
        // टोकन और सेटिंग्स लोड करना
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

        // ग्राहक का रिक्वेस्ट फॉर्म सीधे Firebase (online_requests) पर भेजना
        const reqForm = document.getElementById("reqForm");
        if (reqForm) {
            reqForm.addEventListener("submit", function () {
                const reqData = {
                    name: (document.getElementById("custName")?.value || "").trim(),
                    village: (document.getElementById("custVillage")?.value || "").trim(),
                    service: document.getElementById("custService")?.value || "",
                    note: (document.getElementById("custNote")?.value || "").trim(),
                    time: new Date().toLocaleString("hi-IN")
                };

                if (reqData.name) {
                    fetch(FIREBASE_URL + "/online_requests.json", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(reqData)
                    }).catch(err => console.log("Request push error:", err));
                }
            }, true); // Capture phase ताकि फॉर्म रीसेट होने से पहले डेटा पढ़ा जा सके
        }
    }

    // 2. एडमिन पैनल के लिए
    if (isAdminPage) {
        // टोकन ऑटो-सिंक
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

        // Firebase से ग्राहकों की लाइव ऑनलाइन रिक्वेस्ट लोड करना
        function fetchLiveRequests() {
            fetch(FIREBASE_URL + "/online_requests.json?t=" + Date.now())
                .then(r => r.json())
                .then(data => {
                    const reqDiv = document.getElementById("adminReqList");
                    const reqCount = document.getElementById("reqCount");
                    if (!reqDiv) return;

                    if (!data) {
                        if (reqCount) reqCount.innerText = "0";
                        reqDiv.innerHTML = "कोई नई रिक्वेस्ट नहीं है।";
                        return;
                    }

                    const entries = Object.entries(data);
                    if (reqCount) reqCount.innerText = entries.length;

                    reqDiv.innerHTML = entries.reverse().map(([key, r], idx) => `
                        <div style="padding:8px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:6px;">
                            <div>
                                <strong>${idx + 1}. ${r.name} (${r.village})</strong><br>
                                <small>${r.service} [${r.note || 'कोई नोट नहीं'}]</small><br>
                                <small style="color:#64748b;">🕒 ${r.time || ''}</small>
                            </div>
                            <button type="button" onclick="deleteFirebaseReq('${key}')" class="btn-sm" style="background:#16a34a; padding:5px 8px; font-size:0.8rem;">✔ पूरा हुआ</button>
                        </div>
                    `).join("");
                })
                .catch(err => console.log("Fetch requests error:", err));
        }

        // काम पूरा होने पर Firebase से रिक्वेस्ट हटाना
        window.deleteFirebaseReq = function (firebaseKey) {
            if (!confirm("क्या यह काम पूरा हो गया है? इसे लिस्ट से हटा दें?")) return;
            fetch(FIREBASE_URL + "/online_requests/" + firebaseKey + ".json", {
                method: "DELETE"
            })
            .then(() => fetchLiveRequests())
            .catch(() => alert("हटाने में समस्या आई, इंटरनेट जांचें।"));
        };

        // पैनल खुलते ही और हर 10 सेकंड में नई रिक्वेस्ट चेक करना
        fetchLiveRequests();
        setInterval(fetchLiveRequests, 10000);
        document.getElementById("unlockBtn")?.addEventListener("click", () => setTimeout(fetchLiveRequests, 150));
    }
});
