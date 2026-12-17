document.addEventListener("DOMContentLoaded", function () {
    const savedCfg = JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}");
    const shopName = savedCfg.shopName || "शिवा जन सेवा केंद्र";
    const defaultUpi = (savedCfg.phone || "9301034208").replace(/\D/g, "") + "@ybl";
    const _u = localStorage.getItem("shiva_shop_upi_id") || "";
    const UPI_ID = /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(_u) ? _u : defaultUpi;

    const qrHost = "api" + "." + "qrserver" + "." + "com";
    const qrPath = "/v1/" + "create-qr-code" + "/?size=180x180&data=";
    const QR_API = "https:" + "//" + qrHost + qrPath;

    const contactBox = document.getElementById("contact");
    if (contactBox) {
        const payCard = document.createElement("div");
        payCard.className = "doc-box";
        payCard.style.cssText = "margin-top: 20px; border-top: 4px solid #059669; text-align: center; background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%);";

        const baseUpiLink = "upi://pay?pa=" + encodeURIComponent(UPI_ID) + "&pn=" + encodeURIComponent(shopName) + "&cu=INR";
        const qrApiUrl = QR_API + encodeURIComponent(baseUpiLink);

        payCard.innerHTML = '<h3 style="color: #065f46; margin-bottom: 6px;">💳 ऑनलाइन UPI भुगतान (GPay / PhonePe / Paytm)</h3>' +
            '<p style="font-size: 0.88rem; color: #475569; margin-bottom: 12px;">ऑनलाइन सेवा शुल्क या अपना बकाया जमा करने के लिए QR स्कैन करें या राशि डालकर पेमेंट करें:</p>' +
            '<div style="background:#fff; display:inline-block; padding:10px; border-radius:12px; border:1.5px solid #86efac; box-shadow:0 4px 12px rgba(0,0,0,0.06); margin-bottom:10px;">' +
            '<img id="liveUpiQrImg" src="' + qrApiUrl + '" alt="UPI QR Code" width="165" height="165" style="width:165px; height:165px; display:block;"></div>' +
            '<p style="font-size: 0.88rem; font-weight: 700; color: #0f172a; margin-bottom: 10px;">' +
            'UPI ID: <span id="dispUpiText" style="color:#0284c7;">' + UPI_ID + '</span>' +
            '<button type="button" id="copyUpiBtn" style="margin-left:6px; background:#e2e8f0; border:none; padding:3px 8px; border-radius:5px; font-size:0.78rem; font-weight:700; cursor:pointer;">📋 कॉपी</button></p>' +
            '<div class="row" style="max-width: 340px; margin: 0 auto 10px;">' +
            '<input type="number" id="custPayAmt" placeholder="राशि डालें (₹) - वैकल्पिक">' +
            '<button type="button" id="payNowUpiBtn" class="btn-sm" style="background: linear-gradient(135deg, #16a34a, #15803d); width: 100%;">📲 UPI ऐप से भुगतान करें</button></div>' +
            '<small style="color:#64748b; font-size:0.78rem;">भुगतान करने के बाद स्क्रीनशॉट WhatsApp पर जरूर भेजें।</small>';

        contactBox.parentNode.appendChild(payCard);

        document.getElementById("copyUpiBtn").addEventListener("click", function () {
            navigator.clipboard.writeText(UPI_ID);
            alert("✅ UPI ID कॉपी हो गई: " + UPI_ID);
        });

        document.getElementById("custPayAmt").addEventListener("input", function () {
            const amt = parseFloat(this.value) || 0;
            const dynamicUpi = amt > 0 ? "upi://pay?pa=" + encodeURIComponent(UPI_ID) + "&pn=" + encodeURIComponent(shopName) + "&am=" + amt + "&cu=INR" : baseUpiLink;
            document.getElementById("liveUpiQrImg").src = QR_API + encodeURIComponent(dynamicUpi);
        });

        document.getElementById("payNowUpiBtn").addEventListener("click", function () {
            const amt = parseFloat(document.getElementById("custPayAmt").value) || 0;
            const payUrl = amt > 0 ? "upi://pay?pa=" + encodeURIComponent(UPI_ID) + "&pn=" + encodeURIComponent(shopName) + "&am=" + amt + "&cu=INR" : baseUpiLink;
            window.location.href = payUrl;
        });
    }

    const adminDash = document.getElementById("adminDashboard");
    if (adminDash) {
        const upiBox = document.createElement("div");
        upiBox.className = "admin-box";
        upiBox.style.borderLeft = "4px solid #16a34a";
        upiBox.innerHTML = '<h4>💳 ऑनलाइन पेमेंट / UPI QR सेटिंग्स</h4>' +
            '<div class="row"><input type="text" id="adminUpiInput" value="' + UPI_ID + '" placeholder="जैसे: 9301034208@ybl">' +
            '<button type="button" id="saveUpiBtn" class="btn-sm" style="background:#15803d;">💾 UPI ID सेव करें</button></div>';
        adminDash.insertBefore(upiBox, adminDash.firstChild);

        document.getElementById("saveUpiBtn").addEventListener("click", function () {
            const newUpi = document.getElementById("adminUpiInput").value.trim();
            if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(newUpi)) return alert("⚠️ कृपया सही UPI ID डालें!");
            localStorage.setItem("shiva_shop_upi_id", newUpi);
            alert("✅ UPI ID अपडेट हो गई!");
            location.reload();
        });
    }
});

