document.addEventListener("DOMContentLoaded", function () {
    const adminDash = document.getElementById('adminDashboard');
    if (!adminDash) return;

    let txHistory = JSON.parse(localStorage.getItem('shiva_tx_history')) || [];

    const extraDiv = document.createElement('div');
    extraDiv.className = 'admin-box';
    extraDiv.innerHTML = '<h4>📜 आज की लेन-देन हिस्ट्री एवं Excel रिपोर्ट</h4>' +
        '<div id="txHistoryList" style="max-height: 180px; overflow-y: auto; font-size: 0.88rem; margin-bottom: 12px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; background: #f8fafc;">कोई लेन-देन दर्ज नहीं है।</div>' +
        '<div class="row"><button type="button" id="exportCsvBtn" class="btn-sm" style="background: var(--emerald);">📊 Excel / CSV रिपोर्ट डाउनलोड करें</button></div>' +
        '<div id="csvFallbackBox" style="display:none; margin-top:10px;">' +
        '<p style="font-size:0.8rem; color:#475569; margin-bottom:4px;">यदि फाइल डाउनलोड न हो, तो नीचे से रिपोर्ट कॉपी या WhatsApp करें:</p>' +
        '<textarea id="csvTextOutput" rows="4" style="width:100%; font-size:0.8rem; padding:6px; border:1px solid #cbd5e1; border-radius:6px;" readonly></textarea>' +
        '<div class="row" style="margin-top:5px;"><button type="button" id="copyCsvTextBtn" class="btn-sm" style="background:#0f172a;">📋 रिपोर्ट कॉपी करें</button>' +
        '<button type="button" id="waShareBtn" class="btn-sm" style="background:#16a34a;">💬 WhatsApp पर भेजें</button></div></div>';

    adminDash.appendChild(extraDiv);

    function renderHistory() {
        const listDiv = document.getElementById('txHistoryList');
        if (!listDiv) return;
        listDiv.innerHTML = txHistory.length === 0 ? "अभी तक कोई लेन-देन दर्ज नहीं है।" :
            txHistory.slice().reverse().map(function (item) {
                return '<div style="padding: 6px 0; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between;">' +
                    '<span><strong>' + item.type + '</strong> (' + item.note + ')</span>' +
                    '<span>₹' + item.amt + ' | कमीशन: ₹' + item.comm + ' <small style="color:#64748b;">[' + item.time + ']</small></span></div>';
            }).join('');
    }
    const saveBtn = document.getElementById('saveTxBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', function () {
            const typeSelect = document.getElementById('txType');
            const typeText = typeSelect.options[typeSelect.selectedIndex].text.split(' ')[0];
            const amt = parseFloat(document.getElementById('txAmount').value) || 0;
            const comm = parseFloat(document.getElementById('txComm').value) || 0;
            const note = document.getElementById('txNote').value.trim() || 'सामान्य';

            if (amt > 0 || comm > 0) {
                const now = new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' });
                txHistory.push({ type: typeText, amt: amt, comm: comm, note: note, time: now });
                localStorage.setItem('shiva_tx_history', JSON.stringify(txHistory));
                renderHistory();
            }
        });
    }

    const clrBtn = document.getElementById('clrBtn');
    if (clrBtn) {
        clrBtn.addEventListener('click', function () {
            setTimeout(function () {
                txHistory = [];
                localStorage.removeItem('shiva_tx_history');
                renderHistory();
            }, 300);
        });
    }

    document.getElementById('exportCsvBtn').addEventListener('click', function () {
        const ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
        let csv = "समय,प्रकार,विवरण,राशि (INR),कमीशन (INR)\n";
        txHistory.forEach(function (t) {
            csv += '"' + t.time + '","' + t.type + '","' + t.note + '",' + t.amt + ',' + t.comm + '\n';
        });
        csv += "\nकुल सारांश,,,,\nकैश," + ledger.cash + ",पोर्टल," + ledger.portal + ",\nकमाई," + ledger.kamai + ",उधार," + ledger.udhaar + ",\n";

        try {
            const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "Shiva_CSC_Report_" + new Date().toISOString().slice(0, 10) + ".csv";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (e) {}

        document.getElementById('csvTextOutput').value = csv;
        document.getElementById('csvFallbackBox').style.display = 'block';
    });

    document.getElementById('copyCsvTextBtn').addEventListener('click', function () {
        const txt = document.getElementById('csvTextOutput');
        txt.select();
        navigator.clipboard.writeText(txt.value);
        alert("✅ रिपोर्ट कॉपी हो गई है!");
    });

    document.getElementById('waShareBtn').addEventListener('click', function () {
        const text = document.getElementById('csvTextOutput').value;
        window.open("https://wa.me" + "/?text=" + encodeURIComponent(text), "_blank");
    });

    renderHistory();
});
