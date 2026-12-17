// Security Shield Module: Rate Limiting, Password Lock & Firebase Private Vault Sync (All 9 Modules)
document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById("adminDashboard");
    if (!adminDash) return;

    const FIREBASE_VAULT_URL = "https://" + "shiva-csc-default-rtdb.asia-southeast1.firebasedatabase.app/private_vault_9301.json";

    function getVaultKey() {
        return localStorage.getItem("shiva_server_secret") || "Shiva@9301#CSC";
    }

    let failCount = parseInt(localStorage.getItem("shiva_pin_fails") || "0");
    let lockUntil = parseInt(localStorage.getItem("shiva_lock_until") || "0");

    // 1. 3 बार गलत पिन डालने पर 5 मिनट का सुरक्षा लॉक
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

    // 2. संपूर्ण क्लाउड बैकअप बॉक्स
    const secBox = document.createElement("div");
    secBox.className = "admin-box";
    secBox.style.borderLeft = "4px solid #16a34a";
    secBox.innerHTML = `
        <h4>🔐 संपूर्ण क्लाउड बैकअप (Firebase Private Vault)</h4>
        <p style="font-size:0.82rem; color:#475569; margin-bottom:8px;">आपके दुकान का पूरा हिसाब, उधार खाता, कोचिंग फीस, खर्च और टोकन सुरक्षित क्लाउड पर सेव होंगे:</p>
        <div class="row">
            <button type="button" id="secBackupBtn" class="btn-sm" style="background:#15803d;">🛡️ संपूर्ण बैकअप लें</button>
            <button type="button" id="secRestoreBtn" class="btn-sm" style="background:#0f4c81;">📥 संपूर्ण डेटा वापस लाएं</button>
        </div>
        <hr style="margin:12px 0; border:0; border-top:1px solid #e2e8f0;">
        <p style="font-size:0.85rem; font-weight:600; margin-bottom:6px;">🔑 बैकअप सुरक्षा पासवर्ड (डिफ़ॉल्ट: Shiva@9301#CSC)</p>
        <div class="row">
            <input type="text" id="newServerKeyInput" placeholder="नया पासवर्ड (कम से कम 6 अक्षर)">
            <button type="button" id="chgServerKeyBtn" class="btn-sm" style="background:#b45309;">पासवर्ड बदलें</button>
        </div>
    `;
    adminDash.appendChild(secBox);

    // नया बैकअप पासवर्ड सेट करना
    document.getElementById("chgServerKeyBtn").addEventListener("click", function () {
        const nextKey = document.getElementById("newServerKeyInput").value.trim();
        if (nextKey.length < 6) return alert("कृपया कम से कम 6 अक्षरों का पासवर्ड लिखें!");

        localStorage.setItem("shiva_server_secret", nextKey);
        document.getElementById("newServerKeyInput").value = "";
        alert("✅ नया बैकअप पासवर्ड सेव हो गया है! अब 'संपूर्ण बैकअप लें' दबाकर इसे क्लाउड पर भी अपडेट कर दें।");
    });

    // संपूर्ण बैकअप लेना (सभी 9 मॉड्यूल + पब्लिक सिंक सहित)
    document.getElementById("secBackupBtn").addEventListener("click", function (e) {
        e.stopImmediatePropagation();

        const fullPayload = {
            vaultKey: getVaultKey(),
            savedAt: new Date().toLocaleString("hi-IN"),
            ledger: JSON.parse(localStorage.getItem("shiva_ledger") || "{}"),
            history: JSON.parse(localStorage.getItem("shiva_tx_history") || "[]"),
            udhaarKhata: JSON.parse(localStorage.getItem("shiva_udhaar_khata") || "[]"),
            coachingStudents: JSON.parse(localStorage.getItem("shiva_coaching_students") || "[]"),
            expenses: JSON.parse(localStorage.getItem("shiva_expenses") || "[]"),
            monthlyLog: JSON.parse(localStorage.getItem("shiva_monthly_log") || "[]"),
            appTokens: JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]"),
            whiteLabelCfg: JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}"),
            shopUpiId: localStorage.getItem("shiva_shop_upi_id") || ""
        };

        fetch(FIREBASE_VAULT_URL, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(fullPayload)
        })
        .then(r => r.json())
        .then(() => {
            if (typeof pushToFirebase === "function") {
                pushToFirebase(false);
            }
            alert("✅ संपूर्ण दुकान हिसाब, उधार खाता, कोचिंग फीस और टोकन सुरक्षित क्लाउड पर सेव हो गए हैं!");
        })
        .catch(() => alert("❌ बैकअप लेने में समस्या आई, कृपया अपना इंटरनेट कनेक्शन जाँचें।"));
    }, true);

    // संपूर्ण बैकअप वापस लाना (पासवर्ड वेरिफिकेशन के साथ)
    document.getElementById("secRestoreBtn").addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        if (!confirm("क्या आप क्लाउड से अपना संपूर्ण सुरक्षित डेटा वापस लोड करना चाहते हैं?")) return;

        fetch(FIREBASE_VAULT_URL + "?t=" + Date.now())
        .then(r => r.json())
        .then(data => {
            if (!data || !data.ledger) {
                return alert("⚠️ क्लाउड पर अभी कोई बैकअप डेटा नहीं मिला।");
            }

            if (data.vaultKey && data.vaultKey !== getVaultKey()) {
                const enteredKey = prompt("🔐 बैकअप वापस लाने के लिए अपना सुरक्षा पासवर्ड दर्ज करें:");
                if (enteredKey !== data.vaultKey) {
                    return alert("❌ गलत पासवर्ड! डेटा लोड नहीं किया गया।");
                }
                localStorage.setItem("shiva_server_secret", enteredKey);
            }

            localStorage.setItem("shiva_ledger", JSON.stringify(data.ledger));
            localStorage.setItem("shiva_tx_history", JSON.stringify(data.history || []));
            localStorage.setItem("shiva_udhaar_khata", JSON.stringify(data.udhaarKhata || []));
            localStorage.setItem("shiva_coaching_students", JSON.stringify(data.coachingStudents || []));
            localStorage.setItem("shiva_expenses", JSON.stringify(data.expenses || []));
            localStorage.setItem("shiva_monthly_log", JSON.stringify(data.monthlyLog || []));
            localStorage.setItem("shiva_app_tokens", JSON.stringify(data.appTokens || []));
            if (data.shopUpiId) localStorage.setItem("shiva_shop_upi_id", data.shopUpiId);
            if (data.whiteLabelCfg && Object.keys(data.whiteLabelCfg).length > 0) {
                localStorage.setItem("csc_white_label_cfg", JSON.stringify(data.whiteLabelCfg));
            }

            alert(`✅ आपका संपूर्ण डेटा (${data.savedAt || 'सुरक्षित बैकअप'}) सफलतापूर्वक वापस आ गया है!`);
            location.reload();
        })
        .catch(() => alert("❌ क्लाउड से डेटा नहीं मिल पाया, इंटरनेट कनेक्शन जाँचें।"));
    }, true);
});
