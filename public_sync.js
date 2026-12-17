// Public Live Sync + Firebase Auth (secured). Rules: firebase_rules.json
const FIREBASE_URL = "https://shiva-csc-default-rtdb.asia-southeast1.firebasedatabase.app";
const FIREBASE_API_KEY = "AIzaSyBlgTQ7UAo5YjTAyCVB52TdgybvG89V3u4";
const UPI_RE = /^[\w.\-]{2,}@[A-Za-z]{2,}$/;

function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

let fbSession = null;
try { fbSession = JSON.parse(sessionStorage.getItem("shiva_fb_session") || "null"); } catch (e) {}

function fbSaveSession(d) {
    fbSession = { idToken: d.idToken, refreshToken: d.refreshToken, exp: Date.now() + (parseInt(d.expiresIn, 10) || 3600) * 1000 };
    sessionStorage.setItem("shiva_fb_session", JSON.stringify(fbSession));
}
function fbLoggedIn() { return !!fbSession; }
function fbLogout() { fbSession = null; sessionStorage.removeItem("shiva_fb_session"); }

async function fbLogin(email, password) {
    const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + FIREBASE_API_KEY, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password, returnSecureToken: true })
    });
    const d = await r.json();
    if (!r.ok || !d.idToken) throw new Error((d.error && d.error.message) || "LOGIN_FAILED");
    fbSaveSession(d);
    return true;
}

async function fbToken() {
    if (!fbSession) return null;
    if (Date.now() < fbSession.exp - 60000) return fbSession.idToken;
    try {
        const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + FIREBASE_API_KEY, {
            method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(fbSession.refreshToken)
        });
        const d = await r.json();
        if (!r.ok || !d.id_token) throw new Error("refresh");
        fbSaveSession({ idToken: d.id_token, refreshToken: d.refresh_token, expiresIn: d.expires_in });
        return fbSession.idToken;
    } catch (e) { fbLogout(); return null; }
}

async function fbFetch(path, opts) {
    const t = await fbToken();
    if (!t) throw new Error("NOT_LOGGED_IN");
    return fetch(FIREBASE_URL + path + (path.indexOf("?") > -1 ? "&" : "?") + "auth=" + encodeURIComponent(t), opts || {});
}

