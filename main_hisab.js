// Shiva Jan Seva Kendra - Main Script (Part 1 of 3 - Bug Free)
document.addEventListener("DOMContentLoaded", function () {
  let currentPin = localStorage.getItem('shiva_admin_pin') || "";
  let ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
  let requests = JSON.parse(localStorage.getItem('shiva_requests')) || [];

  const $ = id => document.getElementById(id);
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function reloadLedger() { ledger = JSON.parse(localStorage.getItem('shiva_ledger')) || ledger; }

  function updateUI() {
    if ($('dispCash')) $('dispCash').innerText = "₹ " + ledger.cash;
    if ($('dispPortal')) $('dispPortal').innerText = "₹ " + ledger.portal;
    if ($('dispKamai')) $('dispKamai').innerText = "₹ " + ledger.kamai;
    if ($('dispUdhaar')) $('dispUdhaar').innerText = "₹ " + ledger.udhaar;
    localStorage.setItem('shiva_ledger', JSON.stringify(ledger));

    if ($('reqCount')) $('reqCount').innerText = requests.length;
    const reqDiv = $('adminReqList');
    if (reqDiv) {
      if (requests.length === 0) {
        reqDiv.innerHTML = "कोई नई रिक्वेस्ट नहीं है।";
      } else {
        reqDiv.innerHTML = requests.map((r, i) => `
          <div style="padding:6px 0; border-bottom:1px solid #eee;">
            <strong>${i + 1}. ${esc(r.name)} (${esc(r.village)})</strong> - ${esc(r.service)} [${esc(r.note || 'कोई विवरण नहीं')}]
          </div>
        `).join('');
      }
    }
  }

  function lockAndClose() {
    if ($('adminModal')) $('adminModal').style.display = 'none';
    if ($('pinScreen')) $('pinScreen').style.display = 'block';
    if ($('adminDashboard')) $('adminDashboard').style.display = 'none';
    if ($('adminPinInput')) $('adminPinInput').value = '';
    if ($('newPinInput')) $('newPinInput').value = '';
    if ($('pinError')) $('pinError').style.display = 'none';
  }
  // Shiva Jan Seva Kendra - Main Script (Part 2 of 3 - Bug Free)
  $('openAdminBtn')?.addEventListener('click', function () {
    if ($('pinScreen')) $('pinScreen').style.display = 'block';
    if ($('adminDashboard')) $('adminDashboard').style.display = 'none';
    if ($('adminPinInput')) $('adminPinInput').value = '';
    if ($('pinError')) $('pinError').style.display = 'none';
    if ($('adminModal')) $('adminModal').style.display = 'block';
  });

  $('closeAdminBtn')?.addEventListener('click', lockAndClose);
  $('lockBtn')?.addEventListener('click', lockAndClose);

  $('unlockBtn')?.addEventListener('click', function () {
    const entered = $('adminPinInput')?.value || '';
    if ($('adminPinInput')) $('adminPinInput').value = '';
    if (!currentPin && /^\d{4}$/.test(entered)) {
      currentPin = entered; localStorage.setItem('shiva_admin_pin', entered);
      alert("✅ आपका नया पिन सेट हो गया है। इसे याद रखें।");
    }
    if (currentPin && entered === currentPin) {
      reloadLedger();
      if ($('pinScreen')) $('pinScreen').style.display = 'none';
      if ($('adminDashboard')) $('adminDashboard').style.display = 'block';
      if ($('pinError')) $('pinError').style.display = 'none';
      updateUI();
    } else {
      if ($('pinError')) $('pinError').style.display = 'block';
    }
  });

  $('chgPinBtn')?.addEventListener('click', function () {
    const newPin = $('newPinInput')?.value.trim() || '';
    if ($('newPinInput')) $('newPinInput').value = '';
    if (newPin.length !== 4 || isNaN(newPin)) {
      return alert("कृपया केवल 4-अंकों का नंबर डालें!");
    }
    currentPin = newPin;
    localStorage.setItem('shiva_admin_pin', currentPin);
    alert("पिन सफलतापूर्वक बदल दिया गया है!");
  });

  $('saveTxBtn')?.addEventListener('click', function () {
    reloadLedger();
    const type = $('txType')?.value;
    const amt = parseFloat($('txAmount')?.value) || 0;
    const comm = parseFloat($('txComm')?.value) || 0;
    if (amt <= 0 && comm <= 0) return alert("कृपया सही राशि डालें!");

    if (type === 'aeps') { ledger.cash -= amt; ledger.portal += amt; }
    else if (type === 'deposit' || type === 'dmt') { ledger.cash += amt; ledger.portal -= amt; }
    else if (type === 'csc') { ledger.cash += amt; }
    else if (type === 'udhaar') { ledger.udhaar += amt; }

    ledger.cash += comm;
    ledger.kamai += comm;
    if ($('txAmount')) $('txAmount').value = '';
    if ($('txComm')) $('txComm').value = '';
    if ($('txNote')) $('txNote').value = '';
    updateUI();
    alert("एंट्री सेव हो गई!");
  });
  // Shiva Jan Seva Kendra - Main Script (Part 3 of 3 - Bug Free)
  $('setOpenBtn')?.addEventListener('click', function () {
    reloadLedger();
    const c = parseFloat($('openCash')?.value);
    const p = parseFloat($('openPortal')?.value);
    if (!isNaN(c)) ledger.cash = c;
    if (!isNaN(p)) ledger.portal = p;
    updateUI();
    alert("ओपनिंग बैलेंस सेट हो गया!");
  });

  $('p2cBtn')?.addEventListener('click', function () {
    const amt = parseFloat($('settleAmt')?.value) || 0;
    if (amt > 0) {
      reloadLedger();
      ledger.portal -= amt;
      ledger.cash += amt;
      if ($('settleAmt')) $('settleAmt').value = '';
      updateUI();
    }
  });

  $('c2pBtn')?.addEventListener('click', function () {
    const amt = parseFloat($('settleAmt')?.value) || 0;
    if (amt > 0) {
      reloadLedger();
      ledger.cash -= amt;
      ledger.portal += amt;
      if ($('settleAmt')) $('settleAmt').value = '';
      updateUI();
    }
  });

  document.querySelectorAll('.note-in').forEach(inp => {
    inp.addEventListener('input', function () {
      let total = 0;
      document.querySelectorAll('.note-in').forEach(i => {
        total += (parseInt(i.value) || 0) * parseInt(i.dataset.val);
      });
      if ($('noteTotal')) $('noteTotal').innerText = "₹ " + total;
    });
  });

  $('reqForm')?.addEventListener('submit', function (e) {
    e.preventDefault();
    requests.push({
      name: $('custName')?.value || '',
      village: $('custVillage')?.value || '',
      service: $('custService')?.value || '',
      note: $('custNote')?.value || ''
    });
    localStorage.setItem('shiva_requests', JSON.stringify(requests));
    e.target.reset();
    if ($('reqSuccessMsg')) {
      $('reqSuccessMsg').style.display = 'block';
      setTimeout(() => $('reqSuccessMsg').style.display = 'none', 5000);
    }
  });

  $('copyBtn')?.addEventListener('click', function () {
    reloadLedger();
    const rep = `🕉 शिवा जन सेवा केंद्र (दौलतपुर, उदयपुर)\n💵 कैश: ₹${ledger.cash}\n🌐 पोर्टल: ₹${ledger.portal}\n📈 कमाई: ₹${ledger.kamai}\n⏳ उधार: ₹${ledger.udhaar}`;
    navigator.clipboard.writeText(rep);
    alert("दैनिक रिपोर्ट कॉपी हो गई!");
  });

  $('clrBtn')?.addEventListener('click', function () {
    if (confirm("क्या आप सच में नया दिन शुरू करना चाहते हैं? सभी बैलेंस 0 हो जाएंगे।")) {
      ledger = { cash: 0, portal: 0, kamai: 0, udhaar: 0 };
      requests = [];
      localStorage.removeItem('shiva_requests');
      updateUI();
    }
  });

  updateUI();
});
