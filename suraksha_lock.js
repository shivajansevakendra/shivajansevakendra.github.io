// Security Shield Module: Rate Limiting, Password Lock & Automatic Firebase Cloud Sync (All 9 Modules)
document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById("adminDashboard");
    if (!adminDash) return;

    const FIREBASE_VAULT_URL = "https://" + "shiva-csc-default-rtdb.asia-southeast1.firebasedatabase.app/private_vault_9301.json";

    function getVaultKey() {
        return localStorage.getItem("shiva_server_secret") || "Shiva@9301#CSC";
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
        const snapObj = JSON.parse(buildVaultSnapshot());
        snapObj.vaultKey = getVaultKey();
        snapObj.savedAt = new Date().toLocaleString("hi-IN");

        fetch(FIREBASE_VAULT_URL, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(snapObj)
        })
        .then(r => r.json())
        .then(() => {
            if (typeof pushToFirebase === "function") pushToFirebase(false);
            if (showAlert) alert("✅ आपका पूरा एडमिन हिसाब और सेटिंग्स Firebase पर लाइव सेव हो गई हैं!");
        })
        .catch(() => {
            if (showAlert) alert("❌ इंटरनेट कनेक्शन की जाँच करें, क्लाउड सेव नहीं हो पाया।");
        });
    }

    function autoPullAdminFromFirebase(isManual) {
        fetch(FIREBASE_VAULT_URL + "?t=" + Date.now())
        .then(r => r.json())
        .then(data => {
            if (!data || !data.ledger) {
                if (isManual) alert("⚠️ क्लाउड पर अभी कोई डेटा सेव नहीं है।");
                return;
            }

            if (isManual && data.vaultKey && data.vaultKey !== getVaultKey()) {
                const enteredKey = prompt("🔐 डेटा वापस लाने के लिए सुरक्षा पासवर्ड दर्ज करें:");
                if (enteredKey !== data.vaultKey) return alert("❌ गलत पासवर्ड!");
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
                    alert(`✅ क्लाउड से पूरा डेटा (${data.savedAt || ''}) लोड हो गया है!`);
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

    // 1. 3 बार गलत पिन डालने पर 5 मिनट का सुरक्षा लॉक + अनलॉक पर लाइव सिंक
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

    // 2. हर 3 सेकंड में एडमिन बदलावों को अपने आप Firebase पर सेव करना
    let lastAdminSnapshot = buildVaultSnapshot();
    setInterval(function () {
        if (adminDash.style.display !== "block") return;
        const currentSnap = buildVaultSnapshot();
        if (currentSnap !== lastAdminSnapshot) {
            lastAdminSnapshot = currentSnap;
            autoPushAdminToFirebase(false);
        }
    }, 3000);

    // 3. क्लाउड सिंक स्टेटस व मैनुअल कंट्रोल बॉक्स
    const secBox = document.createElement("div");
    secBox.className = "admin-box";
    secBox.style.borderLeft = "4px solid #16a34a";
    secBox.innerHTML = `
        <h4>☁️ लाइव एडमिन क्लाउड सिंक (Auto-Online)</h4>
        <p style="font-size:0.82rem; color:#059669; font-weight:600; margin-bottom:8px;">🟢 ऑटो-सिंक चालू है: आपकी हर एंट्री अपने आप ऑनलाइन सेव हो रही है।</p>
        <div class="row">
            <button type="button" id="secBackupBtn" class="btn-sm" style="background:#15803d;">☁️ अभी सेव करें</button>
            <button type="button" id="secRestoreBtn" class="btn-sm" style="background:#0f4c81;">📥 क्लाउड से लोड करें</button>
        </div>
        <hr style="margin:12px 0; border:0; border-top:1px solid #e2e8f0;">
        <p style="font-size:0.85rem; font-weight:600; margin-bottom:6px;">🔑 बैकअप सुरक्षा पासवर्ड (डिफ़ॉल्ट: Shiva@9301#CSC)</p>
        <div class="row">
            <input type="text" id="newServerKeyInput" placeholder="नया पासवर्ड (कम से कम 6 अक्षर)">
            <button type="button" id="chgServerKeyBtn" class="btn-sm" style="background:#b45309;">पासवर्ड बदलें</button>
        </div>
    `;
    adminDash.appendChild(secBox);

    document.getElementById("chgServerKeyBtn").addEventListener("click", function () {
        const nextKey = document.getElementById("newServerKeyInput").value.trim();
        if (nextKey.length < 6) return alert("कृपया कम से कम 6 अक्षरों का पासवर्ड लिखें!");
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
        if (confirm("क्या आप क्लाउड से अपना पूरा ताज़ा डेटा लोड करना चाहते हैं?")) {
            autoPullAdminFromFirebase(true);
        }
    }, true);
});