async function pushToFirebase(showAlert) {
    try {
        const tokens = JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]");
        const map = {};
        tokens.forEach(function (t) {
            map[String(t.token)] = { name: String(t.name || "").slice(0, 2) + "***", work: t.work || "", status: t.status || "", remark: t.remark || "" };
        });
        const upi = localStorage.getItem("shiva_shop_upi_id") || "";
        const pub = {
            whiteLabelCfg: JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}"),
            shopUpiId: UPI_RE.test(upi) ? upi : "",
            updatedAt: new Date().toLocaleString("hi-IN")
        };
        const h = { "Content-Type": "application/json" };
        const r1 = await fbFetch("/public_tokens.json", { method: "PUT", headers: h, body: JSON.stringify(map) });
        const r2 = await fbFetch("/public_data.json", { method: "PUT", headers: h, body: JSON.stringify(pub) });
        if (!r1.ok || !r2.ok) throw new Error("DENIED");
        if (showAlert) alert("✅ टोकन और सेटिंग्स ऑनलाइन लाइव हो गए हैं!");
    } catch (e) {
        if (showAlert) alert(e.message === "NOT_LOGGED_IN" ? "⚠️ पहले 'क्लाउड लॉगिन' करें।" : "❌ इंटरनेट या Firebase Rules की जाँच करें।");
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const isAdminPage = Boolean(document.getElementById("adminDashboard"));

    if (!isAdminPage) {
        fetch(FIREBASE_URL + "/public_data.json?t=" + Date.now())
            .then(r => r.json())
            .then(data => {
                if (!data) return;
                let needReload = false;
                if (data.shopUpiId && UPI_RE.test(data.shopUpiId) && localStorage.getItem("shiva_shop_upi_id") !== data.shopUpiId) {
                    localStorage.setItem("shiva_shop_upi_id", data.shopUpiId);
                    needReload = true;
                }
                if (data.whiteLabelCfg && Object.keys(data.whiteLabelCfg).length > 0) {
                    const newCfg = JSON.stringify(data.whiteLabelCfg);
                    if ((localStorage.getItem("csc_white_label_cfg") || "") !== newCfg) {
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

        const reqForm = document.getElementById("reqForm");
        if (reqForm) {
            reqForm.addEventListener("submit", function () {
                const reqData = {
                    name: (document.getElementById("custName")?.value || "").trim().slice(0, 80),
                    village: (document.getElementById("custVillage")?.value || "").trim().slice(0, 80),
                    service: (document.getElementById("custService")?.value || "").slice(0, 80),
                    note: (document.getElementById("custNote")?.value || "").trim().slice(0, 300),
                    time: new Date().toLocaleString("hi-IN")
                };
                if (reqData.name) {
                    fetch(FIREBASE_URL + "/online_requests.json", {
                        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reqData)
                    }).catch(err => console.log("Request push error:", err));
                }
            }, true);
        }
    }

    if (isAdminPage) {
        const snap = () => [localStorage.getItem("shiva_app_tokens"), localStorage.getItem("csc_white_label_cfg"), localStorage.getItem("shiva_shop_upi_id")].join("|");
        let last = snap();
        setInterval(function () {
            const cur = snap();
            if (cur !== last && fbLoggedIn()) { last = cur; pushToFirebase(false); }
        }, 2000);

        function fetchLiveRequests() {
            const reqDiv = document.getElementById("adminReqList");
            const reqCount = document.getElementById("reqCount");
            if (!reqDiv) return;
            if (!fbLoggedIn()) { reqDiv.innerHTML = "🔐 रिक्वेस्ट देखने के लिए नीचे 'क्लाउड लॉगिन' करें।"; return; }
            fbFetch("/online_requests.json?t=" + Date.now())
                .then(r => r.json())
                .then(data => {
                    if (!data || data.error) { if (reqCount) reqCount.innerText = "0"; reqDiv.innerHTML = "कोई नई रिक्वेस्ट नहीं है।"; return; }
                    const entries = Object.entries(data);
                    if (reqCount) reqCount.innerText = entries.length;
                    reqDiv.innerHTML = entries.reverse().map(([key, r], idx) => `
                        <div style="padding:8px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:6px;">
                            <div>
                                <strong>${idx + 1}. ${escHtml(r.name)} (${escHtml(r.village)})</strong><br>
                                <small>${escHtml(r.service)} [${escHtml(r.note || "कोई नोट नहीं")}]</small><br>
                                <small style="color:#64748b;">🕒 ${escHtml(r.time || "")}</small>
                            </div>
                            <button type="button" data-key="${escHtml(key)}" onclick="deleteFirebaseReq(this.dataset.key)" class="btn-sm" style="background:#16a34a; padding:5px 8px; font-size:0.8rem;">✔ पूरा हुआ</button>
                        </div>`).join("");
                })
                .catch(() => {});
        }

        window.deleteFirebaseReq = function (key) {
            if (!confirm("क्या यह काम पूरा हो गया है? इसे लिस्ट से हटा दें?")) return;
            fbFetch("/online_requests/" + encodeURIComponent(key) + ".json", { method: "DELETE" })
                .then(() => fetchLiveRequests())
                .catch(() => alert("हटाने में समस्या आई, लॉगिन/इंटरनेट जांचें।"));
        };

        document.addEventListener("fb-login", function () { last = ""; fetchLiveRequests(); pushToFirebase(false); });
        fetchLiveRequests();
        setInterval(fetchLiveRequests, 10000);
        document.getElementById("unlockBtn")?.addEventListener("click", () => setTimeout(fetchLiveRequests, 150));
    }
});
