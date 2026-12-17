// Security Shield Module: Encrypted Private Vault Sync & Rate Limiting (All 9 Modules)
document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById("adminDashboard");
    if (!adminDash) return;

    const FIREBASE_VAULT_URL = "https://" + "shiva-csc-default-rtdb.asia-southeast1.firebasedatabase.app/private_vault_9301.json";

    function getVaultKey() {
        return localStorage.getItem("shiva_server_secret") || "Shiva@9301#CSC";
    }

    function lockData(plainStr, key) {
        let out = "";
        for (let i = 0; i < plainStr.length; i++) {
            out += String.fromCharCode(plainStr.charCodeAt(i) ^ key.charCodeAt(i % key.length));
        }
        return btoa(unescape(encodeURIComponent(out)));
    }

    function unlockData(cipherStr, key) {
        try {
            const raw = decodeURIComponent(escape(atob(cipherStr)));
            let out = "";
            for (let i = 0; i < raw.length; i++) {
                out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % key.length));
            }
            return out;
        } catch (e) {
            return null;
        }
    }

    function buildVaultSnapshot() {
        return JSON.stringify({
            ledger: JSON.parse(localStorage.getItem("shiva_ledger") || "{}"),
            history: JSON.parse(localStorage.getItem("shiva_tx_history") || "[]"),
            udhaarKhata: JSON.parse(localStorage.getItem("shiva_udhaar_khata") || "[]"),
            coachingStudents: JSON.parse(localStorage.getItem("shiva_coaching_students") || "[]"),
            expenses: JSON.parse(localStorage.getItem("shiva_expenses") || "[]"),
            monthlyLog: JSON.parse(localStorage.getItem("shiva_monthly_log") || "[]"),
            appTokens: JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]"),
            whiteLabelCfg: JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}"),
            shopUpiId: localStorage.getItem("shiva_shop_upi_id") || "",
            adminPin: localStorage.getItem("shiva_admin_pin") || ""
        });
    }

    function autoPushAdminToFirebase(showAlert) {
        const key = getVaultKey();
        const encryptedPayload = lockData(buildVaultSnapshot(), key);

        const vaultBox = {
            vaultKey: key,
            encryptedData: encryptedPayload,
            savedAt: new Date().toLocaleString("hi-IN")
        };

        fetch(FIREBASE_VAULT_URL, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(vaultBox)
        })
        .then(r => r.json())
        .then(res => {
            if (res && res.error) {
                if (showAlert) alert("❌ Firebase पासवर्ड अस्वीकृत! कृपया सही पासवर्ड सेट करें।");
                return;
            }
            if (typeof pushToFirebase === "function") pushToFirebase(false);
            if (showAlert) alert("✅ आपका पूरा हिसाब एन्क्रिप्ट होकर सुरक्षित क्लाउड पर सेव हो गया है!");
        })
        .catch(() => {
            if (showAlert) alert("❌ इंटरनेट कनेक्शन की जाँच करें।");
        });
    }
    function autoPullAdminFromFirebase(isManual) {
        fetch(FIREBASE_VAULT_URL + "?t=" + Date.now())
        .then(r => r.json())
        .then(wrapper => {
            if (!wrapper || !wrapper.encryptedData) {
                if (isManual) alert("⚠️ क्लाउड पर अभी कोई एन्क्रिप्टेड बैकअप नहीं मिला।");
                return;
            }

            let key = getVaultKey();
            let decryptedJson = unlockData(wrapper.encryptedData, key);
            let data = null;

            try { data = JSON.parse(decryptedJson); } catch (e) { data = null; }

            if (!data || !data.ledger) {
                if (!isManual) return;
                const enteredKey = prompt("🔐 डेटा अनलॉक करने के लिए अपना निजी Firebase पासवर्ड दर्ज करें:");
                if (!enteredKey) return;
                decryptedJson = unlockData(wrapper.encryptedData, enteredKey);
                try { data = JSON.parse(decryptedJson); } catch (e) { data = null; }

                if (!data || !data.ledger) {
                    return alert("❌ गलत पासवर्ड! डेटा अनलॉक नहीं हो सका।");
                }
                localStorage.setItem("shiva_server_secret", enteredKey);
            }

            const incomingSnap = JSON.stringify({
                ledger: data.ledger || {},
                history: data.history || [],
                udhaarKhata: data.udhaarKhata || [],
                coachingStudents: data.coachingStudents || [],
                expenses: data.expenses || [],
                monthlyLog: data.monthlyLog || [],
                appTokens: data.appTokens || [],
                whiteLabelCfg: data.whiteLabelCfg || {},
                shopUpiId: data.shopUpiId || "",
                adminPin: data.adminPin || ""
            });

            if (incomingSnap !== buildVaultSnapshot() || isManual) {
                localStorage.setItem("shiva_ledger", JSON.stringify(data.ledger));
                localStorage.setItem("shiva_tx_history", JSON.stringify(data.history || []));
                localStorage.setItem("shiva_udhaar_khata", JSON.stringify(data.udhaarKhata || []));
                localStorage.setItem("shiva_coaching_students", JSON.stringify(data.coachingStudents || []));
                localStorage.setItem("shiva_expenses", JSON.stringify(data.expenses || []));
                localStorage.setItem("shiva_monthly_log", JSON.stringify(data.monthlyLog || []));
                localStorage.setItem("shiva_app_tokens", JSON.stringify(data.appTokens || []));
                if (data.shopUpiId) localStorage.setItem("shiva_shop_upi_id", data.shopUpiId);
                if (data.adminPin) localStorage.setItem("shiva_admin_pin", data.adminPin);
                if (data.whiteLabelCfg && Object.keys(data.whiteLabelCfg).length > 0) {
                    localStorage.setItem("csc_white_label_cfg", JSON.stringify(data.whiteLabelCfg));
                }

                if (isManual) {
                    alert(`✅ क्लाउड से एन्क्रिप्टेड डेटा (${wrapper.savedAt || ''}) सफलतापूर्वक लोड हो गया!`);
                    location.reload();
                } else {
                    if (document.getElementById("dispCash")) document.getElementById("dispCash").innerText = "₹ " + (data.ledger.cash || 0);
                    if (document.getElementById("dispPortal")) document.getElementById("dispPortal").innerText = "₹ " + (data.ledger.portal || 0);
                    if (document.getElementById("dispKamai")) document.getElementById("dispKamai").innerText = "₹ " + (data.ledger.kamai || 0);
                    if (document.getElementById("dispUdhaar")) document.getElementById("dispUdhaar").innerText = "₹ " + (data.ledger.udhaar || 0);
                }
            }
        })
        .catch(() => {
            if (isManual) alert("❌ क्लाउड से डेटा नहीं मिल पाया।");
        });
    }

    let failCount = parseInt(localStorage.getItem("shiva_pin_fails") || "0");
    let lockUntil = parseInt(localStorage.getItem("shiva_lock_until") || "0");

    const unlockBtn = document.getElementById("unlockBtn");
    if (unlockBtn) {
        unlockBtn.addEventListener("click", function (e) {
            const now = Date.now();
            if (now < lockUntil) {
                e.stopImmediatePropagation();
                const mins = Math.ceil((lockUntil - now) / 60000);
                return alert(`⚠️ सुरक्षा कारणों से एडमिन पैनल ${mins} मिनट के लिए लॉक है!`);
            }

            setTimeout(() => {
                if (adminDash.style.display === "block") {
                    failCount = 0;
                    localStorage.setItem("shiva_pin_fails", "0");
                    autoPullAdminFromFirebase(false);
                } else {
                    failCount++;
                    localStorage.setItem("shiva_pin_fails", failCount.toString());
                    if (failCount >= 3) {
                        lockUntil = Date.now() + 5 * 60 * 1000;
                        localStorage.setItem("shiva_lock_until", lockUntil.toString());
                        alert("🚫 3 बार गलत पिन डालने के कारण पैनल 5 मिनट के लिए लॉक कर दिया गया है!");
                    }
                }
            }, 50);
        }, true);
    }

    let lastAdminSnapshot = buildVaultSnapshot();
    setInterval(function () {
        if (adminDash.style.display !== "block") return;
        const currentSnap = buildVaultSnapshot();
        if (currentSnap !== lastAdminSnapshot) {
            lastAdminSnapshot = currentSnap;
            autoPushAdminToFirebase(false);
        }
    }, 3000);

    const secBox = document.createElement("div");
    secBox.className = "admin-box";
    secBox.style.borderLeft = "4px solid #16a34a";
    secBox.innerHTML = `
        <h4>🔐 एन्क्रिप्टेड क्लाउड वॉल्ट (Password Protected)</h4>
        <p style="font-size:0.82rem; color:#059669; font-weight:600; margin-bottom:8px;">🟢 आपका पूरा हिसाब पासवर्ड से लॉक होकर सुरक्षित क्लाउड पर सेव हो रहा है।</p>
        <div class="row">
            <button type="button" id="secBackupBtn" class="btn-sm" style="background:#15803d;">🛡️ अभी सुरक्षित सेव करें</button>
            <button type="button" id="secRestoreBtn" class="btn-sm" style="background:#0f4c81;">📥 डेटा वापस लाएं</button>
        </div>
        <hr style="margin:12px 0; border:0; border-top:1px solid #e2e8f0;">
        <p style="font-size:0.85rem; font-weight:600; margin-bottom:6px;">🔑 निजी Firebase वॉल्ट पासवर्ड सेट करें</p>
        <div class="row">
            <input type="password" id="newServerKeyInput" placeholder="नया गुप्त पासवर्ड (कम से कम 6 अक्षर)">
            <button type="button" id="chgServerKeyBtn" class="btn-sm" style="background:#b45309;">पासवर्ड सेव करें</button>
        </div>
    `;
    adminDash.appendChild(secBox);

    document.getElementById("chgServerKeyBtn").addEventListener("click", function () {
        const nextKey = document.getElementById("newServerKeyInput").value.trim();
        if (nextKey.length < 6) return alert("कृपया कम से कम 6 अक्षरों का मजबूत पासवर्ड लिखें!");
        localStorage.setItem("shiva_server_secret", nextKey);
        document.getElementById("newServerKeyInput").value = "";
        autoPushAdminToFirebase(true);
    });

    document.getElementById("secBackupBtn").addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        autoPushAdminToFirebase(true);
    }, true);

    document.getElementById("secRestoreBtn").addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        if (confirm("क्या आप क्लाउड से अपना एन्क्रिप्टेड डेटा लोड करना चाहते हैं?")) {
            autoPullAdminFromFirebase(true);
        }
    }, true);
});
