// Independent Module: Customer Udhaar Khata & Request Manager (Auto-Sync Fixed)
document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById('adminDashboard');
    if (!adminDash) return;

    let udhaarList = JSON.parse(localStorage.getItem('shiva_udhaar_khata')) || [];

    const khataBox = document.createElement('div');
    khataBox.className = 'admin-box';
    khataBox.innerHTML = `
        <h4>📒 ग्राहक उधार खाता (बाकी / जमा रजिस्टर)</h4>
        <div class="row">
            <input type="text" id="ukName" placeholder="ग्राहक का नाम व गाँव">
            <input type="tel" id="ukPhone" placeholder="मोबाइल नंबर">
            <input type="number" id="ukAmt" placeholder="उधार राशि (₹)">
        </div>
        <button type="button" id="addUkBtn" class="btn-sm" style="background: #d97706; width: 100%; margin-bottom: 10px;">➕ उधार खाते में जोड़ें</button>
        <div id="ukListDiv" style="max-height: 200px; overflow-y: auto; font-size: 0.88rem;"></div>
    `;
    adminDash.insertBefore(khataBox, adminDash.children[2]);

    function syncUdhaarTotal() {
        const totalRemaining = udhaarList.reduce((sum, item) => sum + item.amt, 0);
        let ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
        ledger.udhaar = totalRemaining;
        localStorage.setItem('shiva_ledger', JSON.stringify(ledger));
        if (document.getElementById('dispUdhaar')) {
            document.getElementById('dispUdhaar').innerText = "₹ " + totalRemaining;
        }
    }

    function renderKhata() {
        const div = document.getElementById('ukListDiv');
        if (udhaarList.length === 0) {
            div.innerHTML = "<p style='color:#64748b;'>किसी ग्राहक पर उधार बाकी नहीं है।</p>";
            return;
        }
        div.innerHTML = udhaarList.map((u, idx) => `
            <div style="padding: 8px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${u.name}</strong> ${u.phone ? `(${u.phone})` : ''}<br>
                    <span style="color:#dc2626; font-weight:bold;">बाकी: ₹${u.amt}</span> <small style="color:#64748b;">[${u.date}]</small>
                </div>
                <div>
                    <button type="button" onclick="jamaUdhaar(${idx})" class="btn-sm" style="background:#16a34a; padding:5px 8px; font-size:0.8rem;">✔ जमा</button>
                </div>
            </div>
        `).join('');
    }

    document.getElementById('addUkBtn').addEventListener('click', function () {
        const name = document.getElementById('ukName').value.trim();
        const phone = document.getElementById('ukPhone').value.trim();
        const amt = parseFloat(document.getElementById('ukAmt').value) || 0;

        if (!name || amt <= 0) return alert("ग्राहक का नाम और सही उधार राशि लिखें!");

        udhaarList.push({ name, phone, amt, date: new Date().toLocaleDateString('hi-IN') });
        localStorage.setItem('shiva_udhaar_khata', JSON.stringify(udhaarList));
        syncUdhaarTotal();

        document.getElementById('ukName').value = '';
        document.getElementById('ukPhone').value = '';
        document.getElementById('ukAmt').value = '';
        renderKhata();
    });

    window.jamaUdhaar = function (idx) {
        const item = udhaarList[idx];
        const paid = parseFloat(prompt(`${item.name} का कुल बाकी ₹${item.amt} है। कितना जमा हुआ?`, item.amt));
        if (!paid || paid <= 0) return;

        let ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
        ledger.cash += paid;
        localStorage.setItem('shiva_ledger', JSON.stringify(ledger));
        document.getElementById('dispCash').innerText = "₹ " + ledger.cash;

        if (paid >= item.amt) {
            udhaarList.splice(idx, 1);
        } else {
            udhaarList[idx].amt -= paid;
        }
        localStorage.setItem('shiva_udhaar_khata', JSON.stringify(udhaarList));
        syncUdhaarTotal();
        renderKhata();
    };

    function enhanceRequests() {
        const reqDiv = document.getElementById('adminReqList');
        let reqs = JSON.parse(localStorage.getItem('shiva_requests')) || [];
        if (reqs.length === 0) return;

        reqDiv.innerHTML = reqs.map((r, i) => `
            <div style="padding:8px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
                <div><strong>${i + 1}. ${r.name} (${r.village})</strong><br><small>${r.service} [${r.note || 'कोई नोट नहीं'}]</small></div>
                <button type="button" onclick="doneRequest(${i})" class="btn-sm" style="background:#16a34a; padding:5px 8px; font-size:0.8rem;">✔ पूरा हुआ</button>
            </div>
        `).join('');
    }

    window.doneRequest = function (i) {
        let reqs = JSON.parse(localStorage.getItem('shiva_requests')) || [];
        reqs.splice(i, 1);
        localStorage.setItem('shiva_requests', JSON.stringify(reqs));
        document.getElementById('reqCount').innerText = reqs.length;
        if (reqs.length === 0) {
            document.getElementById('adminReqList').innerHTML = "कोई नई रिक्वेस्ट नहीं है।";
        } else {
            enhanceRequests();
        }
    };

    document.getElementById('clrBtn')?.addEventListener('click', () => setTimeout(syncUdhaarTotal, 250));
    document.getElementById('unlockBtn')?.addEventListener('click', () => {
        setTimeout(() => { enhanceRequests(); syncUdhaarTotal(); }, 100);
    });
    renderKhata();
});
