// Commercial Pro Add-on: Customer Token Tracker with Remarks + 5-Minute Silent Auto-Lock
document.addEventListener("DOMContentLoaded", function () {
    let tokens = JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]");

    // 1. मुख्य वेबसाइट (index.html) पर ग्राहक के लिए लाइव स्टेटस व रिमार्क जांच बॉक्स
    const reqSection = document.getElementById("request");
    if (reqSection && !document.getElementById("adminDashboard")) {
        const statusWrap = document.createElement("div");
        statusWrap.className = "container";
        statusWrap.style.paddingBottom = "0";
        statusWrap.innerHTML = `
            <div class="doc-box" style="border-left: 5px solid #d97706; background: #fffbeb;">
                <h3 style="color: var(--navy-deep, #0f4c81); margin-bottom: 8px;">🔍 अपने आवेदन की लाइव स्थिति (Token Status) जांचें</h3>
                <p style="font-size: 0.9rem; color: var(--text-sub, #475569); margin-bottom: 12px;">केंद्र से मिला 4-अंकों का टोकन नंबर डालें और अपने काम की स्थिति व संदेश देखें:</p>
                <div class="row">
                    <input type="text" id="custTokenInput" maxlength="6" placeholder="टोकन नंबर डालें (जैसे: 1001)" style="max-width: 240px;">
                    <button type="button" id="checkTokenBtn" class="btn-sm" style="background: #d97706;">स्थिति देखें</button>
                </div>
                <div id="tokenResultBox" style="margin-top: 10px; font-size: 0.95rem;"></div>
            </div>
        `;
        reqSection.parentNode.insertBefore(statusWrap, reqSection);

        document.getElementById("checkTokenBtn").addEventListener("click", function () {
            const code = document.getElementById("custTokenInput").value.trim();
            const resBox = document.getElementById("tokenResultBox");
            if (!code) {
                resBox.innerHTML = `<span style="color:#dc2626; font-weight:600;">⚠️ कृपया सही टोकन नंबर डालें।</span>`;
                return;
            }
            const found = tokens.find(t => t.token === code);
            if (!found) {
                resBox.innerHTML = `<span style="color:#dc2626; font-weight:600;">❌ टोकन नंबर "${code}" नहीं मिला। कृपया सही नंबर जांचें या केंद्र पर संपर्क करें।</span>`;
            } else {
                const badgeColor = found.status.includes("तैयार") ? "#059669" : (found.status.includes("अधूरे") ? "#dc2626" : "#d97706");
                const remarkHtml = found.remark
                    ? `<div style="margin-top:6px; padding:6px 10px; background:#f8fafc; border-left:3px solid #0284c7; font-size:0.88rem;">💬 <strong>केंद्र संदेश (Remark):</strong> ${found.remark}</div>`
                    : "";
                resBox.innerHTML = `
                    <div style="background:#fff; padding:14px; border-radius:10px; border:1px solid #cbd5e1; box-shadow:0 2px 8px rgba(0,0,0,0.05);">
                        👤 <strong>आवेदक:</strong> ${found.name} &nbsp;|&nbsp; 🛠 <strong>सेवा:</strong> ${found.work}<br>
                        📌 <strong>वर्तमान स्थिति:</strong> <span style="color:${badgeColor}; font-weight:700;">${found.status}</span>
                        ${remarkHtml}
                    </div>
                `;
            }
        });
    }

    // 2. एडमिन पैनल में रिमार्क-युक्त टोकन मैनेजर + 5-मिनट ऑटो-लॉक
    const adminDash = document.getElementById("adminDashboard");
    if (adminDash) {
        const tokBox = document.createElement("div");
        tokBox.className = "admin-box";
        tokBox.style.borderLeft = "4px solid #0284c7";
        tokBox.innerHTML = `
            <h4>🎫 ग्राहक आवेदन टोकन व रिमार्क्स मैनेजर</h4>
            <div class="row">
                <input type="text" id="tkCustName" placeholder="ग्राहक का नाम">
                <input type="text" id="tkWork" placeholder="काम (जैसे: पैन कार्ड, जाति प्रमाण)">
            </div>
            <div class="row">
                <select id="tkStatus">
                    <option value="⏳ प्रक्रिया में है (Processing)">⏳ प्रक्रिया में है</option>
                    <option value="✅ बनकर तैयार है, दुकान से ले जाएं">✅ बनकर तैयार है</option>
                    <option value="📄 कागजात अधूरे हैं, केंद्र पर मिलें">📄 कागजात अधूरे हैं</option>
                </select>
                <input type="text" id="tkRemark" placeholder="रिमार्क / संदेश (जैसे: रसीद नं. या जरूरी कागज)">
            </div>
            <button type="button" id="createTkBtn" class="btn-sm" style="background: #0284c7; width: 100%; margin-bottom: 10px;">➕ नया टोकन बनाएं</button>
            <div id="adminTkList" style="max-height: 220px; overflow-y: auto; font-size: 0.86rem;"></div>
        `;
        adminDash.insertBefore(tokBox, adminDash.children[3]);

        function renderTokens() {
            const list = document.getElementById("adminTkList");
            if (tokens.length === 0) {
                list.innerHTML = "<p style='color:#64748b;'>अभी कोई टोकन जारी नहीं किया गया है।</p>";
                return;
            }
            list.innerHTML = tokens.slice().reverse().map((t, revIdx) => {
                const realIdx = tokens.length - 1 - revIdx;
                return `
                    <div style="padding:8px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <div>
                            <strong>टोकन #${t.token}</strong> — ${t.name} (${t.work})<br>
                            <span style="font-size:0.82rem; color:#091e3a; font-weight:600;">${t.status}</span>
                            ${t.remark ? `<br><small style="color:#0284c7;">💬 रिमार्क: ${t.remark}</small>` : ""}
                        </div>
                        <div style="display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
                            <button type="button" onclick="editTokenRemark(${realIdx})" class="btn-sm" style="background:#d97706; padding:4px 7px; font-size:0.76rem;" title="रिमार्क या स्थिति बदलें">✏️</button>
                            <button type="button" onclick="markTokenReady(${realIdx})" class="btn-sm" style="background:#16a34a; padding:4px 7px; font-size:0.76rem;" title="तैयार मार्क करें">✅</button>
                            <button type="button" onclick="delToken(${realIdx})" class="btn-sm" style="background:#dc2626; padding:4px 7px; font-size:0.76rem;" title="हटाएं">🗑</button>
                        </div>
                    </div>
                `;
            }).join("");
        }

        document.getElementById("createTkBtn").addEventListener("click", function () {
            const name = document.getElementById("tkCustName").value.trim();
            const work = document.getElementById("tkWork").value.trim();
            const status = document.getElementById("tkStatus").value;
            const remark = document.getElementById("tkRemark").value.trim();
            if (!name || !work) return alert("ग्राहक का नाम और काम लिखें!");

            const nextNum = (1001 + tokens.length).toString();
            tokens.push({ token: nextNum, name, work, status, remark });
            localStorage.setItem("shiva_app_tokens", JSON.stringify(tokens));

            document.getElementById("tkCustName").value = "";
            document.getElementById("tkWork").value = "";
            document.getElementById("tkRemark").value = "";
            renderTokens();
            alert(`🎫 टोकन नंबर #${nextNum} बन गया है! ग्राहक को यह नंबर बता दें।`);
        });

        window.editTokenRemark = function (idx) {
            const item = tokens[idx];
            const newRemark = prompt(`टोकन #${item.token} (${item.name}) के लिए नया रिमार्क / संदेश लिखें:`, item.remark || "");
            if (newRemark === null) return;
            tokens[idx].remark = newRemark.trim();
            localStorage.setItem("shiva_app_tokens", JSON.stringify(tokens));
            renderTokens();
        };

        window.markTokenReady = function (idx) {
            tokens[idx].status = "✅ बनकर तैयार है, दुकान से ले जाएं";
            localStorage.setItem("shiva_app_tokens", JSON.stringify(tokens));
            renderTokens();
        };

        window.delToken = function (idx) {
            if (!confirm("क्या आप इस टोकन को हटाना चाहते हैं?")) return;
            tokens.splice(idx, 1);
            localStorage.setItem("shiva_app_tokens", JSON.stringify(tokens));
            renderTokens();
        };

        renderTokens();

        // B. 5-मिनट निष्क्रियता साइलेंट ऑटो-लॉक सुरक्षा
        let idleTimer;
        function resetIdleTimer() {
            clearTimeout(idleTimer);
            if (adminDash.style.display === "block") {
                idleTimer = setTimeout(() => {
                    document.getElementById("lockBtn")?.click();
                }, 5 * 60 * 1000);
            }
        }
        ["click", "touchstart", "keypress", "scroll"].forEach(evt => {
            document.addEventListener(evt, resetIdleTimer, true);
        });
        document.getElementById("unlockBtn")?.addEventListener("click", () => setTimeout(resetIdleTimer, 100));
    }
});
