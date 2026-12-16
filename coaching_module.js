// Coaching Classes & Student Fee Register Module
document.addEventListener("DOMContentLoaded", function () {
    // 1. मुख्य वेबसाइट (index.html) पर केवल कोचिंग क्लासेस का सेक्शन जोड़ना
    const servicesSection = document.getElementById("services");
    if (servicesSection && !document.getElementById("adminDashboard")) {
        const coachingSec = document.createElement("section");
        coachingSec.id = "coaching";
        coachingSec.className = "container";
        coachingSec.innerHTML = `
            <div class="section-title">
                <h2>🎓 शिवा कोचिंग क्लासेस</h2>
                <p>अनुभवी मार्गदर्शन, आसान भाषा और प्रैक्टिकल नोट्स के साथ परीक्षाओं की संपूर्ण तैयारी</p>
            </div>
            <div class="grid">
                <div class="card" style="border-top-color: #d97706;">
                    <h3>📖 बोर्ड परीक्षा कोचिंग (कक्षा 9 से 12)</h3>
                    <p>गणित (Maths), विज्ञान (Science) और अंग्रेजी (English) की विशेष तैयारी, महत्वपूर्ण नोट्स और साप्ताहिक टेस्ट (CGBSE / CBSE)।</p>
                </div>
                <div class="card" style="border-top-color: #0284c7;">
                    <h3>🏆 प्रतियोगी एवं प्रवेश परीक्षा कोचिंग</h3>
                    <p>नवोदय विद्यालय, सैनिक स्कूल, CG व्यापम, पुलिस भर्ती एवं अन्य प्रतियोगी परीक्षाओं की विशेष तैयारी।</p>
                </div>
                <div class="card" style="border-top-color: #059669;">
                    <h3>💻 कंप्यूटर कोचिंग एवं बैच समय</h3>
                    <p>बेसिक कंप्यूटर, हिंदी-अंग्रेजी टाइपिंग और डिजिटल ज्ञान। सुबह व शाम के नियमित बैच उपलब्ध।</p>
                </div>
            </div>
            <div style="text-align: center; margin-top: 20px;">
                <a href="#request" id="coachingEnrollBtn" class="btn-primary" style="display: inline-block; width: auto;">📝 कोचिंग क्लास एडमिशन के लिए संपर्क करें</a>
            </div>
        `;
        servicesSection.insertAdjacentElement("afterend", coachingSec);

        // फॉर्म में 'कोचिंग क्लास एडमिशन' का विकल्प जोड़ना
        const serviceSelect = document.getElementById("custService");
        if (serviceSelect) {
            const opt = document.createElement("option");
            opt.value = "कोचिंग क्लास एडमिशन";
            opt.text = "🎓 कोचिंग क्लास एडमिशन";
            serviceSelect.insertBefore(opt, serviceSelect.firstChild);

            document.getElementById("coachingEnrollBtn").addEventListener("click", function () {
                serviceSelect.value = "कोचिंग क्लास एडमिशन";
            });
        }
    }

    // 2. एडमिन पैनल (admin.html) में कोचिंग छात्र फीस रजिस्टर जोड़ना
    const adminDash = document.getElementById("adminDashboard");
    if (adminDash) {
        let students = JSON.parse(localStorage.getItem("shiva_coaching_students") || "[]");

        const feeBox = document.createElement("div");
        feeBox.className = "admin-box";
        feeBox.style.borderLeft = "4px solid #7c3aed";
        feeBox.innerHTML = `
            <h4>🎓 कोचिंग छात्र एवं मासिक फीस रजिस्टर</h4>
            <div class="row">
                <input type="text" id="stName" placeholder="छात्र का नाम">
                <input type="text" id="stClass" placeholder="कोर्स / बैच (जैसे: 10th, नवोदय, कंप्यूटर)">
            </div>
            <div class="row">
                <input type="tel" id="stPhone" placeholder="मोबाइल नंबर">
                <input type="number" id="stFee" placeholder="मासिक फीस (₹)">
            </div>
            <button type="button" id="addStBtn" class="btn-sm" style="background: #7c3aed; width: 100%; margin-bottom: 10px;">➕ नया छात्र जोड़ें</button>
            <div id="studentListDiv" style="max-height: 220px; overflow-y: auto; font-size: 0.86rem;"></div>
        `;
        adminDash.insertBefore(feeBox, adminDash.children[4] || adminDash.lastChild);

        function renderStudents() {
            const listDiv = document.getElementById("studentListDiv");
            if (students.length === 0) {
                listDiv.innerHTML = "<p style='color:#64748b;'>अभी कोई छात्र दर्ज नहीं है।</p>";
                return;
            }
            listDiv.innerHTML = students.map((s, idx) => `
                <div style="padding: 8px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; gap: 6px;">
                    <div>
                        <strong>${s.name}</strong> (${s.sClass}) ${s.phone ? `<br><small>📞 ${s.phone}</small>` : ""}<br>
                        <span style="font-size:0.82rem; font-weight:700; color:${s.paid ? '#059669' : '#dc2626'};">
                            फीस: ₹${s.fee} (${s.paid ? '✅ जमा हो गई' : '⏳ बाकी है'})
                        </span>
                    </div>
                    <div style="display:flex; gap:4px;">
                        ${!s.paid ? `<button type="button" onclick="payStudentFee(${idx})" class="btn-sm" style="background:#16a34a; padding:4px 8px; font-size:0.78rem;">✔ फीस जमा</button>` : `<button type="button" onclick="resetStudentFee(${idx})" class="btn-sm" style="background:#d97706; padding:4px 8px; font-size:0.78rem;">🔄 नया महीना</button>`}
                        <button type="button" onclick="delStudent(${idx})" class="btn-sm" style="background:#dc2626; padding:4px 8px; font-size:0.78rem;">🗑</button>
                    </div>
                </div>
            `).join("");
        }

        document.getElementById("addStBtn").addEventListener("click", function () {
            const name = document.getElementById("stName").value.trim();
            const sClass = document.getElementById("stClass").value.trim() || "कोचिंग बैच";
            const phone = document.getElementById("stPhone").value.trim();
            const fee = parseFloat(document.getElementById("stFee").value) || 0;

            if (!name || fee <= 0) return alert("छात्र का नाम और सही मासिक फीस लिखें!");

            students.push({ name, sClass, phone, fee, paid: false });
            localStorage.setItem("shiva_coaching_students", JSON.stringify(students));

            document.getElementById("stName").value = "";
            document.getElementById("stClass").value = "";
            document.getElementById("stPhone").value = "";
            document.getElementById("stFee").value = "";
            renderStudents();
        });

        window.payStudentFee = function (idx) {
            const st = students[idx];
            if (!confirm(`${st.name} की ₹${st.fee} फीस जमा करनी है? (यह आपके कैश और कमाई में भी जुड़ जाएगी)`)) return;

            students[idx].paid = true;
            localStorage.setItem("shiva_coaching_students", JSON.stringify(students));

            let ledger = JSON.parse(localStorage.getItem("shiva_ledger")) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
            ledger.cash += st.fee;
            ledger.kamai += st.fee;
            localStorage.setItem("shiva_ledger", JSON.stringify(ledger));

            if (document.getElementById("dispCash")) document.getElementById("dispCash").innerText = "₹ " + ledger.cash;
            if (document.getElementById("dispKamai")) document.getElementById("dispKamai").innerText = "₹ " + ledger.kamai;

            renderStudents();
            alert("✅ फीस जमा हो गई और आज की कमाई में जुड़ गई!");
        };

        window.resetStudentFee = function (idx) {
            students[idx].paid = false;
            localStorage.setItem("shiva_coaching_students", JSON.stringify(students));
            renderStudents();
        };

        window.delStudent = function (idx) {
            if (!confirm("क्या आप इस छात्र का नाम रजिस्टर से हटाना चाहते हैं?")) return;
            students.splice(idx, 1);
            localStorage.setItem("shiva_coaching_students", JSON.stringify(students));
            renderStudents();
        };

        renderStudents();
    }
});
