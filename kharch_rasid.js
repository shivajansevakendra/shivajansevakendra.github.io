document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById('adminDashboard');
    if (!adminDash) return;

    const savedCfg = JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}");
    const shopName = savedCfg.shopName || "शिवा जन सेवा केंद्र";
    const cityTitle = savedCfg.cityTitle || "दौलतपुर";

    let expenses = JSON.parse(localStorage.getItem('shiva_expenses')) || [];
    let monthlyLog = JSON.parse(localStorage.getItem('shiva_monthly_log')) || [];

    const extraBox = document.createElement('div');
    extraBox.className = 'admin-box';
    extraBox.innerHTML = '<h4>🧾 दुकान खर्च (Expense) एवं शुद्ध बचत</h4>' +
        '<div class="row"><input type="text" id="expNote" placeholder="खर्च का कारण (जैसे: कागज, स्याही)"><input type="number" id="expAmt" placeholder="खर्च राशि (₹)"><button type="button" id="addExpBtn" class="btn-sm" style="background: var(--danger);">➖ खर्च जोड़ें</button></div>' +
        '<p style="font-size:0.9rem; margin-top:6px;">आज का कुल खर्च: <strong id="dispExp" style="color:var(--danger);">₹ 0</strong> | असली शुद्ध बचत: <strong id="dispNetProfit" style="color:var(--emerald);">₹ 0</strong></p>' +
        '<hr style="margin:14px 0; border:0; border-top:1px solid #e2e8f0;">' +
        '<h4>📲 ग्राहक को डिजिटल रसीद भेजें (WhatsApp)</h4>' +
        '<div class="row"><input type="text" id="recCustName" placeholder="ग्राहक का नाम"><input type="tel" id="recCustPhone" placeholder="WhatsApp नंबर (10 अंक)"></div>' +
        '<div class="row"><input type="text" id="recWork" placeholder="काम का विवरण"><input type="number" id="recAmt" placeholder="कुल राशि / चार्ज (₹)"><button type="button" id="sendRecBtn" class="btn-sm" style="background: #16a34a;">📲 रसीद भेजें</button></div>' +
        '<hr style="margin:14px 0; border:0; border-top:1px solid #e2e8f0;">' +
        '<h4>📅 मासिक क्लोजिंग रिकॉर्ड (<span id="monthCount">0</span> दिन)</h4>' +
        '<div id="monthlyLogDiv" style="max-height:140px; overflow-y:auto; font-size:0.85rem; background:#f8fafc; padding:8px; border-radius:6px; border:1px solid #e2e8f0;">कोई पुराना दिन सेव नहीं है।</div>';

    adminDash.appendChild(extraBox);

    function updateExpenseAndProfit() {
        const ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
        const totalExp = expenses.reduce(function (sum, e) { return sum + e.amt; }, 0);
        const netProfit = (ledger.kamai || 0) - totalExp;

        document.getElementById('dispExp').innerText = "₹ " + totalExp;
        document.getElementById('dispNetProfit').innerText = "₹ " + netProfit;

        const mDiv = document.getElementById('monthlyLogDiv');
        document.getElementById('monthCount').innerText = monthlyLog.length;
        if (monthlyLog.length > 0) {
            mDiv.innerHTML = monthlyLog.slice().reverse().map(function (m) {
                return '<div style="padding:5px 0; border-bottom:1px solid #e2e8f0;"><strong>📅 ' + m.date + '</strong> — कमाई: ₹' + m.kamai + ' | खर्च: ₹' + m.exp + ' | शुद्ध बचत: <strong style="color:green;">₹' + m.net + '</strong></div>';
            }).join('');
        }
    }
    document.getElementById('addExpBtn').addEventListener('click', function () {
        const note = document.getElementById('expNote').value.trim() || "दुकान खर्च";
        const amt = parseFloat(document.getElementById('expAmt').value) || 0;
        if (amt <= 0) return alert("सही खर्च राशि डालें!");

        expenses.push({ note: note, amt: amt });
        localStorage.setItem('shiva_expenses', JSON.stringify(expenses));

        let ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
        ledger.cash -= amt;
        localStorage.setItem('shiva_ledger', JSON.stringify(ledger));

        const dispCash = document.getElementById('dispCash');
        if (dispCash) dispCash.innerText = "₹ " + ledger.cash;

        document.getElementById('expNote').value = '';
        document.getElementById('expAmt').value = '';
        updateExpenseAndProfit();
    });

    document.getElementById('sendRecBtn').addEventListener('click', function () {
        const name = document.getElementById('recCustName').value.trim() || "ग्राहक";
        let phone = document.getElementById('recCustPhone').value.trim().replace(/\D/g, '');
        const work = document.getElementById('recWork').value.trim() || "ऑनलाइन सेवा";
        const amt = document.getElementById('recAmt').value.trim() || "0";

        if (phone.length === 10) phone = "91" + phone;
        if (phone.length < 12) return alert("कृपया ग्राहक का 10-अंकों का सही मोबाइल नंबर डालें!");

        const dateStr = new Date().toLocaleDateString('hi-IN');
        const receipt = "🕉 *" + shopName + "*\n📍 " + cityTitle + "\n--------------------------\n🧾 *डिजिटल सेवा रसीद*\n📅 दिनांक: " + dateStr + "\n👤 ग्राहक: " + name + "\n🛠 सेवा: " + work + "\n💰 राशि/शुल्क: ₹" + amt + "\n✅ स्थिति: सफल (Paid)\n--------------------------\nधन्यवाद! पुनः पधारें।";
        window.open("https://wa.me" + "/" + phone + "?text=" + encodeURIComponent(receipt), "_blank");
    });

    const clrBtn = document.getElementById('clrBtn');
    if (clrBtn) {
        clrBtn.addEventListener('click', function () {
            const ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { kamai: 0 };
            const totalExp = expenses.reduce(function (sum, e) { return sum + e.amt; }, 0);
            if (ledger.kamai > 0 || totalExp > 0) {
                monthlyLog.push({ date: new Date().toLocaleDateString('hi-IN'), kamai: ledger.kamai, exp: totalExp, net: ledger.kamai - totalExp });
                localStorage.setItem('shiva_monthly_log', JSON.stringify(monthlyLog));
            }
            expenses = [];
            localStorage.removeItem('shiva_expenses');
            setTimeout(updateExpenseAndProfit, 200);
        });
    }

    const saveTxBtn = document.getElementById('saveTxBtn');
    if (saveTxBtn) saveTxBtn.addEventListener('click', function () { setTimeout(updateExpenseAndProfit, 100); });
    const unlockBtn = document.getElementById('unlockBtn');
    if (unlockBtn) unlockBtn.addEventListener('click', function () { setTimeout(updateExpenseAndProfit, 100); });

    updateExpenseAndProfit();
});
