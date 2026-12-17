// Security Module: Firebase-login protected cloud vault + PIN rate limiting
document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById("adminDashboard");
    if (!adminDash) return;

    const KEYS = {
        ledger: ["shiva_ledger", {}], history: ["shiva_tx_history", []], udhaarKhata: ["shiva_udhaar_khata", []],
        coachingStudents: ["shiva_coaching_students", []], expenses: ["shiva_expenses", []],
        monthlyLog: ["shiva_monthly_log", []], appTokens: ["shiva_app_tokens", []], whiteLabelCfg: ["csc_white_label_cfg", {}]
    };
    function snapshotObj() {
        const o = {};
        Object.keys(KEYS).forEach(k => { try { o[k] = JSON.parse(localStorage.getItem(KEYS[k][0]) || "null") || KEYS[k][1]; } catch (e) { o[k] = KEYS[k][1]; } });
        o.shopUpiId = localStorage.getItem("shiva_shop_upi_id") || "";
        return o;
    }
    const snap = () => JSON.stringify(snapshotObj());

    async function pushVault(showAlert) {
        try {
            const body = Object.assign(snapshotObj(), { savedAt: new Date().toLocaleString("hi-IN") });
            const r = await fbFetch("/admin_vault.json", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
            if (!r.ok) throw new Error("DENIED");
            if (showAlert) alert("✅ आपका हिसाब सुरक्षित क्लाउड (सिर्फ़ एडमिन-लॉगिन से खुलने वाला) पर सेव हो गया!");
        } catch (e) {
            if (showAlert) alert(e.message === "NOT_LOGGED_IN" ? "⚠️ पहले क्लाउड लॉगिन करें।" : "❌ सेव नहीं हुआ: इंटरनेट/Rules जाँचें।");
        }
    }

    async function pullVault(isManual) {
        try {
            const r = await fbFetch("/admin_vault.json?t=" + Date.now());
            const d = await r.json();
            if (!r.ok || !d || d.error || !d.ledger) { if (isManual) alert("⚠️ क्लाउड पर अभी कोई बैकअप नहीं मिला।"); return; }
            Object.keys(KEYS).forEach(k => { if (d[k] !== undefined && (k !== "whiteLabelCfg" || Object.keys(d[k]).length)) localStorage.setItem(KEYS[k][0], JSON.stringify(d[k])); });
            if (d.shopUpiId && /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(d.shopUpiId)) localStorage.setItem("shiva_shop_upi_id", d.shopUpiId);
            alert("✅ क्लाउड से डेटा लोड हो गया (" + (d.savedAt || "") + ")");
            location.reload();
        } catch (e) { if (isManual) alert("❌ क्लाउड से डेटा नहीं मिल पाया।"); }
    }

    // PIN rate limit
    let failCount = parseInt(localStorage.getItem("shiva_pin_fails") || "0");
    let lockUntil = parseInt(localStorage.getItem("shiva_lock_until") || "0");
    document.getElementById("unlockBtn")?.addEventListener("click", function (e) {
        const now = Date.now();
        if (now < lockUntil) {
            e.stopImmediatePropagation();
            return alert("⚠️ सुरक्षा कारणों से एडमिन पैनल " + Math.ceil((lockUntil - now) / 60000) + " मिनट के लिए लॉक है!");
        }
        setTimeout(() => {
            if (adminDash.style.display === "block") { failCount = 0; localStorage.setItem("shiva_pin_fails", "0"); }
            else {
                failCount++; localStorage.setItem("shiva_pin_fails", String(failCount));
                if (failCount >= 3) { lockUntil = Date.now() + 5 * 60 * 1000; localStorage.setItem("shiva_lock_until", String(lockUntil)); alert("🚫 3 बार गलत पिन! पैनल 5 मिनट के लिए लॉक।"); }
            }
        }, 50);
    }, true);

    // Cloud login UI
    const box = document.createElement("div");
    box.className = "admin-box";
    box.style.borderLeft = "4px solid #16a34a";
    box.innerHTML = '<h4>☁️ क्लाउड लॉगिन व सुरक्षित वॉल्ट</h4>' +
        '<p id="cloudStatus" style="font-size:0.85rem; font-weight:600; margin-bottom:8px;"></p>' +
        '<div class="row"><input type="email" id="cloudEmail" aria-label="एडमिन ईमेल" placeholder="एडमिन ईमेल" autocomplete="username">' +
        '<input type="password" id="cloudPass" aria-label="पासवर्ड" placeholder="पासवर्ड" autocomplete="current-password">' +
        '<button type="button" id="cloudLoginBtn" class="btn-sm" style="background:#15803d;">🔑 लॉगिन</button></div>' +
        '<div class="row"><button type="button" id="secBackupBtn" class="btn-sm" style="background:#15803d;">🛡️ अभी सुरक्षित सेव करें</button>' +
        '<button type="button" id="secRestoreBtn" class="btn-sm" style="background:#0f4c81;">📥 डेटा वापस लाएं</button></div>';
    adminDash.appendChild(box);

    const status = document.getElementById("cloudStatus");
    function showStatus() {
        status.textContent = fbLoggedIn() ? "🟢 क्लाउड से जुड़े हैं — हिसाब अपने-आप सेव होगा।" : "🔴 क्लाउड लॉगिन नहीं है — हिसाब सिर्फ़ इसी फ़ोन में है।";
        status.style.color = fbLoggedIn() ? "#059669" : "#dc2626";
    }
    showStatus();

    document.getElementById("cloudLoginBtn").addEventListener("click", async function () {
        const email = document.getElementById("cloudEmail").value.trim();
        const pass = document.getElementById("cloudPass").value;
        document.getElementById("cloudPass").value = "";
        if (!email || !pass) return alert("ईमेल और पासवर्ड डालें!");
        try {
            await fbLogin(email, pass);
            showStatus();
            if (!localStorage.getItem("shiva_ledger")) pullVault(false).then(() => {}); else lastSnap = "";
            document.dispatchEvent(new Event("fb-login"));
        } catch (e) { alert("❌ लॉगिन असफल: ईमेल/पासवर्ड जाँचें।"); }
    });
    document.getElementById("secBackupBtn").addEventListener("click", () => { pushVault(true); pushToFirebase(false); });
    document.getElementById("secRestoreBtn").addEventListener("click", () => { if (confirm("क्लाउड से डेटा लोड करें? (अभी का डेटा बदल जाएगा)")) pullVault(true); });
    document.getElementById("lockBtn")?.addEventListener("click", () => { fbLogout(); showStatus(); });

    let lastSnap = snap();
    setInterval(function () {
        if (adminDash.style.display !== "block" || !fbLoggedIn()) return;
        const cur = snap();
        if (cur !== lastSnap) { lastSnap = cur; pushVault(false); }
    }, 3000);
});
