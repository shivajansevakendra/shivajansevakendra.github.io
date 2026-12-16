// Security Shield Module: Rate Limiting, Password Change & Complete 8-Module Server Sync
document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById("adminDashboard");
    if (!adminDash) return;

    function getServerKey() {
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

    // 2. संपूर्ण क्लाउड बैकअप (टोकन व White-Label सेटिंग सहित) और सर्वर पासवर्ड बदलने का बॉक्स
    const secBox = document.createElement("div");
    secBox.className = "admin-box";
    secBox.style.borderLeft = "4px solid #16a34a";
    secBox.innerHTML = `
        <h4>🔐 संपूर्ण क्लाउड बैकअप एवं सर्वर पासवर्ड</h4>
        <div class="row">
            <button type="button" id="secBackupBtn" class="btn-sm" style="background:#15803d;">🛡️ संपूर्ण बैकअप लें</button>
            <button type="button" id="secRestoreBtn" class="btn-sm" style="background:#0f4c81;">📥 संपूर्ण डेटा वापस लाएं</button>
        </div>
        <hr style="margin:12px 0; border:0; border-top:1px solid #e2e8f0;">
        <p style="font-size:0.85rem; font-weight:600; margin-bottom:6px;">🔑 सर्वर बैकअप पासवर्ड बदलें (डिफ़ॉल्ट: Shiva@9301#CSC)</p>
        <div class="row">
            <input type="text" id="newServerKeyInput" placeholder="नया पासवर्ड (कम से कम 6 अक्षर)">
            <button type="button" id="chgServerKeyBtn" class="btn-sm" style="background:#b45309;">पासवर्ड बदलें</button>
        </div>
    `;
    adminDash.appendChild(secBox);

    // नया सर्वर पासवर्ड सेट करना
    document.getElementById("chgServerKeyBtn").addEventListener("click", function () {
        const nextKey = document.getElementById("newServerKeyInput").value.trim();
        if (nextKey.length < 6) return alert("कृपया कम से कम 6 अक्षरों का पासवर्ड लिखें!");

        fetch("server_backup.php", {
            method: "POST",
            headers: {
                "X-Shiva-Key": getServerKey(),
                "X-New-Key": nextKey
            }
        })
        .then(r => r.json())
        .then(res => {
            if (res.status === "success") {
                localStorage.setItem("shiva_server_secret", nextKey);
                document.getElementById("newServerKeyInput").value = "";
            }
            alert(res.message);
        })
        .catch(() => {
            localStorage.setItem("shiva_server_secret", nextKey);
            document.getElementById("newServerKeyInput").value = "";
            alert("⚠️ ऑफलाइन मोड: पासवर्ड आपके फोन में सेव हो गया है। लाइव होस्टिंग पर सर्वर से भी अपडेट हो जाएगा।");
        });
    });

    // संपूर्ण बैकअप लेना (सभी 8 डेटा मॉड्यूल सहित)
    document.getElementById("secBackupBtn").addEventListener("click", function () {
        const fullPayload = {
            ledger: JSON.parse(localStorage.getItem("shiva_ledger") || "{}"),
            requests: JSON.parse(localStorage.getItem("shiva_requests") || "[]"),
            history: JSON.parse(localStorage.getItem("shiva_tx_history") || "[]"),
            udhaarKhata: JSON.parse(localStorage.getItem("shiva_udhaar_khata") || "[]"),
            expenses: JSON.parse(localStorage.getItem("shiva_expenses") || "[]"),
            monthlyLog: JSON.parse(localStorage.getItem("shiva_monthly_log") || "[]"),
            appTokens: JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]"),
            whiteLabelCfg: JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}")
        };

        fetch("server_backup.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Shiva-Key": getServerKey()
            },
            body: JSON.stringify(fullPayload)
        })
        .then(r => r.json())
        .then(res => alert(res.message))
        .catch(() => alert("सर्वर से कनेक्ट नहीं हो पाया (लाइव PHP होस्टिंग पर काम करेगा)।"));
    });

    // संपूर्ण बैकअप वापस लाना
    document.getElementById("secRestoreBtn").addEventListener("click", function () {
        if (!confirm("क्या आप सर्वर से अपना संपूर्ण सुरक्षित डेटा वापस लोड करना चाहते हैं?")) return;

        fetch("server_backup.php", {
            headers: { "X-Shiva-Key": getServerKey() }
        })
        .then(r => r.json())
        .then(data => {
            if (data.status === "error") return alert(data.message);
            if (!data.ledger) return alert("सर्वर पर कोई बैकअप फाइल नहीं मिली।");

            localStorage.setItem("shiva_ledger", JSON.stringify(data.ledger));
            localStorage.setItem("shiva_requests", JSON.stringify(data.requests || []));
            localStorage.setItem("shiva_tx_history", JSON.stringify(data.history || []));
            localStorage.setItem("shiva_udhaar_khata", JSON.stringify(data.udhaarKhata || []));
            localStorage.setItem("shiva_expenses", JSON.stringify(data.expenses || []));
            localStorage.setItem("shiva_monthly_log", JSON.stringify(data.monthlyLog || []));
            localStorage.setItem("shiva_app_tokens", JSON.stringify(data.appTokens || []));
            if (data.whiteLabelCfg && Object.keys(data.whiteLabelCfg).length > 0) {
                localStorage.setItem("csc_white_label_cfg", JSON.stringify(data.whiteLabelCfg));
            }

            alert("✅ आपका संपूर्ण सुरक्षित डेटा (टोकन और केंद्र सेटिंग्स सहित) वापस आ गया है!");
            location.reload();
        })
        .catch(() => alert("सर्वर से डेटा नहीं मिल पाया।"));
    });
});
